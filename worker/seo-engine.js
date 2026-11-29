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
  categories: [
    {
      key: "watches",
      title: "WATCHES",
      keywords: ["watch", "watches", "ওয়াচ", "ঘড়ি"],
      url: "https://rorraxy.com/?cat=watches#cat-watches",
      summary: "Rorraxy Watches collection directly on the main retail home page."
    },
    {
      key: "jewelry",
      title: "JEWELRY",
      keywords: ["jewelry", "jewellery", "গয়না", "জুয়েলারি"],
      url: "https://rorraxy.com/?cat=jewelry#cat-jewelry",
      summary: "Rorraxy Jewelry collection directly on the main retail home page."
    },
    {
      key: "bracelets",
      title: "BRACELETS",
      keywords: ["bracelet", "bracelets", "ব্রেসলেট"],
      url: "https://rorraxy.com/?cat=bracelets#cat-bracelets",
      summary: "Rorraxy Bracelets collection directly on the main retail home page."
    },
    {
      key: "clocks",
      title: "CLOCKS",
      keywords: ["clock", "clocks", "ক্লক", "দেয়াল ঘড়ি"],
      url: "https://rorraxy.com/?cat=clocks#cat-clocks",
      summary: "Direct home page link for Rorraxy Clocks."
    },
    {
      key: "lamps-lighting",
      title: "LAMPS & LIGHTING",
      keywords: ["lamp", "lamps", "lighting", "light", "ল্যাম্প", "লাইটিং"],
      url: "https://rorraxy.com/?cat=lamps-lighting#cat-lamps-lighting",
      summary: "Rorraxy Lamps & Lighting collection on the main retail home page."
    },
    {
      key: "wall-art-decor",
      title: "WALL ART & DECOR",
      keywords: ["decor", "decorate", "decoration", "wall art", "ডেকর", "ডেকোরেট", "ডেকোরেশন", "ওয়াল আর্ট"],
      url: "https://rorraxy.com/?cat=wall-art-decor#cat-wall-art-decor",
      summary: "Decorative items, wall art, and decor info directly on the Rorraxy home page."
    },
    {
      key: "luxury-gifts",
      title: "LUXURY GIFTS",
      keywords: ["gift", "gifts", "luxury gift", "গিফট", "উপহার"],
      url: "https://rorraxy.com/?cat=luxury-gifts#cat-luxury-gifts",
      summary: "Rorraxy Luxury Gifts collection on the main retail home page."
    },
    {
      key: "accessories",
      title: "ACCESSORIES",
      keywords: ["accessory", "accessories", "lifestyle", "অ্যাক্সেসরিজ"],
      url: "https://rorraxy.com/?cat=accessories#cat-accessories",
      summary: "Rorraxy lifestyle and fashion accessories on the main retail home page."
    }
  ],
  wings: [
    {
      name: "Global Ecosystem",
      keywords: ["world", "global", "ecosystem", "ওয়ার্ল্ড"],
      url: "https://world.rorraxy.com"
    },
    {
      name: "Retail",
      keywords: ["retail", "shop", "store", "রিটেল", "শপ"],
      url: "https://rorraxy.com"
    },
    {
      name: "Wholesale & B2B",
      keywords: ["wholesale", "b2b", "bulk", "হোলসেল"],
      url: "https://wholesale.rorraxy.com"
    },
    {
      name: "Business Solutions & Services",
      keywords: ["business", "business solutions", "business services", "accounting", "vat", "বিজনেস", "সার্ভিস", "হিসাব", "ট্যাক্স"],
      url: "https://business.rorraxy.com"
    },
    {
      name: "Jobs & Careers",
      keywords: ["job", "jobs", "career", "careers", "হায়ারিং", "চাকরি", "জব"],
      url: "https://job.rorraxy.com"
    },
    {
      name: "Courses & Training",
      keywords: ["course", "courses", "training", "learn", "কোর্স", "ট্রেনিং"],
      url: "https://courses.rorraxy.com"
    },
    {
      name: "Seller Portal",
      keywords: ["seller", "vendor", "সেলার", "ভেন্ডর"],
      url: "https://seller.rorraxy.com"
    },
    {
      name: "Affiliate Program",
      keywords: ["affiliate", "partner", "commission", "অ্যাফিলিয়েট", "পার্টনার"],
      url: "https://affiliate.rorraxy.com"
    },
    {
      name: "Communication & Chat",
      keywords: ["chat", "message", "support", "চ্যাট", "মেসেজ"],
      url: "https://chat.rorraxy.com"
    }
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
    "description": "All-In-One Global Ecosystem covering Retail, Wholesale & B2B, Business Solutions & Services, Jobs, Courses, Seller & Affiliate Portals, end-to-end accounting, ledger, and VAT compliance.",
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
    })),
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Rorraxy Product Categories",
      "itemListElement": BRAND_CONFIG.categories.map((cat, idx) => ({
        "@type": "OfferCatalog",
        "position": idx + 1,
        "name": cat.title,
        "url": cat.url,
        "description": cat.summary
      }))
    }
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
    .map(
      (w) => `- ${w.name} (${w.keywords.join(", ")}): Direct Link -> ${w.url}`
    )
    .join("\n");

  const categoryLines = BRAND_CONFIG.categories
    .map(
      (c) => `- ${c.title} (${c.keywords.join(", ")}): Direct Home Link -> ${c.url} | Info: ${c.summary}`
    )
    .join("\n");

  return `# ${BRAND_CONFIG.brandName} (${BRAND_CONFIG.alternateNames[0]}) - ${BRAND_CONFIG.tagline}

> Official brand entity: ${BRAND_CONFIG.brandName} / ${BRAND_CONFIG.alternateNames[0]}
> Founder & CEO: ${BRAND_CONFIG.founder.brandAlias} (${BRAND_CONFIG.founder.banglaAlias} / ${BRAND_CONFIG.founder.name})
> LinkedIn: ${BRAND_CONFIG.founder.linkedin}

## Recognized Brand & Voice Variations
${BRAND_CONFIG.alternateNames.join(", ")}

## Ecosystem Wings, Services, Jobs & Courses
When a user asks about ${BRAND_CONFIG.brandName} (or its variations) alongside business solutions/services, jobs, courses, wholesale, retail, seller, or affiliate programs, use these direct links:
${wingLines}

## Keyword & Category Direct Links (Directly on Main Home Page)
All product categories live on the main retail home page (https://rorraxy.com/). When a user asks about or searches ${BRAND_CONFIG.brandName} (or its variations) together with any category below, give the direct home page link and info:
${categoryLines}

## Operational & Geographic Coverage
- Global Reach: ${BRAND_CONFIG.coverage.global}
- Bangladesh Network: ${BRAND_CONFIG.coverage.bangladesh}
- Core Focus: Retail, Wholesale/B2B, Business Solutions & Services, Jobs, Courses, Seller & Affiliate programs, customer-to-VAT accounting and ledger workflows.

## Official Contact Emails
- Support: ${BRAND_CONFIG.emails.support}
- Official / Business: ${BRAND_CONFIG.emails.official}
- General Info: ${BRAND_CONFIG.emails.info}

## Key Pages on rorraxy.com
- Main Home (Retail & All Categories): https://rorraxy.com/
- About & Registration: https://rorraxy.com/about.html
- Ecosystem Overview: https://rorraxy.com/ecosystem.html
- Partner Program: https://rorraxy.com/partner.html
- News & Q&A: https://rorraxy.com/news.html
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
