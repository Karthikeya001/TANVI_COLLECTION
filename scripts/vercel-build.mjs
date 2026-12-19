import { execSync } from "node:child_process";

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
}

run("npx prisma generate");

if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith("postgres")) {
  run("npx prisma db push --skip-generate");
} else {
  console.log("Skipping prisma db push (no PostgreSQL DATABASE_URL detected during build).");
}

run("npx next build");
