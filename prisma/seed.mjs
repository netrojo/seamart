import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function slugify(input, suffix = "") {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") + suffix
  );
}

async function main() {
  // 1. Admin user ---------------------------------------------------------
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@seamart.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "admin123";

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        name: "Store Admin",
        email: adminEmail,
        password: await bcrypt.hash(adminPassword, 10),
        role: "ADMIN",
      },
    });
    console.log("Created admin user:", adminEmail);
  }

  // 2. A demo customer ----------------------------------------------------
  const customerEmail = "customer@seamart.com";
  if (!(await prisma.user.findUnique({ where: { email: customerEmail } }))) {
    await prisma.user.create({
      data: {
        name: "Demo Customer",
        email: customerEmail,
        password: await bcrypt.hash("customer123", 10),
        role: "CUSTOMER",
      },
    });
    console.log("Created demo customer:", customerEmail);
  }

  // 3. Categories ---------------------------------------------------------
  const categories = [
    {
      name: "Electronics",
      nameAr: "إلكترونيات",
      description: "Gadgets, audio and smart devices",
      descriptionAr: "أجهزة وأدوات صوتية وذكية",
      image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Fashion",
      nameAr: "أزياء",
      description: "Clothing, footwear and accessories",
      descriptionAr: "ملابس وأحذية وإكسسوارات",
      image: "https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Home & Kitchen",
      nameAr: "المنزل والمطبخ",
      description: "Cookware, decor and home essentials",
      descriptionAr: "أواني وديكور ومستلزمات منزلية",
      image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Beauty & Care",
      nameAr: "الجمال والعناية",
      description: "Skincare, grooming and wellness",
      descriptionAr: "عناية بالبشرة وحلاقة وعافية",
      image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Sports & Outdoors",
      nameAr: "الرياضة والهواء الطلق",
      description: "Gear for training and adventure",
      descriptionAr: "معدات للتدريب والمغامرة",
      image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=800&auto=format&fit=crop",
    },
  ];

  const categoryMap = new Map();
  for (const c of categories) {
    const slug = slugify(c.name);
    const existing = await prisma.category.findUnique({ where: { slug } });
    // Only backfill Arabic copy on categories that don't have it yet; never
    // overwrite content the admin has edited.
    const row = existing
      ? existing.nameAr
        ? existing
        : await prisma.category.update({
            where: { id: existing.id },
            data: { nameAr: c.nameAr, descriptionAr: existing.descriptionAr ?? c.descriptionAr },
          })
      : await prisma.category.create({
          data: {
            name: c.name,
            nameAr: c.nameAr,
            slug,
            description: c.description,
            descriptionAr: c.descriptionAr,
            image: c.image,
          },
        });
    categoryMap.set(c.name, row);
  }

  // 4. Products -----------------------------------------------------------
  const products = [
    {
      name: "Aurora Wireless Headphones",
      nameAr: "سماعات أورورا اللاسلكية",
      description:
        "Over-ear wireless headphones with active noise cancellation, 40-hour battery life and studio-grade sound.",
      descriptionAr:
        "سماعات رأس لاسلكية فوق الأذن مزودة بخاصية إلغاء الضوضاء النشط، عمر بطارية يدوم 40 ساعة، وصوت بجودة الاستوديو.",
      price: 199.99,
      compareAtPrice: 249.99,
      stock: 24,
      sku: "AUD-1001",
      category: "Electronics",
      featured: true,
      images: [
        "https://images.unsplash.com/photo-1737291937135-3a0fcb5e0c44?w=1200&q=80&auto=format&fit=crop",
      ],
    },
    {
      name: "Nimbus Smart Speaker",
      nameAr: "مكبر الصوت الذكي نيمبوس",
      description:
        "Compact smart speaker with 360° sound, voice control and multi-room streaming support.",
      descriptionAr:
        "مكبر صوت ذكي وصغير الحجم بصوت محيطي 360 درجة، مع تحكم صوتي ودعم البث عبر عدة غرف.",
      price: 89.99,
      compareAtPrice: null,
      stock: 40,
      sku: "ELE-2002",
      category: "Electronics",
      featured: true,
      images: [
        "https://images.unsplash.com/photo-1586078875290-c22eb791ad5d?w=1200&q=80&auto=format&fit=crop",
      ],
    },
    {
      name: "Pulse Fitness Tracker",
      nameAr: "سوار بولس لتتبع اللياقة البدنية",
      description:
        "Water-resistant fitness band with heart-rate monitoring, GPS and 14-day battery life.",
      descriptionAr:
        "سوار لياقة بدنية مقاوم للماء مع خاصية مراقبة معدل ضربات القلب، ونظام تحديد الموقع (GPS)، وبطارية تدوم لمدة 14 يوماً.",
      price: 59.99,
      compareAtPrice: 79.99,
      stock: 60,
      sku: "ELE-3003",
      category: "Sports & Outdoors",
      featured: true,
      images: [
        "https://images.unsplash.com/photo-1787834963970-0ca617742a6b?w=1200&q=80&auto=format&fit=crop",
      ],
    },
    {
      name: "Drift Minimal Sneakers",
      nameAr: "حذاء دريفت الرياضي بتصميم بسيط",
      description:
        "Breathable knit sneakers with cushioned soles designed for all-day comfort.",
      descriptionAr:
        "حذاء رياضي منسوج ومسامي بنعل مبطن، مصمم لراحة يدوم طوال اليوم.",
      price: 84.5,
      compareAtPrice: null,
      stock: 32,
      sku: "FAS-4004",
      category: "Fashion",
      featured: true,
      images: [
        "https://images.unsplash.com/photo-1625860191460-10a66c7384fb?w=1200&q=80&auto=format&fit=crop",
      ],
    },
    {
      name: "Terra Canvas Tote",
      nameAr: "حقيبة تسوق قماشية من تيرا",
      description:
        "Durable organic-cotton carry-all with interior pockets and a reinforced base.",
      descriptionAr:
        "حقيبة واسعة ومتينة من القطن العضوي، مزودة جيوب داخلية وقاعدة معززة.",
      price: 42.0,
      compareAtPrice: 55.0,
      stock: 75,
      sku: "FAS-5005",
      category: "Fashion",
      featured: false,
      images: [
        "https://images.unsplash.com/photo-1772890753143-bf12df009a51?w=1200&q=80&auto=format&fit=crop",
      ],
    },
    {
      name: "Ember Pour-Over Kettle",
      nameAr: "غلاية إمبر المخصصة للتقطير",
      description:
        "Precision gooseneck kettle with temperature control, ideal for pour-over coffee.",
      descriptionAr:
        "غلاية دقيقة بعنق إوزة مزودة بخاصية التحكم في درجات الحرارة، مثالية لتحضير القهوة المقطرة.",
      price: 74.99,
      compareAtPrice: 94.99,
      stock: 18,
      sku: "HOM-6006",
      category: "Home & Kitchen",
      featured: true,
      images: [
        "https://images.unsplash.com/photo-1768674150917-55b1ddf46a02?w=1200&q=80&auto=format&fit=crop",
      ],
    },
    {
      name: "Linen Cloud Throw Blanket",
      nameAr: "بطانية رمي خفيفة",
      description:
        "Lightweight stonewashed linen throw, perfect for cozy evenings on the couch.",
      descriptionAr:
        "بطانية رمي خفيفة من الكتان المغسول بالحجارة، مثالية للأمسيات الدافئة على الأريكة.",
      price: 49.99,
      compareAtPrice: null,
      stock: 55,
      sku: "HOM-7007",
      category: "Home & Kitchen",
      featured: false,
      images: [
        "https://images.unsplash.com/photo-1759722668767-3f9cb7468b7b?w=1200&q=80&auto=format&fit=crop",
      ],
    },
    {
      name: "Glow Vitamin-C Serum",
      nameAr: "سيروم فيتامين سي للنضارة والتفتيح",
      description:
        "Brightening vitamin-C facial serum with hyaluronic acid for daily radiance.",
      descriptionAr:
        "سيروم وجه لتفتيح البشرة بفيتامين سي وحمض الهيالورونيك لنضارة يومية.",
      price: 29.99,
      compareAtPrice: 36.0,
      stock: 90,
      sku: "BEA-8008",
      category: "Beauty & Care",
      featured: false,
      images: [
        "https://images.unsplash.com/photo-1745159338135-39f6b462b382?w=1200&q=80&auto=format&fit=crop",
      ],
    },
    {
      name: "Peak Insulated Bottle 1L",
      nameAr: "زجاجة بيك المعزولة سعة 1 لتر",
      description:
        "Double-wall vacuum-insulated bottle that keeps drinks cold 24h and hot 12h.",
      descriptionAr:
        "قارورة حرارية بجدار مزدوج مفرغ من الهواء، تحفظ المشروبات باردة لمدة 24 ساعة وساخنة لمدة 12 ساعة.",
      price: 27.5,
      compareAtPrice: null,
      stock: 120,
      sku: "OUT-9009",
      category: "Sports & Outdoors",
      featured: false,
      images: [
        "https://images.unsplash.com/photo-1616170919057-5946e5f0c9f6?w=1200&q=80&auto=format&fit=crop",
      ],
    },
  ];

  for (const [i, p] of products.entries()) {
    const slug = slugify(p.name, `-${i + 1}`);
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) {
      if (!existing.nameAr) {
        await prisma.product.update({
          where: { id: existing.id },
          data:
            existing.descriptionAr
              ? { nameAr: p.nameAr }
              : { nameAr: p.nameAr, descriptionAr: p.descriptionAr },
        });
      }
      continue;
    }

    await prisma.product.create({
      data: {
        name: p.name,
        nameAr: p.nameAr,
        slug,
        description: p.description,
        descriptionAr: p.descriptionAr,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        stock: p.stock,
        sku: p.sku,
        isFeatured: p.featured,
        images: p.images,
        categoryId: categoryMap.get(p.category)?.id ?? null,
      },
    });
    console.log("Created product:", p.name);
  }

  // 5. Product variants ---------------------------------------------------
  const productBySlug = async (index) =>
    prisma.product.findUnique({ where: { slug: slugify(products[index].name, `-${index + 1}`) } });

  const variantsByProduct = [
    { index: 3, variants: [ // Drift Minimal Sneakers
      { name: "Sand · 8", price: null, stock: 12, sku: "FAS-4004-S8" },
      { name: "Sand · 9", price: null, stock: 10, sku: "FAS-4004-S9" },
      { name: "Midnight · 8", price: null, stock: 6, sku: "FAS-4004-M8" },
      { name: "Midnight · 9", price: null, stock: 4, sku: "FAS-4004-M9" },
    ]},
    { index: 1, variants: [ // Nimbus Smart Speaker
      { name: "Charcoal", price: null, stock: 15, sku: "ELE-2002-CH" },
      { name: "Fog", price: null, stock: 12, sku: "ELE-2002-FG" },
      { name: "Sage", price: 99.99, stock: 8, sku: "ELE-2002-SG" },
    ]},
    { index: 6, variants: [ // Linen Cloud Throw Blanket
      { name: "Natural", price: null, stock: 20, sku: "HOM-7007-NT" },
      { name: "Soft Grey", price: null, stock: 18, sku: "HOM-7007-SG" },
      { name: "Dusty Rose", price: null, stock: 12, sku: "HOM-7007-DR" },
    ]},
    { index: 7, variants: [ // Glow Vitamin-C Serum
      { name: "30ml", price: null, stock: 40, sku: "BEA-8008-30" },
      { name: "50ml", price: 37.99, stock: 25, sku: "BEA-8008-50" },
    ]},
    { index: 5, variants: [ // Ember Pour-Over Kettle
      { name: "Matte Black", price: null, stock: 8, sku: "HOM-6006-MB" },
      { name: "Champagne", price: 84.99, stock: 6, sku: "HOM-6006-CH" },
    ]},
  ];

  for (let i = 0; i < variantsByProduct.length; i++) {
    const { index, variants } = variantsByProduct[i];
    const product = await productBySlug(index);
    if (!product) continue;
    for (const v of variants) {
      const existing = await prisma.productVariant.findFirst({
        where: { productId: product.id, name: v.name },
      });
      if (existing) continue;
      await prisma.productVariant.create({
        data: { ...v, productId: product.id, price: v.price, isActive: true },
      });
      console.log("Created variant:", product.name, "-", v.name);
    }
  }

  // 6. Bundles ------------------------------------------------------------
  const bundleDefinitions = [
    {
      name: "Home Barista Kit",
      nameAr: "طقم الباريستا المنزلي",
      description: "Everything you need to brew café-grade pour-over at home: a precise temperature-controlled kettle paired with a room-filling smart speaker to set the mood.",
      descriptionAr: "كل ما تحتاجه لتحضير قهوة مقطّرة بمستوى المقاهي في المنزل: غلاية دقيقة بتحكم في الحرارة مع مكبر صوت ذكي يملأ الغرفة.",
      price: 150.0,
      features: { isFeatured: true },
      items: [
        { productIndex: 5, quantity: 1 }, // Ember Pour-Over Kettle
        { productIndex: 1, quantity: 1 }, // Nimbus Smart Speaker
      ],
    },
    {
      name: "Active Lifestyle Bundle",
      nameAr: "طقم الحياة النشطة",
      description: "Track your training with a water-resistant fitness band and stay hydrated with an insulated bottle that keeps drinks cold for a full day.",
      descriptionAr: "تابع تدريبك بساعة لياقة مقاومة للماء وحافظ على الترطيب بزجاجة معزولة تحفظ المشروبات باردة طوال اليوم.",
      price: null,
      features: { isFeatured: true },
      items: [
        { productIndex: 2, quantity: 1 }, // Pulse Fitness Tracker
        { productIndex: 8, quantity: 1 }, // Peak Insulated Bottle
      ],
    },
  ];

  for (const def of bundleDefinitions) {
    const slug = slugify(def.name);
    const existing = await prisma.bundle.findUnique({ where: { slug } });
    if (existing) {
      if (!existing.nameAr) {
        await prisma.bundle.update({
          where: { id: existing.id },
          data: { nameAr: def.nameAr, descriptionAr: existing.descriptionAr ?? def.descriptionAr },
        });
      }
      continue;
    }

    const items = [];
    for (const item of def.items) {
      const product = await productBySlug(item.productIndex);
      if (!product) continue;
      items.push({ productId: product.id, quantity: item.quantity });
    }

    if (items.length === 0) continue;

    await prisma.bundle.create({
      data: {
        name: def.name,
        nameAr: def.nameAr,
        slug,
        description: def.description,
        descriptionAr: def.descriptionAr,
        price: def.price,
        image: null,
        isActive: true,
        isFeatured: def.features.isFeatured,
        items: { create: items },
      },
    });
    console.log("Created bundle:", def.name);
  }

  console.log("\nSeed complete.");
  console.log(`  Admin login:    ${adminEmail} / ${adminPassword}`);
  console.log(`  Customer login: ${customerEmail} / customer123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });