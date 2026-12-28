export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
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
    return json({ success: false, error: "Database binding (retail/DB) not found" }, 500);
  }

  // Ensure sellers table & required columns (including BD structured address) always exist in D1
  async function ensureSellersSchema() {
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS sellers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        seller_id TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        mobile_number TEXT,
        is_verified INTEGER DEFAULT 0,
        verification_token TEXT,
        token_expires_at INTEGER,
        verified_at TEXT,
        brand_name TEXT,
        full_name TEXT,
        business_desc TEXT,
        whatsapp TEXT,
        emergency_phone TEXT,
        country TEXT DEFAULT 'Bangladesh',
        division TEXT,
        district TEXT,
        upazila_thana TEXT,
        union_ward TEXT,
        village TEXT,
        postal_code TEXT,
        full_address TEXT,
        doc_type TEXT DEFAULT 'NID',
        doc_number TEXT,
        trade_license TEXT,
        logo_url TEXT,
        total_orders INTEGER DEFAULT 0,
        pending_shipments INTEGER DEFAULT 0,
        completed_shipments INTEGER DEFAULT 0,
        cancelled_shipments INTEGER DEFAULT 0,
        last_shipment_status TEXT DEFAULT 'New Order Pending Shipment',
        shipment_updated_at TEXT,
        total_revenue REAL DEFAULT 0,
        total_balance REAL DEFAULT 0,
        payout_amount REAL DEFAULT 0,
        payout_method TEXT,
        payout_account_details TEXT,
        payout_status TEXT DEFAULT 'Unpaid',
        payout_requested_at TEXT,
        admin_approval_status TEXT DEFAULT 'pending',
        last_ip TEXT,
        ip_country TEXT,
        user_agent TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `).run();

    const optionalCols = [
      "seller_id TEXT",
      "mobile_number TEXT",
      "brand_name TEXT",
      "full_name TEXT",
      "business_desc TEXT",
      "whatsapp TEXT",
      "emergency_phone TEXT",
      "country TEXT DEFAULT 'Bangladesh'",
      "division TEXT",
      "district TEXT",
      "upazila_thana TEXT",
      "union_ward TEXT",
      "village TEXT",
      "postal_code TEXT",
      "full_address TEXT",
      "doc_type TEXT DEFAULT 'NID'",
      "doc_number TEXT",
      "trade_license TEXT",
      "logo_url TEXT",
      "verification_token TEXT",
      "token_expires_at INTEGER",
      "is_verified INTEGER DEFAULT 0",
      "verified_at TEXT",
      "total_orders INTEGER DEFAULT 0",
      "pending_shipments INTEGER DEFAULT 0",
      "completed_shipments INTEGER DEFAULT 0",
      "cancelled_shipments INTEGER DEFAULT 0",
      "last_shipment_status TEXT DEFAULT 'New Order Pending Shipment'",
      "shipment_updated_at TEXT",
      "total_revenue REAL DEFAULT 0",
      "total_balance REAL DEFAULT 0",
      "payout_amount REAL DEFAULT 0",
      "payout_method TEXT",
      "payout_account_details TEXT",
      "payout_status TEXT DEFAULT 'Unpaid'",
      "payout_requested_at TEXT",
      "admin_approval_status TEXT DEFAULT 'pending'",
      "last_ip TEXT",
      "ip_country TEXT",
      "user_agent TEXT",
      "created_at DATETIME"
    ];

    for (const colDef of optionalCols) {
      try {
        await db.prepare(`ALTER TABLE sellers ADD COLUMN ${colDef}`).run();
      } catch (_) {
        // Column already exists
      }
    }
  }

  // Helper: Build formatted full_address from structured BD address fields
  function buildFormattedAddress(data, existing = {}) {
    const village = (data.village ?? existing.village ?? "").trim();
    const unionWard = (data.union_ward ?? existing.union_ward ?? "").trim();
    const upazilaThana = (data.upazila_thana ?? existing.upazila_thana ?? "").trim();
    const district = (data.district ?? existing.district ?? "").trim();
    const division = (data.division ?? existing.division ?? "").trim();
    const postalCode = (data.postal_code ?? existing.postal_code ?? "").trim();
    const country = (data.country ?? existing.country ?? "Bangladesh").trim();

    const parts = [];
    if (village) parts.push(`Village/Area: ${village}`);
    if (unionWard) parts.push(`Union/Ward: ${unionWard}`);
    if (upazilaThana) parts.push(`Upazila/Thana: ${upazilaThana}`);
    if (district) parts.push(`District: ${district}`);
    if (division) parts.push(`Division: ${division}`);
    if (postalCode) parts.push(`Postal Code: ${postalCode}`);
    if (country) parts.push(country);

    if (parts.length > 1) {
      return parts.join(", ");
    }
    return (data.full_address ?? existing.full_address ?? "").trim();
  }

  try {
    await ensureSellersSchema();
    const pathname = url.pathname;

    // Helper: Send Magic Link / Verification Code
    const handleSendMagicLink = async (bodyData) => {
      const email = (bodyData.email || "").toLowerCase().trim();
      const mobile_number = (bodyData.mobile_number || "").trim();

      if (!email) {
        return json({ success: false, error: "Email required" }, 400);
      }

      const existingSeller = await db
        .prepare("SELECT * FROM sellers WHERE LOWER(TRIM(email)) = ? LIMIT 1")
        .bind(email)
        .first();

      const emailPrefix = email.split("@")[0].replace(/[^a-z0-9]/g, "").substring(0, 6) || "seller";
      const randomSuffix = Math.random().toString(36).substring(2, 8);
      const uniqueSellerId = existingSeller?.seller_id || `rorraxy-${emailPrefix}-${randomSuffix}`;

      const token = crypto.randomUUID();
      const expiresAt = Date.now() + 600 * 1000;
      const clientIp = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "Unknown";
      const ipCountry = request.headers.get("cf-ipcountry") || "BD";
      const userAgent = request.headers.get("user-agent") || "Unknown";

      if (existingSeller) {
        await db
          .prepare(`
            UPDATE sellers SET
              seller_id = COALESCE(NULLIF(seller_id, ''), ?),
              verification_token = ?,
              token_expires_at = ?,
              mobile_number = COALESCE(NULLIF(?, ''), mobile_number),
              last_ip = ?,
              ip_country = ?,
              user_agent = ?
            WHERE id = ?
          `)
          .bind(uniqueSellerId, token, expiresAt, mobile_number, clientIp, ipCountry, userAgent, existingSeller.id)
          .run();
      } else {
        await db
          .prepare(`
            INSERT INTO sellers (
              seller_id, email, mobile_number, verification_token, token_expires_at,
              last_ip, ip_country, user_agent, is_verified, admin_approval_status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'pending', datetime('now'))
          `)
          .bind(uniqueSellerId, email, mobile_number, token, expiresAt, clientIp, ipCountry, userAgent)
          .run();
      }

      const magicLink = `https://${url.hostname}/api/seller/verify-magic?token=${token}`;
      const isProfileComplete = Boolean(existingSeller && existingSeller.brand_name && existingSeller.full_name);

      return json({
        success: true,
        message: "Verification token generated successfully",
        magicLink,
        seller_id: uniqueSellerId,
        isProfileComplete,
      });
    };

    // Helper: Admin Approval Status Update
    const handleAdminStatusUpdate = async (bodyData) => {
      const email = (bodyData.email || "").toLowerCase().trim();
      const sellerId = (bodyData.seller_id || "").trim();
      const rawStatus = (bodyData.status || "pending").toLowerCase().trim();
      const allowedStatuses = ["pending", "approved", "rejected"];
      const newStatus = allowedStatuses.includes(rawStatus) ? rawStatus : "pending";
      const verifiedFlag = newStatus === "approved" ? 1 : 0;

      if (!email && !sellerId) {
        return json({ success: false, error: "Email or Seller ID required" }, 400);
      }

      let updateRes;
      if (email) {
        updateRes = await db
          .prepare("UPDATE sellers SET admin_approval_status = ?, is_verified = ? WHERE LOWER(TRIM(email)) = ?")
          .bind(newStatus, verifiedFlag, email)
          .run();
      } else {
        updateRes = await db
          .prepare("UPDATE sellers SET admin_approval_status = ?, is_verified = ? WHERE TRIM(seller_id) = ?")
          .bind(newStatus, verifiedFlag, sellerId)
          .run();
      }

      const updatedRow = email
        ? await db.prepare("SELECT * FROM sellers WHERE LOWER(TRIM(email)) = ? LIMIT 1").bind(email).first()
        : await db.prepare("SELECT * FROM sellers WHERE TRIM(seller_id) = ? LIMIT 1").bind(sellerId).first();

      if (!updatedRow) {
        return json({ success: false, error: "Seller record not found in D1" }, 404);
      }

      return json({
        success: true,
        message: `Seller status updated to ${newStatus}`,
        seller_id: updatedRow.seller_id,
        email: updatedRow.email,
        admin_approval_status: updatedRow.admin_approval_status,
        is_verified: updatedRow.is_verified,
        changes: updateRes?.meta?.changes ?? 1,
      });
    };

    // 1. Legacy sub-path support
    if (pathname.includes("/send-magic-link")) {
      if (request.method !== "POST") return json({ success: false, error: "Method not allowed" }, 405);
      const bodyData = await request.json().catch(() => ({}));
      return handleSendMagicLink(bodyData);
    }

    if (pathname.includes("/verify-magic")) {
      const token = (url.searchParams.get("token") || "").trim();
      if (!token) return json({ success: false, error: "Verification token missing" }, 400);
      const seller = await db.prepare("SELECT * FROM sellers WHERE verification_token = ? LIMIT 1").bind(token).first();
      if (!seller) return json({ success: false, error: "Invalid or expired token" }, 400);
      if (seller.token_expires_at && Number(seller.token_expires_at) < Date.now()) {
        return json({ success: false, error: "Verification token expired" }, 400);
      }
      await db
        .prepare("UPDATE sellers SET is_verified = 1, verified_at = datetime('now') WHERE id = ?")
        .bind(seller.id)
        .run();
      return json({ success: true, message: "Seller verified!", seller_id: seller.seller_id });
    }

    if (pathname.includes("/update-status")) {
      if (request.method !== "POST") return json({ success: false, error: "Method not allowed" }, 405);
      const bodyData = await request.json().catch(() => ({}));
      return handleAdminStatusUpdate(bodyData);
    }

    // 2. Main POST / PUT Handler
    if (request.method === "POST" || request.method === "PUT") {
      const data = await request.json().catch(() => ({}));

      if (data.action === "send-magic-link") {
        return handleSendMagicLink(data);
      }

      if (data.action === "update-status" || data.action === "approve" || data.action === "reject") {
        const inferredStatus =
          data.action === "approve" ? "approved" : data.action === "reject" ? "rejected" : data.status;
        return handleAdminStatusUpdate({
          email: data.email,
          seller_id: data.seller_id,
          status: inferredStatus,
        });
      }

      const email = (data.email || "").toLowerCase().trim();
      const sellerId = (data.seller_id || "").trim();
      const mobileNumber = (data.mobile_number || data.phone || "").trim();
      const clientIp = request.headers.get("cf-connecting-ip") || "Unknown";
      const country = (data.country || "Bangladesh").trim();
      const ipCountry = request.headers.get("cf-ipcountry") || "BD";
      const userAgent = request.headers.get("user-agent") || "Unknown";

      if (!email) {
        return json({ success: false, error: "Email is required to save seller profile." }, 400);
      }

      const existing = await db
        .prepare("SELECT * FROM sellers WHERE LOWER(TRIM(email)) = ? LIMIT 1")
        .bind(email)
        .first();

      const emailPrefix = email.split("@")[0].replace(/[^a-z0-9]/g, "").substring(0, 6) || "seller";
      const fallbackSellerId = `rorraxy-${emailPrefix}-${Math.random().toString(36).substring(2, 8)}`;
      const finalSellerId =
        existing?.seller_id || (sellerId && sellerId.startsWith("rorraxy-") ? sellerId : fallbackSellerId);

      const preservedStatus =
        (existing?.admin_approval_status || "").toLowerCase() === "approved" ? "approved" : "pending";

      const divisionVal = (data.division ?? existing?.division ?? "").trim();
      const districtVal = (data.district ?? existing?.district ?? "").trim();
      const upazilaThanaVal = (data.upazila_thana ?? existing?.upazila_thana ?? "").trim();
      const unionWardVal = (data.union_ward ?? existing?.union_ward ?? "").trim();
      const villageVal = (data.village ?? existing?.village ?? "").trim();
      const postalCodeVal = (data.postal_code ?? existing?.postal_code ?? "").trim();
      const computedFullAddress = buildFormattedAddress(
        {
          country,
          division: divisionVal,
          district: districtVal,
          upazila_thana: upazilaThanaVal,
          union_ward: unionWardVal,
          village: villageVal,
          postal_code: postalCodeVal,
          full_address: data.full_address,
        },
        existing || {}
      );

      if (existing) {
        await db
          .prepare(`
            UPDATE sellers SET
              seller_id = ?,
              mobile_number = COALESCE(NULLIF(?, ''), mobile_number),
              brand_name = ?,
              full_name = ?,
              business_desc = ?,
              whatsapp = ?,
              emergency_phone = ?,
              country = ?,
              division = ?,
              district = ?,
              upazila_thana = ?,
              union_ward = ?,
              village = ?,
              postal_code = ?,
              full_address = ?,
              doc_type = ?,
              doc_number = ?,
              trade_license = ?,
              logo_url = COALESCE(NULLIF(?, ''), logo_url),
              is_verified = 1,
              admin_approval_status = ?,
              last_ip = ?,
              ip_country = ?,
              user_agent = ?
            WHERE id = ?
          `)
          .bind(
            finalSellerId,
            mobileNumber,
            data.brand_name || existing.brand_name || "",
            data.full_name || existing.full_name || "",
            data.business_desc || existing.business_desc || "",
            data.whatsapp || existing.whatsapp || "",
            data.emergency_phone || existing.emergency_phone || "",
            country,
            divisionVal,
            districtVal,
            upazilaThanaVal,
            unionWardVal,
            villageVal,
            postalCodeVal,
            computedFullAddress,
            data.doc_type || existing.doc_type || "NID",
            data.doc_number || existing.doc_number || "",
            data.trade_license || existing.trade_license || "N/A",
            data.logo_url || "",
            preservedStatus,
            clientIp,
            ipCountry,
            userAgent,
            existing.id
          )
          .run();
      } else {
        await db
          .prepare(`
            INSERT INTO sellers (
              seller_id, email, mobile_number, brand_name, full_name, business_desc,
              whatsapp, emergency_phone, country, division, district, upazila_thana,
              union_ward, village, postal_code, full_address, doc_type, doc_number,
              trade_license, logo_url, is_verified, admin_approval_status,
              last_ip, ip_country, user_agent, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, datetime('now'))
          `)
          .bind(
            finalSellerId,
            email,
            mobileNumber,
            data.brand_name || "",
            data.full_name || "",
            data.business_desc || "",
            data.whatsapp || "",
            data.emergency_phone || "",
            country,
            divisionVal,
            districtVal,
            upazilaThanaVal,
            unionWardVal,
            villageVal,
            postalCodeVal,
            computedFullAddress,
            data.doc_type || "NID",
            data.doc_number || "",
            data.trade_license || "N/A",
            data.logo_url || "",
            preservedStatus,
            clientIp,
            ipCountry,
            userAgent
          )
          .run();
      }

      const savedRecord = await db
        .prepare("SELECT * FROM sellers WHERE LOWER(TRIM(email)) = ? LIMIT 1")
        .bind(email)
        .first();

      return json({
        success: true,
        message: "Seller data permanently saved to Cloudflare D1!",
        seller_id: savedRecord?.seller_id || finalSellerId,
        email,
        admin_approval_status: savedRecord?.admin_approval_status || preservedStatus,
        data: savedRecord,
      });
    }

    // 3. GET Handler: Fetch Seller Profile(s)
    if (request.method === "GET") {
      const email = (url.searchParams.get("email") || "").trim().toLowerCase();
      const sellerId = (url.searchParams.get("seller_id") || "").trim();
      const phone = (url.searchParams.get("phone") || "").trim();

      if (email && phone) {
        const cleanPhone = phone.replace(/[^0-9]/g, "");
        const seller = await db
          .prepare(
            "SELECT * FROM sellers WHERE LOWER(TRIM(email)) = ? OR (? != '' AND (REPLACE(REPLACE(COALESCE(mobile_number, ''), '+', ''), ' ', '') = ? OR REPLACE(REPLACE(COALESCE(whatsapp, ''), '+', ''), ' ', '') = ?)) ORDER BY id DESC"
          )
          .bind(email, cleanPhone, cleanPhone, cleanPhone)
          .all();

        return json({ success: true, data: seller.results || [] });
      }

      if (email) {
        const seller = await db
          .prepare("SELECT * FROM sellers WHERE LOWER(TRIM(email)) = ? ORDER BY id DESC")
          .bind(email)
          .all();
        return json({ success: true, data: seller.results || [] });
      }

      if (sellerId) {
        const sellerById = await db
          .prepare("SELECT * FROM sellers WHERE TRIM(seller_id) = ? ORDER BY id DESC")
          .bind(sellerId)
          .all();
        return json({ success: true, data: sellerById.results || [] });
      }

      const allSellers = await db.prepare("SELECT * FROM sellers ORDER BY id DESC").all();
      return json({ success: true, data: allSellers.results || [] });
    }

    return json({ success: true, message: "Seller API Active" });
  } catch (err) {
    return json({ success: false, error: err.message || "Internal server error" }, 500);
  }
}
