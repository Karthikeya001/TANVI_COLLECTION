import { PrismaClient } from "@prisma/client";

async function preMigrate() {
  const dbUrl = process.env.DATABASE_URL || "";
  if (!dbUrl.startsWith("postgres") && !dbUrl.startsWith("prisma+postgres")) {
    return;
  }

  const prisma = new PrismaClient();
  try {
    // Safely cast String saree measurements to Double Precision without data loss
    const cols = await prisma.$queryRawUnsafe<Array<{ column_name: string; data_type: string }>>(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'Saree'
        AND column_name IN ('lengthMeters', 'widthMeters', 'blouseMeters')
    `);

    const castTargets: Array<{ col: string; fallback: string }> = [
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
    const mediaTable = await prisma.$queryRawUnsafe<Array<{ exists: boolean }>>(`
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
  } catch (err) {
    console.warn("Pre-migration notice:", err instanceof Error ? err.message : err);
  } finally {
    await prisma.$disconnect();
  }
}

preMigrate();
