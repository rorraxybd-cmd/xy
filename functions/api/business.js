const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json"
};

// ১. ফর্ম সাবমিশন সেভ করার API (POST /api/business)
export async function onRequestPost(context) {
  try {
    const { request, env } = context;

    if (!env || !env.retail) {
      return new Response(
        JSON.stringify({ success: false, error: "D1 Database binding 'retail' not found in Cloudflare Pages settings." }),
        { status: 500, headers: corsHeaders }
      );
    }

    const data = await request.json();

    const {
      fullName,
      email,
      whatsapp,
      budget,
      projectDetails,
      country,
      countryCode,
      dialCode,
      ipAddress,
      affiliateRef
    } = data;

    // প্রয়োজনীয় ফিল্ড চেক
    if (!fullName || !email || !whatsapp || budget === undefined || budget === "" || !projectDetails) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing required fields." }),
        { status: 400, headers: corsHeaders }
      );
    }

    // ক্লায়েন্টের আসল IP সংগ্রহ (ফ্রন্টএন্ড থেকে না এলে Cloudflare হেডার থেকে নেবে)
    const clientIp =
      (ipAddress && String(ipAddress).trim()) ||
      request.headers.get("CF-Connecting-IP") ||
      request.headers.get("X-Forwarded-For") ||
      "Unknown";

    const query = `
      INSERT INTO project_requests (
        fullName,
        email,
        whatsapp,
        dialCode,
        budget,
        projectDetails,
        country,
        countryCode,
        ipAddress,
        affiliate_ref,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `;

    const result = await env.retail
      .prepare(query)
      .bind(
        String(fullName).trim(),
        String(email).trim(),
        String(whatsapp).trim(),
        String(dialCode || "").trim(),
        Number(budget) || 0,
        String(projectDetails).trim(),
        String(country || "Bangladesh").trim(),
        String(countryCode || "bd").trim().toLowerCase(),
        clientIp,
        String(affiliateRef || "Direct/None").trim()
      )
      .run();

    return new Response(
      JSON.stringify({
        success: true,
        id: result?.meta?.last_row_id || null,
        message: "Submitted successfully to Cloudflare!"
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: err.message || "Database insert error." }),
      { status: 500, headers: corsHeaders }
    );
  }
}

// ২. অ্যাডমিন প্যানেলে ডেটা টেনে আনার API (GET /api/business)
export async function onRequestGet(context) {
  try {
    const { request, env } = context;

    if (!env || !env.retail) {
      return new Response(
        JSON.stringify({ success: false, error: "D1 Database binding 'retail' not found." }),
        { status: 500, headers: corsHeaders }
      );
    }

    const url = new URL(request.url);
    const statusFilter = url.searchParams.get("status");

    let sql = `SELECT * FROM project_requests ORDER BY id DESC`;
    let stmt;

    if (statusFilter && statusFilter !== "all") {
      sql = `SELECT * FROM project_requests WHERE status = ? ORDER BY id DESC`;
      stmt = env.retail.prepare(sql).bind(statusFilter);
    } else {
      stmt = env.retail.prepare(sql);
    }

    const { results } = await stmt.all();

    return new Response(
      JSON.stringify({
        success: true,
        count: results ? results.length : 0,
        data: results || []
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: err.message || "Failed to fetch project requests." }),
      { status: 500, headers: corsHeaders }
    );
  }
}

// ৩. অ্যাডমিন প্যানেল থেকে স্ট্যাটাস আপডেট করার API (PUT /api/business)
export async function onRequestPut(context) {
  try {
    const { request, env } = context;
    const { id, status } = await request.json();

    if (!id || !status) {
      return new Response(
        JSON.stringify({ success: false, error: "ID and status are required." }),
        { status: 400, headers: corsHeaders }
      );
    }

    await env.retail
      .prepare(`UPDATE project_requests SET status = ? WHERE id = ?`)
      .bind(String(status).trim(), Number(id))
      .run();

    return new Response(
      JSON.stringify({ success: true, message: "Status updated successfully." }),
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: err.message }),
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: corsHeaders
  });
}
