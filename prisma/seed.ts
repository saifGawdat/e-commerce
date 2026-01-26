import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create default settings with SEO
  console.log("Creating settings...");
  await prisma.settings.upsert({
    where: { id: "default-settings" },
    update: {},
    create: {
      id: "default-settings",
      siteName: "Femlura",
      tagline: "The Art of Elegance",
      // SEO Settings
      siteDescription: "Discover exquisite luxury jewelry at Femlura. Handcrafted gold necklaces, diamond rings, elegant earrings, and sophisticated bracelets. Premium Egyptian jewelry for the modern woman who appreciates timeless elegance.",
      siteKeywords: "luxury jewelry, gold jewelry, diamond jewelry, Egyptian jewelry, handcrafted jewelry, necklaces, rings, earrings, bracelets, Femlura, women jewelry, fine jewelry, bridal jewelry, wedding jewelry",
      ogImage: "/og-image.jpg",
      twitterHandle: "@femlura",
      // Payment Settings
      whatsappEnabled: true,
      whatsappNumber: "+201234567890",
      paymobEnabled: false,
      codEnabled: true,
      currency: "EGP",
      currencySymbol: "E£",
      shippingFee: 50,
      freeShippingThreshold: 5000,
      // Social Links
      instagramUrl: "https://instagram.com/femlura",
      facebookUrl: "https://facebook.com/femlura",
      pinterestUrl: "https://pinterest.com/femlura",
      // Contact
      contactEmail: "hello@femlura.com",
      contactPhone: "+201234567890",
      address: "123 Luxury Avenue, Zamalek, Cairo, Egypt",
    },
  });

  // Create categories with SEO
  console.log("Creating categories...");
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: "necklaces" },
      update: {},
      create: {
        name: "Necklaces",
        nameAr: "قلادات",
        slug: "necklaces",
        description: "Elegant necklaces crafted with the finest materials",
        image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800",
        position: 1,
        metaTitle: "Luxury Gold & Diamond Necklaces",
        metaDescription: "Shop exquisite handcrafted necklaces at Femlura. Discover stunning gold pendants, diamond necklaces, and elegant chains. Free shipping on orders over E£5,000.",
        metaKeywords: "gold necklaces, diamond necklaces, luxury necklaces, pendant necklaces, chain necklaces, Egyptian jewelry",
      },
    }),
    prisma.category.upsert({
      where: { slug: "rings" },
      update: {},
      create: {
        name: "Rings",
        nameAr: "خواتم",
        slug: "rings",
        description: "Timeless rings for every occasion",
        image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=800",
        position: 2,
        metaTitle: "Diamond & Gold Rings Collection",
        metaDescription: "Find your perfect ring at Femlura. From engagement rings to everyday bands, explore our collection of handcrafted diamond and gold rings.",
        metaKeywords: "diamond rings, gold rings, engagement rings, wedding rings, solitaire rings, eternity bands",
      },
    }),
    prisma.category.upsert({
      where: { slug: "earrings" },
      update: {},
      create: {
        name: "Earrings",
        nameAr: "أقراط",
        slug: "earrings",
        description: "Stunning earrings to complement your style",
        image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800",
        position: 3,
        metaTitle: "Elegant Earrings - Studs, Drops & Hoops",
        metaDescription: "Elevate your style with Femlura's earring collection. Shop diamond studs, pearl drops, gold hoops, and more. Handcrafted luxury earrings.",
        metaKeywords: "diamond earrings, gold earrings, pearl earrings, stud earrings, drop earrings, hoop earrings",
      },
    }),
    prisma.category.upsert({
      where: { slug: "bracelets" },
      update: {},
      create: {
        name: "Bracelets",
        nameAr: "أساور",
        slug: "bracelets",
        description: "Beautiful bracelets for the modern woman",
        image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=800",
        position: 4,
        metaTitle: "Gold & Diamond Bracelets",
        metaDescription: "Discover stunning bracelets at Femlura. Shop gold chain bracelets, diamond tennis bracelets, and elegant bangles. Handcrafted luxury for every occasion.",
        metaKeywords: "gold bracelets, diamond bracelets, tennis bracelets, chain bracelets, bangles, charm bracelets",
      },
    }),
  ]);

  // Create collections with SEO
  console.log("Creating collections...");
  const collections = await Promise.all([
    prisma.collection.upsert({
      where: { slug: "signature" },
      update: {},
      create: {
        name: "Signature Collection",
        nameAr: "المجموعة المميزة",
        slug: "signature",
        description: "Our iconic pieces that define luxury and elegance. Each piece in our signature collection represents the pinnacle of Femlura craftsmanship.",
        image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=800",
        featured: true,
        metaTitle: "Signature Collection - Iconic Luxury Jewelry",
        metaDescription: "Discover Femlura's Signature Collection. Iconic pieces featuring 18K gold, diamonds, and exceptional craftsmanship that define luxury and timeless elegance.",
        metaKeywords: "signature jewelry, luxury collection, iconic jewelry, Femlura signature, premium jewelry, designer jewelry",
      },
    }),
    prisma.collection.upsert({
      where: { slug: "bridal" },
      update: {},
      create: {
        name: "Bridal Collection",
        nameAr: "مجموعة العرائس",
        slug: "bridal",
        description: "Exquisite pieces for your special day. From engagement rings to wedding jewelry, make your celebration unforgettable.",
        image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=800",
        featured: true,
        metaTitle: "Bridal Collection - Wedding & Engagement Jewelry",
        metaDescription: "Find the perfect bridal jewelry at Femlura. Stunning engagement rings, wedding bands, and bridal sets. Make your special day unforgettable.",
        metaKeywords: "bridal jewelry, wedding jewelry, engagement rings, wedding bands, bridal sets, wedding accessories",
      },
    }),
    prisma.collection.upsert({
      where: { slug: "everyday-elegance" },
      update: {},
      create: {
        name: "Everyday Elegance",
        nameAr: "أناقة يومية",
        slug: "everyday-elegance",
        description: "Refined pieces for daily luxury. Elevate your everyday style with our versatile and elegant jewelry.",
        image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=800",
        featured: true,
        metaTitle: "Everyday Elegance - Daily Luxury Jewelry",
        metaDescription: "Elevate your everyday style with Femlura's Everyday Elegance collection. Versatile, refined pieces perfect for work, casual outings, or any occasion.",
        metaKeywords: "everyday jewelry, daily wear jewelry, versatile jewelry, casual luxury, minimalist jewelry, elegant accessories",
      },
    }),
  ]);

  // Create products with SEO
  console.log("Creating products...");
  const products = [
    {
      name: "Golden Elegance Necklace",
      nameAr: "قلادة الأناقة الذهبية",
      slug: "golden-elegance-necklace",
      description: "A stunning 18K gold necklace featuring an intricate lotus pendant adorned with brilliant-cut diamonds. This signature piece embodies the essence of timeless elegance.",
      descriptionAr: "قلادة من الذهب عيار 18 قيراط تتميز بقلادة لوتس معقدة مرصعة بالماس اللامع. هذه القطعة المميزة تجسد جوهر الأناقة الخالدة.",
      price: 12500,
      comparePrice: 15000,
      sku: "FML-NK-001",
      material: "18K Gold, Diamonds",
      materialAr: "ذهب عيار 18، ماس",
      weight: "12g",
      dimensions: "45cm chain length",
      categoryId: categories[0].id,
      featured: true,
      isNew: true,
      metaTitle: "Golden Elegance Necklace | 18K Gold & Diamond Pendant",
      metaDescription: "Discover the Golden Elegance Necklace from Femlura. Stunning 18K gold with brilliant-cut diamond lotus pendant. Handcrafted luxury that embodies timeless elegance.",
      metaKeywords: "gold necklace, diamond pendant, 18K gold jewelry, lotus necklace, luxury necklace, Femlura",
      images: [
        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800",
        "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=800",
      ],
    },
    {
      name: "Diamond Solitaire Ring",
      nameAr: "خاتم الماسة الفردية",
      slug: "diamond-solitaire-ring",
      description: "A classic solitaire ring featuring a 1-carat brilliant-cut diamond set in 18K white gold. The epitome of sophisticated simplicity.",
      descriptionAr: "خاتم كلاسيكي يتميز بماسة مقطوعة ببريق بوزن 1 قيراط مرصعة في ذهب أبيض عيار 18. قمة البساطة الراقية.",
      price: 28000,
      comparePrice: null,
      sku: "FML-RG-001",
      material: "18K White Gold, Diamond",
      materialAr: "ذهب أبيض عيار 18، ماس",
      weight: "5g",
      dimensions: "Available in sizes 5-9",
      categoryId: categories[1].id,
      featured: true,
      isNew: false,
      metaTitle: "Diamond Solitaire Ring | 1-Carat 18K White Gold",
      metaDescription: "Classic 1-carat diamond solitaire ring in 18K white gold. The epitome of sophisticated simplicity. Perfect for engagements or as a timeless gift.",
      metaKeywords: "diamond solitaire ring, 1 carat diamond, 18K white gold ring, engagement ring, luxury ring, Femlura",
      images: [
        "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=800",
        "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=800",
      ],
    },
    {
      name: "Pearl Drop Earrings",
      nameAr: "أقراط اللؤلؤ المتدلية",
      slug: "pearl-drop-earrings",
      description: "Elegant freshwater pearl earrings with 18K gold settings. These versatile pieces add a touch of sophistication to any ensemble.",
      descriptionAr: "أقراط لؤلؤ المياه العذبة الأنيقة مع إطارات من الذهب عيار 18. هذه القطع المتعددة الاستخدامات تضيف لمسة من الرقي إلى أي ملابس.",
      price: 8500,
      comparePrice: 9500,
      sku: "FML-ER-001",
      material: "18K Gold, Freshwater Pearls",
      materialAr: "ذهب عيار 18، لؤلؤ المياه العذبة",
      weight: "6g",
      dimensions: "3cm drop length",
      categoryId: categories[2].id,
      featured: true,
      isNew: true,
      metaTitle: "Pearl Drop Earrings | 18K Gold & Freshwater Pearl",
      metaDescription: "Elegant freshwater pearl drop earrings with 18K gold settings. Versatile, sophisticated pieces perfect for any occasion. Handcrafted luxury by Femlura.",
      metaKeywords: "pearl earrings, drop earrings, freshwater pearl, 18K gold earrings, elegant earrings, Femlura",
      images: [
        "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800",
        "https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=800",
      ],
    },
    {
      name: "Gold Chain Bracelet",
      nameAr: "سوار السلسلة الذهبية",
      slug: "gold-chain-bracelet",
      description: "A delicate yet bold 18K gold chain bracelet with a secure clasp. Perfect for everyday luxury or special occasions.",
      descriptionAr: "سوار سلسلة من الذهب عيار 18 رقيق لكن جريء مع قفل آمن. مثالي للفخامة اليومية أو المناسبات الخاصة.",
      price: 9800,
      comparePrice: null,
      sku: "FML-BR-001",
      material: "18K Gold",
      materialAr: "ذهب عيار 18",
      weight: "8g",
      dimensions: "18cm length",
      categoryId: categories[3].id,
      featured: true,
      isNew: false,
      metaTitle: "Gold Chain Bracelet | 18K Solid Gold",
      metaDescription: "Delicate yet bold 18K gold chain bracelet with secure clasp. Perfect for everyday luxury or special occasions. Handcrafted elegance by Femlura.",
      metaKeywords: "gold bracelet, chain bracelet, 18K gold bracelet, luxury bracelet, everyday jewelry, Femlura",
      images: [
        "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=800",
        "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=800",
      ],
    },
    {
      name: "Eternity Band",
      nameAr: "خاتم الأبدية",
      slug: "eternity-band",
      description: "A stunning eternity band featuring channel-set diamonds encircling the entire ring. A symbol of endless love and commitment.",
      descriptionAr: "خاتم أبدية مذهل يتميز بماسات مرصعة بالقناة تحيط بالخاتم بالكامل. رمز للحب والالتزام اللانهائي.",
      price: 18500,
      comparePrice: 22000,
      sku: "FML-RG-002",
      material: "Platinum, Diamonds",
      materialAr: "بلاتين، ماس",
      weight: "4g",
      dimensions: "Available in sizes 5-8",
      categoryId: categories[1].id,
      featured: false,
      isNew: true,
      metaTitle: "Diamond Eternity Band | Platinum & Channel-Set Diamonds",
      metaDescription: "Stunning platinum eternity band with channel-set diamonds encircling the entire ring. A symbol of endless love. Perfect for weddings and anniversaries.",
      metaKeywords: "eternity band, diamond eternity ring, platinum ring, wedding band, anniversary ring, Femlura",
      images: [
        "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=800",
        "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=800",
      ],
    },
    {
      name: "Rose Gold Pendant",
      nameAr: "قلادة الذهب الوردي",
      slug: "rose-gold-pendant",
      description: "A delicate rose gold pendant featuring a heart-shaped design with pavé diamonds. The perfect gift for someone special.",
      descriptionAr: "قلادة من الذهب الوردي الرقيق تتميز بتصميم على شكل قلب مع ماس بافيه. الهدية المثالية لشخص مميز.",
      price: 7500,
      comparePrice: null,
      sku: "FML-NK-002",
      material: "18K Rose Gold, Diamonds",
      materialAr: "ذهب وردي عيار 18، ماس",
      weight: "4g",
      dimensions: "40cm chain length",
      categoryId: categories[0].id,
      featured: false,
      isNew: false,
      metaTitle: "Rose Gold Heart Pendant | 18K Rose Gold & Pavé Diamonds",
      metaDescription: "Delicate 18K rose gold heart pendant with pavé diamonds. The perfect gift for someone special. Handcrafted luxury necklace by Femlura.",
      metaKeywords: "rose gold pendant, heart necklace, diamond pendant, 18K rose gold, gift jewelry, Femlura",
      images: [
        "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=800",
        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800",
      ],
    },
  ];

  for (const product of products) {
    const { images, ...productData } = product;

    const createdProduct = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        ...productData,
        images: {
          create: images.map((url, index) => ({
            url,
            alt: product.name,
            position: index,
          })),
        },
      },
    });

    // Add to signature collection
    if (product.featured) {
      await prisma.collectionProduct.upsert({
        where: {
          collectionId_productId: {
            collectionId: collections[0].id,
            productId: createdProduct.id,
          },
        },
        update: {},
        create: {
          collectionId: collections[0].id,
          productId: createdProduct.id,
        },
      });
    }
  }

  // Create admin user
  console.log("Creating admin user...");
  const adminPassword = await hash("admin123", 12);
  await prisma.user.upsert({
    where: { email: "admin@femlura.com" },
    update: { password: adminPassword },
    create: {
      email: "admin@femlura.com",
      name: "Admin",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  // Create Page SEO
  console.log("Creating page SEO...");
  const pageSeoData = [
    {
      page: "home",
      metaTitle: "Femlura | Luxury Handcrafted Jewelry - Egyptian Elegance",
      metaDescription: "Discover exquisite handcrafted luxury jewelry at Femlura. Gold necklaces, diamond rings, elegant earrings & bracelets. Premium Egyptian jewelry for the modern woman.",
      metaKeywords: "luxury jewelry, gold jewelry, diamond jewelry, Egyptian jewelry, handcrafted jewelry, Femlura, fine jewelry, bridal jewelry",
    },
    {
      page: "shop",
      metaTitle: "Shop Luxury Jewelry | Gold, Diamond & Pearl Collections",
      metaDescription: "Browse our curated collection of luxury jewelry. Handcrafted necklaces, rings, earrings, and bracelets in 18K gold, diamonds, and precious gems. Free shipping over E£5,000.",
      metaKeywords: "shop jewelry, buy jewelry online, gold jewelry shop, diamond jewelry store, luxury jewelry collection, Femlura shop",
    },
    {
      page: "about",
      metaTitle: "About Femlura | Our Story & Craftsmanship Heritage",
      metaDescription: "Learn about Femlura's commitment to exceptional craftsmanship and timeless elegance. Our master artisans create exquisite pieces that celebrate the art of fine jewelry.",
      metaKeywords: "about Femlura, jewelry craftsmanship, Egyptian jewelry maker, handmade jewelry, artisan jewelry, luxury brand story",
    },
    {
      page: "contact",
      metaTitle: "Contact Us | Femlura Customer Support & Inquiries",
      metaDescription: "Get in touch with Femlura. Questions about our luxury jewelry collection, orders, or custom pieces? Our team is here to help. Visit us in Zamalek, Cairo.",
      metaKeywords: "contact Femlura, jewelry store contact, customer support, Cairo jewelry store, Zamalek jewelry shop",
    },
    {
      page: "collections",
      metaTitle: "Jewelry Collections | Signature, Bridal & Everyday Elegance",
      metaDescription: "Explore Femlura's curated jewelry collections. From our iconic Signature pieces to Bridal sets and Everyday Elegance. Find your perfect collection.",
      metaKeywords: "jewelry collections, signature jewelry, bridal collection, everyday jewelry, curated collections, Femlura collections",
    },
    {
      page: "cart",
      metaTitle: "Shopping Cart | Review Your Selection",
      metaDescription: "Review your selected luxury jewelry items. Proceed to checkout to complete your Femlura purchase.",
      metaKeywords: "shopping cart, jewelry cart, checkout, Femlura cart",
    },
    {
      page: "wishlist",
      metaTitle: "Wishlist | Your Saved Favorites",
      metaDescription: "View your saved luxury jewelry favorites. Add to cart when you're ready to make these beautiful pieces yours.",
      metaKeywords: "wishlist, saved items, favorite jewelry, Femlura wishlist",
    },
    {
      page: "checkout",
      metaTitle: "Secure Checkout | Complete Your Order",
      metaDescription: "Complete your Femlura order with our secure checkout. Multiple payment options available including WhatsApp ordering and Cash on Delivery.",
      metaKeywords: "checkout, secure payment, order jewelry, Femlura checkout",
    },
  ];

  for (const seo of pageSeoData) {
    await prisma.pageSeo.upsert({
      where: { page: seo.page },
      update: {},
      create: seo,
    });
  }

  console.log("✅ Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
