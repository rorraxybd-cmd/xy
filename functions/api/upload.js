export async function onRequest(context) {
  const { request, env } = context;

  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-File-Name",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return new Response(JSON.stringify({ success: false, error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }

  try {
    const url = new URL(request.url);
    const bucketType = (url.searchParams.get("type") || "image").toLowerCase();
    const folder = (url.searchParams.get("folder") || "")
      .replace(/[^a-zA-Z0-9_\/-]/g, "")
      .replace(/^\/+|\/+$/g, "");

    const targetBucket =
      bucketType === "video"
        ? (env.video || env.VIDEO || env.R2 || env.image)
        : (env.image || env.IMAGE || env.R2 || env.video);

    if (!targetBucket) {
      return new Response(JSON.stringify({
        success: false,
        error: `Cloudflare R2 Bucket binding for '${bucketType}' not found.`
      }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const rawName = request.headers.get("X-File-Name") || `file_${Date.now()}`;
    const incomingType = (request.headers.get("Content-Type") || "").toLowerCase();

    // আপডেট: শুধু webp/webm জোর করে না দিয়ে আসল ইমেজ/ভিডিও ফরম্যাট সাপোর্ট করা হলো
    let finalExt = "webp";
    let contentType = "image/webp";
    if (bucketType === "video") {
      if (incomingType.includes("mp4")) { finalExt = "mp4"; contentType = "video/mp4"; }
      else { finalExt = "webm"; contentType = incomingType || "video/webm"; }
    } else {
      if (incomingType.includes("png")) { finalExt = "png"; contentType = "image/png"; }
      else if (incomingType.includes("jpeg") || incomingType.includes("jpg")) { finalExt = "jpg"; contentType = "image/jpeg"; }
      else { finalExt = "webp"; contentType = "image/webp"; }
    }

    const baseWithoutExt = rawName.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
    const cleanBase = `${Date.now()}_${baseWithoutExt || "media"}.${finalExt}`;
    const objectKey = folder ? `${folder}/${cleanBase}` : cleanBase;

    const fileBuffer = await request.arrayBuffer();
    if (!fileBuffer || fileBuffer.byteLength === 0) {
      return new Response(JSON.stringify({ success: false, error: "Empty media buffer received." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const maxBytes = bucketType === "video" ? 35 * 1024 * 1024 : 5 * 1024 * 1024;
    if (fileBuffer.byteLength > maxBytes) {
      return new Response(JSON.stringify({
        success: false,
        error: bucketType === "video" ? "Video exceeds size limit (35MB)." : "Image exceeds size limit (5MB)."
      }), {
        status: 413,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    await targetBucket.put(objectKey, fileBuffer, {
      httpMetadata: {
        contentType,
        cacheControl: "public, max-age=31536000, immutable"
      }
    });

    const domainMap = {
      image: "https://img.rorraxy.com",
      video: "https://vid.rorraxy.com"
    };

    const fileUrl = `${domainMap[bucketType] || "https://img.rorraxy.com"}/${objectKey}`;

    return new Response(JSON.stringify({
      success: true,
      message: `${bucketType === "video" ? "Video" : "Image"} uploaded to Cloudflare R2!`,
      url: fileUrl,
      file_name: objectKey,
      format: finalExt,
      size_kb: Math.round(fileBuffer.byteLength / 1024)
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message || "R2 Upload Error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
}
