// Renders a 1200 × 630 share image for each exam category from its line illustration,
// into public/yvoexams/og/<category-slug>.png. Run after changing category-art.ts:
//   npm run yvo:og
import { mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { categories, exams } from "../src/lib/yvoexams/catalogue";
import { categoryArt } from "../src/lib/yvoexams/category-art";
import { categorySlug } from "../src/lib/yvoexams/seo";

const out = path.join(process.cwd(), "public", "yvoexams", "og");
mkdirSync(out, { recursive: true });

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const font = `font-family="Segoe UI, Helvetica, Arial, sans-serif"`;

for (const cat of categories) {
  const art = categoryArt(cat.name);
  if (!art) continue;
  const size = cat.name.length > 22 ? 54 : 64;
  const count = exams.filter((e) => e.field === cat.name).length;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <radialGradient id="g1" cx="85%" cy="10%" r="55%"><stop offset="0" stop-color="#174b30"/><stop offset="1" stop-color="#0a0d0c" stop-opacity="0"/></radialGradient>
    <radialGradient id="g2" cx="5%" cy="95%" r="50%"><stop offset="0" stop-color="#173d58" stop-opacity=".7"/><stop offset="1" stop-color="#0a0d0c" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0a0d0c"/>
  <rect width="1200" height="630" fill="url(#g1)"/><rect width="1200" height="630" fill="url(#g2)"/>
  <text x="80" y="110" ${font} font-size="26" font-weight="700" letter-spacing="4" fill="#35d17b">EXAMS HELP CENTRE</text>
  <text x="80" y="230" ${font} font-size="${size}" font-weight="700" fill="#edf4ef">${esc(cat.name)}</text>
  <text x="80" y="305" ${font} font-size="${size}" font-weight="700" fill="#35d17b">exam preparation</text>
  <text x="80" y="390" ${font} font-size="30" fill="#a3b1a9">${count} exam guides · free practice questions</text>
  <text x="80" y="440" ${font} font-size="30" fill="#a3b1a9">${esc(cat.exams)}</text>
  <rect x="80" y="500" width="250" height="56" rx="28" fill="#35d17b"/>
  <text x="205" y="537" ${font} font-size="24" font-weight="700" fill="#0a0d0c" text-anchor="middle">Start preparing</text>
  <svg x="770" y="150" width="400" height="300" viewBox="0 0 320 240">${art}</svg>
</svg>`;
  const file = path.join(out, `${categorySlug(cat.name)}.png`);
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toFile(file);
  console.log("wrote", path.relative(process.cwd(), file));
}
