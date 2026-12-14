for (const col of [
    "videos_json TEXT",
    "wholesale_tier2_qty INTEGER DEFAULT 300",
    "retail_qty INTEGER DEFAULT 1",
    "brand_name TEXT",
    "seller_logo TEXT",
    "view_count INTEGER DEFAULT 0",
    "wholesale_free_shipping INTEGER DEFAULT 1",
    "youtube_url TEXT",
    "youtube_shorts_url TEXT",
    "youtube_embed_url TEXT",
    "youtube_embed_html TEXT",
    "youtube_video_type TEXT",
    "youtube_source_type TEXT",
    "currency TEXT DEFAULT 'USD'",
    "item_type TEXT"
  ]) {
    try {
      await db.prepare(`ALTER TABLE products ADD COLUMN ${col}`).run();
    } catch (_) {}
  }

  const BDT_RATE = parseFloat(env.BDT_RATE || "120");
  const MAX_PRODUCTS_PER_SELLER = 60;
  const PLATFORM_FEE_RATE = 8;
// ... existing code ...
    pushClean(row.video_url);
    pushClean(row.youtube_url);
    pushClean(row.youtube_shorts_url);
    pushClean(row.youtube_video);
    if (row.videos_json) {
// ... existing code ...
    const tier1Qty = parseInt(row.moq) || 100;
    const tier2Qty = parseInt(row.wholesale_tier2_qty) || 300;
    const retailQty = parseInt(row.retail_qty) || 1;
    const videosList = extractAllVideos(row);
    const resolvedYoutubeUrl = String(
      row.youtube_url || row.youtube_shorts_url || row.youtube_video || ""
    ).trim() || null;
    const isMakerItem =
      String(row.upload_mode || "").toLowerCase() === "maker" ||
      String(row.currency || "").toUpperCase() === "BDT" ||
      ["element", "tools", "machine"].includes(String(row.category || "").toLowerCase());

    const makerTier1Qty = retailQty;
    const makerTier1Bdt = rMinBdt;
    const makerTier2Qty = tier1Qty;
    const makerTier2Bdt = wMinBdt;
    const makerTier3Qty = tier2Qty;
    const makerTier3Bdt = wMaxBdt;

    return {
      ...row,
      is_maker_item: isMakerItem,
      video_url: videosList[0] || resolvedYoutubeUrl || row.video_url || null,
      youtube_url: resolvedYoutubeUrl,
      youtube_shorts_url: row.youtube_shorts_url || (row.youtube_video_type === "shorts" ? resolvedYoutubeUrl : null),
      youtube_embed_url: row.youtube_embed_url || null,
      youtube_embed_html: row.youtube_embed_html || null,
      youtube_video_type: row.youtube_video_type || null,
      youtube_source_type: row.youtube_source_type || null,
      platform_commission_rate: platRate,
      affiliate_commission_rate: affRate,
      total_commission_rate: totalRate,

      // Retail fields
      retail_qty: retailQty,
      retail_min_price: rMinUsd,
      retail_max_price: rMaxUsd,
      retail_price_bdt: rMinBdt,
      retail_min_price_bdt: rMinBdt,
      retail_max_price_bdt: rMaxBdt,
      retail_range_usd: formatRange(rMinUsd, rMaxUsd, "$", false),
      retail_range_bdt: formatRange(rMinBdt, rMaxBdt, "৳", true),
      seller_net_retail_usd: formatRange(rMinUsd * netMultiplier, rMaxUsd * netMultiplier, "$", false),
      seller_net_retail_bdt: formatRange(rMinBdt * netMultiplier, rMaxBdt * netMultiplier, "৳", true),
      affiliate_earn_retail_usd: formatRange(rMinUsd * affMultiplier, rMaxUsd * affMultiplier, "$", false),
      affiliate_earn_retail_bdt: formatRange(rMinBdt * affMultiplier, rMaxBdt * affMultiplier, "৳", true),
      platform_earn_retail_usd: formatRange(rMinUsd * platMultiplier, rMaxUsd * platMultiplier, "$", false),
      platform_earn_retail_bdt: formatRange(rMinBdt * platMultiplier, rMaxBdt * platMultiplier, "৳", true),

      // Wholesale fields + Sample Price with Free Shipping
      moq: tier1Qty,
      wholesale_tier2_qty: tier2Qty,
      wholesale_sample_price: rMinUsd,
      wholesale_sample_price_bdt: rMinBdt,
      wholesale_sample_label: `$${rMinUsd.toFixed(2)} (FREE SHIPPING)`,
      wholesale_free_shipping: true,
      wholesale_min_price: wMinUsd,
      wholesale_max_price: wMaxUsd,
      wholesale_min_price_bdt: wMinBdt,
      wholesale_max_price_bdt: wMaxBdt,
      wholesale_range_usd: formatRange(wMinUsd, wMaxUsd || wMinUsd, "$", false),
      wholesale_range_bdt: formatRange(wMinBdt, wMaxBdt || wMinBdt, "৳", true),
      seller_net_wholesale_usd: formatRange(wMinUsd * wholesaleNetMultiplier, (wMaxUsd || wMinUsd) * wholesaleNetMultiplier, "$", false),
      seller_net_wholesale_bdt: formatRange(wMinBdt * wholesaleNetMultiplier, (wMaxBdt || wMinBdt) * wholesaleNetMultiplier, "৳", true),

      // Maker BDT 3-tier pricing summary
      maker_tier1_qty: makerTier1Qty,
      maker_tier1_price_bdt: makerTier1Bdt,
      maker_tier2_qty: makerTier2Qty,
      maker_tier2_price_bdt: makerTier2Bdt,
      maker_tier3_qty: makerTier3Qty,
      maker_tier3_price_bdt: makerTier3Bdt,
      maker_tiers: [
        { tier: 1, qty: makerTier1Qty, price_bdt: makerTier1Bdt },
        { tier: 2, qty: makerTier2Qty, price_bdt: makerTier2Bdt },
        { tier: 3, qty: makerTier3Qty, price_bdt: makerTier3Bdt }
      ],
      wholesale_tiers: [
        { label: "Sample", qty: 1, price_usd: rMinUsd, price_bdt: rMinBdt, free_shipping: true },
        { label: `${tier1Qty}+`, qty: tier1Qty, price_usd: wMinUsd, price_bdt: wMinBdt, free_shipping: false },
        { label: `${tier2Qty}+`, qty: tier2Qty, price_usd: wMaxUsd, price_bdt: wMaxBdt, free_shipping: false }
      ],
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
      if (sellerId && sellerId.trim().toUpperCase() !== "ADMIN-UNLIMITED" && sellerId.trim().toUpperCase() !== "ALL") {
        conditions.push("(seller_id = ? OR LOWER(TRIM(upload_mode)) = 'maker')");
        params.push(sellerId.trim());
      }
      if (category && category.toLowerCase() !== "all") {
        conditions.push("LOWER(TRIM(category)) = LOWER(TRIM(?))");
        params.push(category.trim());
      }
      if (mode && mode.toLowerCase() !== "all") {
        const cleanMode = mode.toLowerCase().trim();
        if (cleanMode === "wholesale" || cleanMode === "retail") {
          conditions.push("(LOWER(TRIM(upload_mode)) = ? OR LOWER(TRIM(upload_mode)) = 'both' OR upload_mode IS NULL OR TRIM(upload_mode) = '')");
          params.push(cleanMode);
        } else {
          conditions.push("LOWER(TRIM(upload_mode)) = ?");
          params.push(cleanMode);
        }
      }

      if (conditions.length > 0) query += " WHERE " + conditions.join(" AND ");
      query += " ORDER BY id DESC, created_at DESC";

      const { results } = await db.prepare(query).bind(...params).all();
      const data = [];
      for (const row of results || []) {
        const enriched = enrichProductData(row);
        const vids = enriched.videos_list || [];
        if (vids.length > 1 && !productCode && !sku && !sellerId) {
          vids.forEach((vUrl, vIdx) => {
            data.push({
              ...enriched,
      if (body.seller_id && !body.admin_unlimited && String(body.seller_id).toUpperCase() !== "ADMIN-UNLIMITED") {
        const countRow = await db
          .prepare("SELECT COUNT(*) as total FROM products WHERE seller_id = ?")
          .bind(body.seller_id)
          .first();
        if ((countRow?.total || 0) >= MAX_PRODUCTS_PER_SELLER) {
          return json({ success: false, error: `Maximum ${MAX_PRODUCTS_PER_SELLER} products allowed per seller.` }, 403);
        }
      }

      const cleanSku = String(body.sku).trim().toUpperCase();
// ... existing code ...
      // Exact Retail & Wholesale Price Parsing (supports both USD and direct BDT Maker tiers)
      const rMin = Number(parseFloat(body.retail_min_price) || 0);
      const rMax = Number(parseFloat(body.retail_max_price) || rMin);
      const wMin = Number(parseFloat(body.wholesale_min_price) || 0);
      const wMax = Number(parseFloat(body.wholesale_max_price) || 0);

      const rawRetailBdtInput =
        body.retail_price_bdt !== undefined && body.retail_price_bdt !== null && body.retail_price_bdt !== ""
          ? body.retail_price_bdt
          : body.retail_min_price_bdt;

      const rMinBdt = rawRetailBdtInput != null && rawRetailBdtInput !== "" && Number(rawRetailBdtInput) > 0
        ? Math.round(parseFloat(rawRetailBdtInput))
        : Math.round(rMin * BDT_RATE);
      const rMaxBdt = body.retail_max_price_bdt != null && body.retail_max_price_bdt !== "" && Number(body.retail_max_price_bdt) > 0
        ? Math.round(parseFloat(body.retail_max_price_bdt))
        : rMinBdt;
      const wMinBdt = body.wholesale_min_price_bdt != null && body.wholesale_min_price_bdt !== "" && Number(body.wholesale_min_price_bdt) > 0
        ? Math.round(parseFloat(body.wholesale_min_price_bdt))
        : Math.round(wMin * BDT_RATE);
      const wMaxBdt = body.wholesale_max_price_bdt != null && body.wholesale_max_price_bdt !== "" && Number(body.wholesale_max_price_bdt) > 0
        ? Math.round(parseFloat(body.wholesale_max_price_bdt))
        : Math.round(wMax * BDT_RATE);

      const videosArr = Array.isArray(body.videos_json)
        ? body.videos_json
        : typeof body.videos_json === "string" && body.videos_json.trim()
        ? JSON.parse(body.videos_json)
        : body.video_url
        ? [body.video_url]
        : [];
      const firstVideoUrl = typeof videosArr[0] === "string" ? videosArr[0] : videosArr[0]?.url;
      const resolvedYtLink = body.youtube_url || body.youtube_shorts_url || body.youtube_video || null;
      const primaryVideo = body.video_url || firstVideoUrl || resolvedYtLink || body.youtube_embed_html || null;

      const insertQuery = `
        INSERT INTO products (
          seller_id, seller_email, brand_name, seller_logo, product_code, sku, title, upload_mode, category, item_type, currency,
          retail_qty, retail_min_price, retail_max_price, retail_min_price_bdt, retail_max_price_bdt,
          wholesale_min_price, wholesale_max_price, wholesale_min_price_bdt, wholesale_max_price_bdt,
          platform_commission_rate, affiliate_commission_rate, total_commission_rate,
          stock, moq, wholesale_tier2_qty, discount_rate, image_url, images_json, variants_sku_json,
          video_url, videos_json, youtube_url, youtube_shorts_url, youtube_embed_url, youtube_embed_html,
          youtube_video_type, youtube_source_type, youtube_video, youtube_live, facebook_live,
          target_country, allow_custom_note, chat_with_seller, description, like_count, view_count, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, datetime('now'))
      `;

      const result = await db
        .prepare(insertQuery)
        .bind(
          body.seller_id || null,
          body.seller_email || null,
          body.brand_name || null,
          body.seller_logo || null,
          body.product_code || cleanSku,
          cleanSku,
          body.title.trim().slice(0, 250),
          (body.upload_mode || "both").toLowerCase().trim(),
          body.category || null,
          body.item_type || null,
          body.currency || "USD",
          parseInt(body.retail_qty) || 1,
          rMin,
          rMax,
          rMinBdt,
          rMaxBdt,
          wMin,
          wMax,
          wMinBdt,
          wMaxBdt,
          PLATFORM_FEE_RATE,
          AFFILIATE_FEE_RATE,
          TOTAL_COMMISSION_RATE,
          parseInt(body.stock) || 0,
          parseInt(body.moq) || 100,
          parseInt(body.wholesale_tier2_qty) || 300,
          body.discount_rate ?? "0",
          body.image_url || null,
          body.images_json ? (typeof body.images_json === "string" ? body.images_json : JSON.stringify(body.images_json)) : null,
          body.variants_sku_json ? (typeof body.variants_sku_json === "string" ? body.variants_sku_json : JSON.stringify(body.variants_sku_json)) : null,
          primaryVideo,
          videosArr.length ? JSON.stringify(videosArr) : null,
          resolvedYtLink,
          body.youtube_shorts_url || null,
          body.youtube_embed_url || null,
          body.youtube_embed_html || null,
          body.youtube_video_type || null,
          body.youtube_source_type || null,
          resolvedYtLink,
          body.youtube_live || null,
          body.facebook_live || null,
          body.target_country || "bd",
          body.allow_custom_note !== undefined ? (body.allow_custom_note ? 1 : 0) : 1,
          body.chat_with_seller !== undefined ? (body.chat_with_seller ? 1 : 0) : 1,
          body.description || null
        )
        .run();
// ... existing code ...
      // Direct numeric conversion for Retail & Wholesale prices (preserves explicit BDT values when USD is 0)
      if (body.retail_min_price !== undefined) {
        const rVal = Number(parseFloat(body.retail_min_price) || 0);
        body.retail_min_price = rVal;
        body.retail_max_price = rVal;
        if (rVal > 0 || body.retail_min_price_bdt === undefined) {
          body.retail_min_price_bdt = Math.round(rVal * BDT_RATE);
          body.retail_max_price_bdt = Math.round(rVal * BDT_RATE);
        }
      }
      if (body.wholesale_min_price !== undefined) {
        const w1Val = Number(parseFloat(body.wholesale_min_price) || 0);
        body.wholesale_min_price = w1Val;
        if (w1Val > 0 || body.wholesale_min_price_bdt === undefined) {
          body.wholesale_min_price_bdt = Math.round(w1Val * BDT_RATE);
        }
      }
      if (body.wholesale_max_price !== undefined) {
        const w2Val = Number(parseFloat(body.wholesale_max_price) || 0);
        body.wholesale_max_price = w2Val;
        if (w2Val > 0 || body.wholesale_max_price_bdt === undefined) {
          body.wholesale_max_price_bdt = Math.round(w2Val * BDT_RATE);
        }
      }

      const allowedFields = [
        "sku", "title", "upload_mode", "category", "item_type", "currency", "retail_qty",
        "seller_email", "brand_name", "seller_logo",
        "retail_min_price", "retail_max_price", "retail_min_price_bdt", "retail_max_price_bdt",
        "wholesale_min_price", "wholesale_max_price", "wholesale_min_price_bdt", "wholesale_max_price_bdt",
        "stock", "moq", "wholesale_tier2_qty", "discount_rate", "image_url", "images_json", "variants_sku_json",
        "video_url", "videos_json", "youtube_url", "youtube_shorts_url", "youtube_embed_url", "youtube_embed_html",
        "youtube_video_type", "youtube_source_type", "youtube_video", "youtube_live", "facebook_live",
        "target_country", "allow_custom_note", "chat_with_seller", "description",
      ];

      const setParts = [];
      const values = [];

      for (const field of allowedFields) {
        if (body[field] === undefined) continue;
        let val = body[field];
        if (field === "sku" && val !== null) val = String(val).trim().toUpperCase();
        if (field === "upload_mode" && val !== null) val = String(val).trim().toLowerCase();
        if (field === "title" && val !== null) val = String(val).trim().slice(0, 250);
        if ((field === "images_json" || field === "videos_json" || field === "variants_sku_json") && val !== null && typeof val !== "string") {
          val = JSON.stringify(val);
        }
        if (field === "allow_custom_note" || field === "chat_with_seller") val = val ? 1 : 0;
        if (field === "stock" || field === "moq" || field === "wholesale_tier2_qty" || field === "retail_qty") val = parseInt(val) || 0;
        setParts.push(`${field} = ?`);
        values.push(val);
      }
