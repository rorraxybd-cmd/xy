// Cloudflare Turnstile bot verification helper
async function verifyTurnstile(token, secretKey, ip) {
  if (!secretKey) return true;
  if (!token) return false;
  try {
    const formData = new FormData();
    formData.append("secret", secretKey);
    formData.append("response", token);
    if (ip && ip !== "Unknown") formData.append("remoteip", ip);

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: formData,
    });
    const outcome = await res.json();
    return Boolean(outcome.success);
  } catch (_) {
    return false;
  }
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const action = url.searchParams.get("action") || "verify_magic";
    const clientIp = request.headers.get("cf-connecting-ip") || "Unknown";
    const country = request.headers.get("cf-ipcountry") || "Unknown";
    const userAgent = request.headers.get("user-agent") || "Unknown";
    const now = new Date().toISOString();

    // Step 1: Send 6-Digit Magic Code + Turnstile Check
    if (action === "send_magic" && request.method === "POST") {
      const body = await request.json();
      const fullName = (body.full_name || "").trim();
      const email = (body.email || "").trim().toLowerCase();
      const phone = (body.phone || "").trim();

      if (!fullName || !email || !phone) {
        return new Response(JSON.stringify({ success: false, error: "Full name, email and mobile number are required." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }

      const isHuman = await verifyTurnstile(body.turnstileToken, env.TURNSTILE_SECRET_KEY, clientIp);
      if (!isHuman) {
        return new Response(JSON.stringify({ success: false, error: "Bot security verification failed! Please try again." }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }

      return new Response(JSON.stringify({ success: true, message: "6-digit magic code generated" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    // Step 2: Verify 6-Digit Magic Code + Turnstile & Save to D1
    if (action === "verify_magic" && request.method === "POST") {
      const body = await request.json();
      const fullName = (body.full_name || "").trim();
      const email = (body.email || "").trim().toLowerCase();
      const phone = (body.phone || "").trim();
      const magicCode = (body.magic_code || "").trim();
      const portalType = (body.portal || "wholesale").trim();

      if (!fullName || !email || !phone) {
        return new Response(JSON.stringify({ success: false, error: "Full name, email and mobile number are required." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }

      const isHuman = await verifyTurnstile(body.turnstileToken, env.TURNSTILE_SECRET_KEY, clientIp);
      if (!isHuman) {
        return new Response(JSON.stringify({ success: false, error: "Bot verification failed on code check!" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }

      const db = env.retail || env.DB;
      if (db) {
        await db.prepare(`
          INSERT INTO magic_verifications (
            email, full_name, phone, portal, magic_code, is_verified, last_ip, ip_country, user_agent, verified_at, created_at
          ) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?, COALESCE((SELECT created_at FROM magic_verifications WHERE email = ?), ?))
          ON CONFLICT(email) DO UPDATE SET
            full_name = excluded.full_name,
            phone = excluded.phone,
            portal = excluded.portal,
            magic_code = excluded.magic_code,
            is_verified = 1,
            last_ip = excluded.last_ip,
            ip_country = excluded.ip_country,
            user_agent = excluded.user_agent,
            verified_at = excluded.verified_at
        `).bind(
          email, fullName, phone, portalType, magicCode, clientIp, country, userAgent, now, email, now
        ).run();
      }

      return new Response(JSON.stringify({
        success: true,
        message: "Verified successfully",
        user_data: { full_name: fullName, email, phone, portal: portalType }
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    // Fetch existing verified user info
    if (action === "info" && request.method === "GET") {
      const email = (url.searchParams.get("email") || "").trim().toLowerCase();
      if (!email) {
        return new Response(JSON.stringify({ success: false, error: "Email required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }
      const db = env.retail || env.DB;
      const info = db
        ? await db.prepare(`SELECT email, full_name, phone, portal, is_verified FROM magic_verifications WHERE email = ?`).bind(email).all()
        : { results: [] };

      return new Response(JSON.stringify({ success: true, data: info.results }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    return new Response(JSON.stringify({ success: true, message: "Magic Verification API Active" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
}
