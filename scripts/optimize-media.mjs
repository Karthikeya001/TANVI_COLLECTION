import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.join(process.cwd(), "public", "sarees");
const STUDIO_SLOTS = ["front", "back", "pallu", "pleats", "stand"];
const RESPONSIVE_WIDTHS = [
  { width: 480, maxBytes: 40 * 1024, quality: 72 },
  { width: 800, maxBytes: 110 * 1024, quality: 78 },
  { width: 1200, maxBytes: 150 * 1024, quality: 80 },
];

async function encodeWebpUnderBudget(inputBuffer, width, startQuality, maxBytes) {
  let quality = startQuality;
  let out = await sharp(inputBuffer)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 5 })
    .toBuffer();

  while (out.length > maxBytes && quality > 42) {
    quality -= 6;
    out = await sharp(inputBuffer)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }
  return out;
}

async function run() {
  const dirs = await fs.readdir(ROOT, { withFileTypes: true });
  let processedCount = 0;

  for (const dir of dirs) {
    if (!dir.isDirectory()) continue;
    const sareeDir = path.join(ROOT, dir.name);
    const entries = await fs.readdir(sareeDir);

    // Clean up obsolete 360 spin.gif & 10x closeup.webp if present
    for (const obsolete of ["spin.gif", "closeup.webp", "closeup-480.webp", "closeup-800.webp", "closeup-1200.webp"]) {
      if (entries.includes(obsolete)) {
        await fs.unlink(path.join(sareeDir, obsolete));
        console.log(`Removed obsolete ${dir.name}/${obsolete}`);
      }
    }

    for (const slot of STUDIO_SLOTS) {
      const fileName = `${slot}.webp`;
      if (!entries.includes(fileName)) continue;

      const filePath = path.join(sareeDir, fileName);
      const srcBuf = await fs.readFile(filePath);

      // Generate responsive 480 / 800 / 1200 WebP variants
      for (const target of RESPONSIVE_WIDTHS) {
        const variantPath = path.join(sareeDir, `${slot}-${target.width}.webp`);
        const variantBuf = await encodeWebpUnderBudget(
          srcBuf,
          target.width,
          target.quality,
          target.maxBytes
        );
        await fs.writeFile(variantPath, variantBuf);
      }

      // Ensure main canonical .webp fits within <= 150 KB
      const mainBuf = await encodeWebpUnderBudget(srcBuf, 1200, 80, 150 * 1024);
      await fs.writeFile(filePath, mainBuf);
      processedCount++;
      console.log(
        `Optimized ${dir.name}/${fileName}: ${(mainBuf.length / 1024).toFixed(1)} KB`
      );
    }
  }

  console.log(`Done! Optimized ${processedCount} studio images with 480/800/1200w variants.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
