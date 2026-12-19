import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {
      brandName: "Tanvi Collections",
      tagline: "Wear your vibe.",
      whatsappNumber: "916281827326",
      adminPin: "630189",
      currencySymbol: "₹",
      boutiqueCity: "Nagaram, Secunderabad",
      instagramUrl: "https://www.instagram.com/tanvi.__collections/",
    },
    create: {
      id: "default",
      brandName: "Tanvi Collections",
      tagline: "Wear your vibe.",
      whatsappNumber: "916281827326",
      adminPin: "630189",
      currencySymbol: "₹",
      boutiqueCity: "Nagaram, Secunderabad",
      instagramUrl: "https://www.instagram.com/tanvi.__collections/",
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
      update: {
        name: c.name,
        description: c.description,
        sortOrder: c.sortOrder,
      },
      create: c,
    });
    colMap[c.slug] = saved.id;
  }

  const sarees = [
    {
      slug: "crimson-violet-kanjivaram-silk",
      sku: "TC-RED-01",
      title: "Crimson Scarlet Kanjivaram Silk with Violet Zari Border",
      collectionId: colMap["kanjivaram-heritage-silks"],
      price: 4999,
      originalPrice: 6499,
      fabric: "Pure Soft Kanjivaram Silk",
      zariWork: "Antique Gold Temple & Creeper Zari + Rani Striped Pallu",
      colorTone: "Crimson Red & Violet Purple",
      weightGrams: 680,
      careInstructions: "Dry Clean Only • Store in muslin cloth",
      lengthMeters: "5.5",
      widthMeters: "1.1",
      blouseMeters: "0.85",
      blouseNote: "Contrast violet-purple silk blouse piece with gold border included",
      description:
        "A timeless festive crimson silk saree woven with delicate gold-and-pink diamond floral buttis across the body. Framed by a vibrant violet-purple temple zari border and finished with a rich rani-magenta striped pallu and hand-knotted tassels.",
      inStock: true,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/crimson-violet-kanjivaram-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/crimson-violet-kanjivaram-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/crimson-violet-kanjivaram-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/crimson-violet-kanjivaram-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/crimson-violet-kanjivaram-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
        { slot: "CLOSEUP", mediaType: "IMAGE", url: "/sarees/crimson-violet-kanjivaram-silk/closeup.webp", label: "10x Zari Zoom", sortOrder: 6 },
        { slot: "SPIN_GIF", mediaType: "IMAGE", url: "/sarees/crimson-violet-kanjivaram-silk/spin.gif", label: "360° Turntable", sortOrder: 7 },
      ],
    },
    {
      slug: "dusty-rose-orange-kota-silk",
      sku: "TC-PNK-02",
      title: "Dusty Rose Zari-Check Silk with Burnt-Orange Paisley Border",
      collectionId: colMap["kota-light-festive"],
      price: 3499,
      originalPrice: 4499,
      fabric: "Lightweight Silk-Kota Blend",
      zariWork: "Horizontal Gold Hairline Stripes & Mango Paisley Zari Border",
      colorTone: "Dusty Rose Pink & Burnt Orange",
      weightGrams: 460,
      careInstructions: "Dry Clean Recommended",
      lengthMeters: "5.5",
      widthMeters: "1.1",
      blouseMeters: "0.85",
      blouseNote: "Contrast burnt-orange silk blouse piece with zari border included",
      description:
        "Featherlight dusty rose pink drape woven with subtle horizontal gold lines and scattered coin buttis. Paired with a radiant burnt-orange mango-paisley zari border and tassels—effortless to carry from morning poojas to evening celebrations.",
      inStock: true,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/dusty-rose-orange-kota-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/dusty-rose-orange-kota-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/dusty-rose-orange-kota-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/dusty-rose-orange-kota-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/dusty-rose-orange-kota-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
        { slot: "CLOSEUP", mediaType: "IMAGE", url: "/sarees/dusty-rose-orange-kota-silk/closeup.webp", label: "10x Zari Zoom", sortOrder: 6 },
      ],
    },
    {
      slug: "royal-peacock-blue-checked-silk",
      sku: "TC-BLU-03",
      title: "Royal Peacock-Blue Checked Silk with Silver Jaal Pallu",
      collectionId: colMap["checked-peacock-silks"],
      price: 4299,
      originalPrice: 5499,
      fabric: "Handloom-Feel Checked Soft Silk",
      zariWork: "Silver-Lavender Chakra & Peacock Buttis + Full Brocade Pallu",
      colorTone: "Royal Peacock Blue & Silver",
      weightGrams: 590,
      careInstructions: "Dry Clean Only",
      lengthMeters: "5.5",
      widthMeters: "1.1",
      blouseMeters: "0.85",
      blouseNote: "Matching royal blue silk blouse piece with geometric silver border",
      description:
        "Deep royal peacock-blue silk finely woven with crisp silver grid checks, alternating circular chakra medallions and dancing peacock motifs, and an opulent silver-lavender floral jaal pallu that catches the light with every step.",
      inStock: true,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/royal-peacock-blue-checked-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/royal-peacock-blue-checked-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/royal-peacock-blue-checked-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/royal-peacock-blue-checked-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/royal-peacock-blue-checked-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
        { slot: "CLOSEUP", mediaType: "IMAGE", url: "/sarees/royal-peacock-blue-checked-silk/closeup.webp", label: "10x Zari Zoom", sortOrder: 6 },
      ],
    },
    {
      slug: "royal-wine-plum-brocade-silk",
      sku: "TC-PRP-04",
      title: "Royal Wine-Plum Silk with Antique Gold Floral Brocade",
      collectionId: colMap["royal-brocade-wine-silks"],
      price: 5299,
      originalPrice: 6799,
      fabric: "Rich Heritage Mulberry Silk",
      zariWork: "Antique Gold Floral Buttis & Scalloped Brocade Pallu",
      colorTone: "Deep Wine Plum & Antique Gold",
      weightGrams: 690,
      careInstructions: "Dry Clean Only • Fold inside out",
      lengthMeters: "5.5",
      widthMeters: "1.1",
      blouseMeters: "0.9",
      blouseNote: "Matching wine-plum silk blouse piece with antique gold border",
      description:
        "Regal deep wine-plum silk scattered with neat gold floral buttis and elevated by a grand antique gold scalloped floral brocade pallu and border. Tailored for evening receptions, sangeets, and heirloom gifting.",
      inStock: true,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/royal-wine-plum-brocade-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/royal-wine-plum-brocade-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/royal-wine-plum-brocade-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/royal-wine-plum-brocade-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/royal-wine-plum-brocade-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
        { slot: "CLOSEUP", mediaType: "IMAGE", url: "/sarees/royal-wine-plum-brocade-silk/closeup.webp", label: "10x Zari Zoom", sortOrder: 6 },
      ],
    },
    {
      slug: "burgundy-wine-copper-zari-silk",
      sku: "TC-MRN-05",
      title: "Deep Burgundy Silk with Rust-Copper Lotus Brocade",
      collectionId: colMap["royal-brocade-wine-silks"],
      price: 5499,
      originalPrice: 6999,
      fabric: "Pure Rich Lustrous Silk",
      zariWork: "Copper-Gold Diamond Lattice & Lotus Floral Zari",
      colorTone: "Deep Burgundy & Copper Gold",
      weightGrams: 700,
      careInstructions: "Dry Clean Only",
      lengthMeters: "5.5",
      widthMeters: "1.1",
      blouseMeters: "0.9",
      blouseNote: "Deep burgundy silk blouse piece with copper-gold border included",
      description:
        "Signature Tanvi burgundy shade woven with delicate golden floral buttis and a warm terracotta-copper zari border featuring geometric diamond grids and blooming lotus panels. Rich, composed, and effortlessly photogenic.",
      inStock: true,
      isFeatured: true,
      media: [
        { slot: "FRONT", mediaType: "IMAGE", url: "/sarees/burgundy-wine-copper-zari-silk/front.webp", label: "Front Drape", sortOrder: 1 },
        { slot: "BACK", mediaType: "IMAGE", url: "/sarees/burgundy-wine-copper-zari-silk/back.webp", label: "Back & Blouse", sortOrder: 2 },
        { slot: "PALLU", mediaType: "IMAGE", url: "/sarees/burgundy-wine-copper-zari-silk/pallu.webp", label: "Open Pallu", sortOrder: 3 },
        { slot: "PLEATS", mediaType: "IMAGE", url: "/sarees/burgundy-wine-copper-zari-silk/pleats.webp", label: "Waist Pleats", sortOrder: 4 },
        { slot: "STAND", mediaType: "IMAGE", url: "/sarees/burgundy-wine-copper-zari-silk/stand.webp", label: "Wooden Stand", sortOrder: 5 },
        { slot: "CLOSEUP", mediaType: "IMAGE", url: "/sarees/burgundy-wine-copper-zari-silk/closeup.webp", label: "10x Zari Zoom", sortOrder: 6 },
      ],
    },
  ];

  for (const s of sarees) {
    const { media, ...sareeData } = s;
    const existing = await prisma.saree.findUnique({ where: { slug: sareeData.slug } });
    if (existing) {
      await prisma.saree.update({
        where: { id: existing.id },
        data: sareeData,
      });
    } else {
      await prisma.saree.create({
        data: {
          ...sareeData,
          media: {
            create: media,
          },
        },
      });
    }
  }

  console.log("Seeded Tanvi Collections store settings, 4 collections, and 5 sarees.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
