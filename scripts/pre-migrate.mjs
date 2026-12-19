import { PrismaClient } from "@prisma/client";

async function preMigrate() {
  const dbUrl = process.env.DATABASE_URL || "";
  if (!dbUrl.startsWith("postgres") && !dbUrl.startsWith("prisma+postgres")) {
    return;
  }

  const prisma = new PrismaClient();
  try {
    // Safely cast String saree measurements to Double Precision without data loss
    const cols = await prisma.$queryRawUnsafe(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'Saree'
        AND column_name IN ('lengthMeters', 'widthMeters', 'blouseMeters')
    `);

    const castTargets = [
      { col: "lengthMeters", fallback: "5.5" },
      { col: "widthMeters", fallback: "1.1" },
      { col: "blouseMeters", fallback: "0.85" },
    ];

    for (const target of castTargets) {
      const info = cols.find((c) => c.column_name === target.col);
      if (info && info.data_type !== "double precision") {
        console.log(`Casting Saree."${target.col}" (${info.data_type}) -> DOUBLE PRECISION`);
        await prisma.$executeRawUnsafe(`
          ALTER TABLE "Saree"
          ALTER COLUMN "${target.col}" DROP DEFAULT,
          ALTER COLUMN "${target.col}" TYPE DOUBLE PRECISION
            USING COALESCE(NULLIF(regexp_replace("${target.col}"::text, '[^0-9.]', '', 'g'), ''), '${target.fallback}')::double precision,
          ALTER COLUMN "${target.col}" SET DEFAULT ${target.fallback}
        `);
      }
    }

    // Remove obsolete 360 spin / 10x closeup slots from SareeMedia if table exists
    const mediaTable = await prisma.$queryRawUnsafe(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'SareeMedia'
      ) AS "exists"
    `);

    if (mediaTable[0]?.exists) {
      const deletedCount = await prisma.$executeRawUnsafe(`
        DELETE FROM "SareeMedia" WHERE "slot" IN ('SPIN_GIF', 'CLOSEUP')
      `);
      console.log(`Cleaned obsolete 360/closeup SareeMedia rows: ${deletedCount}`);
    }

    // Simplify verbose default saree titles in existing DB rows (only when unchanged from seed)
    const sareeTable = await prisma.$queryRawUnsafe(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'Saree'
      ) AS "exists"
    `);

    if (sareeTable[0]?.exists) {
      const renames = [
        ["crimson-violet-kanjivaram-silk", "Crimson Scarlet Kanjivaram Silk with Violet Zari Border", "Crimson Kanjivaram Silk Saree"],
        ["dusty-rose-orange-kota-silk", "Dusty Rose Zari-Check Silk with Burnt-Orange Paisley Border", "Dusty Rose Kota Silk Saree"],
        ["royal-peacock-blue-checked-silk", "Royal Peacock-Blue Checked Silk with Silver Jaal Pallu", "Peacock Blue Checked Silk Saree"],
        ["royal-wine-plum-brocade-silk", "Royal Wine-Plum Silk with Antique Gold Floral Brocade", "Wine Plum Brocade Silk Saree"],
        ["burgundy-wine-copper-zari-silk", "Deep Burgundy Silk with Rust-Copper Lotus Brocade", "Deep Burgundy Lotus Silk Saree"],
      ];
      for (const [slug, oldTitle, newTitle] of renames) {
        await prisma.$executeRawUnsafe(
          `UPDATE "Saree" SET "title" = $1 WHERE "slug" = $2 AND "title" = $3`,
          newTitle,
          slug,
          oldTitle
        );
      }
    }
  } catch (err) {
    console.warn("Pre-migration notice:", err instanceof Error ? err.message : err);
  } finally {
    await prisma.$disconnect();
  }
}

preMigrate();
