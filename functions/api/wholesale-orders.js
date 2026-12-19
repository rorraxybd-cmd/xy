export async function onRequestPost(context) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  };

  // Wholesale Commission Policy:
  // Total Seller Fee = 7% (Seller Net = 93%)
  // With Affiliate = 2% Affiliate + 5% Platform
  // Without Affiliate = 0% Affiliate + 7% Platform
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

    const BDT_RATE = parseFloat(env.BDT_RATE || "120");

    // সার্ভার-সাইড থেকে প্রতিটি প্রোডাক্টের আসল হোলসেল টায়ার প্রাইস ও সেলার আইডি যাচাই
    const verifiedItems = [];
    for (const item of items) {
      const cleanProdId = String(item.product_id || item.productId || item.id || '').replace(/_v\d+$/, '').trim();
      const cleanSku = String(item.sku || item.product_code || '').trim().toUpperCase();

      let dbProd = null;
      try {
        if (cleanProdId || cleanSku) {
          dbProd = await db.prepare(
            "SELECT * FROM products WHERE CAST(id AS TEXT) = ? OR product_code = ? OR UPPER(TRIM(sku)) = ? LIMIT 1"
          ).bind(cleanProdId, cleanProdId, cleanSku).first();
        }
      } catch (_) {}

      const qty = Math.max(1, parseInt(item.qty || item.quantity || 1, 10) || 1);
      let resolvedUnitUsd = parseFloat((item.price_usd ?? item.price ?? item.unit_price ?? "0").toString().replace(/[^0-9.]/g, '')) || 0;
      let resolvedTier = item.tier_applied || 'B2B RATE';
      let resolvedMoq = parseInt(item.moq || 100, 10) || 100;

      if (dbProd) {
        const t1Qty = parseInt(dbProd.moq) || 100;
        const t2Qty = parseInt(dbProd.wholesale_tier2_qty) || 300;
        resolvedMoq = item.is_sample ? 1 : t1Qty;

        let sampleUsd = parseFloat(dbProd.retail_min_price) || 0;
        if (sampleUsd <= 0 && parseFloat(dbProd.retail_min_price_bdt) > 0) {
          sampleUsd = Number((parseFloat(dbProd.retail_min_price_bdt) / BDT_RATE).toFixed(2));
        }
        let t1Usd = parseFloat(dbProd.wholesale_min_price) || 0;
        if (t1Usd <= 0 && parseFloat(dbProd.wholesale_min_price_bdt) > 0) {
          t1Usd = Number((parseFloat(dbProd.wholesale_min_price_bdt) / BDT_RATE).toFixed(2));
        }
        let t2Usd = parseFloat(dbProd.wholesale_max_price) || 0;
        if (t2Usd <= 0 && parseFloat(dbProd.wholesale_max_price_bdt) > 0) {
          t2Usd = Number((parseFloat(dbProd.wholesale_max_price_bdt) / BDT_RATE).toFixed(2));
        }

        if (t2Usd > 0 && qty >= t2Qty) {
          resolvedUnitUsd = Number(t2Usd.toFixed(2));
          resolvedTier = `BULK (${t2Qty}+)`;
        } else if (t1Usd > 0 && qty >= t1Qty) {
          resolvedUnitUsd = Number(t1Usd.toFixed(2));
          resolvedTier = `WHOLESALE (${t1Qty}+)`;
        } else if (sampleUsd > 0) {
          resolvedUnitUsd = Number(sampleUsd.toFixed(2));
          resolvedTier = 'SAMPLE (FREE SHIP)';
        }
      }

      const resolvedSellerId = (
        (dbProd && dbProd.seller_id) ||
        item.seller_id ||
        item.sellerId ||
        'RRX-WHOLESALE-SELLER'
      ).toString().trim();

      verifiedItems.push({
        ...item,
        product_id: cleanProdId || String(dbProd?.id || ''),
        sku: cleanSku || String(dbProd?.sku || '').toUpperCase(),
        title: item.title || item.product_title || dbProd?.title || 'Wholesale Bulk Product',
        image: item.image || item.img || item.image_url || dbProd?.image_url || '',
        size: item.size || 'BULK',
        moq: resolvedMoq,
        qty,
        unit_price: Number(resolvedUnitUsd.toFixed(2)),
        tier_applied: resolvedTier,
        seller_id: resolvedSellerId
      });
    }

    // সেলার অনুযায়ী প্রোডাক্ট গ্রুপিং
    const sellerGroups = {};
    verifiedItems.forEach(item => {
      const sellerId = item.seller_id;
      if (!sellerGroups[sellerId]) {
        sellerGroups[sellerId] = [];
      }
      sellerGroups[sellerId].push(item);
    });

    const insertedSubOrders = [];
    let totalAffiliateCommToCredit = 0;

    const itemLevelAff = verifiedItems.find(
      it => it.affiliate_ref && it.affiliate_ref !== 'rorraxy-store' && it.affiliate_ref !== 'null' && it.affiliate_ref !== 'undefined'
    )?.affiliate_ref;

    const cleanAffRef = (
      (affiliate_ref && affiliate_ref !== 'rorraxy-store' && affiliate_ref !== 'null' && affiliate_ref !== 'undefined')
        ? affiliate_ref
        : (itemLevelAff || '')
    ).trim();

    const isValidAffiliate = Boolean(cleanAffRef && (has_affiliate !== false));
    const generatedCustomerId = customer_id || ('CUST-' + customer_phone.replace(/\D/g, '').slice(-8));

    for (const [sellerId, sellerItems] of Object.entries(sellerGroups)) {
      const subOrderId = `${master_order_id}-WS-${sellerId.substring(0, 6).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

      let subOrderTotal = 0;
      const itemNotes = [];

      const formattedSellerItems = sellerItems.map(item => {
        const lineTotal = Number((item.unit_price * item.qty).toFixed(2));
        subOrderTotal = Number((subOrderTotal + lineTotal).toFixed(2));

        const note = (item.custom_note || item.size || '').toString().trim();
        if (note && note !== 'STANDARD BULK' && note !== 'STANDARD' && note !== 'BULK') {
          itemNotes.push(sellerItems.length > 1 ? `[${item.title}]: ${note}` : note);
        }

        return {
          product_id: item.product_id,
          sku: item.sku,
          title: item.title,
          image: item.image,
          size: item.size,
          moq: item.moq,
          qty: item.qty,
          unit_price: item.unit_price,
          line_total: lineTotal,
          tier_applied: item.tier_applied,
          custom_note: note,
          seller_id: sellerId
        };
      });

      const uniqueNotes = [...new Set(itemNotes)];
      const combinedCustomNote = uniqueNotes.length > 0 ? uniqueNotes.join(' | ') : 'STANDARD BULK';

      const appliedAffiliateRate = isValidAffiliate ? WHOLESALE_AFFILIATE_RATE : 0;
      const appliedPlatformRate = isValidAffiliate
        ? (WHOLESALE_TOTAL_FEE_RATE - WHOLESALE_AFFILIATE_RATE) // 5%
        : WHOLESALE_TOTAL_FEE_RATE;                            // 7%

      const calculatedAffiliateComm = Number((subOrderTotal * (appliedAffiliateRate / 100)).toFixed(4));
      const calculatedPlatformComm = Number((subOrderTotal * (appliedPlatformRate / 100)).toFixed(4));
      const sellerNetPayout = Number((subOrderTotal - calculatedAffiliateComm - calculatedPlatformComm).toFixed(4));

      if (isValidAffiliate && calculatedAffiliateComm > 0) {
        totalAffiliateCommToCredit = Number((totalAffiliateCommToCredit + calculatedAffiliateComm).toFixed(4));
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
          WHERE LOWER(TRIM(unique_affiliate_id)) = LOWER(TRIM(?)) OR LOWER(TRIM(email)) = LOWER(TRIM(?))
        `).bind(
          totalAffiliateCommToCredit,
          totalAffiliateCommToCredit,
          new Date().toISOString(),
          cleanAffRef,
          cleanAffRef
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
