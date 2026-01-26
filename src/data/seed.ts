import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const categories = [
  {
    name: "Necklaces",
    nameAr: "قلادات",
    slug: "necklaces",
    description: "Elegant necklaces that make a statement",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=600",
  },
  {
    name: "Rings",
    nameAr: "خواتم",
    slug: "rings",
    description: "Timeless rings for every occasion",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=600",
  },
  {
    name: "Earrings",
    nameAr: "أقراط",
    slug: "earrings",
    description: "Stunning earrings to complement your style",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600",
  },
  {
    name: "Bracelets",
    nameAr: "أساور",
    slug: "bracelets",
    description: "Beautiful bracelets for every wrist",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=600",
  },
];

const collections = [
  {
    name: "Eternal Gold",
    nameAr: "الذهب الأبدي",
    slug: "eternal-gold",
    description: "Timeless pieces crafted in pure 18K gold",
    descriptionAr: "قطع خالدة مصنوعة من الذهب الخالص عيار 18",
    image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=800",
    featured: true,
  },
  {
    name: "Midnight Diamonds",
    nameAr: "ألماس منتصف الليل",
    slug: "midnight-diamonds",
    description: "Brilliant diamonds that capture the night sky",
    descriptionAr: "ألماس رائع يجسد سماء الليل",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=800",
    featured: true,
  },
  {
    name: "Pearl Essence",
    nameAr: "جوهر اللؤلؤ",
    slug: "pearl-essence",
    description: "Classic elegance redefined with lustrous pearls",
    descriptionAr: "أناقة كلاسيكية معاد تعريفها بلآلئ لامعة",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800",
    featured: true,
  },
];

const products = [
  {
    name: "Golden Elegance Necklace",
    nameAr: "قلادة الأناقة الذهبية",
    slug: "golden-elegance-necklace",
    description: "A stunning 18K gold necklace featuring intricate chain work and a delicate pendant. This timeless piece transitions seamlessly from day to evening wear.",
    descriptionAr: "قلادة ذهبية مذهلة عيار 18 تتميز بعمل سلسلة معقد وقلادة رقيقة.",
    price: 12500,
    material: "18K Gold",
    materialAr: "ذهب عيار 18",
    weight: "8.5g",
    inStock: true,
    stockQuantity: 10,
    featured: true,
    isNew: true,
    categorySlug: "necklaces",
    collectionSlugs: ["eternal-gold"],
    images: [
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=600",
      "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=600",
    ],
  },
  {
    name: "Diamond Solitaire Ring",
    nameAr: "خاتم الألماس المنفرد",
    slug: "diamond-solitaire-ring",
    description: "A breathtaking solitaire ring featuring a 1-carat brilliant-cut diamond set in 18K white gold. The perfect symbol of eternal love.",
    descriptionAr: "خاتم منفرد خلاب يتميز بألماس مقطوع بشكل رائع بوزن قيراط واحد مرصع في ذهب أبيض عيار 18.",
    price: 28000,
    comparePrice: 32000,
    material: "18K White Gold, Diamond",
    materialAr: "ذهب أبيض عيار 18، ألماس",
    weight: "4.2g",
    inStock: true,
    stockQuantity: 5,
    featured: true,
    isNew: false,
    categorySlug: "rings",
    collectionSlugs: ["midnight-diamonds"],
    images: [
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=600",
      "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=600",
    ],
  },
  {
    name: "Pearl Drop Earrings",
    nameAr: "أقراط اللؤلؤ المتدلية",
    slug: "pearl-drop-earrings",
    description: "Elegant drop earrings featuring lustrous freshwater pearls suspended from delicate 18K gold hooks. A classic design with modern sophistication.",
    descriptionAr: "أقراط متدلية أنيقة تتميز بلآلئ المياه العذبة اللامعة معلقة من خطافات ذهبية عيار 18 الرقيقة.",
    price: 8500,
    material: "18K Gold, Freshwater Pearls",
    materialAr: "ذهب عيار 18، لؤلؤ المياه العذبة",
    weight: "5.8g",
    inStock: true,
    stockQuantity: 15,
    featured: true,
    isNew: true,
    categorySlug: "earrings",
    collectionSlugs: ["pearl-essence"],
    images: [
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600",
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=600",
    ],
  },
  {
    name: "Gold Chain Bracelet",
    nameAr: "سوار السلسلة الذهبية",
    slug: "gold-chain-bracelet",
    description: "A sophisticated chain bracelet crafted in 18K yellow gold with a secure lobster clasp. The perfect everyday luxury piece.",
    descriptionAr: "سوار سلسلة متطور مصنوع من الذهب الأصفر عيار 18 مع مشبك آمن.",
    price: 9800,
    material: "18K Yellow Gold",
    materialAr: "ذهب أصفر عيار 18",
    weight: "12g",
    inStock: true,
    stockQuantity: 8,
    featured: true,
    isNew: false,
    categorySlug: "bracelets",
    collectionSlugs: ["eternal-gold"],
    images: [
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=600",
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=600",
    ],
  },
  {
    name: "Diamond Hoop Earrings",
    nameAr: "أقراط الحلقات الماسية",
    slug: "diamond-hoop-earrings",
    description: "Stunning hoop earrings encrusted with brilliant-cut diamonds set in 18K white gold. A statement piece that captures light from every angle.",
    descriptionAr: "أقراط حلقات مذهلة مرصعة بالألماس المقطوع بشكل رائع في ذهب أبيض عيار 18.",
    price: 18500,
    material: "18K White Gold, Diamonds",
    materialAr: "ذهب أبيض عيار 18، ألماس",
    weight: "7.2g",
    inStock: true,
    stockQuantity: 6,
    featured: false,
    isNew: true,
    categorySlug: "earrings",
    collectionSlugs: ["midnight-diamonds"],
    images: [
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=600",
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600",
    ],
  },
  {
    name: "Vintage Pearl Necklace",
    nameAr: "قلادة اللؤلؤ الكلاسيكية",
    slug: "vintage-pearl-necklace",
    description: "A timeless strand of perfectly matched Akoya pearls with an 18K gold clasp. This classic piece exudes sophistication and grace.",
    descriptionAr: "خيط خالد من لآلئ أكويا المتطابقة تمامًا مع مشبك ذهبي عيار 18.",
    price: 15800,
    material: "18K Gold, Akoya Pearls",
    materialAr: "ذهب عيار 18، لآلئ أكويا",
    weight: "45g",
    inStock: true,
    stockQuantity: 4,
    featured: false,
    isNew: false,
    categorySlug: "necklaces",
    collectionSlugs: ["pearl-essence"],
    images: [
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=600",
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=600",
    ],
  },
  {
    name: "Rose Gold Band Ring",
    nameAr: "خاتم الذهب الوردي",
    slug: "rose-gold-band-ring",
    description: "A sleek and modern band ring crafted in warm 18K rose gold. Minimalist design meets luxurious quality.",
    descriptionAr: "خاتم أنيق وعصري مصنوع من الذهب الوردي الدافئ عيار 18.",
    price: 6500,
    material: "18K Rose Gold",
    materialAr: "ذهب وردي عيار 18",
    weight: "3.8g",
    inStock: true,
    stockQuantity: 20,
    featured: false,
    isNew: true,
    categorySlug: "rings",
    collectionSlugs: ["eternal-gold"],
    images: [
      "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=600",
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=600",
    ],
  },
  {
    name: "Diamond Tennis Bracelet",
    nameAr: "سوار التنس الماسي",
    slug: "diamond-tennis-bracelet",
    description: "A classic tennis bracelet featuring a continuous line of brilliant-cut diamonds set in 18K white gold. The ultimate symbol of elegance.",
    descriptionAr: "سوار تنس كلاسيكي يتميز بخط متواصل من الألماس المقطوع بشكل رائع في ذهب أبيض عيار 18.",
    price: 45000,
    material: "18K White Gold, Diamonds",
    materialAr: "ذهب أبيض عيار 18، ألماس",
    weight: "15g",
    inStock: false,
    stockQuantity: 0,
    featured: true,
    isNew: false,
    categorySlug: "bracelets",
    collectionSlugs: ["midnight-diamonds"],
    images: [
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=600",
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=600",
    ],
  },
  {
    name: "Layered Gold Necklace",
    nameAr: "قلادة ذهبية متعددة الطبقات",
    slug: "layered-gold-necklace",
    description: "A trendy layered necklace featuring three delicate chains of varying lengths in 18K yellow gold. Perfect for creating a curated look.",
    descriptionAr: "قلادة متعددة الطبقات عصرية تتميز بثلاث سلاسل رقيقة بأطوال مختلفة من الذهب الأصفر عيار 18.",
    price: 11200,
    material: "18K Yellow Gold",
    materialAr: "ذهب أصفر عيار 18",
    weight: "9.5g",
    inStock: true,
    stockQuantity: 12,
    featured: false,
    isNew: true,
    categorySlug: "necklaces",
    collectionSlugs: ["eternal-gold"],
    images: [
      "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=600",
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=600",
    ],
  },
  {
    name: "Pearl Stud Earrings",
    nameAr: "أقراط اللؤلؤ",
    slug: "pearl-stud-earrings",
    description: "Classic pearl studs featuring perfectly round freshwater pearls set on 18K gold posts. Timeless elegance for everyday wear.",
    descriptionAr: "أقراط لؤلؤ كلاسيكية تتميز بلآلئ المياه العذبة المستديرة تمامًا على أعمدة ذهبية عيار 18.",
    price: 4500,
    material: "18K Gold, Freshwater Pearls",
    materialAr: "ذهب عيار 18، لؤلؤ المياه العذبة",
    weight: "2.5g",
    inStock: true,
    stockQuantity: 25,
    featured: false,
    isNew: false,
    categorySlug: "earrings",
    collectionSlugs: ["pearl-essence"],
    images: [
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600",
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=600",
    ],
  },
];

async function main() {
  console.log("🌱 Starting seed...");

  // Create default settings
  console.log("Creating settings...");
  await prisma.settings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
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
      address: "Cairo, Egypt",
    },
  });

  // Create admin user
  console.log("Creating admin user...");
  const hashedPassword = await bcrypt.hash("admin123", 12);
  await prisma.user.upsert({
    where: { email: "admin@femlura.com" },
    update: {},
    create: {
      email: "admin@femlura.com",
      password: hashedPassword,
      name: "Admin",
      role: "ADMIN",
    },
  });

  // Create categories
  console.log("Creating categories...");
  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
  }

  // Create collections
  console.log("Creating collections...");
  for (const collection of collections) {
    await prisma.collection.upsert({
      where: { slug: collection.slug },
      update: collection,
      create: collection,
    });
  }

  // Create products
  console.log("Creating products...");
  for (const product of products) {
    const { categorySlug, collectionSlugs, images, ...productData } = product;

    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
    });

    if (!category) {
      console.error(`Category not found: ${categorySlug}`);
      continue;
    }

    const createdProduct = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        ...productData,
        categoryId: category.id,
      },
      create: {
        ...productData,
        categoryId: category.id,
      },
    });

    // Create product images
    await prisma.productImage.deleteMany({
      where: { productId: createdProduct.id },
    });

    for (let i = 0; i < images.length; i++) {
      await prisma.productImage.create({
        data: {
          url: images[i],
          alt: `${product.name} image ${i + 1}`,
          position: i,
          productId: createdProduct.id,
        },
      });
    }

    // Link to collections
    for (const collectionSlug of collectionSlugs) {
      const collection = await prisma.collection.findUnique({
        where: { slug: collectionSlug },
      });

      if (collection) {
        await prisma.collectionProduct.upsert({
          where: {
            collectionId_productId: {
              collectionId: collection.id,
              productId: createdProduct.id,
            },
          },
          update: {},
          create: {
            collectionId: collection.id,
            productId: createdProduct.id,
          },
        });
      }
    }
  }

  console.log("✅ Seed completed!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
