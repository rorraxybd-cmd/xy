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
      master_order_id,
      customer_id,
      customer_name,
      customer_phone,
      shipping_address,
      customer_country,
      payment_method,
      payment_status,
      transaction_id,
      currency,
      order_status,
      items,
      affiliate_ref,
      platform,
      has_affiliate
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

    /* ---------- AUTO-CREATE COLUMNS (BDT + breakdown fields) ---------- */
    const requiredColumns = [
      "custom_note TEXT",
      "commission_rate REAL DEFAULT 0",
      "platform TEXT DEFAULT 'retail'",
      "customer_id TEXT",
      "seller_net_amount REAL DEFAULT 0",
      "platform_fee_bdt REAL DEFAULT 0",
      "affiliate_commission_bdt REAL DEFAULT 0",
      "affiliate_percent REAL DEFAULT 0",
      "buyer_paid_bdt REAL DEFAULT 0",
      "currency TEXT DEFAULT 'BDT'",
      "affiliate_ref TEXT",
      "has_affiliate INTEGER DEFAULT 0"
    ];
    for (const col of requiredColumns) {
      try { await db.prepare(`ALTER TABLE retail_orders ADD COLUMN ${col}`).run(); } catch (_) {}
    }
    // retail_order_items columns
    const itemColumns = [
      "retail_price_bdt REAL DEFAULT 0",
      "discount_rate REAL DEFAULT 0",
      "buyer_paid_unit_bdt REAL DEFAULT 0",
      "buyer_paid_total_bdt REAL DEFAULT 0",
      "platform_fee_bdt REAL DEFAULT 0",
      "affiliate_percent REAL DEFAULT 0",
      "affiliate_commission_bdt REAL DEFAULT 0",
      "seller_net_bdt REAL DEFAULT 0",
      "currency TEXT DEFAULT 'BDT'"
    ];
    for (const col of itemColumns) {
      try { await db.prepare(`ALTER TABLE retail_order_items ADD COLUMN ${col}`).run(); } catch (_) {}
    }

    const BDT_RATE = parseFloat(env.BDT_RATE || "120");

    /* ================================================================
       ✅ RETAIL-ONLY PRICING MODEL (BDT)
       ----------------------------------------------------------------
       Platform fee   : 7% (fixed)
       Affiliate      : seller-set (min 3%, max 80%) — from product
       Buyer pays     : retail_price × (1 − discount%)
       Seller net     : buyer_paid − 7% − affiliate%
       Wholesale      : ❌ NOT HANDLED HERE (removed per requirement)
       Legacy USD     : auto-converted × BDT_RATE
       ================================================================ */
    const PLATFORM_FEE_PERCENT = 7;
    const MIN_AFFILIATE_PERCENT = 3;
    const MAX_AFFILIATE_PERCENT = 80;
    const effectiveHasAffiliate = Boolean(has_affiliate || affiliate_ref);

    const verifiedItems = [];
    let totalRetailPrice = 0;
    let totalDiscount = 0;
    let totalBuyerPaid = 0;
    let totalPlatformFee = 0;
    let totalAffiliateCommission = 0;
    let totalSellerNet = 0;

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

      const qty = Math.max(1, parseInt(item.qty || 1, 10) || 1);

      /* ---------- RESOLVE RETAIL PRICE IN BDT ---------- */
      let retailBdt = 0;
      let isLegacyUsd = false;

      if (dbProd) {
        const dbBdt = parseFloat(dbProd.retail_min_price_bdt) || 0;
        const dbLegacy = parseFloat(dbProd.retail_min_price ?? dbProd.price) || 0;
        const dbCurrency = String(dbProd.currency || '').toUpperCase();

        if (dbBdt > 0) {
          retailBdt = Math.round(dbBdt);
        } else if (dbLegacy > 0) {
          // Legacy USD product → auto-convert to BDT
          isLegacyUsd = dbCurrency !== 'BDT';
          retailBdt = isLegacyUsd ? Math.round(dbLegacy * BDT_RATE) : Math.round(dbLegacy);
        }
      }

      // Client-provided fallback
      if (retailBdt <= 0) {
        const clientBdt = parseFloat(item.price_bdt) || 0;
        const clientUsd = parseFloat(item.price_usd ?? item.price) || 0;
        if (clientBdt > 0) retailBdt = Math.round(clientBdt);
        else if (clientUsd > 0) retailBdt = Math.round(clientUsd * BDT_RATE);
      }

      /* ---------- APPLY CUSTOMER DISCOUNT ---------- */
      const discountRate = Math.max(0, Math.min(95, parseFloat(dbProd?.discount_rate ?? item.discount_rate ?? 0) || 0));
      const buyerPaidUnit = Math.round(retailBdt * ((100 - discountRate) / 100));
      const buyerPaidTotal = buyerPaidUnit * qty;
      const discountAmount = (retailBdt - buyerPaidUnit) * qty;

      /* ---------- RESOLVE AFFILIATE % (seller-set, min 3%) ---------- */
      let affiliatePercent = MIN_AFFILIATE_PERCENT;
      if (dbProd) {
        const newAff = parseFloat(dbProd.retail_affiliate_percent);
        const oldAff = parseFloat(dbProd.affiliate_commission_rate);
        if (newAff > 0) {
          affiliatePercent = Math.max(MIN_AFFILIATE_PERCENT, Math.min(MAX_AFFILIATE_PERCENT, newAff));
        } else if (oldAff > 0) {
          // Legacy affiliate_commission_rate clamped to new range
          affiliatePercent = Math.max(MIN_AFFILIATE_PERCENT, Math.min(MAX_AFFILIATE_PERCENT, oldAff));
        }
      }
      const effectiveAffiliatePercent = effectiveHasAffiliate ? affiliatePercent : 0;

      /* ---------- CALCULATE MONEY SPLIT ---------- */
      const platformFee = Math.round(buyerPaidTotal * (PLATFORM_FEE_PERCENT / 100));
      const affiliateCommission = Math.round(buyerPaidTotal * (effectiveAffiliatePercent / 100));
      const sellerNet = buyerPaidTotal - platformFee - affiliateCommission;

      const resolvedSellerId = (
        (dbProd && dbProd.seller_id) ||
        item.seller_id ||
        item.sellerId ||
        'RRX-MAIN-SELLER'
      ).toString().trim();

      verifiedItems.push({
        product_id: cleanProdId || (dbProd && dbProd.id) || item.product_id || '',
        sku: (dbProd && dbProd.sku) || cleanSku || '',
        seller_id: resolvedSellerId,
        qty,
        title: (dbProd && dbProd.title) || item.title || '',
        image_url: (dbProd && dbProd.image_url) || item.image_url || '',
        category: (dbProd && dbProd.category) || item.category || '',
        sub_category: (dbProd && dbProd.sub_category) || item.sub_category || '',
        retail_price_bdt: retailBdt,
        discount_rate: discountRate,
        discount_amount_bdt: discountAmount,
        buyer_paid_unit_bdt: buyerPaidUnit,
        buyer_paid_total_bdt: buyerPaidTotal,
        platform_fee_bdt: platformFee,
        affiliate_percent: effectiveAffiliatePercent,
        affiliate_commission_bdt: affiliateCommission,
        seller_net_bdt: sellerNet,
        is_legacy_usd: isLegacyUsd,
        currency: 'BDT'
      });

      totalRetailPrice += retailBdt * qty;
      totalDiscount += discountAmount;
      totalBuyerPaid += buyerPaidTotal;
      totalPlatformFee += platformFee;
      totalAffiliateCommission += affiliateCommission;
      totalSellerNet += sellerNet;
    }

    /* ---------- INSERT ORDER ITEMS ---------- */
    for (const it of verifiedItems) {
      try {
        await db.prepare(`
          INSERT INTO retail_order_items
          (master_order_id, product_id, sku, seller_id, title, image_url, category, sub_category,
           qty, retail_price_bdt, discount_rate, buyer_paid_unit_bdt, buyer_paid_total_bdt,
           platform_fee_bdt, affiliate_percent, affiliate_commission_bdt, seller_net_bdt, currency)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'BDT')
        `).bind(
          master_order_id, it.product_id, it.sku, it.seller_id, it.title, it.image_url,
          it.category, it.sub_category, it.qty, it.retail_price_bdt, it.discount_rate,
          it.buyer_paid_unit_bdt, it.buyer_paid_total_bdt, it.platform_fee_bdt,
          it.affiliate_percent, it.affiliate_commission_bdt, it.seller_net_bdt
        ).run();
      } catch (itemErr) {
        // Fallback minimal insert if schema differs
        try {
          await db.prepare(`
            INSERT INTO retail_order_items
            (master_order_id, product_id, sku, seller_id, title, qty, buyer_paid_total_bdt, currency)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'BDT')
          `).bind(
            master_order_id, it.product_id, it.sku, it.seller_id, it.title, it.qty, it.buyer_paid_total_bdt
          ).run();
        } catch (_) {}
      }
    }

    /* ---------- INSERT MASTER ORDER ---------- */
    try {
      await db.prepare(`
        INSERT INTO retail_orders
        (master_order_id, customer_id, customer_name, customer_phone, shipping_address,
         customer_country, payment_method, payment_status, transaction_id, currency,
         order_status, platform, affiliate_ref, has_affiliate,
         buyer_paid_bdt, platform_fee_bdt, affiliate_commission_bdt,
         seller_net_amount, commission_rate, total_amount)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'BDT', ?, 'retail', ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        master_order_id, customer_id || null, customer_name, customer_phone, shipping_address,
        customer_country || 'BD', payment_method || 'cod', payment_status || 'pending',
        transaction_id || null, order_status || 'pending',
        affiliate_ref || null, effectiveHasAffiliate ? 1 : 0,
        totalBuyerPaid, totalPlatformFee, totalAffiliateCommission,
        totalSellerNet, PLATFORM_FEE_PERCENT, totalBuyerPaid
      ).run();
    } catch (masterErr) {
      return new Response(JSON.stringify({
        success: false,
        error: "Master order insert failed: " + String(masterErr),
        hint: "Check retail_orders columns: master_order_id, customer_name, customer_phone, shipping_address, total_amount"
      }), { status: 500, headers: corsHeaders });
    }

    /* ---------- RESPONSE WITH FULL BDT BREAKDOWN ---------- */
    return new Response(JSON.stringify({
      success: true,
      data: {
        master_order_id,
        currency: 'BDT',
        buyer_paid_bdt: totalBuyerPaid,
        platform_fee_bdt: totalPlatformFee,
        platform_fee_percent: PLATFORM_FEE_PERCENT,
        affiliate_commission_bdt: totalAffiliateCommission,
        affiliate_percent: verifiedItems[0]?.affiliate_percent || 0,
        seller_net_bdt: totalSellerNet,
        has_affiliate: effectiveHasAffiliate,
        items: verifiedItems,
        breakdown: {
          retail_price_total_bdt: totalRetailPrice,
          discount_total_bdt: totalDiscount,
          buyer_paid_bdt: totalBuyerPaid,
          platform_fee_bdt: totalPlatformFee,
          affiliate_commission_bdt: totalAffiliateCommission,
          seller_net_bdt: totalSellerNet,
          notes: [
            `Retail price total: BDT ${totalRetailPrice.toLocaleString()}`,
            `Discount applied: BDT ${totalDiscount.toLocaleString()}`,
            `Buyer paid: BDT ${totalBuyerPaid.toLocaleString()}`,
            `Platform fee (7%): BDT ${totalPlatformFee.toLocaleString()}`,
            `Affiliate commission (${verifiedItems[0]?.affiliate_percent || 0}%): BDT ${totalAffiliateCommission.toLocaleString()}`,
            `Seller receives: BDT ${totalSellerNet.toLocaleString()}`
          ]
        }
      }
    }), { status: 200, headers: corsHeaders });

  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: "Order processing failed: " + String(err) }), {
      status: 500, headers: corsHeaders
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
