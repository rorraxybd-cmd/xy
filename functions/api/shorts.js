// ... existing code ...
    if (request.method === "GET") {
      // Fetch description and image_url alongside existing news/shorts fields
      const { results } = await db
        .prepare(
          "SELECT id, title, description, image_url, video_url, thumbnail_url, views, likes, created_at FROM shorts_videos ORDER BY created_at DESC LIMIT 50"
        )
        .all();

      return new Response(
        JSON.stringify({
          success: true,
          shorts: results || [],
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (request.method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch (parseErr) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Invalid JSON payload.",
          }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      const title = typeof body.title === "string" ? body.title.trim() : "";
      const description = typeof body.description === "string" ? body.description.trim() : "";
      const rawImageUrl = typeof body.image_url === "string" ? body.image_url.trim() : "";
      const rawThumbnailUrl = typeof body.thumbnail_url === "string" ? body.thumbnail_url.trim() : "";
      const videoUrl = typeof body.video_url === "string" ? body.video_url.trim() : "";
      const isLong = Boolean(body.is_long);

      const resolvedImageUrl = rawImageUrl || rawThumbnailUrl;
      const resolvedThumbnailUrl = rawThumbnailUrl || rawImageUrl;

      await db
        .prepare(
          "INSERT INTO shorts_videos (title, description, image_url, video_url, thumbnail_url, is_long, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))"
        )
        .bind(
          title,
          description,
          resolvedImageUrl,
          videoUrl,
          resolvedThumbnailUrl,
          isLong ? 1 : 0
        )
        .run();

      return new Response(
        JSON.stringify({
          success: true,
          message: "News / video item saved to retail database successfully!",
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
// ... existing code ...
