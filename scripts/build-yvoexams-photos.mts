// Turns the exam photos (made in the Gemini app from yvoexams prompts) into:
//   public/yvoexams/exams/<slug>.webp     – the guide-page hero photo
//   public/yvoexams/og/exams/<slug>.jpg   – the 1200 × 630 share image
//   public/yvoexams/thumbs/<category>.webp – round thumbnail for each field (homepage hero)
//   src/lib/yvoexams/exam-photos.ts       – which exams have a photo, plus alt text
// The source photos are not committed. Run with the folder that holds them:
//   npm run yvo:photos -- <folder>        (default: ./images)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { categories, exams } from "../src/lib/yvoexams/catalogue";
import { categorySlug } from "../src/lib/yvoexams/seo";
import { getBank } from "../src/lib/yvoexams/learning";

// edit: reuse a photo for another exam with a tighter crop and a colour shift.
// zoom = share of the frame kept (0–1); x, y = crop centre (0–1); hue in degrees.
type Edit = { zoom?: number; x?: number; y?: number; brightness?: number; saturation?: number; hue?: number; flip?: boolean };
type Source = { file: string; alt: string; edit?: Edit };

async function editedPhoto(file: string, edit?: Edit): Promise<ReturnType<typeof sharp>> {
  const img = sharp(file).rotate();
  if (!edit) return img;
  const { width = 1344, height = 756 } = await img.metadata();
  const z = edit.zoom ?? 1;
  const w = Math.round(width * z), h = Math.round(height * z);
  const left = Math.min(width - w, Math.max(0, Math.round(width * (edit.x ?? 0.5) - w / 2)));
  const top = Math.min(height - h, Math.max(0, Math.round(height * (edit.y ?? 0.5) - h / 2)));
  let out = img.extract({ left, top, width: w, height: h }).resize(1344, 756);
  if (edit.flip) out = out.flop();
  out = out.modulate({ brightness: edit.brightness ?? 1, saturation: edit.saturation ?? 1, hue: edit.hue ?? 0 });
  return sharp(await out.toBuffer());
}
const root = process.cwd();
const srcDir = path.resolve(process.argv[2] ?? path.join(root, "images"));
const sources: Record<string, Source> = JSON.parse(readFileSync(path.join(root, "scripts", "yvoexams-photo-sources.json"), "utf8"));
const heroDir = path.join(root, "public", "yvoexams", "exams");
const ogDir = path.join(root, "public", "yvoexams", "og", "exams");
mkdirSync(heroDir, { recursive: true });
mkdirSync(ogDir, { recursive: true });

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const font = `font-family="Segoe UI, Helvetica, Arial, sans-serif"`;

// Greedy word wrap by character count; good enough for short exam names.
function wrap(text: string, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && (line + " " + word).length > max) { lines.push(line); line = word; }
    else line = line ? line + " " + word : word;
  }
  if (line) lines.push(line);
  // Don't leave a scrap like "7)" alone on the last line.
  const n = lines.length;
  if (n > 1 && lines[n - 1].length <= 3) {
    const prev = lines[n - 2].split(" ");
    if (prev.length > 1) { lines[n - 1] = prev.pop() + " " + lines[n - 1]; lines[n - 2] = prev.join(" "); }
  }
  return lines;
}

function overlay(name: string, facts: string): string {
  let size = 60, lines = wrap(name, 15);
  if (lines.length > 2) { size = 50; lines = wrap(name, 18); }
  const lh = Math.round(size * 1.08);
  const top = 205;
  const nameSvg = lines.map((l, i) => `<text x="72" y="${top + i * lh}" ${font} font-size="${size}" font-weight="700" fill="#ffffff">${esc(l)}</text>`).join("");
  const after = top + (lines.length - 1) * lh;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="fade" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#070a09" stop-opacity=".97"/>
      <stop offset=".3" stop-color="#070a09" stop-opacity=".94"/>
      <stop offset=".46" stop-color="#070a09" stop-opacity=".6"/>
      <stop offset=".62" stop-color="#070a09" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="base" x1="0" x2="0" y1="0" y2="1">
      <stop offset=".7" stop-color="#070a09" stop-opacity="0"/>
      <stop offset="1" stop-color="#070a09" stop-opacity=".55"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#fade)"/>
  <rect width="1200" height="630" fill="url(#base)"/>
  <text x="72" y="104" ${font} font-size="24" font-weight="700" letter-spacing="4" fill="#35d17b">EXAMS HELP CENTRE</text>
  ${nameSvg}
  <text x="72" y="${after + 66}" ${font} font-size="32" font-weight="600" fill="#35d17b">Exam guide &amp; free practice</text>
  <text x="72" y="${after + 112}" ${font} font-size="24" fill="#b7c4bd">${esc(facts)}</text>
  <rect x="72" y="${after + 150}" width="236" height="56" rx="28" fill="#35d17b"/>
  <text x="190" y="${after + 186}" ${font} font-size="23" font-weight="700" fill="#07100b" text-anchor="middle">Start preparing</text>
</svg>`;
}

const done: { slug: string; alt: string }[] = [];
for (const exam of exams) {
  const s = sources[exam.slug];
  if (!s) continue;
  const file = path.join(srcDir, s.file);
  if (!existsSync(file)) { console.warn("missing photo for", exam.slug, "→", s.file); continue; }
  const photo = await editedPhoto(file, s.edit);

  await photo.clone().resize(1344, 756, { fit: "cover" }).webp({ quality: 72 }).toFile(path.join(heroDir, `${exam.slug}.webp`));

  const bank = getBank(exam.slug);
  const facts = bank ? `${exam.field} · ${bank.questions.length} free practice questions` : exam.field;
  // The photo sits 200px in from the left so the people in it clear the text column.
  const shifted = await photo.clone().resize(1120, 630, { fit: "cover" }).extract({ left: 0, top: 0, width: 1000, height: 630 }).toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#070a09" } })
    .composite([{ input: shifted, left: 200, top: 0 }, { input: Buffer.from(overlay(exam.name, facts)) }]).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(ogDir, `${exam.slug}.jpg`));

  const alt = s.alt.charAt(0).toUpperCase() + s.alt.slice(1);
  done.push({ slug: exam.slug, alt });
  console.log("wrote", exam.slug);
}

// One photo stands for each field in the homepage hero.
const FIELD_PHOTO: Record<string, string> = {
  "Healthcare & Nursing": "usmle-step-2-ck", Engineering: "pe-exam", Law: "us-bar-exam",
  "Finance & Accounting": "cfa", "Business & Management": "cbap", "Information Technology": "cisco-ccna",
  Academic: "sat", Languages: "ielts-academic", "Professional Certifications": "pmp",
};
const thumbDir = path.join(root, "public", "yvoexams", "thumbs");
mkdirSync(thumbDir, { recursive: true });
const thumbs: Record<string, string> = {};
for (const cat of categories) {
  const slug = FIELD_PHOTO[cat.name];
  if (!slug || !done.some((d) => d.slug === slug)) continue;
  await sharp(path.join(heroDir, `${slug}.webp`)).resize(112, 112, { fit: "cover", position: sharp.strategy.attention }).webp({ quality: 74 }).toFile(path.join(thumbDir, `${categorySlug(cat.name)}.webp`));
  thumbs[cat.name] = `/yvoexams/thumbs/${categorySlug(cat.name)}.webp`;
}

const mod = `// Generated by scripts/build-yvoexams-photos.mts. Do not edit by hand.
// Exams with a hero photo (public/yvoexams/exams/<slug>.webp) and share image
// (public/yvoexams/og/exams/<slug>.jpg), with the photo's alt text.
export const EXAM_PHOTOS: Record<string, string> = {
${done.map((d) => `  ${JSON.stringify(d.slug)}: ${JSON.stringify(d.alt)},`).join("\n")}
};

// Round photo for each field, used on the homepage hero.
export const FIELD_THUMBS: Record<string, string> = ${JSON.stringify(thumbs, null, 2)};

export const examPhoto = (slug: string) => {
  const alt = EXAM_PHOTOS[slug];
  return alt ? { src: \`/yvoexams/exams/\${slug}.webp\`, share: \`/yvoexams/og/exams/\${slug}.jpg\`, alt } : null;
};
`;
writeFileSync(path.join(root, "src", "lib", "yvoexams", "exam-photos.ts"), mod);
console.log(`${done.length} exam photos`);
