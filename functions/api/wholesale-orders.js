export async function onRequestPost(context) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  };

  const MIN_AFFILIATE_RATE = 1;
  const PLATFORM_FEE_RATE = 2;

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

    if (!master_order_id || !customer_name || !customer_phone || !shipping_address || !Array.isArray(items) || items.length === 0) {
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

    // আইটেম-ভিত্তিক কমিশন হার ও BDT প্রাইস যাচাই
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
      const t1Qty = parseInt(dbProd?.moq || item.moq || 100, 10) || 100;
      const t2Qty = parseInt(dbProd?.wholesale_tier2_qty || 300, 10) || 300;
      const resolvedMoq = item.is_sample ? 1 : t1Qty;

      let resolvedUnitBDT = parseFloat(String(item.price_bdt ?? item.price ?? "0").replace(/[^0-9.]/g, '')) || 0;
      let resolvedTier = item.tier_applied || 'B2B RATE';

      if (dbProd) {
        const sampleBDT = parseFloat(dbProd.wholesale_sample_price_bdt || dbProd.retail_min_price_bdt || 0) || 0;
        const tier1BDT = parseFloat(dbProd.wholesale_min_price_bdt || 0) || 0;
        const tier2BDT = parseFloat(dbProd.wholesale_max_price_bdt || 0) || 0;

        if (tier2BDT > 0 && qty >= t2Qty) {
          resolvedUnitBDT = Math.round(tier2BDT);
          resolvedTier = `BULK (${t2Qty}+)`;
        } else if (tier1BDT > 0 && qty >= t1Qty) {
          resolvedUnitBDT = Math.round(tier1BDT);
          resolvedTier = `WHOLESALE (${t1Qty}+)`;
        } else if (sampleBDT > 0) {
          resolvedUnitBDT = Math.round(sampleBDT);
          resolvedTier = 'SAMPLE (1 PC)';
        }
      }

      const rawAff = parseFloat(item.commission_rate ?? item.affiliate_pct ?? MIN_AFFILIATE_RATE);
      const itemAffRate = Number.isFinite(rawAff) ? Math.max(MIN_AFFILIATE_RATE, Math.min(80, rawAff)) : MIN_AFFILIATE_RATE;

      const resolvedSellerId = String(dbProd?.seller_id || item.seller_id || item.sellerId || 'RRX-WHOLESALE-SELLER').trim();

      verifiedItems.push({
        ...item,
        product_id: cleanProdId || String(dbProd?.id || ''),
        sku: cleanSku || String(dbProd?.sku || '').toUpperCase(),
        title: item.title || item.product_title || dbProd?.title || 'Wholesale Bulk Product',
        image: item.image || item.img || item.image_url || dbProd?.image_url || '',
        size: item.size || 'BULK',
        moq: resolvedMoq,
        qty,
        unit_price: Math.round(resolvedUnitBDT),
        tier_applied: resolvedTier,
        commission_rate: itemAffRate,
        seller_id: resolvedSellerId
      });
    }

    const sellerGroups = {};
    verifiedItems.forEach(item => {
      if (!sellerGroups[item.seller_id]) sellerGroups[item.seller_id] = [];
      sellerGroups[item.seller_id].push(item);
    });

    const itemLevelAff = verifiedItems.find(
      it => it.affiliate_ref && !['rorraxy-store', 'null', 'undefined'].includes(String(it.affiliate_ref).trim())
    )?.affiliate_ref;

    const cleanAffRef = String(
      (affiliate_ref && !['rorraxy-store', 'null', 'undefined'].includes(String(affiliate_ref).trim()))
        ? affiliate_ref
        : (itemLevelAff || '')
    ).trim();

    const isValidAffiliate = Boolean(cleanAffRef && has_affiliate !== false);
    const generatedCustomerId = customer_id || ('CUST-' + String(customer_phone).replace(/\D/g, '').slice(-8));

    const insertedSubOrders = [];
    let totalAffiliateCommToCredit = 0;

    for (const [sellerId, sellerItems] of Object.entries(sellerGroups)) {
      const subOrderId = `${master_order_id}-WS-${sellerId.slice(0, 6).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

      let subOrderTotal = 0;
      let subAffiliateComm = 0;
      let subPlatformComm = 0;
      const itemNotes = [];

      const formattedSellerItems = sellerItems.map(item => {
        const lineTotal = Math.round(item.unit_price * item.qty);
        const affRate = isValidAffiliate ? item.commission_rate : 0;
        const affAmt = Math.round((lineTotal * affRate) / 100);
        const platAmt = Math.round((lineTotal * PLATFORM_FEE_RATE) / 100);

        subOrderTotal += lineTotal;
        subAffiliateComm += affAmt;
        subPlatformComm += platAmt;

        const note = String(item.custom_note || item.size || '').trim();
        if (note && !['STANDARD BULK', 'STANDARD', 'BULK'].includes(note)) {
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
          commission_rate: affRate,
          platform_fee_rate: PLATFORM_FEE_RATE,
          custom_note: note,
          seller_id: sellerId
        };
      });

      const sellerNetPayout = Math.max(0, subOrderTotal - subAffiliateComm - subPlatformComm);
      const effectiveAffRate = subOrderTotal > 0 ? Number(((subAffiliateComm / subOrderTotal) * 100).toFixed(2)) : 0;
      const combinedCustomNote = [...new Set(itemNotes)].join(' | ') || 'STANDARD BULK';

      if (isValidAffiliate && subAffiliateComm > 0) {
        totalAffiliateCommToCredit += subAffiliateComm;
      }

      await db.prepare(`
        INSERT INTO wholesale_orders (
          master_order_id, sub_order_id, seller_id, customer_id, buyer_company_name, customer_name, customer_phone,
          shipping_address, customer_country, payment_method, payment_status,
          transaction_id, total_amount, currency, affiliate_id,
          affiliate_commission, admin_commission, platform_commission, seller_net_amount,
          order_status, items, custom_note,
          commission_rate, total_commission_rate, platform
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        master_order_id,
        subOrderId,
        sellerId,
        generatedCustomerId,
        buyer_company_name || customer_name || 'Direct Wholesale Buyer',
        customer_name.trim(),
        customer_phone.trim(),
        shipping_address.trim(),
        customer_country || 'Bangladesh',
        payment_method || 'Direct Representative Settlement',
        payment_status || 'Pending',
        transaction_id || '',
        subOrderTotal,
        currency || 'BDT',
        isValidAffiliate ? cleanAffRef : 'rorraxy-store',
        subAffiliateComm,
        subPlatformComm,
        subPlatformComm,
        sellerNetPayout,
        order_status || 'Confirmed',
        JSON.stringify(formattedSellerItems),
        combinedCustomNote,
        effectiveAffRate,
        effectiveAffRate + PLATFORM_FEE_RATE,
        'wholesale'
      ).run();

      insertedSubOrders.push({
        sub_order_id: subOrderId,
        seller_id: sellerId,
        amount: subOrderTotal,
        affiliate_commission: subAffiliateComm,
        platform_commission: subPlatformComm,
        seller_net_amount: sellerNetPayout,
        custom_note: combinedCustomNote,
        items: formattedSellerItems
      });
    }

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
      message: "Wholesale orders confirmed and separated by sellers.",
      master_order_id,
      customer_id: generatedCustomerId,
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
