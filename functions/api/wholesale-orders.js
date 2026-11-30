export async function onRequestPost(context) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  };

  // Wholesale Commission Policy:
  // Total Seller Fee = 7% (2% Affiliate Commission + 5% Platform Fee)
  const WHOLESALE_AFFILIATE_RATE = 2;
  const WHOLESALE_PLATFORM_RATE = 5;
  const WHOLESALE_TOTAL_FEE_RATE = 7;

  try {
    const { request, env } = context;
    const data = await request.json();

    const {
      master_order_id,
      buyer_company_name,
      customer_name,
      customer_phone,
      shipping_address,
      customer_country,
      payment_method,
      payment_status,
      transaction_id,
      currency,
      affiliate_ref,
      has_affiliate,
      order_status,
      items
    } = data;

    if (!master_order_id || !customer_name || !customer_phone || !shipping_address || !items || !Array.isArray(items) || items.length === 0) {
      return new Response(JSON.stringify({ success: false, error: "Missing required wholesale order fields" }), {
        status: 400,
        headers: corsHeaders
      });
    }

    const db = env.retail || env.DB;

    // Ensure optional financial tracking columns exist safely
    for (const col of [
      "platform_commission REAL DEFAULT 0",
      "seller_net_amount REAL DEFAULT 0",
      "total_commission_rate REAL DEFAULT 7"
    ]) {
      try {
        await db.prepare(`ALTER TABLE wholesale_orders ADD COLUMN ${col}`).run();
      } catch (_) {}
    }

    // সেলার অনুযায়ী প্রোডাক্ট গ্রুপিং
    const sellerGroups = {};
    items.forEach(item => {
      const sellerId = item.seller_id || item.sellerId || 'RRX-WHOLESALE-SELLER';
      if (!sellerGroups[sellerId]) {
        sellerGroups[sellerId] = [];
      }
      sellerGroups[sellerId].push(item);
    });

    const insertedSubOrders = [];
    let totalAffiliateCommToCredit = 0;

    const cleanAffRef = (affiliate_ref || '').trim();
    const isValidAffiliate = Boolean(has_affiliate && cleanAffRef && cleanAffRef !== 'rorraxy-store');

    for (const [sellerId, sellerItems] of Object.entries(sellerGroups)) {
      const subOrderId = master_order_id + '-WS-' + sellerId.substring(0, 6).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900);

      let subOrderTotal = 0;
      const itemNotes = [];

      sellerItems.forEach(item => {
        const price = parseFloat((item.price || item.unit_price || "0").toString().replace(/[^0-9.]/g, '')) || 0;
        const qty = parseInt(item.qty || item.quantity || 1, 10) || 1;
        subOrderTotal += (price * qty);

        const note = item.custom_note || item.size;
        if (note && note !== 'STANDARD BULK' && note !== 'STANDARD') {
          itemNotes.push(note.trim());
        }
      });

      const uniqueNotes = [...new Set(itemNotes)];
      const combinedCustomNote = uniqueNotes.length > 0 ? uniqueNotes.join(' | ') : 'STANDARD BULK';

      // ✅ সঠিক হোলসেল কমিশন ক্যালকুলেশন:
      // সেলার ফি মোট ৭% -> অ্যাফিলিয়েট ২% + প্ল্যাটফর্ম ৫%
      const appliedAffiliateRate = isValidAffiliate ? WHOLESALE_AFFILIATE_RATE : 0;
      const appliedPlatformRate = WHOLESALE_PLATFORM_RATE;
      const totalDeductionRate = appliedAffiliateRate + appliedPlatformRate;

      const calculatedAffiliateComm = Number((subOrderTotal * (appliedAffiliateRate / 100)).toFixed(2));
      const calculatedPlatformComm = Number((subOrderTotal * (appliedPlatformRate / 100)).toFixed(2));
      const sellerNetPayout = Number((subOrderTotal - calculatedAffiliateComm - calculatedPlatformComm).toFixed(2));

      if (isValidAffiliate && calculatedAffiliateComm > 0) {
        totalAffiliateCommToCredit += calculatedAffiliateComm;
      }

      const query = `
        INSERT INTO wholesale_orders (
          master_order_id, sub_order_id, seller_id, buyer_company_name, customer_name, customer_phone,
          shipping_address, customer_country, payment_method, payment_status,
          transaction_id, total_amount, currency, affiliate_id,
          affiliate_commission, admin_commission, platform_commission, seller_net_amount,
          order_status, items, custom_note,
          commission_rate, total_commission_rate, platform
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      await db.prepare(query)
        .bind(
          master_order_id,
          subOrderId,
          sellerId,
          buyer_company_name || 'Direct Wholesale Buyer',
          customer_name,
          customer_phone,
          shipping_address,
          customer_country || 'Bangladesh',
          payment_method || 'WhatsApp Representative Settlement',
          payment_status || 'Pending',
          transaction_id || '',
          Number(subOrderTotal.toFixed(2)),
          currency || 'USD',
          isValidAffiliate ? cleanAffRef : 'rorraxy-store',
          calculatedAffiliateComm,
          calculatedPlatformComm, // Platform 5% commission
          calculatedPlatformComm,
          sellerNetPayout,        // Seller receives 93% (or 95% if no affiliate)
          order_status || 'Pending',
          JSON.stringify(sellerItems),
          combinedCustomNote,
          appliedAffiliateRate,   // 2%
          totalDeductionRate,     // 7%
          'wholesale'
        )
        .run();

      insertedSubOrders.push({
        sub_order_id: subOrderId,
        seller_id: sellerId,
        amount: Number(subOrderTotal.toFixed(2)),
        affiliate_commission: calculatedAffiliateComm,
        platform_commission: calculatedPlatformComm,
        seller_net_amount: sellerNetPayout,
        custom_note: combinedCustomNote
      });
    }

    // ✅ অ্যাফিলিয়েটের ব্যালেন্স আপডেট করা (২% হোলসেল কমিশন)
    if (isValidAffiliate && totalAffiliateCommToCredit > 0) {
      await db.prepare(`
        UPDATE rorraxy_affiliates_master 
        SET total_earnings = COALESCE(total_earnings, 0) + ?,
            available_balance = COALESCE(available_balance, 0) + ?,
            total_referrals = COALESCE(total_referrals, 0) + 1,
            updated_at = ?
        WHERE unique_affiliate_id = ? OR email = ?
      `).bind(
        Number(totalAffiliateCommToCredit.toFixed(2)),
        Number(totalAffiliateCommToCredit.toFixed(2)),
        new Date().toISOString(),
        cleanAffRef,
        cleanAffRef.toLowerCase()
      ).run();
    }

    return new Response(JSON.stringify({
      success: true,
      message: "Wholesale orders successfully placed and separated by sellers!",
      master_order_id: master_order_id,
      commission_breakdown: {
        affiliate_rate: WHOLESALE_AFFILIATE_RATE,
        platform_rate: WHOLESALE_PLATFORM_RATE,
        total_seller_fee_rate: WHOLESALE_TOTAL_FEE_RATE
      },
      sub_orders: insertedSubOrders
    }), {
      status: 200,
      headers: corsHeaders
    });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
      headers: corsHeaders
    });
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
