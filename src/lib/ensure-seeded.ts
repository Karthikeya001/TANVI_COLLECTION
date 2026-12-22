import { prisma } from "./prisma";
import { BRAND_DEFAULTS, getDefaultWhatsappNumber } from "./defaults";

let seedPromise: Promise<void> | null = null;

async function runSeed() {
  const existingCount = await prisma.collection.count();
  const hasBatch2 =
    existingCount > 0
      ? await prisma.saree.findUnique({
          where: { slug: "mustard-gold-plum-silk" },
          select: { id: true },
        })
      : null;
  if (existingCount > 0 && hasBatch2) return;

  await prisma.storeSettings.upsert({
    where: { id: BRAND_DEFAULTS.id },
    update: {},
    create: {
      id: BRAND_DEFAULTS.id,
      brandName: BRAND_DEFAULTS.brandName,
      tagline: BRAND_DEFAULTS.tagline,
      whatsappNumber: getDefaultWhatsappNumber(),
      boutiqueCity: BRAND_DEFAULTS.boutiqueCity,
      instagramUrl: BRAND_DEFAULTS.instagramUrl,
      shippingInfo: BRAND_DEFAULTS.shippingInfo,
      returnsInfo: BRAND_DEFAULTS.returnsInfo,
      paymentInfo: BRAND_DEFAULTS.paymentInfo,
    },
  });

  const collections = [
    {
      name: "Kanjivaram & Heritage Silks",
      slug: "kanjivaram-heritage-silks",
      description: "Heirloom temple borders, contrast zari pallus, and rich festive weaves.",
      sortOrder: 1,
    },
    {
      name: "Checked & Peacock Silks",
      slug: "checked-peacock-silks",
      description: "Crisp handloom-style checks with silver & gold chakra and peacock buttis.",
      sortOrder: 2,
    },
    {
      name: "Kota & Light Festive",
      slug: "kota-light-festive",
      description: "Featherlight zari-lined drapes made for daytime ceremonies and easy elegance.",
      sortOrder: 3,
    },
    {
      name: "Royal Brocade & Wine Silks",
      slug: "royal-brocade-wine-silks",
      description: "Deep jamun, plum, and burgundy tones paired with antique copper-gold brocades.",
      sortOrder: 4,
    },
  ];

  const colMap: Record<string, string> = {};
  for (const c of collections) {
    const saved = await prisma.collection.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
    colMap[c.slug] = saved.id;
  }

  const sarees = [
    {
      slug: "crimson-violet-kanjivaram-silk",
      sku: "TC-RED-01",
      title: "Crimson Kanjivaram Silk Saree",
      collectionId: colMap["kanjivaram-heritage-silks"],
      fabric: "Pure Soft Kanjivaram Silk",
      zariWork: "Antique Gold Temple & Creeper Zari + Rani Striped Pallu",
      colorTone: "Crimson Red & Violet Purple",
      weightGrams: 680,
      careInstructions: "Dry Clean Only • Store in muslin cloth",
      lengthMeters: 5.5,
      widthMeters: 1.1,
      blouseMeters: 0.85,
      blouseNote: "Contrast violet-purple silk blouse piece with gold border included",
      description:
        "A timeless festive crimson silk saree woven with delicate gold-and-pink diamond floral buttis across the body. Framed by a vibrant violet-purple temple zari border and finished with a rich rani-magenta striped pallu and hand-knotted tassels.",
      inStock: true,
      stockQty: 1,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/crimson-violet-kanjivaram-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/crimson-violet-kanjivaram-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/crimson-violet-kanjivaram-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/crimson-violet-kanjivaram-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/crimson-violet-kanjivaram-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
      ],
    },
    {
      slug: "dusty-rose-orange-kota-silk",
      sku: "TC-PNK-02",
      title: "Dusty Rose Kota Silk Saree",
      collectionId: colMap["kota-light-festive"],
      fabric: "Lightweight Silk-Kota Blend",
      zariWork: "Horizontal Gold Hairline Stripes & Mango Paisley Zari Border",
      colorTone: "Dusty Rose Pink & Burnt Orange",
      weightGrams: 460,
      careInstructions: "Dry Clean Recommended",
      lengthMeters: 5.5,
      widthMeters: 1.1,
      blouseMeters: 0.85,
      blouseNote: "Contrast burnt-orange silk blouse piece with zari border included",
      description:
        "Featherlight dusty rose pink drape woven with subtle horizontal gold lines and scattered coin buttis. Paired with a radiant burnt-orange mango-paisley zari border and tassels—effortless to carry from morning poojas to evening celebrations.",
      inStock: true,
      stockQty: 1,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/dusty-rose-orange-kota-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/dusty-rose-orange-kota-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/dusty-rose-orange-kota-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/dusty-rose-orange-kota-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/dusty-rose-orange-kota-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
      ],
    },
    {
      slug: "royal-peacock-blue-checked-silk",
      sku: "TC-BLU-03",
      title: "Peacock Blue Checked Silk Saree",
      collectionId: colMap["checked-peacock-silks"],
      fabric: "Handloom-Feel Checked Soft Silk",
      zariWork: "Silver-Lavender Chakra & Peacock Buttis + Full Brocade Pallu",
      colorTone: "Royal Peacock Blue & Silver",
      weightGrams: 590,
      careInstructions: "Dry Clean Only",
      lengthMeters: 5.5,
      widthMeters: 1.1,
      blouseMeters: 0.85,
      blouseNote: "Matching royal blue silk blouse piece with geometric silver border",
      description:
        "Deep royal peacock-blue silk finely woven with crisp silver grid checks, alternating circular chakra medallions and dancing peacock motifs, and an opulent silver-lavender floral jaal pallu that catches the light with every step.",
      inStock: true,
      stockQty: 1,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/royal-peacock-blue-checked-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/royal-peacock-blue-checked-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/royal-peacock-blue-checked-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/royal-peacock-blue-checked-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/royal-peacock-blue-checked-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
      ],
    },
    {
      slug: "royal-wine-plum-brocade-silk",
      sku: "TC-PRP-04",
      title: "Wine Plum Brocade Silk Saree",
      collectionId: colMap["royal-brocade-wine-silks"],
      fabric: "Rich Heritage Mulberry Silk",
      zariWork: "Antique Gold Floral Buttis & Scalloped Brocade Pallu",
      colorTone: "Deep Wine Plum & Antique Gold",
      weightGrams: 690,
      careInstructions: "Dry Clean Only • Fold inside out",
      lengthMeters: 5.5,
      widthMeters: 1.1,
      blouseMeters: 0.9,
      blouseNote: "Matching wine-plum silk blouse piece with antique gold border",
      description:
        "Regal deep wine-plum silk scattered with neat gold floral buttis and elevated by a grand antique gold scalloped floral brocade pallu and border. Tailored for evening receptions, sangeets, and heirloom gifting.",
      inStock: true,
      stockQty: 1,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/royal-wine-plum-brocade-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/royal-wine-plum-brocade-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/royal-wine-plum-brocade-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/royal-wine-plum-brocade-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/royal-wine-plum-brocade-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
      ],
    },
    {
      slug: "burgundy-wine-copper-zari-silk",
      sku: "TC-MRN-05",
      title: "Deep Burgundy Lotus Silk Saree",
      collectionId: colMap["royal-brocade-wine-silks"],
      fabric: "Pure Rich Lustrous Silk",
      zariWork: "Copper-Gold Diamond Lattice & Lotus Floral Zari",
      colorTone: "Deep Burgundy & Copper Gold",
      weightGrams: 700,
      careInstructions: "Dry Clean Only",
      lengthMeters: 5.5,
      widthMeters: 1.1,
      blouseMeters: 0.9,
      blouseNote: "Deep burgundy silk blouse piece with copper-gold border included",
      description:
        "Signature Tanvi burgundy shade woven with delicate golden floral buttis and a warm terracotta-copper zari border featuring geometric diamond grids and blooming lotus panels. Rich, composed, and effortlessly photogenic.",
      inStock: true,
      stockQty: 1,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/burgundy-wine-copper-zari-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/burgundy-wine-copper-zari-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/burgundy-wine-copper-zari-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/burgundy-wine-copper-zari-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/burgundy-wine-copper-zari-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
      ],
    },
    {
      slug: "mustard-gold-plum-silk",
      sku: "TC-YLW-06",
      title: "Mustard Gold Silk Saree",
      collectionId: colMap["kanjivaram-heritage-silks"],
      fabric: "Pure Rich Lustrous Silk",
      zariWork: "Antique Gold Mango-Paisley Border & Woven Buttis",
      colorTone: "Mustard Yellow & Deep Plum",
      weightGrams: 670,
      careInstructions: "Dry Clean Only • Store in muslin cloth",
      lengthMeters: 5.5,
      widthMeters: 1.1,
      blouseMeters: 0.9,
      blouseNote: "Contrast deep plum silk blouse piece with zari border included",
      description:
        "Vibrant mustard-yellow silk saree accented with delicate gold floral buttis across the body. Framed by a deep plum border with intricate mango-paisley zari and finished with a rich woven pallu and hand-knotted tassels.",
      inStock: true,
      stockQty: 1,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/mustard-gold-plum-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/mustard-gold-plum-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/mustard-gold-plum-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/mustard-gold-plum-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/mustard-gold-plum-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
      ],
    },
    {
      slug: "burnt-orange-plum-silk",
      sku: "TC-ORG-07",
      title: "Burnt Orange & Plum Silk Saree",
      collectionId: colMap["kanjivaram-heritage-silks"],
      fabric: "Pure Rich Lustrous Silk",
      zariWork: "Antique Gold Mango-Paisley Border & Zari Buttis",
      colorTone: "Burnt Orange & Deep Plum",
      weightGrams: 675,
      careInstructions: "Dry Clean Only • Store in muslin cloth",
      lengthMeters: 5.5,
      widthMeters: 1.1,
      blouseMeters: 0.9,
      blouseNote: "Contrast deep plum silk blouse piece with gold border included",
      description:
        "Warm burnt-orange silk drape scattered with fine gold diamond-floral buttis. Paired with a deep plum border featuring traditional mango-paisley zari, a woven heritage pallu, and hand-tied tassels.",
      inStock: true,
      stockQty: 1,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/burnt-orange-plum-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/burnt-orange-plum-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/burnt-orange-plum-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/burnt-orange-plum-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/burnt-orange-plum-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
      ],
    },
    {
      slug: "scarlet-red-paisley-silk",
      sku: "TC-RED-08",
      title: "Bright Red Paisley Silk Saree",
      collectionId: colMap["kanjivaram-heritage-silks"],
      fabric: "Pure Rich Lustrous Silk",
      zariWork: "Grand Gold Mango-Paisley Border & Floral Zari Buttis",
      colorTone: "Bright Scarlet Red & Antique Gold",
      weightGrams: 690,
      careInstructions: "Dry Clean Only • Store in muslin cloth",
      lengthMeters: 5.5,
      widthMeters: 1.1,
      blouseMeters: 0.9,
      blouseNote: "Matching scarlet red silk blouse piece with gold zari border included",
      description:
        "Classic bridal scarlet-red silk saree woven with dainty gold floral motifs throughout. Finished with a grand gold mango-paisley zari border, luminous woven pallu, and matching red tassels.",
      inStock: true,
      stockQty: 1,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/scarlet-red-paisley-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/scarlet-red-paisley-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/scarlet-red-paisley-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/scarlet-red-paisley-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/scarlet-red-paisley-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
      ],
    },
    {
      slug: "baby-pink-gold-paisley-silk",
      sku: "TC-PNK-09",
      title: "Baby Pink Gold-Zari Silk Saree",
      collectionId: colMap["kota-light-festive"],
      fabric: "Pure Soft Festive Silk",
      zariWork: "Champagne Gold Mango-Paisley Border & Dainty Buttis",
      colorTone: "Soft Baby Pink & Champagne Gold",
      weightGrams: 540,
      careInstructions: "Dry Clean Recommended",
      lengthMeters: 5.5,
      widthMeters: 1.1,
      blouseMeters: 0.9,
      blouseNote: "Matching baby pink silk blouse piece with gold zari border included",
      description:
        "Dreamy baby-pink silk saree adorned with delicate gold floral buttis and a soft luminous sheen. Framed by a wide champagne-gold mango-paisley zari border and tasseled pallu—ideal for daytime weddings and receptions.",
      inStock: true,
      stockQty: 1,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/baby-pink-gold-paisley-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/baby-pink-gold-paisley-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/baby-pink-gold-paisley-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/baby-pink-gold-paisley-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/baby-pink-gold-paisley-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
      ],
    },
    {
      slug: "emerald-green-wine-silk",
      sku: "TC-GRN-10",
      title: "Forest Green & Wine Silk Saree",
      collectionId: colMap["royal-brocade-wine-silks"],
      fabric: "Pure Rich Lustrous Silk",
      zariWork: "Silver-Gold Floral Brocade Border & Paisley Meenakari Buttis",
      colorTone: "Deep Forest Green & Wine Plum",
      weightGrams: 695,
      careInstructions: "Dry Clean Only • Store in muslin cloth",
      lengthMeters: 5.5,
      widthMeters: 1.1,
      blouseMeters: 0.9,
      blouseNote: "Contrast deep wine-plum silk blouse piece with zari border included",
      description:
        "Deep forest-green silk saree woven with intricate paisley buttis accented in crimson and antique silver-gold zari. Paired with a contrast wine-plum floral brocade border, grand pallu, and hand-knotted tassels.",
      inStock: true,
      stockQty: 1,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/emerald-green-wine-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/emerald-green-wine-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/emerald-green-wine-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/emerald-green-wine-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/emerald-green-wine-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
      ],
    },
    {
      slug: "rose-copper-green-selvedge-silk",
      sku: "TC-RSE-11",
      title: "Rose Gold Brocade Silk Saree",
      collectionId: colMap["royal-brocade-wine-silks"],
      fabric: "Rich Jacquard Brocade Silk",
      zariWork: "All-Over Lotus Brocade, Gold Zari Border & Green Piping",
      colorTone: "Blush Rose, Antique Gold & Parrot Green",
      weightGrams: 710,
      careInstructions: "Dry Clean Only • Store in muslin cloth",
      lengthMeters: 5.5,
      widthMeters: 1.1,
      blouseMeters: 0.9,
      blouseNote: "Contrast antique-gold silk blouse piece with green selvedge included",
      description:
        "Lustrous blush-rose silk woven with all-over self-toned lotus brocade, framed by a radiant antique-gold floral zari border and crisp parrot-green piping. Finished with a rich gold pallu and rose-pink tassels.",
      inStock: true,
      stockQty: 1,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/rose-copper-green-selvedge-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/rose-copper-green-selvedge-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/rose-copper-green-selvedge-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/rose-copper-green-selvedge-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/rose-copper-green-selvedge-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
      ],
    },
    {
      slug: "rani-pink-checked-peacock-silk",
      sku: "TC-RNK-12",
      title: "Rani Pink Checked Peacock Silk Saree",
      collectionId: colMap["checked-peacock-silks"],
      fabric: "Handloom-Feel Checked Soft Silk",
      zariWork: "Gold Checks, Peacock & Chakra Buttis + Temple Zari Border",
      colorTone: "Vibrant Rani Pink & Antique Gold",
      weightGrams: 595,
      careInstructions: "Dry Clean Only",
      lengthMeters: 5.5,
      widthMeters: 1.1,
      blouseMeters: 0.85,
      blouseNote: "Matching rani pink silk blouse piece with gold zari border included",
      description:
        "Vibrant rani-pink silk saree woven with fine gold checks and alternating peacock and chakra roundel buttis. Framed by a geometric diamond-and-temple gold zari border with a striped pallu and tassels.",
      inStock: true,
      stockQty: 1,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/rani-pink-checked-peacock-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/rani-pink-checked-peacock-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/rani-pink-checked-peacock-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/rani-pink-checked-peacock-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/rani-pink-checked-peacock-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
      ],
    },
    {
      slug: "midnight-navy-checked-peacock-silk",
      sku: "TC-NVY-13",
      title: "Midnight Navy Checked Peacock Silk Saree",
      collectionId: colMap["checked-peacock-silks"],
      fabric: "Handloom-Feel Checked Soft Silk",
      zariWork: "Fine Checks, Copper-Silver Peacock & Chakra Buttis + Geometric Border",
      colorTone: "Midnight Navy Blue & Antique Silver-Gold",
      weightGrams: 595,
      careInstructions: "Dry Clean Only",
      lengthMeters: 5.5,
      widthMeters: 1.1,
      blouseMeters: 0.85,
      blouseNote: "Matching midnight navy silk blouse piece with zari border included",
      description:
        "Regal midnight-navy silk saree woven with crisp checks and alternating antique silver-copper peacock and chakra buttis. Finished with an intricate geometric zari border, luminous pallu, and hand-tied tassels.",
      inStock: true,
      stockQty: 1,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/midnight-navy-checked-peacock-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/midnight-navy-checked-peacock-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/midnight-navy-checked-peacock-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/midnight-navy-checked-peacock-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/midnight-navy-checked-peacock-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
      ],
    },
  ];

  for (const s of sarees) {
    const { media, ...sareeData } = s;
    const existing = await prisma.saree.findUnique({ where: { slug: sareeData.slug } });
    if (!existing) {
      await prisma.saree.create({
        data: {
          ...sareeData,
          media: { create: media },
        },
      });
    }
  }
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
