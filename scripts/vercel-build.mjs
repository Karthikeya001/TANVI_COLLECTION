import { execSync } from "node:child_process";

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
}

run("npx prisma generate");

const dbUrl = process.env.DATABASE_URL || "";
if (dbUrl.startsWith("postgres") || dbUrl.startsWith("prisma+postgres")) {
  run("node scripts/pre-migrate.mjs");
  run("npx prisma db push --accept-data-loss --skip-generate");
  run("npx tsx prisma/seed.ts");
} else {
  console.log("Skipping prisma db push (no PostgreSQL DATABASE_URL detected during build).");
}

run("npx next build");
