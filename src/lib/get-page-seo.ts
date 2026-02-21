import { cache } from "react";
import prisma from "@/lib/prisma";

// Default SEO for each page
export const defaultPageSeo: Record<
  string,
  {
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string;
    ogImage?: string;
  }
> = {
  home: {
    metaTitle: "Femlura | Luxury Handcrafted Jewelry in Egypt",
    metaDescription:
      "Discover exquisite luxury jewelry at Femlura. Handcrafted gold necklaces, diamond rings, elegant earrings, and sophisticated bracelets. Premium Egyptian jewelry for the modern woman.",
    metaKeywords:
      "luxury jewelry, gold jewelry, diamond jewelry, Egyptian jewelry, handcrafted jewelry, necklaces, rings, earrings, bracelets, Femlura, women jewelry, fine jewelry",
  },
  shop: {
    metaTitle: "Shop Luxury Jewelry Collection",
    metaDescription:
      "Browse our complete collection of handcrafted luxury jewelry. Find stunning gold necklaces, diamond rings, elegant earrings, and sophisticated bracelets. Free shipping on orders over E£5,000.",
    metaKeywords:
      "shop jewelry, buy jewelry online, gold necklaces, diamond rings, gold earrings, bracelets, luxury jewelry Egypt, jewelry store",
  },
  about: {
    metaTitle: "About Us - Our Story & Craftsmanship",
    metaDescription:
      "Learn about Femlura's passion for creating timeless jewelry. Discover our commitment to ethical sourcing, master craftsmanship, and the art of elegance that defines every piece we create.",
    metaKeywords:
      "about Femlura, jewelry craftsmanship, handcrafted jewelry, ethical jewelry, luxury jewelry Egypt, jewelry artisans, our story",
  },
  contact: {
    metaTitle: "Contact Us - Get in Touch",
    metaDescription:
      "Have questions about our jewelry collection? Contact Femlura via WhatsApp, email, or phone. We're here to help with orders, custom pieces, and any inquiries you may have.",
    metaKeywords:
      "contact Femlura, jewelry inquiries, customer support, WhatsApp jewelry, custom jewelry orders, jewelry help",
  },
  collections: {
    metaTitle: "Jewelry Collections - Curated Elegance",
    metaDescription:
      "Explore our curated jewelry collections. From bridal elegance to everyday sophistication, discover handcrafted pieces that tell unique stories of artistry and timeless beauty.",
    metaKeywords:
      "jewelry collections, bridal jewelry, signature collection, curated jewelry, luxury collections, Femlura collections",
  },
  cart: {
    metaTitle: "Shopping Bag",
    metaDescription:
      "Review your selected items in your Femlura shopping bag. Complete your purchase of exquisite handcrafted jewelry pieces.",
    metaKeywords: "shopping cart, jewelry bag, checkout",
  },
  wishlist: {
    metaTitle: "My Wishlist",
    metaDescription:
      "Your saved Femlura jewelry favorites. Keep track of the necklaces, rings, earrings, and bracelets you love.",
    metaKeywords: "wishlist, saved items, favorite jewelry",
  },
  checkout: {
    metaTitle: "Secure Checkout",
    metaDescription:
      "Complete your luxury jewelry order securely. Multiple payment options available including PayMob and Cash on Delivery.",
    metaKeywords: "checkout, payment, secure order",
  },
  blog: {
    metaTitle: "Blog - Jewelry Trends & Styling Tips",
    metaDescription:
      "Discover jewelry trends, styling tips, care guides, and behind-the-scenes stories from Femlura. Stay inspired with our latest articles.",
    metaKeywords:
      "jewelry blog, jewelry trends, styling tips, jewelry care, Femlura blog, fashion jewelry, jewelry guide",
  },
};

export interface PageSeoData {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  ogImage?: string;
}

// Get SEO for a specific page with fallback to defaults
export const getPageSeo = cache(
  async (page: string): Promise<PageSeoData> => {
    const defaults = defaultPageSeo[page] || defaultPageSeo.home;

    try {
      const pageSeo = await prisma.pageSeo.findUnique({
        where: { page },
      });

      if (!pageSeo) {
        return {
          metaTitle: defaults.metaTitle,
          metaDescription: defaults.metaDescription,
          metaKeywords: defaults.metaKeywords
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean),
          ogImage: defaults.ogImage,
        };
      }

      return {
        metaTitle: pageSeo.metaTitle || defaults.metaTitle,
        metaDescription: pageSeo.metaDescription || defaults.metaDescription,
        metaKeywords: (pageSeo.metaKeywords || defaults.metaKeywords)
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
        ogImage: pageSeo.ogImage || defaults.ogImage,
      };
    } catch (error) {
      console.error(`Error fetching SEO for page ${page}:`, error);
      return {
        metaTitle: defaults.metaTitle,
        metaDescription: defaults.metaDescription,
        metaKeywords: defaults.metaKeywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
        ogImage: defaults.ogImage,
      };
    }
  }
);

// Get all page SEO settings for admin
export async function getAllPageSeo() {
  const pages = Object.keys(defaultPageSeo);

  try {
    const savedSeo = await prisma.pageSeo.findMany();
    const seoMap = new Map(savedSeo.map((s) => [s.page, s]));

    return pages.map((page) => {
      const saved = seoMap.get(page);
      const defaults = defaultPageSeo[page];

      return {
        page,
        metaTitle: saved?.metaTitle || defaults.metaTitle,
        metaDescription: saved?.metaDescription || defaults.metaDescription,
        metaKeywords: saved?.metaKeywords || defaults.metaKeywords,
        ogImage: saved?.ogImage || defaults.ogImage || null,
        isCustomized: !!saved,
      };
    });
  } catch (error) {
    console.error("Error fetching all page SEO:", error);
    return pages.map((page) => ({
      page,
      ...defaultPageSeo[page],
      ogImage: defaultPageSeo[page].ogImage || null,
      isCustomized: false,
    }));
  }
}
