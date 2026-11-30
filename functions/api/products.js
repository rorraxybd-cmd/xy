// Cloudflare Pages / Worker API for Products (Retail & Wholesale Commission Engine)
export async function onRequest(context) {
  const { request, env } = context;

  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const json = (data, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  const db = env.retail || env.DB;
  if (!db) {
    return json({ success: false, error: "Database binding not found" }, 500);
  }

  // Commission & Exchange Configuration
  const BDT_RATE = parseFloat(env.BDT_RATE || "120");
  const MAX_PRODUCTS_PER_SELLER = 50;

  const RETAIL_PLATFORM_FEE_RATE = 8;      // 8% Retail Platform Commission
  const RETAIL_AFFILIATE_FEE_RATE = 7;     // 7% Retail Affiliate Commission
  const RETAIL_TOTAL_COMMISSION_RATE = RETAIL_PLATFORM_FEE_RATE + RETAIL_AFFILIATE_FEE_RATE; // 15%

  const WHOLESALE_PLATFORM_FEE_RATE = 5;   // 5% Wholesale Platform Commission
  const WHOLESALE_AFFILIATE_FEE_RATE = 2;  // 2% Wholesale Affiliate Commission
  const WHOLESALE_TOTAL_COMMISSION_RATE = WHOLESALE_PLATFORM_FEE_RATE + WHOLESALE_AFFILIATE_FEE_RATE; // 7%

  function formatRange(min, max, symbol, isBdt = false) {
    const minVal = isBdt ? Math.round(min) : Number(min.toFixed(2));
    const maxVal = isBdt ? Math.round(max) : Number(max.toFixed(2));
    const fmt = (n) => (isBdt ? n.toLocaleString("en-US") : n.toString());
    if (minVal <= 0 && maxVal <= 0) return `${symbol}0`;
    if (maxVal <= minVal || maxVal === 0) return `${symbol}${fmt(minVal)}`;
    return `${symbol}${fmt(minVal)} – ${symbol}${fmt(maxVal)}`;
  }

  function formatTierPair(t1, t2, symbol, isBdt = false) {
    const v1 = isBdt ? Math.round(t1) : Number(t1.toFixed(2));
    const v2 = isBdt ? Math.round(t2) : Number(t2.toFixed(2));
    const fmt = (n) => (isBdt ? n.toLocaleString("en-US") : n.toString());
    if (v1 <= 0 && v2 <= 0) return `${symbol}0`;
    if (v1 > 0 && v2 > 0 && v1 !== v2) return `${symbol}${fmt(v1)} & ${symbol}${fmt(v2)}`;
    const single = v1 > 0 ? v1 : v2;
    return `${symbol}${fmt(single)}`;
  }

  function enrichProductData(row) {
    if (!row || typeof row !== "object") return row;

    const rPlatRate = parseFloat(row.platform_commission_rate) || RETAIL_PLATFORM_FEE_RATE;
    const rAffRate = parseFloat(row.affiliate_commission_rate) || RETAIL_AFFILIATE_FEE_RATE;
    const rTotalRate = parseFloat(row.total_commission_rate) || (rPlatRate + rAffRate);

    const wPlatRate = parseFloat(row.wholesale_platform_commission_rate) || WHOLESALE_PLATFORM_FEE_RATE;
    const wAffRate = parseFloat(row.wholesale_affiliate_commission_rate) || WHOLESALE_AFFILIATE_FEE_RATE;
    const wTotalRate = wPlatRate + wAffRate;

    const retailNetMultiplier = Math.max(0, (100 - rTotalRate) / 100);
    const wholesaleNetMultiplier = Math.max(0, (100 - wTotalRate) / 100);

    // Retail price (single sample/fixed price with Free Shipping)
    const rMinUsd = parseFloat(row.retail_min_price ?? row.price) || 0;
    const rMaxUsd = parseFloat(row.retail_max_price) > 0 ? parseFloat(row.retail_max_price) : rMinUsd;
    const rMinBdt =
      row.retail_min_price_bdt != null && row.retail_min_price_bdt !== ""
        ? Math.round(parseFloat(row.retail_min_price_bdt))
        : Math.round(rMinUsd * BDT_RATE);
    const rMaxBdt =
      row.retail_max_price_bdt != null && row.retail_max_price_bdt !== ""
        ? Math.round(parseFloat(row.retail_max_price_bdt))
        : rMinBdt;

    // Wholesale 2-tier prices (Tier 1 & Tier 2)
    const wTier1Usd = parseFloat(row.wholesale_min_price) || 0;
    const wTier2Usd = parseFloat(row.wholesale_max_price) || 0;
    const wTier1Bdt =
      row.wholesale_min_price_bdt != null && row.wholesale_min_price_bdt !== ""
        ? Math.round(parseFloat(row.wholesale_min_price_bdt))
        : Math.round(wTier1Usd * BDT_RATE);
    const wTier2Bdt =
      row.wholesale_max_price_bdt != null && row.wholesale_max_price_bdt !== ""
        ? Math.round(parseFloat(row.wholesale_max_price_bdt))
        : Math.round(wTier2Usd * BDT_RATE);

    return {
      ...row,
      // Retail Commission Rates (8% Platform + 7% Affiliate = 15%)
      platform_commission_rate: rPlatRate,
      affiliate_commission_rate: rAffRate,
      total_commission_rate: rTotalRate,

      // Wholesale Commission Rates (5% Platform + 2% Affiliate = 7%)
      wholesale_platform_commission_rate: wPlatRate,
      wholesale_affiliate_commission_rate: wAffRate,
      wholesale_total_commission_rate: wTotalRate,

      // Retail Pricing & Earnings
      price: rMinUsd,
      price_bdt: rMinBdt,
      free_shipping: true,
      retail_min_price: rMinUsd,
      retail_max_price: rMaxUsd,
      retail_min_price_bdt: rMinBdt,
      retail_max_price_bdt: rMaxBdt,
      retail_range_usd: `$${rMinUsd.toFixed(2)} (FREE SHIPPING)`,
      retail_range_bdt: `৳${rMinBdt.toLocaleString("en-US")} (FREE SHIPPING)`,
      seller_net_retail_usd: `$${(rMinUsd * retailNetMultiplier).toFixed(2)}`,
      seller_net_retail_bdt: `৳${Math.round(rMinBdt * retailNetMultiplier).toLocaleString("en-US")}`,
      affiliate_earn_retail_usd: `$${(rMinUsd * (rAffRate / 100)).toFixed(2)}`,
      affiliate_earn_retail_bdt: `৳${Math.round(rMinBdt * (rAffRate / 100)).toLocaleString("en-US")}`,
      platform_earn_retail_usd: `$${(rMinUsd * (rPlatRate / 100)).toFixed(2)}`,
      platform_earn_retail_bdt: `৳${Math.round(rMinBdt * (rPlatRate / 100)).toLocaleString("en-US")}`,

      // Wholesale Pricing & Earnings (5% Platform + 2% Affiliate)
      wholesale_min_price: wTier1Usd,
      wholesale_max_price: wTier2Usd,
      wholesale_min_price_bdt: wTier1Bdt,
      wholesale_max_price_bdt: wTier2Bdt,
      wholesale_tier1_usd: wTier1Usd,
      wholesale_tier2_usd: wTier2Usd,
      wholesale_tier1_bdt: wTier1Bdt,
      wholesale_tier2_bdt: wTier2Bdt,
      wholesale_range_usd: formatTierPair(wTier1Usd, wTier2Usd, "$", false),
      wholesale_range_bdt: formatTierPair(wTier1Bdt, wTier2Bdt, "৳", true),
      seller_net_wholesale_usd: formatTierPair(wTier1Usd * wholesaleNetMultiplier, wTier2Usd * wholesaleNetMultiplier, "$", false),
      seller_net_wholesale_bdt: formatTierPair(wTier1Bdt * wholesaleNetMultiplier, wTier2Bdt * wholesaleNetMultiplier, "৳", true),
      affiliate_earn_wholesale_usd: formatTierPair(wTier1Usd * (wAffRate / 100), wTier2Usd * (wAffRate / 100), "$", false),
      affiliate_earn_wholesale_bdt: formatTierPair(wTier1Bdt * (wAffRate / 100), wTier2Bdt * (wAffRate / 100), "৳", true),
      platform_earn_wholesale_usd: formatTierPair(wTier1Usd * (wPlatRate / 100), wTier2Usd * (wPlatRate / 100), "$", false),
      platform_earn_wholesale_bdt: formatTierPair(wTier1Bdt * (wPlatRate / 100), wTier2Bdt * (wPlatRate / 100), "৳", true),
      bdt_rate: BDT_RATE,
    };
  }

  try {
    const url = new URL(request.url);

    if (request.method === "GET") {
      const productCode = url.searchParams.get("code") || url.searchParams.get("id");
      const sku = url.searchParams.get("sku");
      const sellerId = url.searchParams.get("seller_id");
      const mode = url.searchParams.get("mode");
      const category = url.searchParams.get("category");

      let query = "SELECT * FROM products";
      const params = [];
      const conditions = [];

      if (productCode) {
        conditions.push("(product_code = ? OR id = ? OR UPPER(TRIM(sku)) = UPPER(TRIM(?)))");
        params.push(productCode.trim(), productCode.trim(), productCode.trim());
      }
      if (sku) {
        conditions.push("UPPER(TRIM(sku)) = UPPER(TRIM(?))");
        params.push(sku.trim());
      }
      if (sellerId) {
        conditions.push("seller_id = ?");
        params.push(sellerId.trim());
      }
      if (category && category.toLowerCase() !== "all") {
        conditions.push("LOWER(TRIM(category)) = LOWER(TRIM(?))");
        params.push(category.trim());
      }
      if (mode && mode.toLowerCase() !== "all") {
        const cleanMode = mode.toLowerCase().trim();
        if (cleanMode === "wholesale" || cleanMode === "retail") {
          conditions.push("(LOWER(upload_mode) = ? OR LOWER(upload_mode) = 'both' OR upload_mode IS NULL OR upload_mode = '')");
          params.push(cleanMode);
        } else {
          conditions.push("LOWER(upload_mode) = ?");
          params.push(cleanMode);
        }
      }

      if (conditions.length > 0) query += " WHERE " + conditions.join(" AND ");
      query += " ORDER BY created_at DESC";

      const { results } = await db.prepare(query).bind(...params).all();
      const data = (results || []).map(enrichProductData);
      return json({
        success: true,
        data,
        bdt_rate: BDT_RATE,
        platform_commission_rate: RETAIL_PLATFORM_FEE_RATE,
        affiliate_commission_rate: RETAIL_AFFILIATE_FEE_RATE,
        total_commission_rate: RETAIL_TOTAL_COMMISSION_RATE,
        wholesale_platform_commission_rate: WHOLESALE_PLATFORM_FEE_RATE,
        wholesale_affiliate_commission_rate: WHOLESALE_AFFILIATE_FEE_RATE,
        wholesale_total_commission_rate: WHOLESALE_TOTAL_COMMISSION_RATE,
      });
    }

    if (request.method === "POST") {
      const body = await request.json();

      if (!body.sku || String(body.sku).trim().length < 3) {
        return json({ success: false, error: "SKU is required (min 3 chars)." }, 400);
      }
      if (!body.title) {
        return json({ success: false, error: "Title is required." }, 400);
      }

      if (body.seller_id) {
        const countRow = await db
          .prepare("SELECT COUNT(*) as total FROM products WHERE seller_id = ?")
          .bind(body.seller_id)
          .first();
        if ((countRow?.total || 0) >= MAX_PRODUCTS_PER_SELLER) {
          return json({ success: false, error: `Maximum ${MAX_PRODUCTS_PER_SELLER} products allowed per seller.` }, 403);
        }
      }

      const cleanSku = String(body.sku).trim().toUpperCase();
      const existing = await db
        .prepare("SELECT id FROM products WHERE UPPER(TRIM(sku)) = ?")
        .bind(cleanSku)
        .first();
      if (existing) {
        return json({ success: false, error: "SKU already exists. Use a unique SKU." }, 409);
      }

      const rPrice = parseFloat(body.retail_min_price ?? body.price) || 0;
      const rMax = parseFloat(body.retail_max_price) > 0 ? parseFloat(body.retail_max_price) : rPrice;
      const wTier1 = parseFloat(body.wholesale_min_price) || 0;
      const wTier2 = parseFloat(body.wholesale_max_price) || 0;

      const rMinBdt = body.retail_min_price_bdt != null ? Math.round(parseFloat(body.retail_min_price_bdt)) : Math.round(rPrice * BDT_RATE);
      const rMaxBdt = body.retail_max_price_bdt != null ? Math.round(parseFloat(body.retail_max_price_bdt)) : rMinBdt;
      const wTier1Bdt = body.wholesale_min_price_bdt != null ? Math.round(parseFloat(body.wholesale_min_price_bdt)) : Math.round(wTier1 * BDT_RATE);
      const wTier2Bdt = body.wholesale_max_price_bdt != null ? Math.round(parseFloat(body.wholesale_max_price_bdt)) : Math.round(wTier2 * BDT_RATE);

      const insertQuery = `
        INSERT INTO products (
          seller_id, seller_email, product_code, sku, title, upload_mode, category,
          retail_min_price, retail_max_price, retail_min_price_bdt, retail_max_price_bdt,
          wholesale_min_price, wholesale_max_price, wholesale_min_price_bdt, wholesale_max_price_bdt,
          platform_commission_rate, affiliate_commission_rate,
          wholesale_platform_commission_rate, wholesale_affiliate_commission_rate,
          total_commission_rate,
          stock, moq, discount_rate, image_url, images_json, variants_sku_json,
          video_url, youtube_video, youtube_live, facebook_live,
          target_country, allow_custom_note, chat_with_seller, description, like_count, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, datetime('now'))
      `;

      const result = await db
        .prepare(insertQuery)
        .bind(
          body.seller_id || null,
          body.seller_email || null,
          body.product_code || cleanSku,
          cleanSku,
          body.title.trim(),
          body.upload_mode || "both",
          body.category || null,
          rPrice,
          rMax,
          rMinBdt,
          rMaxBdt,
          wTier1,
          wTier2,
          wTier1Bdt,
          wTier2Bdt,
          RETAIL_PLATFORM_FEE_RATE,
          RETAIL_AFFILIATE_FEE_RATE,
          WHOLESALE_PLATFORM_FEE_RATE,
          WHOLESALE_AFFILIATE_FEE_RATE,
          RETAIL_TOTAL_COMMISSION_RATE,
          parseInt(body.stock) || 0,
          parseInt(body.moq) || 1,
          body.discount_rate ?? "0",
          body.image_url || null,
          body.images_json ? (typeof body.images_json === "string" ? body.images_json : JSON.stringify(body.images_json)) : null,
          body.variants_sku_json ? (typeof body.variants_sku_json === "string" ? body.variants_sku_json : JSON.stringify(body.variants_sku_json)) : null,
          body.video_url || null,
          body.youtube_video || null,
          body.youtube_live || null,
          body.facebook_live || null,
          body.target_country || "bd",
          body.allow_custom_note !== undefined ? (body.allow_custom_note ? 1 : 0) : 1,
          body.chat_with_seller !== undefined ? (body.chat_with_seller ? 1 : 0) : 1,
          body.description || null
        )
        .run();

      return json({
        success: true,
        message: "Product uploaded successfully!",
        id: result.meta?.last_row_id ?? null,
        sku: cleanSku,
        platform_commission_rate: RETAIL_PLATFORM_FEE_RATE,
        affiliate_commission_rate: RETAIL_AFFILIATE_FEE_RATE,
        total_commission_rate: RETAIL_TOTAL_COMMISSION_RATE,
        wholesale_platform_commission_rate: WHOLESALE_PLATFORM_FEE_RATE,
        wholesale_affiliate_commission_rate: WHOLESALE_AFFILIATE_FEE_RATE,
        wholesale_total_commission_rate: WHOLESALE_TOTAL_COMMISSION_RATE,
        bdt_rate: BDT_RATE,
      });
    }

    if (request.method === "PUT") {
      const body = await request.json();
      const targetId = body.id || url.searchParams.get("id") || body.product_code || body.sku;
      if (!targetId) return json({ success: false, error: "Product ID / SKU is required." }, 400);

      const target = await db
        .prepare("SELECT id, sku, like_count FROM products WHERE id = ? OR product_code = ? OR UPPER(TRIM(sku)) = UPPER(TRIM(?)) LIMIT 1")
        .bind(targetId, targetId, targetId)
        .first();
      if (!target) return json({ success: false, error: "Product not found." }, 404);

      if (body.increment_view) {
        const nextViews = (parseInt(target.like_count, 10) || 0) + 1;
        await db.prepare("UPDATE products SET like_count = ? WHERE id = ?").bind(nextViews, target.id).run();
        return json({ success: true, message: "View recorded", views: nextViews });
      }

      if (body.sku) {
        const newSku = String(body.sku).trim().toUpperCase();
        const dup = await db
          .prepare("SELECT id FROM products WHERE UPPER(TRIM(sku)) = ? AND id != ?")
          .bind(newSku, target.id)
          .first();
        if (dup) return json({ success: false, error: "SKU already exists." }, 409);
      }

      const allowedFields = [
        "sku", "title", "upload_mode", "category", "seller_email",
        "retail_min_price", "retail_max_price", "retail_min_price_bdt", "retail_max_price_bdt",
        "wholesale_min_price", "wholesale_max_price", "wholesale_min_price_bdt", "wholesale_max_price_bdt",
        "wholesale_platform_commission_rate", "wholesale_affiliate_commission_rate",
        "platform_commission_rate", "affiliate_commission_rate", "total_commission_rate",
        "stock", "moq", "discount_rate", "image_url", "images_json", "variants_sku_json",
        "video_url", "youtube_video", "youtube_live", "facebook_live",
        "target_country", "allow_custom_note", "chat_with_seller", "description",
      ];

      const setParts = [];
      const values = [];

      for (const field of allowedFields) {
        if (body[field] === undefined) continue;
        let val = body[field];
        if (field === "sku" && val !== null) val = String(val).trim().toUpperCase();
        if ((field === "images_json" || field === "variants_sku_json") && val !== null && typeof val !== "string") {
          val = JSON.stringify(val);
        }
        if (field === "allow_custom_note" || field === "chat_with_seller") val = val ? 1 : 0;
        setParts.push(`${field} = ?`);
        values.push(val);
      }

      if (setParts.length === 0) return json({ success: false, error: "No fields to update." }, 400);
      values.push(target.id);

      const result = await db
        .prepare(`UPDATE products SET ${setParts.join(", ")} WHERE id = ?`)
        .bind(...values)
        .run();

      return json({
        success: true,
        message: "Product updated successfully!",
        changes: result.meta?.changes ?? 0,
      });
    }

    if (request.method === "DELETE") {
      const deleteId = url.searchParams.get("id") || url.searchParams.get("sku") || url.pathname.split("/").pop();
      if (!deleteId || deleteId === "products") {
        return json({ success: false, error: "Valid Product ID / SKU is required." }, 400);
      }

      const result = await db
        .prepare("DELETE FROM products WHERE id = ? OR product_code = ? OR UPPER(TRIM(sku)) = UPPER(TRIM(?))")
        .bind(deleteId, deleteId, deleteId)
        .run();

      return json({
        success: true,
        message: "Product deleted successfully!",
        changes: result.meta?.changes ?? 0,
      });
    }

    return json({ success: false, error: "Method not allowed." }, 405);
  } catch (err) {
    return json({ success: false, error: err.message }, 500);
  }
}
