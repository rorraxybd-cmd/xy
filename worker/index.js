import {
  buildJsonLdScript,
  generateLlmsTxt,
  generateSitemapXml
} from "./seo-engine.js";
import {
  applySecurityHeaders,
  enforcePathSecurity,
  generateRobotsTxt
} from "./security.js";

function injectHtmlEnhancements(response, extraSchema = null) {
  const schemaTag = buildJsonLdScript(extraSchema);
  const appScriptTag = `<script src="/assets/app.js" defer></script>`;

  return new HTMLRewriter()
    .on("head", {
      element(el) {
        el.append(schemaTag, { html: true });
      }
    })
    .on("body", {
      element(el) {
        el.append(appScriptTag, { html: true });
      }
    })
    .transform(response);
}

export default {
  async fetch(request, env, ctx) {
    const blocked = enforcePathSecurity(request);
    if (blocked) return blocked;

    const url = new URL(request.url);
    const pathname = url.pathname;

    if (pathname === "/llms.txt") {
      return applySecurityHeaders(
        new Response(generateLlmsTxt(), {
          status: 200,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600"
          }
        }),
        pathname
      );
    }

    if (pathname === "/sitemap.xml") {
      return applySecurityHeaders(
        new Response(generateSitemapXml(), {
          status: 200,
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600"
          }
        }),
        pathname
      );
    }

    if (pathname === "/robots.txt") {
      return applySecurityHeaders(
        new Response(generateRobotsTxt(url.hostname), {
          status: 200,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600"
          }
        }),
        pathname
      );
    }

    if (!env.ASSETS || typeof env.ASSETS.fetch !== "function") {
      return applySecurityHeaders(
        new Response("Rorraxy Worker active", {
          status: 200,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        }),
        pathname
      );
    }

    let assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get("content-type") || "";

    if (contentType.includes("text/html")) {
      assetResponse = injectHtmlEnhancements(assetResponse);
    }

    return applySecurityHeaders(assetResponse, pathname);
  }
};
