import { cache } from "react";
import prisma from "@/lib/prisma";

// Default SEO values
export const defaultSeoConfig = {
  siteName: "Femlura",
  tagline: "The Art of Elegance",
  siteDescription:
    "Discover exquisite luxury jewelry at Femlura. Handcrafted gold, diamond necklaces, rings, earrings, and bracelets. Premium Egyptian jewelry for the elegant woman.",
  siteKeywords: [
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
  ogImage: "/og-image.jpg",
  twitterHandle: "@femlura",
  locale: "en_US",
  alternateLocale: "ar_EG",
  contact: {
    email: "contact@femlura.com",
    phone: "+20 123 456 7890",
    address: "Cairo, Egypt",
  },
  social: {
    instagram: "",
    facebook: "",
    twitter: "",
    pinterest: "",
  },
};

export interface SeoSettings {
  siteName: string;
  tagline: string;
  siteDescription: string;
  siteKeywords: string[];
  siteUrl: string;
  ogImage: string;
  twitterHandle: string;
  googleVerification: string | null;
  locale: string;
  alternateLocale: string;
  contact: {
    email: string;
    phone: string;
    address: string;
  };
  social: {
    instagram: string;
    facebook: string;
    twitter: string;
    pinterest: string;
  };
}

// Cache the settings fetch for the duration of the request
export const getSeoSettings = cache(async (): Promise<SeoSettings> => {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://femlura.com";

  try {
    const settings = await prisma.settings.findFirst();

    if (!settings) {
      return {
        ...defaultSeoConfig,
        siteUrl,
        googleVerification: null,
      };
    }

    // Parse keywords from comma-separated string
    const keywords = settings.siteKeywords
      ? settings.siteKeywords.split(",").map((k) => k.trim()).filter(Boolean)
      : defaultSeoConfig.siteKeywords;

    return {
      siteName: settings.siteName || defaultSeoConfig.siteName,
      tagline: settings.tagline || defaultSeoConfig.tagline,
      siteDescription: settings.siteDescription || defaultSeoConfig.siteDescription,
      siteKeywords: keywords,
      siteUrl,
      ogImage: settings.ogImage || defaultSeoConfig.ogImage,
      twitterHandle: settings.twitterHandle || defaultSeoConfig.twitterHandle,
      googleVerification: settings.googleVerification || null,
      locale: defaultSeoConfig.locale,
      alternateLocale: defaultSeoConfig.alternateLocale,
      contact: {
        email: settings.contactEmail || defaultSeoConfig.contact.email,
        phone: settings.contactPhone || defaultSeoConfig.contact.phone,
        address: settings.address || defaultSeoConfig.contact.address,
      },
      social: {
        instagram: settings.instagramUrl || "",
        facebook: settings.facebookUrl || "",
        twitter: settings.twitterHandle ? `https://twitter.com/${settings.twitterHandle.replace("@", "")}` : "",
        pinterest: settings.pinterestUrl || "",
      },
    };
  } catch (error) {
    console.error("Error fetching SEO settings:", error);
    return {
      ...defaultSeoConfig,
      siteUrl,
      googleVerification: null,
    };
  }
});

// Generate JSON-LD schemas based on settings
export function generateOrganizationSchema(settings: SeoSettings) {
  const socialLinks = Object.values(settings.social).filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.siteName,
    description: settings.siteDescription,
    url: settings.siteUrl,
    logo: `${settings.siteUrl}/logo.png`,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: settings.contact.phone,
      contactType: "customer service",
      email: settings.contact.email,
      areaServed: "EG",
      availableLanguage: ["English", "Arabic"],
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Cairo",
      addressCountry: "EG",
    },
    sameAs: socialLinks,
  };
}

export function generateWebsiteSchema(settings: SeoSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.siteName,
    description: settings.siteDescription,
    url: settings.siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${settings.siteUrl}/shop?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function generateLocalBusinessSchema(settings: SeoSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name: settings.siteName,
    description: settings.siteDescription,
    url: settings.siteUrl,
    logo: `${settings.siteUrl}/logo.png`,
    image: `${settings.siteUrl}${settings.ogImage}`,
    telephone: settings.contact.phone,
    email: settings.contact.email,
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
}
