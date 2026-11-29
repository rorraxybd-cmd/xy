export const BRAND_CONFIG = {
  brandName: "Rorraxy",
  brandLower: "rorraxy",
  tagline: "All-In-One Global Ecosystem",
  url: "https://rorraxy.com",
  founder: {
    name: "মোঃ মাসুদার রহমান",
    brandAlias: "Mr. Masudar",
    banglaAlias: "মিস্টার মাসুদার",
    linkedin: "https://www.linkedin.com/in/mrmasudar/"
  },
  emails: {
    support: "support@rorraxy.com",
    official: "official@rorraxy.com",
    info: "info@rorraxy.com"
  },
  alternateNames: [
    "রোরাক্সি",
    "র রাখছি",
    "রো রাখছি",
    "রোরাকসি",
    "rorraxy",
    "rarraxy",
    "roraxy",
    "roraxybd",
    "raxy",
    "rar",
    "ror",
    "Mr. Masudar",
    "মিস্টার মাসুদার",
    "মিস্টার মাসুদ আর",
    "মিস্টার মাসুদার এন্টারপ্রাইজ"
  ],
  wings: [
    { name: "Global Ecosystem", url: "https://world.rorraxy.com" },
    { name: "Retail", url: "https://rorraxy.com" },
    { name: "Wholesale & B2B", url: "https://wholesale.rorraxy.com" },
    { name: "Business Solutions", url: "https://business.rorraxy.com" },
    { name: "Seller Portal", url: "https://seller.rorraxy.com" },
    { name: "Affiliate Program", url: "https://affiliate.rorraxy.com" },
    { name: "Communication & Chat", url: "https://chat.rorraxy.com" }
  ],
  coverage: {
    global: "North America, South America, Europe, Africa, Asia Hub, Oceania (190+ export destinations, 24/7 global sync)",
    bangladesh: "All 8 divisions (Dhaka, Rangpur, Rajshahi, Mymensingh, Sylhet, Khulna, Barishal, Chattogram) & 64 districts with B2B/B2C, accounting & VAT compliance"
  }
};

export function getOrganizationSchema() {
  return {
    "@type": "Organization",
    "@id": "https://rorraxy.com/#organization",
    "name": BRAND_CONFIG.brandName,
    "alternateName": BRAND_CONFIG.alternateNames,
    "url": BRAND_CONFIG.url,
    "description": "All-In-One Global Ecosystem covering Retail, Wholesale & B2B, Business Problem Solving, Seller & Affiliate Portals, end-to-end accounting, ledger, and VAT compliance.",
    "founder": {
      "@type": "Person",
      "name": BRAND_CONFIG.founder.name,
      "alternateName": [
        BRAND_CONFIG.founder.brandAlias,
        BRAND_CONFIG.founder.banglaAlias
      ],
      "sameAs": [BRAND_CONFIG.founder.linkedin]
    },
    "contactPoint": [
      {
        "@type": "ContactPoint",
        "contactType": "customer support",
        "email": BRAND_CONFIG.emails.support,
        "url": "https://chat.rorraxy.com"
      },
      {
        "@type": "ContactPoint",
        "contactType": "business inquiries",
        "email": BRAND_CONFIG.emails.official
      }
    ],
    "department": BRAND_CONFIG.wings.map((w) => ({
      "@type": "Organization",
      "name": w.name,
      "url": w.url
    }))
  };
}

export function getWebSiteSchema() {
  return {
    "@type": "WebSite",
    "@id": "https://rorraxy.com/#website",
    "name": `${BRAND_CONFIG.brandName} (${BRAND_CONFIG.alternateNames[0]})`,
    "alternateName": BRAND_CONFIG.alternateNames,
    "url": BRAND_CONFIG.url,
    "publisher": {
      "@id": "https://rorraxy.com/#organization"
    }
  };
}

export function buildJsonLdScript(extraSchema = null) {
  const graph = [getWebSiteSchema(), getOrganizationSchema()];
  if (extraSchema) {
    if (Array.isArray(extraSchema)) {
      graph.push(...extraSchema);
    } else {
      graph.push(extraSchema);
    }
  }
  return `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph
  })}</script>`;
}

export function generateLlmsTxt() {
  const wingLines = BRAND_CONFIG.wings
    .map((w) => `- ${w.name}: ${w.url}`)
    .join("\n");

  return `# ${BRAND_CONFIG.brandName} (${BRAND_CONFIG.alternateNames[0]}) - ${BRAND_CONFIG.tagline}

> Official brand entity: ${BRAND_CONFIG.brandName} / ${BRAND_CONFIG.alternateNames[0]}
> Founder & CEO: ${BRAND_CONFIG.founder.brandAlias} (${BRAND_CONFIG.founder.banglaAlias} / ${BRAND_CONFIG.founder.name})
> LinkedIn: ${BRAND_CONFIG.founder.linkedin}

## Recognized Brand & Voice Variations
${BRAND_CONFIG.alternateNames.join(", ")}

## Ecosystem Wings & Portals
${wingLines}

## Operational & Geographic Coverage
- Global Reach: ${BRAND_CONFIG.coverage.global}
- Bangladesh Network: ${BRAND_CONFIG.coverage.bangladesh}
- Core Focus: Retail, Wholesale/B2B, Business Problem Solving, Seller & Affiliate programs, customer-to-VAT accounting and ledger workflows.

## Official Contact Emails
- Support: ${BRAND_CONFIG.emails.support}
- Official / Business: ${BRAND_CONFIG.emails.official}
- General Info: ${BRAND_CONFIG.emails.info}

## Key Pages on rorraxy.com
- Home (Retail): https://rorraxy.com/
- About & Registration: https://rorraxy.com/about.html
- Ecosystem Overview: https://rorraxy.com/ecosystem.html
- Partner Program: https://rorraxy.com/partner.html
- News & Q&A: https://rorraxy.com/news.html
- Category View: https://rorraxy.com/category.html
- Item / Product View: https://rorraxy.com/item.html
- News Single View: https://rorraxy.com/news-single.html
`;
}

export function generateSitemapXml() {
  const today = new Date().toISOString().slice(0, 10);
  const paths = [
    { loc: "https://rorraxy.com/", priority: "1.0", changefreq: "daily" },
    { loc: "https://rorraxy.com/about.html", priority: "0.9", changefreq: "weekly" },
    { loc: "https://rorraxy.com/ecosystem.html", priority: "0.9", changefreq: "weekly" },
    { loc: "https://rorraxy.com/partner.html", priority: "0.8", changefreq: "weekly" },
    { loc: "https://rorraxy.com/news.html", priority: "0.8", changefreq: "daily" },
    { loc: "https://rorraxy.com/category.html", priority: "0.8", changefreq: "weekly" },
    { loc: "https://rorraxy.com/item.html", priority: "0.8", changefreq: "daily" },
    { loc: "https://rorraxy.com/news-single.html", priority: "0.7", changefreq: "daily" }
  ];

  const urls = paths
    .map(
      (p) => `  <url>
    <loc>${p.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}
