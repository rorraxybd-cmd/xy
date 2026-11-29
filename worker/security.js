const PRIVATE_PREFIXES = [
  "/admin",
  "/management",
  "/security-config",
  "/api/private",
  "/api/admin"
];

export function isPrivatePath(pathname) {
  const cleanPath = pathname.toLowerCase();
  return PRIVATE_PREFIXES.some(
    (prefix) => cleanPath === prefix || cleanPath.startsWith(prefix + "/")
  );
}

export function enforcePathSecurity(request) {
  const url = new URL(request.url);
  if (isPrivatePath(url.pathname)) {
    return new Response(JSON.stringify({ error: "Access denied" }), {
      status: 403,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
        "Cache-Control": "no-store"
      }
    });
  }
  return null;
}

export function applySecurityHeaders(response, pathname = "/") {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  if (isPrivatePath(pathname)) {
    headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

export function generateRobotsTxt(host = "rorraxy.com") {
  const cleanHost = host.toLowerCase();

  if (cleanHost.startsWith("seller.") || cleanHost.startsWith("affiliate.")) {
    return `User-agent: *
Allow: /$
Disallow: /
`;
  }

  return `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /management/
Disallow: /security-config/

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: https://rorraxy.com/sitemap.xml
`;
}
