import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create default settings
  console.log("Creating settings...");
  await prisma.settings.upsert({
    where: { id: "default-settings" },
    update: {},
    create: {
      id: "default-settings",
      siteName: "Femlura",
      tagline: "The Art of Elegance",
      whatsappEnabled: true,
      whatsappNumber: "+201234567890",
      paymobEnabled: false,
      codEnabled: true,
      currency: "EGP",
      currencySymbol: "E£",
      shippingFee: 50,
      freeShippingThreshold: 5000,
      instagramUrl: "https://instagram.com/femlura",
      facebookUrl: "https://facebook.com/femlura",
      contactEmail: "hello@femlura.com",
      contactPhone: "+201234567890",
      address: "123 Luxury Avenue, Zamalek, Cairo, Egypt",
    },
  });

  // Create categories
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
      },
    }),
  ]);

  // Create collections
  console.log("Creating collections...");
  const collections = await Promise.all([
    prisma.collection.upsert({
      where: { slug: "signature" },
      update: {},
      create: {
        name: "Signature Collection",
        nameAr: "المجموعة المميزة",
        slug: "signature",
        description: "Our iconic pieces that define luxury and elegance",
        image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=800",
        featured: true,
      },
    }),
    prisma.collection.upsert({
      where: { slug: "bridal" },
      update: {},
      create: {
        name: "Bridal Collection",
        nameAr: "مجموعة العرائس",
        slug: "bridal",
        description: "Exquisite pieces for your special day",
        image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=800",
        featured: true,
      },
    }),
    prisma.collection.upsert({
      where: { slug: "everyday-elegance" },
      update: {},
      create: {
        name: "Everyday Elegance",
        nameAr: "أناقة يومية",
        slug: "everyday-elegance",
        description: "Refined pieces for daily luxury",
        image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=800",
        featured: true,
      },
    }),
  ]);

  // Create products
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
  await prisma.user.upsert({
    where: { email: "admin@femlura.com" },
    update: {},
    create: {
      email: "admin@femlura.com",
      name: "Admin",
      role: "ADMIN",
    },
  });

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
