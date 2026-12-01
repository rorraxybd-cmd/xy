export async function onRequestPost(context) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  };

  // Wholesale Commission Policy:
  // মোট কমিশন ৭% ফিক্সড (সেলার সবসময় ৯৩% পাবে)
  // অ্যাফিলিয়েট থাকলে: ২% অ্যাফিলিয়েট + ৫% প্ল্যাটফর্ম = ৭%
  // অ্যাফিলিয়েট না থাকলে: ০% অ্যাফিলিয়েট + ৭% প্ল্যাটফর্ম = ৭%
  const WHOLESALE_TOTAL_FEE_RATE = 7;
  const WHOLESALE_AFFILIATE_RATE = 2;

  try {
    const { request, env } = context;
    const data = await request.json();

    const {
      master_order_id,
      customer_id,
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
    if (!db) {
      return new Response(JSON.stringify({ success: false, error: "Database binding not found" }), {
        status: 500,
        headers: corsHeaders
      });
    }

    // ডাটাবেসে প্রয়োজনীয় কলামগুলো না থাকলে অটোমেটিক তৈরি করে নেওয়া
    for (const col of [
      "custom_note TEXT",
      "platform_commission REAL DEFAULT 0",
      "seller_net_amount REAL DEFAULT 0",
      "total_commission_rate REAL DEFAULT 7",
      "commission_rate REAL DEFAULT 0",
      "platform TEXT DEFAULT 'wholesale'",
      "customer_id TEXT"
    ]) {
      try {
        await db.prepare(`ALTER TABLE wholesale_orders ADD COLUMN ${col}`).run();
      } catch (_) {}
    }

    // সেলার অনুযায়ী প্রোডাক্ট গ্রুপিং
    const sellerGroups = {};
    items.forEach(item => {
      const sellerId = (item.seller_id || item.sellerId || 'RRX-WHOLESALE-SELLER').toString().trim();
      if (!sellerGroups[sellerId]) {
        sellerGroups[sellerId] = [];
      }
      sellerGroups[sellerId].push(item);
    });

    const insertedSubOrders = [];
    let totalAffiliateCommToCredit = 0;

    const cleanAffRef = (affiliate_ref || '').trim();
    const isValidAffiliate = Boolean(has_affiliate && cleanAffRef && cleanAffRef !== 'rorraxy-store' && cleanAffRef !== 'null' && cleanAffRef !== 'undefined');
    const generatedCustomerId = customer_id || ('CUST-' + customer_phone.replace(/\D/g, '').slice(-8));

    for (const [sellerId, sellerItems] of Object.entries(sellerGroups)) {
      const subOrderId = `${master_order_id}-WS-${sellerId.substring(0, 6).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

      let subOrderTotal = 0;
      const itemNotes = [];

      const formattedSellerItems = sellerItems.map(item => {
        const price = parseFloat((item.price || item.unit_price || "0").toString().replace(/[^0-9.]/g, '')) || 0;
        const qty = parseInt(item.qty || item.quantity || 1, 10) || 1;
        const lineTotal = Number((price * qty).toFixed(2));
        subOrderTotal += lineTotal;

        const note = (item.custom_note || item.size || '').toString().trim();
        if (note && note !== 'STANDARD BULK' && note !== 'STANDARD' && note !== 'BULK') {
          itemNotes.push(sellerItems.length > 1 ? `[${item.title || 'Item'}]: ${note}` : note);
        }

        return {
          product_id: String(item.product_id || item.productId || item.id || ''),
          sku: String(item.sku || item.product_code || '').toUpperCase(),
          title: item.title || item.product_title || 'Wholesale Bulk Product',
          image: item.image || item.img || item.image_url || '',
          size: item.size || 'BULK',
          moq: parseInt(item.moq || 1, 10) || 1,
          qty: qty,
          unit_price: price,
          line_total: lineTotal,
          tier_applied: item.tier_applied || 'B2B RATE',
          custom_note: note,
          seller_id: sellerId
        };
      });

      const uniqueNotes = [...new Set(itemNotes)];
      const combinedCustomNote = uniqueNotes.length > 0 ? uniqueNotes.join(' | ') : 'STANDARD BULK';

      // হোলসেল কমিশন ক্যালকুলেশন:
      // অ্যাফিলিয়েট থাকলে: ২% অ্যাফিলিয়েট এবং ৫% প্ল্যাটফর্ম (মোট ৭%)
      // অ্যাফিলিয়েট না থাকলে: ০% অ্যাফিলিয়েট এবং ৭% প্ল্যাটফর্ম (মোট ৭%)
      const appliedAffiliateRate = isValidAffiliate ? WHOLESALE_AFFILIATE_RATE : 0;
      const appliedPlatformRate = isValidAffiliate
        ? (WHOLESALE_TOTAL_FEE_RATE - WHOLESALE_AFFILIATE_RATE) // 5%
        : WHOLESALE_TOTAL_FEE_RATE;                            // 7%

      const calculatedAffiliateComm = Number((subOrderTotal * (appliedAffiliateRate / 100)).toFixed(4));
      const calculatedPlatformComm = Number((subOrderTotal * (appliedPlatformRate / 100)).toFixed(4));
      const sellerNetPayout = Number((subOrderTotal - calculatedAffiliateComm - calculatedPlatformComm).toFixed(4));

      if (isValidAffiliate && calculatedAffiliateComm > 0) {
        totalAffiliateCommToCredit += calculatedAffiliateComm;
      }

      const query = `
        INSERT INTO wholesale_orders (
          master_order_id, sub_order_id, seller_id, customer_id, buyer_company_name, customer_name, customer_phone,
          shipping_address, customer_country, payment_method, payment_status,
          transaction_id, total_amount, currency, affiliate_id,
          affiliate_commission, admin_commission, platform_commission, seller_net_amount,
          order_status, items, custom_note,
          commission_rate, total_commission_rate, platform
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      await db.prepare(query)
        .bind(
          master_order_id,
          subOrderId,
          sellerId,
          generatedCustomerId,
          buyer_company_name || customer_name || 'Direct Wholesale Buyer',
          customer_name.trim(),
          customer_phone.trim(),
          shipping_address.trim(),
          customer_country || 'Bangladesh',
          payment_method || 'WhatsApp Representative Settlement',
          payment_status || 'Pending',
          transaction_id || '',
          Number(subOrderTotal.toFixed(2)),
          currency || 'USD',
          isValidAffiliate ? cleanAffRef : 'rorraxy-store',
          calculatedAffiliateComm,
          calculatedPlatformComm,
          calculatedPlatformComm,
          sellerNetPayout,
          order_status || 'Pending',
          JSON.stringify(formattedSellerItems),
          combinedCustomNote,
          appliedAffiliateRate,
          WHOLESALE_TOTAL_FEE_RATE,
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
        custom_note: combinedCustomNote,
        items: formattedSellerItems
      });
    }

    // অ্যাফিলিয়েটের ব্যালেন্স আপডেট করা (২% হোলসেল কমিশন)
    if (isValidAffiliate && totalAffiliateCommToCredit > 0) {
      try {
        await db.prepare(`
          UPDATE rorraxy_affiliates_master 
          SET total_earnings = COALESCE(total_earnings, 0) + ?,
              available_balance = COALESCE(available_balance, 0) + ?,
              total_referrals = COALESCE(total_referrals, 0) + 1,
              updated_at = ?
          WHERE unique_affiliate_id = ? OR LOWER(email) = ?
        `).bind(
          Number(totalAffiliateCommToCredit.toFixed(4)),
          Number(totalAffiliateCommToCredit.toFixed(4)),
          new Date().toISOString(),
          cleanAffRef,
          cleanAffRef.toLowerCase()
        ).run();
      } catch (affErr) {
        console.error("Wholesale affiliate balance update warning:", affErr.message);
      }
    }

    return new Response(JSON.stringify({
      success: true,
      message: "Wholesale orders successfully placed and separated by sellers!",
      master_order_id: master_order_id,
      customer_id: generatedCustomerId,
      commission_breakdown: {
        affiliate_rate: isValidAffiliate ? WHOLESALE_AFFILIATE_RATE : 0,
        platform_rate: isValidAffiliate ? (WHOLESALE_TOTAL_FEE_RATE - WHOLESALE_AFFILIATE_RATE) : WHOLESALE_TOTAL_FEE_RATE,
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
