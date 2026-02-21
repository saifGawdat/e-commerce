import { cache } from "react";
import prisma from "@/lib/prisma";

// Default SEO for each page
export const defaultPageSeo: Record<
  string,
  {
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string;
    metaTitleAr: string;
    metaDescriptionAr: string;
    metaKeywordsAr: string;
    ogImage?: string;
  }
> = {
  home: {
    metaTitle: "Femlura | Luxury Handcrafted Jewelry in Egypt",
    metaDescription:
      "Discover exquisite luxury jewelry at Femlura. Handcrafted gold necklaces, diamond rings, elegant earrings, and sophisticated bracelets. Premium Egyptian jewelry for the modern woman.",
    metaKeywords:
      "luxury jewelry, gold jewelry, diamond jewelry, Egyptian jewelry, handcrafted jewelry, necklaces, rings, earrings, bracelets, Femlura, women jewelry, fine jewelry",
    metaTitleAr: "فيملورا | مجوهرات فاخرة مصنوعة يدوياً في مصر",
    metaDescriptionAr:
      "اكتشفي مجوهرات فاخرة في فيملورا. قلادات ذهبية مصنوعة يدوياً، خواتم ألماس، أقراط أنيقة، وأساور راقية. مجوهرات مصرية فاخرة للمرأة العصرية.",
    metaKeywordsAr:
      "مجوهرات فاخرة, مجوهرات ذهبية, مجوهرات ألماس, مجوهرات مصرية, مجوهرات يدوية, قلادات, خواتم, أقراط, أساور, فيملورا, مجوهرات نسائية",
  },
  shop: {
    metaTitle: "Shop Luxury Jewelry Collection",
    metaDescription:
      "Browse our complete collection of handcrafted luxury jewelry. Find stunning gold necklaces, diamond rings, elegant earrings, and sophisticated bracelets. Free shipping on orders over E£5,000.",
    metaKeywords:
      "shop jewelry, buy jewelry online, gold necklaces, diamond rings, gold earrings, bracelets, luxury jewelry Egypt, jewelry store",
    metaTitleAr: "تسوقي مجموعة المجوهرات الفاخرة",
    metaDescriptionAr:
      "تصفحي مجموعتنا الكاملة من المجوهرات الفاخرة المصنوعة يدوياً. اعثري على قلادات ذهبية مذهلة، خواتم ألماس، أقراط أنيقة، وأساور راقية. شحن مجاني للطلبات فوق ٥٠٠٠ ج.م.",
    metaKeywordsAr:
      "تسوق مجوهرات, شراء مجوهرات أونلاين, قلادات ذهبية, خواتم ألماس, أقراط ذهبية, أساور, مجوهرات فاخرة مصر, متجر مجوهرات",
  },
  about: {
    metaTitle: "About Us - Our Story & Craftsmanship",
    metaDescription:
      "Learn about Femlura's passion for creating timeless jewelry. Discover our commitment to ethical sourcing, master craftsmanship, and the art of elegance that defines every piece we create.",
    metaKeywords:
      "about Femlura, jewelry craftsmanship, handcrafted jewelry, ethical jewelry, luxury jewelry Egypt, jewelry artisans, our story",
    metaTitleAr: "من نحن - قصتنا وحرفيتنا",
    metaDescriptionAr:
      "تعرفي على شغف فيملورا في صنع مجوهرات خالدة. اكتشفي التزامنا بالمصادر الأخلاقية والحرفية المتقنة وفن الأناقة الذي يميز كل قطعة نصنعها.",
    metaKeywordsAr:
      "عن فيملورا, حرفية المجوهرات, مجوهرات يدوية, مجوهرات أخلاقية, مجوهرات فاخرة مصر, حرفيون مجوهرات, قصتنا",
  },
  contact: {
    metaTitle: "Contact Us - Get in Touch",
    metaDescription:
      "Have questions about our jewelry collection? Contact Femlura via WhatsApp, email, or phone. We're here to help with orders, custom pieces, and any inquiries you may have.",
    metaKeywords:
      "contact Femlura, jewelry inquiries, customer support, WhatsApp jewelry, custom jewelry orders, jewelry help",
    metaTitleAr: "اتصلي بنا - تواصلي معنا",
    metaDescriptionAr:
      "لديكِ أسئلة حول مجموعة المجوهرات؟ تواصلي مع فيملورا عبر واتساب أو البريد الإلكتروني أو الهاتف. نحن هنا لمساعدتك في الطلبات والقطع المخصصة وأي استفسارات.",
    metaKeywordsAr:
      "اتصل بفيملورا, استفسارات المجوهرات, دعم العملاء, واتساب مجوهرات, طلبات مجوهرات مخصصة, مساعدة المجوهرات",
  },
  collections: {
    metaTitle: "Jewelry Collections - Curated Elegance",
    metaDescription:
      "Explore our curated jewelry collections. From bridal elegance to everyday sophistication, discover handcrafted pieces that tell unique stories of artistry and timeless beauty.",
    metaKeywords:
      "jewelry collections, bridal jewelry, signature collection, curated jewelry, luxury collections, Femlura collections",
    metaTitleAr: "مجموعات المجوهرات - أناقة مختارة",
    metaDescriptionAr:
      "استكشفي مجموعات المجوهرات المختارة بعناية. من أناقة العروس إلى الرقي اليومي، اكتشفي قطعاً يدوية الصنع تروي قصصاً فريدة من الفن والجمال الخالد.",
    metaKeywordsAr:
      "مجموعات مجوهرات, مجوهرات عروس, مجموعة مميزة, مجوهرات مختارة, مجموعات فاخرة, مجموعات فيملورا",
  },
  cart: {
    metaTitle: "Shopping Bag",
    metaDescription:
      "Review your selected items in your Femlura shopping bag. Complete your purchase of exquisite handcrafted jewelry pieces.",
    metaKeywords: "shopping cart, jewelry bag, checkout",
    metaTitleAr: "حقيبة التسوق",
    metaDescriptionAr:
      "راجعي العناصر المختارة في حقيبة تسوق فيملورا. أكملي شراء قطع المجوهرات الفاخرة المصنوعة يدوياً.",
    metaKeywordsAr: "سلة التسوق, حقيبة المجوهرات, الدفع",
  },
  wishlist: {
    metaTitle: "My Wishlist",
    metaDescription:
      "Your saved Femlura jewelry favorites. Keep track of the necklaces, rings, earrings, and bracelets you love.",
    metaKeywords: "wishlist, saved items, favorite jewelry",
    metaTitleAr: "قائمة الأمنيات",
    metaDescriptionAr:
      "مفضلاتك المحفوظة من مجوهرات فيملورا. تابعي القلادات والخواتم والأقراط والأساور التي تحبينها.",
    metaKeywordsAr: "قائمة الأمنيات, العناصر المحفوظة, المجوهرات المفضلة",
  },
  checkout: {
    metaTitle: "Secure Checkout",
    metaDescription:
      "Complete your luxury jewelry order securely. Multiple payment options available including PayMob and Cash on Delivery.",
    metaKeywords: "checkout, payment, secure order",
    metaTitleAr: "الدفع الآمن",
    metaDescriptionAr:
      "أكملي طلب المجوهرات الفاخرة بأمان. خيارات دفع متعددة متاحة بما في ذلك PayMob والدفع عند الاستلام.",
    metaKeywordsAr: "الدفع, الدفع الآمن, طلب آمن",
  },
  blog: {
    metaTitle: "Blog - Jewelry Trends & Styling Tips",
    metaDescription:
      "Discover jewelry trends, styling tips, care guides, and behind-the-scenes stories from Femlura. Stay inspired with our latest articles.",
    metaKeywords:
      "jewelry blog, jewelry trends, styling tips, jewelry care, Femlura blog, fashion jewelry, jewelry guide",
    metaTitleAr: "المدونة - اتجاهات المجوهرات ونصائح التنسيق",
    metaDescriptionAr:
      "اكتشفي اتجاهات المجوهرات ونصائح التنسيق وأدلة العناية وقصص من وراء الكواليس من فيملورا. استلهمي من أحدث مقالاتنا.",
    metaKeywordsAr:
      "مدونة مجوهرات, اتجاهات المجوهرات, نصائح التنسيق, العناية بالمجوهرات, مدونة فيملورا, مجوهرات الموضة, دليل المجوهرات",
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
  async (page: string, locale: string = "en"): Promise<PageSeoData> => {
    const defaults = defaultPageSeo[page] || defaultPageSeo.home;
    const isAr = locale === "ar";

    try {
      const pageSeo = await prisma.pageSeo.findUnique({
        where: { page },
      });

      if (!pageSeo) {
        const title = isAr ? (defaults.metaTitleAr || defaults.metaTitle) : defaults.metaTitle;
        const description = isAr ? (defaults.metaDescriptionAr || defaults.metaDescription) : defaults.metaDescription;
        const keywords = isAr ? (defaults.metaKeywordsAr || defaults.metaKeywords) : defaults.metaKeywords;

        return {
          metaTitle: title,
          metaDescription: description,
          metaKeywords: keywords
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean),
          ogImage: defaults.ogImage,
        };
      }

      const title = isAr
        ? (pageSeo.metaTitleAr || pageSeo.metaTitle || defaults.metaTitleAr || defaults.metaTitle)
        : (pageSeo.metaTitle || defaults.metaTitle);
      const description = isAr
        ? (pageSeo.metaDescriptionAr || pageSeo.metaDescription || defaults.metaDescriptionAr || defaults.metaDescription)
        : (pageSeo.metaDescription || defaults.metaDescription);
      const keywords = isAr
        ? (pageSeo.metaKeywordsAr || pageSeo.metaKeywords || defaults.metaKeywordsAr || defaults.metaKeywords)
        : (pageSeo.metaKeywords || defaults.metaKeywords);

      return {
        metaTitle: title,
        metaDescription: description,
        metaKeywords: keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
        ogImage: pageSeo.ogImage || defaults.ogImage,
      };
    } catch (error) {
      console.error(`Error fetching SEO for page ${page}:`, error);
      const title = isAr ? (defaults.metaTitleAr || defaults.metaTitle) : defaults.metaTitle;
      const description = isAr ? (defaults.metaDescriptionAr || defaults.metaDescription) : defaults.metaDescription;
      const keywords = isAr ? (defaults.metaKeywordsAr || defaults.metaKeywords) : defaults.metaKeywords;

      return {
        metaTitle: title,
        metaDescription: description,
        metaKeywords: keywords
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
        metaTitleAr: saved?.metaTitleAr || defaults.metaTitleAr,
        metaDescriptionAr: saved?.metaDescriptionAr || defaults.metaDescriptionAr,
        metaKeywordsAr: saved?.metaKeywordsAr || defaults.metaKeywordsAr,
        ogImage: saved?.ogImage || defaults.ogImage || null,
        isCustomized: !!saved,
      };
    });
  } catch (error) {
    console.error("Error fetching all page SEO:", error);
    return pages.map((page) => ({
      page,
      metaTitle: defaultPageSeo[page].metaTitle,
      metaDescription: defaultPageSeo[page].metaDescription,
      metaKeywords: defaultPageSeo[page].metaKeywords,
      metaTitleAr: defaultPageSeo[page].metaTitleAr,
      metaDescriptionAr: defaultPageSeo[page].metaDescriptionAr,
      metaKeywordsAr: defaultPageSeo[page].metaKeywordsAr,
      ogImage: defaultPageSeo[page].ogImage || null,
      isCustomized: false,
    }));
  }
}
