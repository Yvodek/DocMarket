// Original line illustrations for each exam field, drawn in the V4 palette. The same
// markup is used inline on category pages and rendered to PNG share images with sharp.
// Each drawing uses a 320 × 240 viewBox.

const G = "#35d17b"; // --green
const G2 = "#1da85b"; // --green2
const B = "#8db8ff"; // --blue
const S = "#17211d"; // --surface2
const L = "#29352f"; // --line
const T = "#edf4ef"; // --text

const line = `fill="none" stroke-linecap="round" stroke-linejoin="round"`;

function backdrop(): string {
  return [
    `<circle cx="160" cy="120" r="104" fill="${S}"/>`,
    `<circle cx="160" cy="120" r="104" ${line} stroke="${L}" stroke-width="2"/>`,
    `<circle cx="160" cy="120" r="80" ${line} stroke="${L}" stroke-width="1" stroke-dasharray="3 7"/>`,
    `<circle cx="58" cy="46" r="4" fill="${G}"/><circle cx="268" cy="64" r="3" fill="${B}"/><circle cx="276" cy="190" r="4" fill="${G2}"/><circle cx="46" cy="186" r="3" fill="${B}"/>`,
  ].join("");
}

const ART: Record<string, string> = {
  "Healthcare & Nursing": [
    `<rect x="104" y="58" width="112" height="140" rx="12" fill="#0f1613" stroke="${T}" stroke-width="3"/>`,
    `<rect x="136" y="48" width="48" height="20" rx="6" fill="${S}" stroke="${T}" stroke-width="3"/>`,
    `<path d="M116 132h22l10-26 14 48 12-34 8 12h22" ${line} stroke="${G}" stroke-width="4"/>`,
    `<path d="M128 168h64M128 182h40" ${line} stroke="${L}" stroke-width="4"/>`,
    `<g transform="translate(212 52)"><circle r="22" fill="${G}"/><path d="M0-11v22M-11 0h22" ${line} stroke="#0a0d0c" stroke-width="5"/></g>`,
  ].join(""),
  Engineering: [
    `<path d="M92 176h136M92 176v-96" ${line} stroke="${L}" stroke-width="2"/>`,
    `<path d="M108 176v-8M128 176v-8M148 176v-8M168 176v-8M188 176v-8M208 176v-8" ${line} stroke="${L}" stroke-width="2"/>`,
    `<g transform="translate(150 118)"><circle r="34" ${line} stroke="${G}" stroke-width="4"/><circle r="12" ${line} stroke="${G}" stroke-width="4"/>` +
      Array.from({ length: 8 }, (_, i) => `<rect x="-6" y="-46" width="12" height="14" rx="2" fill="${G}" transform="rotate(${i * 45})"/>`).join("") +
      `</g>`,
    `<g transform="translate(210 92)"><circle r="18" ${line} stroke="${B}" stroke-width="3"/><circle r="6" fill="${B}"/>` +
      Array.from({ length: 6 }, (_, i) => `<rect x="-4" y="-26" width="8" height="9" rx="2" fill="${B}" transform="rotate(${i * 60})"/>`).join("") +
      `</g>`,
    `<path d="M196 172l28-48 10 6-28 48z" fill="${S}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>`,
  ].join(""),
  Law: [
    `<path d="M160 56v124M124 188h72M138 188l8-12h28l8 12" ${line} stroke="${T}" stroke-width="4"/>`,
    `<circle cx="160" cy="56" r="7" fill="${G}"/>`,
    `<path d="M104 80h112" ${line} stroke="${T}" stroke-width="4"/>`,
    `<path d="M112 80l-20 48M112 80l20 48M208 80l-20 48M208 80l20 48" ${line} stroke="${L}" stroke-width="2"/>`,
    `<path d="M88 128h48a24 14 0 0 1-48 0z" fill="${G}" opacity=".9"/>`,
    `<path d="M184 128h48a24 14 0 0 1-48 0z" fill="${B}" opacity=".9"/>`,
  ].join(""),
  "Finance & Accounting": [
    `<path d="M92 184h140" ${line} stroke="${L}" stroke-width="3"/>`,
    `<rect x="104" y="146" width="20" height="38" rx="4" fill="${L}"/>`,
    `<rect x="134" y="126" width="20" height="58" rx="4" fill="${G2}"/>`,
    `<rect x="164" y="106" width="20" height="78" rx="4" fill="${G}"/>`,
    `<rect x="194" y="84" width="20" height="100" rx="4" fill="${G}"/>`,
    `<path d="M100 132l36-22 30 10 50-46" ${line} stroke="${B}" stroke-width="4"/>`,
    `<path d="M204 72h14v14" ${line} stroke="${B}" stroke-width="4"/>`,
    `<g transform="translate(116 76)"><circle r="20" fill="${S}" stroke="${G}" stroke-width="3"/><path d="M5-9h-8a5 5 0 0 0 0 10h6a5 5 0 0 1 0 10h-9M0-14v4M0 11v4" ${line} stroke="${G}" stroke-width="3"/></g>`,
  ].join(""),
  "Business & Management": [
    `<rect x="98" y="96" width="116" height="84" rx="12" fill="#0f1613" stroke="${T}" stroke-width="3"/>`,
    `<path d="M136 96v-14a8 8 0 0 1 8-8h24a8 8 0 0 1 8 8v14" ${line} stroke="${T}" stroke-width="3"/>`,
    `<path d="M98 128h116" ${line} stroke="${L}" stroke-width="3"/>`,
    `<rect x="148" y="120" width="16" height="16" rx="3" fill="${G}"/>`,
    `<g transform="translate(222 82)"><circle r="26" fill="${S}" stroke="${B}" stroke-width="3"/><path d="M0 0V-26A26 26 0 0 1 24.7 8z" fill="${B}"/><path d="M0 0L24.7 8A26 26 0 0 1 -10 24z" fill="${G}"/></g>`,
  ].join(""),
  "Information Technology": [
    `<rect x="92" y="70" width="136" height="92" rx="10" fill="#0f1613" stroke="${T}" stroke-width="3"/>`,
    `<path d="M140 186h40M160 162v24" ${line} stroke="${T}" stroke-width="3"/>`,
    `<path d="M136 100l-16 16 16 16M184 100l16 16-16 16M168 94l-16 44" ${line} stroke="${G}" stroke-width="4"/>`,
    `<path d="M206 66a16 16 0 0 1 30-4 13 13 0 0 1 4 26h-34a12 12 0 0 1 0-22z" fill="${S}" stroke="${B}" stroke-width="3" stroke-linejoin="round"/>`,
    `<path d="M104 150h20" ${line} stroke="${L}" stroke-width="3"/>`,
  ].join(""),
  Academic: [
    `<path d="M160 58l76 32-76 32-76-32z" fill="${S}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>`,
    `<path d="M120 108v30c0 12 18 22 40 22s40-10 40-22v-30" ${line} stroke="${T}" stroke-width="3"/>`,
    `<path d="M228 94v42" ${line} stroke="${G}" stroke-width="3"/><circle cx="228" cy="142" r="7" fill="${G}"/>`,
    `<path d="M100 184c20-10 40-10 60 0 20-10 40-10 60 0" ${line} stroke="${B}" stroke-width="4"/>`,
    `<path d="M160 184v-14" ${line} stroke="${B}" stroke-width="3"/>`,
  ].join(""),
  Languages: [
    `<path d="M86 70h92a12 12 0 0 1 12 12v48a12 12 0 0 1-12 12h-56l-22 18v-18h-14a12 12 0 0 1-12-12v-48a12 12 0 0 1 12-12z" fill="${S}" stroke="${G}" stroke-width="3" stroke-linejoin="round"/>`,
    `<path d="M118 126l14-38 14 38M123 114h18" ${line} stroke="${G}" stroke-width="4"/>`,
    `<path d="M150 112h84a12 12 0 0 1 12 12v44a12 12 0 0 1-12 12h-10v16l-20-16h-54a12 12 0 0 1-12-12v-44a12 12 0 0 1 12-12z" fill="#0f1613" stroke="${B}" stroke-width="3" stroke-linejoin="round"/>`,
    `<text x="192" y="162" text-anchor="middle" font-family="sans-serif" font-size="34" font-weight="700" fill="${B}">文</text>`,
  ].join(""),
  "Professional Certifications": [
    `<rect x="84" y="66" width="152" height="104" rx="8" fill="#0f1613" stroke="${T}" stroke-width="3"/>`,
    `<rect x="94" y="76" width="132" height="84" rx="4" ${line} stroke="${L}" stroke-width="2"/>`,
    `<path d="M112 98h76M112 114h96M112 130h56" ${line} stroke="${L}" stroke-width="4"/>`,
    `<path d="M196 160l-10 34 18-10 18 10-10-34" fill="${G2}"/>`,
    `<circle cx="204" cy="146" r="22" fill="${G}"/>`,
    `<path d="M194 146l7 7 13-14" ${line} stroke="#0a0d0c" stroke-width="4"/>`,
  ].join(""),
};

/** Inner SVG markup (320 × 240 viewBox) for a category, or null if none is drawn. */
export function categoryArt(category: string): string | null {
  const art = ART[category];
  return art ? backdrop() + art : null;
}

export const CATEGORY_ART_VIEWBOX = "0 0 320 240";
