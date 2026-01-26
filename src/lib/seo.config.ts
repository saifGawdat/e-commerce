// Central SEO Configuration for Femlura

export const siteConfig = {
  name: "Femlura",
  tagline: "The Art of Elegance",
  description:
    "Discover exquisite luxury jewelry at Femlura. Handcrafted gold, diamond necklaces, rings, earrings, and bracelets. Premium Egyptian jewelry for the elegant woman.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://femlura.com",
  ogImage: "/og-image.jpg",
  twitterHandle: "@femlura",
  locale: "en_US",
  alternateLocale: "ar_EG",
  creator: "Femlura",
  publisher: "Femlura",
  category: "Jewelry",
  keywords: [
    "luxury jewelry",
    "gold jewelry",
    "diamond jewelry",
    "necklaces",
    "rings",
    "earrings",
    "bracelets",
    "Egyptian jewelry",
    "handcrafted jewelry",
    "fine jewelry",
    "Femlura",
    "women jewelry",
    "bridal jewelry",
    "wedding jewelry",
    "gift jewelry",
  ],
  contact: {
    email: "contact@femlura.com",
    phone: "+20 123 456 7890",
    address: "Cairo, Egypt",
  },
  social: {
    instagram: "https://instagram.com/femlura",
    facebook: "https://facebook.com/femlura",
    twitter: "https://twitter.com/femlura",
    pinterest: "https://pinterest.com/femlura",
  },
};

// JSON-LD Schema Types
export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.name,
  description: siteConfig.description,
  url: siteConfig.url,
  logo: `${siteConfig.url}/logo.png`,
  contactPoint: {
    "@type": "ContactPoint",
    telephone: siteConfig.contact.phone,
    contactType: "customer service",
    email: siteConfig.contact.email,
    areaServed: "EG",
    availableLanguage: ["English", "Arabic"],
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Cairo",
    addressCountry: "EG",
  },
  sameAs: Object.values(siteConfig.social),
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  description: siteConfig.description,
  url: siteConfig.url,
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${siteConfig.url}/shop?search={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "JewelryStore",
  name: siteConfig.name,
  description: siteConfig.description,
  url: siteConfig.url,
  logo: `${siteConfig.url}/logo.png`,
  image: `${siteConfig.url}/og-image.jpg`,
  telephone: siteConfig.contact.phone,
  email: siteConfig.contact.email,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Cairo",
    addressCountry: "Egypt",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 30.0444,
    longitude: 31.2357,
  },
  priceRange: "$$$",
  currenciesAccepted: "EGP",
  paymentAccepted: "Cash, Credit Card, PayMob",
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Saturday", "Sunday"],
    opens: "10:00",
    closes: "22:00",
  },
};

// Helper to generate product schema
export function generateProductSchema(product: {
  name: string;
  description: string;
  price: number;
  images: string[];
  slug: string;
  category?: string;
  inStock?: boolean;
  sku?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images,
    url: `${siteConfig.url}/product/${product.slug}`,
    sku: product.sku || product.slug,
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
    },
    category: product.category || "Jewelry",
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "EGP",
      availability: product.inStock !== false
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: siteConfig.name,
      },
    },
  };
}

// Helper to generate collection schema
export function generateCollectionSchema(collection: {
  name: string;
  description: string;
  image?: string;
  slug: string;
  productCount?: number;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: collection.name,
    description: collection.description,
    image: collection.image,
    url: `${siteConfig.url}/collections/${collection.slug}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: collection.productCount || 0,
      itemListElement: [],
    },
  };
}

// Helper to generate breadcrumb schema
export function generateBreadcrumbSchema(
  items: Array<{ name: string; url: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${siteConfig.url}${item.url}`,
    })),
  };
}
