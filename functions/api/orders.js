export async function onRequestPost(context) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  };

  try {
    const { request, env } = context;
    const data = await request.json();

    const {
      master_order_id, customer_name, customer_phone, shipping_address,
      customer_country, payment_method, payment_status, transaction_id,
      currency, order_status, items,
      affiliate_ref, platform, has_affiliate
    } = data;

    if (!master_order_id || !customer_name || !customer_phone || !shipping_address || !items || !Array.isArray(items) || items.length === 0) {
      return new Response(JSON.stringify({ success: false, error: "Missing required retail order fields or items" }), {
        status: 400, headers: corsHeaders
      });
    }

    const db = env.retail || env.DB;
    if (!db) {
      return new Response(JSON.stringify({ success: false, error: "Database binding not found" }), {
        status: 500, headers: corsHeaders
      });
    }

    // কমিশন রেট কনফিগারেশন (products.js এর সাথে সামঞ্জস্যপূর্ণ)
    const PLATFORM_FEE_RATE = 8;   // 8% প্ল্যাটফর্ম কমিশন
    const AFFILIATE_FEE_RATE = 7;  // 7% অ্যাফিলিয়েট কমিশন

    // প্রোডাক্টগুলো সেলার অনুযায়ী গ্রুপ করা
    const sellerGroups = {};
    items.forEach(item => {
      const sellerId = item.sellerId || item.seller_id || 'RRX-MAIN-SELLER';
      if (!sellerGroups[sellerId]) sellerGroups[sellerId] = [];
      sellerGroups[sellerId].push(item);
    });

    const insertedSubOrders = [];

    for (const [sellerId, sellerItems] of Object.entries(sellerGroups)) {
      const subOrderId = master_order_id + '-' + sellerId.substring(0, 6).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900);
      let subOrderTotal = 0;
      let combinedCustomNotes = [];

      sellerItems.forEach(item => {
        const price = parseFloat((item.price || "0").toString().replace(/[^0-9.]/g, '')) || 0;
        const qty = parseInt(item.qty || 1, 10) || 1;
        subOrderTotal += (price * qty);
        const noteText = (item.custom_note || item.note || '').toString().trim();
        if (noteText) {
          combinedCustomNotes.push(sellerItems.length > 1 ? `[${item.title || 'Item'}]: ${noteText}` : noteText);
        }
      });

      const finalCustomNote = combinedCustomNotes.join('\n');

      // বৈধ অ্যাফিলিয়েট চেক করা
      const activeAffRef = (affiliate_ref && affiliate_ref !== 'rorraxy-store' && affiliate_ref !== 'null') ? affiliate_ref.trim() : null;
      const isValidAffiliate = Boolean(has_affiliate && activeAffRef);

      // ব্যাকএন্ডে সিকিউর কমিশন ক্যালকুলেশন
      const appliedAffRate = isValidAffiliate ? AFFILIATE_FEE_RATE : 0;
      const calculatedAffiliateComm = Number((subOrderTotal * (appliedAffRate / 100)).toFixed(4));
      const calculatedAdminComm = Number((subOrderTotal * (PLATFORM_FEE_RATE / 100)).toFixed(4));

      const query = `
        INSERT INTO retail_orders (
          master_order_id, sub_order_id, seller_id, customer_name, customer_phone,
          shipping_address, customer_country, payment_method, payment_status,
          transaction_id, total_amount, currency, affiliate_id,
          affiliate_commission, admin_commission, order_status, items,
          custom_note, commission_rate, platform
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      await db.prepare(query)
        .bind(
          master_order_id,
          subOrderId,
          sellerId,
          customer_name.trim(),
          customer_phone.trim(),
          shipping_address.trim(),
          customer_country || 'Bangladesh',
          payment_method || 'International Cards',
          payment_status || 'Paid',
          transaction_id || '',
          Number(subOrderTotal.toFixed(2)),
          currency || 'USD',
          activeAffRef || 'rorraxy-store',
          calculatedAffiliateComm,
          calculatedAdminComm,
          order_status || 'Pending',
          JSON.stringify(sellerItems),
          finalCustomNote,
          appliedAffRate,
          platform || 'retail'
        ).run();

      insertedSubOrders.push({
        sub_order_id: subOrderId,
        seller_id: sellerId,
        amount: subOrderTotal,
        affiliate_commission: calculatedAffiliateComm,
        admin_commission: calculatedAdminComm
      });
    }

    // অ্যাফিলিয়েটের ব্যালেন্স আপডেট করা (যদি বৈধ অ্যাফিলিয়েট লিংক থাকে)
    const finalAffId = (affiliate_ref && affiliate_ref !== 'rorraxy-store' && affiliate_ref !== 'null') ? affiliate_ref.trim() : null;
    if (has_affiliate && finalAffId) {
      const totalAffiliateComm = insertedSubOrders.reduce((sum, order) => sum + order.affiliate_commission, 0);

      if (totalAffiliateComm > 0) {
        try {
          await db.prepare(`
            UPDATE rorraxy_affiliates_master 
            SET total_earnings = COALESCE(total_earnings, 0) + ?,
                available_balance = COALESCE(available_balance, 0) + ?,
                total_referrals = COALESCE(total_referrals, 0) + 1
            WHERE unique_affiliate_id = ?
          `).bind(Number(totalAffiliateComm.toFixed(4)), Number(totalAffiliateComm.toFixed(4)), finalAffId).run();
        } catch (affErr) {
          console.error("Affiliate balance update warning:", affErr.message);
        }
      }
    }

    return new Response(JSON.stringify({
      success: true,
      message: "Retail orders successfully placed!",
      master_order_id: master_order_id,
      platform_commission_rate: PLATFORM_FEE_RATE,
      affiliate_commission_rate: finalAffId ? AFFILIATE_FEE_RATE : 0,
      sub_orders: insertedSubOrders
    }), { status: 200, headers: corsHeaders });

  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500, headers: corsHeaders });
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
