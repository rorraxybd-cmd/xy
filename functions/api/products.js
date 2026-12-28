export async function onRequest(context) {
  const { request, env } = context;

  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    "Pragma": "no-cache",
    "Expires": "0",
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

  // Ensure all required & new columns exist safely in D1
  for (const col of [
    "sub_category TEXT",
    "currency TEXT DEFAULT 'BDT'",
    "videos_json TEXT",
    "wholesale_tier2_qty INTEGER DEFAULT 300",
    "brand_name TEXT",
    "seller_logo TEXT",
    "view_count INTEGER DEFAULT 0",
    "wholesale_free_shipping INTEGER DEFAULT 1",
    "youtube_video TEXT",
    "youtube_live TEXT",
    "facebook_live TEXT",
    "chat_with_seller INTEGER DEFAULT 1",
    "made_to_order INTEGER DEFAULT 1",
    "platform_retail_fee_percent REAL DEFAULT 7",
    "platform_wholesale_fee_percent REAL DEFAULT 2",
    "retail_affiliate_percent REAL DEFAULT 3",
    "wholesale_affiliate_percent REAL DEFAULT 1"
  ]) {
    try {
      await db.prepare(`ALTER TABLE products ADD COLUMN ${col}`).run();
    } catch (_) {}
  }

  const MAX_PRODUCTS_PER_SELLER = 50;
  const PLATFORM_RETAIL_FEE_RATE = 7;     // Fixed 7% platform fee on Retail
  const PLATFORM_WHOLESALE_FEE_RATE = 2;  // Fixed 2% platform fee on Wholesale
  const MIN_RETAIL_AFFILIATE_RATE = 3;    // Minimum 3% seller affiliate commission on Retail
  const MIN_WHOLESALE_AFFILIATE_RATE = 1; // Minimum 1% seller affiliate commission on Wholesale

  function formatBdtRange(min, max) {
    const minVal = Math.round(Number(min) || 0);
    const maxVal = Math.round(Number(max) || 0);
    const fmt = (n) => n.toLocaleString("en-US");
    if (minVal <= 0 && maxVal <= 0) return "৳0";
    if (maxVal === minVal || maxVal === 0) return `৳${fmt(minVal)}`;
    const low = Math.min(minVal, maxVal);
    const high = Math.max(minVal, maxVal);
    return `৳${fmt(low)} – ৳${fmt(high)}`;
  }

  function extractAllVideos(row) {
    const list = [];
    const pushClean = (val) => {
      const s = String(val || "").trim();
      if (s && /^https?:\/\//i.test(s) && !list.includes(s)) list.push(s);
    };
    pushClean(row.video_url);
    pushClean(row.youtube_video);
    if (row.videos_json) {
      try {
        const parsed = typeof row.videos_json === "string" ? JSON.parse(row.videos_json) : row.videos_json;
        if (Array.isArray(parsed)) {
          parsed.forEach((item) => {
            if (typeof item === "string") pushClean(item);
            else if (item && item.url) pushClean(item.url);
          });
        }
      } catch (_) {}
    }
    return list;
  }

  function enrichProductData(row) {
    if (!row || typeof row !== "object") return row;

    const platRetailRate = PLATFORM_RETAIL_FEE_RATE;
    const platWholesaleRate = PLATFORM_WHOLESALE_FEE_RATE;

    const rAffRate = Math.max(
      MIN_RETAIL_AFFILIATE_RATE,
      parseFloat(row.retail_affiliate_percent ?? row.affiliate_commission_rate ?? MIN_RETAIL_AFFILIATE_RATE) || MIN_RETAIL_AFFILIATE_RATE
    );
    const wAffRate = Math.max(
      MIN_WHOLESALE_AFFILIATE_RATE,
      parseFloat(row.wholesale_affiliate_percent ?? MIN_WHOLESALE_AFFILIATE_RATE) || MIN_WHOLESALE_AFFILIATE_RATE
    );

    const totalRetailDeductRate = platRetailRate + rAffRate;
    const totalWholesaleDeductRate = platWholesaleRate + wAffRate;

    const retailNetMultiplier = Math.max(0, (100 - totalRetailDeductRate) / 100);
    const wholesaleNetMultiplier = Math.max(0, (100 - totalWholesaleDeductRate) / 100);

    // Direct BDT (৳) Retail & Sample Price
    const rMinBdt = Math.round(
      parseFloat(row.retail_min_price_bdt ?? row.retail_min_price ?? 0) || 0
    );
    const rMaxBdt = Math.round(
      parseFloat(row.retail_max_price_bdt ?? row.retail_max_price ?? rMinBdt) || rMinBdt
    );

    // Direct BDT (৳) Wholesale Tier 1 (100+) & Tier 2 (300+)
    const wMinBdt = Math.round(
      parseFloat(row.wholesale_min_price_bdt ?? row.wholesale_min_price ?? 0) || 0
    );
    const wMaxBdt = Math.round(
      parseFloat(row.wholesale_max_price_bdt ?? row.wholesale_max_price ?? 0) || 0
    );

    const tier1Qty = parseInt(row.moq) || 100;
    const tier2Qty = parseInt(row.wholesale_tier2_qty) || 300;
    const videosList = extractAllVideos(row);

    return {
      ...row,
      currency: "BDT",
      video_url: videosList[0] || row.video_url || null,
      videos_list: videosList,

      // Commission & Fee Breakdown
      platform_retail_fee_percent: platRetailRate,
      platform_wholesale_fee_percent: platWholesaleRate,
      retail_affiliate_percent: rAffRate,
      wholesale_affiliate_percent: wAffRate,
      platform_commission_rate: platRetailRate,
      affiliate_commission_rate: rAffRate,
      total_commission_rate: totalRetailDeductRate,

      // Retail fields (BDT ৳)
      retail_min_price: rMinBdt,
      retail_max_price: rMaxBdt,
      retail_min_price_bdt: rMinBdt,
      retail_max_price_bdt: rMaxBdt,
      retail_range_bdt: formatBdtRange(rMinBdt, rMaxBdt),
      seller_net_retail_bdt: formatBdtRange(rMinBdt * retailNetMultiplier, rMaxBdt * retailNetMultiplier),
      affiliate_earn_retail_bdt: formatBdtRange(rMinBdt * (rAffRate / 100), rMaxBdt * (rAffRate / 100)),
      platform_earn_retail_bdt: formatBdtRange(rMinBdt * (platRetailRate / 100), rMaxBdt * (platRetailRate / 100)),

      // Wholesale fields + Sample Price with Free Shipping (BDT ৳)
      moq: tier1Qty,
      wholesale_tier2_qty: tier2Qty,
      wholesale_sample_price: rMinBdt,
      wholesale_sample_price_bdt: rMinBdt,
      wholesale_sample_label: `৳${rMinBdt.toLocaleString("en-US")} (FREE SHIPPING)`,
      wholesale_free_shipping: true,
      wholesale_min_price: wMinBdt,
      wholesale_max_price: wMaxBdt,
      wholesale_min_price_bdt: wMinBdt,
      wholesale_max_price_bdt: wMaxBdt,
      wholesale_range_bdt: formatBdtRange(wMinBdt, wMaxBdt || wMinBdt),
      seller_net_wholesale_bdt: formatBdtRange(wMinBdt * wholesaleNetMultiplier, (wMaxBdt || wMinBdt) * wholesaleNetMultiplier),
      affiliate_earn_wholesale_bdt: formatBdtRange(wMinBdt * (wAffRate / 100), (wMaxBdt || wMinBdt) * (wAffRate / 100)),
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
      const subCategory = url.searchParams.get("sub_category");

      let query = "SELECT * FROM products";
      const params = [];
      const conditions = [];

      if (productCode) {
        conditions.push("(product_code = ? OR CAST(id AS TEXT) = ? OR UPPER(TRIM(sku)) = UPPER(TRIM(?)))");
        params.push(productCode.trim(), productCode.trim(), productCode.trim());
      }
      if (sku) {
        conditions.push("UPPER(TRIM(sku)) = UPPER(TRIM(?))");
        params.push(sku.trim());
      }
      if (sellerId) {
        conditions.push("(TRIM(seller_id) = ? OR LOWER(TRIM(seller_email)) = LOWER(TRIM(?)))");
        params.push(sellerId.trim(), sellerId.trim());
      }
      if (category && category.toLowerCase() !== "all") {
        conditions.push("LOWER(TRIM(category)) = LOWER(TRIM(?))");
        params.push(category.trim());
      }
      if (subCategory && subCategory.toLowerCase() !== "all") {
        conditions.push("LOWER(TRIM(sub_category)) = LOWER(TRIM(?))");
        params.push(subCategory.trim());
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
              id: vIdx === 0 ? enriched.id : `${enriched.id}_v${vIdx + 1}`,
              parent_product_id: enriched.id,
              video_url: vUrl,
            });
          });
        } else {
          data.push(enriched);
        }
      }

      return json({
        success: true,
        data,
        currency: "BDT",
        platform_retail_fee_percent: PLATFORM_RETAIL_FEE_RATE,
        platform_wholesale_fee_percent: PLATFORM_WHOLESALE_FEE_RATE,
        min_retail_affiliate_percent: MIN_RETAIL_AFFILIATE_RATE,
        min_wholesale_affiliate_percent: MIN_WHOLESALE_AFFILIATE_RATE,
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

      // Direct BDT (৳) Retail & Wholesale Price Parsing
      const rMinBdt = Math.round(Math.max(0, parseFloat(body.retail_min_price_bdt ?? body.retail_min_price ?? 0) || 0));
      const rMaxBdt = Math.round(Math.max(0, parseFloat(body.retail_max_price_bdt ?? body.retail_max_price ?? rMinBdt) || rMinBdt));
      const wMinBdt = Math.round(Math.max(0, parseFloat(body.wholesale_min_price_bdt ?? body.wholesale_min_price ?? 0) || 0));
      const wMaxBdt = Math.round(Math.max(0, parseFloat(body.wholesale_max_price_bdt ?? body.wholesale_max_price ?? 0) || 0));

      // Affiliate Commission Validation (Min 3% Retail, Min 1% Wholesale)
      let retailAff = parseFloat(body.retail_affiliate_percent);
      if (isNaN(retailAff) || retailAff < MIN_RETAIL_AFFILIATE_RATE) retailAff = MIN_RETAIL_AFFILIATE_RATE;
      if (retailAff > 80) retailAff = 80;

      let wholesaleAff = parseFloat(body.wholesale_affiliate_percent);
      if (isNaN(wholesaleAff) || wholesaleAff < MIN_WHOLESALE_AFFILIATE_RATE) wholesaleAff = MIN_WHOLESALE_AFFILIATE_RATE;
      if (wholesaleAff > 80) wholesaleAff = 80;

      const totalRetailComm = PLATFORM_RETAIL_FEE_RATE + retailAff;

      const videosArr = Array.isArray(body.videos_json)
        ? body.videos_json
        : typeof body.videos_json === "string" && body.videos_json.trim()
        ? JSON.parse(body.videos_json)
        : body.video_url
        ? [body.video_url]
        : [];
      const firstVideoUrl = typeof videosArr[0] === "string" ? videosArr[0] : videosArr[0]?.url;
      const primaryVideo = body.video_url || firstVideoUrl || null;

      const insertQuery = `
        INSERT INTO products (
          seller_id, seller_email, brand_name, seller_logo, product_code, sku, title, upload_mode, category, sub_category,
          currency, retail_min_price, retail_max_price, retail_min_price_bdt, retail_max_price_bdt,
          wholesale_min_price, wholesale_max_price, wholesale_min_price_bdt, wholesale_max_price_bdt,
          platform_retail_fee_percent, platform_wholesale_fee_percent, retail_affiliate_percent, wholesale_affiliate_percent,
          platform_commission_rate, affiliate_commission_rate, total_commission_rate,
          stock, made_to_order, moq, wholesale_tier2_qty, discount_rate, image_url, images_json, variants_sku_json,
          video_url, videos_json, youtube_video, youtube_live, facebook_live,
          target_country, allow_custom_note, chat_with_seller, description, like_count, view_count, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'BDT', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, datetime('now'))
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
          (body.upload_mode || "retail").toLowerCase().trim(),
          body.category || null,
          body.sub_category || null,
          rMinBdt,
          rMaxBdt,
          rMinBdt,
          rMaxBdt,
          wMinBdt,
          wMaxBdt,
          wMinBdt,
          wMaxBdt,
          PLATFORM_RETAIL_FEE_RATE,
          PLATFORM_WHOLESALE_FEE_RATE,
          retailAff,
          wholesaleAff,
          PLATFORM_RETAIL_FEE_RATE,
          retailAff,
          totalRetailComm,
          parseInt(body.stock) || 999,
          body.made_to_order !== undefined ? (body.made_to_order ? 1 : 0) : 1,
          parseInt(body.moq) || 100,
          parseInt(body.wholesale_tier2_qty) || 300,
          body.discount_rate ?? "0",
          body.image_url || null,
          body.images_json ? (typeof body.images_json === "string" ? body.images_json : JSON.stringify(body.images_json)) : null,
          body.variants_sku_json ? (typeof body.variants_sku_json === "string" ? body.variants_sku_json : JSON.stringify(body.variants_sku_json)) : null,
          primaryVideo,
          videosArr.length ? JSON.stringify(videosArr) : null,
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
        message: "Product uploaded successfully in BDT!",
        id: result.meta?.last_row_id ?? null,
        sku: cleanSku,
        currency: "BDT",
        retail_min_price_bdt: rMinBdt,
        wholesale_min_price_bdt: wMinBdt,
        wholesale_max_price_bdt: wMaxBdt,
        retail_affiliate_percent: retailAff,
        wholesale_affiliate_percent: wholesaleAff,
      });
    }

    if (request.method === "PUT") {
      const body = await request.json();
      const rawId = String(body.parent_product_id || body.id || url.searchParams.get("id") || body.product_code || body.sku || "").replace(/_v\d+$/, "").trim();
      if (!rawId) return json({ success: false, error: "Product ID / SKU is required." }, 400);

      const target = await db
        .prepare("SELECT * FROM products WHERE CAST(id AS TEXT) = ? OR product_code = ? OR UPPER(TRIM(sku)) = UPPER(TRIM(?)) LIMIT 1")
        .bind(rawId, rawId, rawId)
        .first();
      if (!target) return json({ success: false, error: `Product not found for ID: ${rawId}` }, 404);

      if (body.increment_view) {
        await db.prepare("UPDATE products SET view_count = COALESCE(view_count, 0) + 1 WHERE id = ?").bind(target.id).run();
        return json({ success: true, message: "View counted." });
      }

      if (body.sku) {
        const newSku = String(body.sku).trim().toUpperCase();
        const dup = await db
          .prepare("SELECT id FROM products WHERE UPPER(TRIM(sku)) = ? AND id != ?")
          .bind(newSku, target.id)
          .first();
        if (dup) return json({ success: false, error: "SKU already exists." }, 409);
      }

      // Direct BDT (৳) Price Updates
      if (body.retail_min_price_bdt !== undefined || body.retail_min_price !== undefined) {
        const rVal = Math.round(Math.max(0, parseFloat(body.retail_min_price_bdt ?? body.retail_min_price) || 0));
        body.retail_min_price = rVal;
        body.retail_max_price = rVal;
        body.retail_min_price_bdt = rVal;
        body.retail_max_price_bdt = rVal;
      }
      if (body.wholesale_min_price_bdt !== undefined || body.wholesale_min_price !== undefined) {
        const w1Val = Math.round(Math.max(0, parseFloat(body.wholesale_min_price_bdt ?? body.wholesale_min_price) || 0));
        body.wholesale_min_price = w1Val;
        body.wholesale_min_price_bdt = w1Val;
      }
      if (body.wholesale_max_price_bdt !== undefined || body.wholesale_max_price !== undefined) {
        const w2Val = Math.round(Math.max(0, parseFloat(body.wholesale_max_price_bdt ?? body.wholesale_max_price) || 0));
        body.wholesale_max_price = w2Val;
        body.wholesale_max_price_bdt = w2Val;
      }

      // Enforce Platform Fees (7% Retail, 2% Wholesale) & Minimum Affiliate Commissions (3% Retail, 1% Wholesale)
      body.platform_retail_fee_percent = PLATFORM_RETAIL_FEE_RATE;
      body.platform_wholesale_fee_percent = PLATFORM_WHOLESALE_FEE_RATE;
      body.platform_commission_rate = PLATFORM_RETAIL_FEE_RATE;

      if (body.retail_affiliate_percent !== undefined) {
        let rAff = parseFloat(body.retail_affiliate_percent);
        if (isNaN(rAff) || rAff < MIN_RETAIL_AFFILIATE_RATE) rAff = MIN_RETAIL_AFFILIATE_RATE;
        if (rAff > 80) rAff = 80;
        body.retail_affiliate_percent = rAff;
        body.affiliate_commission_rate = rAff;
        body.total_commission_rate = PLATFORM_RETAIL_FEE_RATE + rAff;
      }

      if (body.wholesale_affiliate_percent !== undefined) {
        let wAff = parseFloat(body.wholesale_affiliate_percent);
        if (isNaN(wAff) || wAff < MIN_WHOLESALE_AFFILIATE_RATE) wAff = MIN_WHOLESALE_AFFILIATE_RATE;
        if (wAff > 80) wAff = 80;
        body.wholesale_affiliate_percent = wAff;
      }

      const allowedFields = [
        "sku", "title", "upload_mode", "category", "sub_category", "seller_email", "brand_name", "seller_logo",
        "retail_min_price", "retail_max_price", "retail_min_price_bdt", "retail_max_price_bdt",
        "wholesale_min_price", "wholesale_max_price", "wholesale_min_price_bdt", "wholesale_max_price_bdt",
        "platform_retail_fee_percent", "platform_wholesale_fee_percent",
        "retail_affiliate_percent", "wholesale_affiliate_percent",
        "platform_commission_rate", "affiliate_commission_rate", "total_commission_rate",
        "stock", "made_to_order", "moq", "wholesale_tier2_qty", "discount_rate",
        "image_url", "images_json", "variants_sku_json",
        "video_url", "videos_json", "youtube_video", "youtube_live", "facebook_live",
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
        if (field === "allow_custom_note" || field === "chat_with_seller" || field === "made_to_order") val = val ? 1 : 0;
        if (field === "stock" || field === "moq" || field === "wholesale_tier2_qty") val = parseInt(val) || 0;
        setParts.push(`${field} = ?`);
        values.push(val);
      }

      if (setParts.length === 0) return json({ success: false, error: "No fields to update." }, 400);
      values.push(target.id);

      const result = await db
        .prepare(`UPDATE products SET ${setParts.join(", ")} WHERE id = ?`)
        .bind(...values)
        .run();

      const updatedRow = await db.prepare("SELECT * FROM products WHERE id = ?").bind(target.id).first();

      return json({
        success: true,
        message: "Product updated successfully!",
        changes: result.meta?.changes ?? 0,
        data: enrichProductData(updatedRow),
      });
    }

    if (request.method === "DELETE") {
      const deleteId = String(url.searchParams.get("id") || url.searchParams.get("sku") || url.pathname.split("/").pop() || "").replace(/_v\d+$/, "");
      if (!deleteId || deleteId === "products") {
        return json({ success: false, error: "Valid Product ID / SKU is required." }, 400);
      }

      const result = await db
        .prepare("DELETE FROM products WHERE CAST(id AS TEXT) = ? OR product_code = ? OR UPPER(TRIM(sku)) = UPPER(TRIM(?))")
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
