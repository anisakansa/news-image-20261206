// news-image-20261206 — "Sum up 6 December's world news in one image"
// Renders a 1024x1024 newspaper front page (PNG) from hardcoded, verified
// news of Sunday 6 December 2026. Node 22, stdlib only, no network.
// Deterministic: same bytes on every run. Writes to MAKEFUN_OUTPUT_DIR.
import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------- palette
const NAVY = [0x14, 0x26, 0x4a];
const GOLD = [0xc9, 0xa2, 0x27];
const PAPER = [0xf6, 0xf1, 0xe5];
const INK = [0x1a, 0x1a, 0x1a];
const WHITE = [0xff, 0xff, 0xff];
const GREY = [0x5a, 0x5a, 0x5a];
const RED = [0xb3, 0x26, 0x1e];
const TEAL = [0x0e, 0x7c, 0x7b];
const ORANGE = [0xd9, 0x6c, 0x00];
const PURPLE = [0x5b, 0x3a, 0x8e];
const GREEN = [0x2e, 0x7d, 0x32];
const BLUE = [0x15, 0x65, 0xc0];

// ------------------------------------------------------- 5x7 bitmap font
// Each glyph: 7 rows, 5 bits per row (bit 4 = leftmost column).
const FONT: Record<string, number[]> = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1e],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x15, 0x0a],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x06, 0x08, 0x10, 0x1f],
  "3": [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  " ": [0, 0, 0, 0, 0, 0, 0],
  ".": [0, 0, 0, 0, 0, 0x0c, 0x0c],
  ",": [0, 0, 0, 0, 0x0c, 0x04, 0x08],
  ":": [0, 0x0c, 0x0c, 0, 0x0c, 0x0c, 0],
  ";": [0, 0x0c, 0x0c, 0, 0x0c, 0x04, 0x08],
  "'": [0x04, 0x04, 0x08, 0, 0, 0, 0],
  "-": [0, 0, 0, 0x0e, 0, 0, 0],
  "/": [0x01, 0x02, 0x02, 0x04, 0x08, 0x08, 0x10],
  "(": [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ")": [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  "%": [0x19, 0x1a, 0x02, 0x04, 0x08, 0x0b, 0x13],
  "+": [0, 0x04, 0x04, 0x0e, 0x04, 0x04, 0],
  "&": [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d],
  "!": [0x04, 0x04, 0x04, 0x04, 0x04, 0, 0x04],
  "?": [0x0e, 0x11, 0x01, 0x06, 0x04, 0, 0x04],
  $: [0x04, 0x0f, 0x14, 0x0e, 0x05, 0x1e, 0x04],
  '"': [0x0a, 0x0a, 0x0a, 0, 0, 0, 0],
  "=": [0, 0, 0x0e, 0, 0x0e, 0, 0],
  "*": [0, 0x04, 0x15, 0x0e, 0x15, 0x04, 0],
};
const BLANK = [0, 0, 0, 0, 0, 0, 0];

function glyph(ch: string): number[] {
  return FONT[ch] ?? BLANK;
}

function textWidth(text: string, scale: number): number {
  let w = 0;
  for (const ch of text) w += 6 * scale;
  return w > 0 ? w - scale : 0; // no trailing gap after last char
}

// ------------------------------------------------------------- canvas
const px = new Uint8Array(W * H * 3);

function setPixel(x: number, y: number, c: number[]): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: number[]): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setPixel(xx, yy, c);
  }
}

function rectBorder(x: number, y: number, w: number, h: number, t: number, c: number[]): void {
  fillRect(x, y, w, t, c);
  fillRect(x, y + h - t, w, t, c);
  fillRect(x, y, t, h, c);
  fillRect(x + w - t, y, t, h, c);
}

function drawChar(ch: string, x: number, y: number, s: number, c: number[]): void {
  const g = glyph(ch);
  for (let r = 0; r < 7; r++) {
    const row = g[r];
    for (let col = 0; col < 5; col++) {
      if (row & (1 << (4 - col))) {
        fillRect(x + col * s, y + r * s, s, s, c);
      }
    }
  }
}

function drawText(text: string, x: number, y: number, s: number, c: number[]): number {
  text = text.toUpperCase(); // font is uppercase-only; never render lowercase
  let cx = x;
  for (const ch of text) {
    drawChar(ch, cx, y, s, c);
    cx += 6 * s;
  }
  return cx;
}

function drawCentered(text: string, cx: number, y: number, s: number, c: number[]): void {
  drawText(text, cx - Math.floor(textWidth(text, s) / 2), y, s, c);
}

// Greedy word wrap; returns lines that fit maxW pixels at scale s.
function wrap(text: string, maxW: number, s: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const trial = cur === "" ? word : cur + " " + word;
    if (textWidth(trial, s) <= maxW) {
      cur = trial;
    } else {
      if (cur !== "") lines.push(cur);
      cur = word;
    }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

// ---------------------------------------------------------------- PNG
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE.push(c >>> 0);
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  const crc = crc32(Buffer.concat([Buffer.from(type, "ascii"), data]));
  out.writeUInt32BE(crc, 8 + data.length);
  return out;
}
function encodePNG(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

// -------------------------------------------------------------- stories
// All six verified from the 6 December 2026 news cycle (Reuters, BBC, AP,
// SCMP, The Verge, Japan Today editions of 6 Dec 2026). See SOURCES.md.
interface Story {
  kicker: string;
  title: string;
  body: string;
  color: number[];
}
const STORIES: Story[] = [
  {
    kicker: "UNITED STATES",
    title: "FIRST U.S. MILITARY EXECUTION SINCE 1961",
    body: "Former Army Maj. Nidal Hasan, who killed 13 at Fort Hood in 2009, was executed by firing squad at Fort Hood, Texas.",
    color: RED,
  },
  {
    kicker: "CHINA",
    title: "TUNNEL FIRE KILLS 26 IN FUJIAN",
    body: "A truck caught fire in the Jikeng tunnel on the Shenyang-Haikou expressway. Twenty-six people trapped inside died.",
    color: ORANGE,
  },
  {
    kicker: "PAKISTAN",
    title: "MINE SIEGE ENDS: 8 HOSTAGES DEAD",
    body: "Troops killed all seven gunmen at Barrick's Reko Diq copper-gold mine. Eight hostages died, among them one Australian and two South Africans.",
    color: TEAL,
  },
  {
    kicker: "MIDDLE EAST",
    title: "SAUDI COALITION HITS BACK AT HOUTHIS",
    body: "The Saudi-led coalition launched a decisive military response after Houthi attacks. The Houthis threatened sites in Riyadh.",
    color: PURPLE,
  },
  {
    kicker: "UKRAINE WAR",
    title: "MI6: OVER 600,000 RUSSIAN TROOPS KILLED",
    body: "Britain's spy chief said more than 600,000 Russian troops have been killed since the full-scale invasion nearly five years ago.",
    color: BLUE,
  },
  {
    kicker: "TECHNOLOGY",
    title: "AI FINDS CRACKS IN INTERNET CRYPTO",
    body: "OpenAI and Anthropic said their latest models found weaknesses in internet cryptography. Both told the U.S. government.",
    color: GREEN,
  },
];

// -------------------------------------------------------------- render
function render(): void {
  fillRect(0, 0, W, H, PAPER);
  rectBorder(0, 0, W, H, 6, NAVY);

  // Header band
  fillRect(6, 6, W - 12, 172, NAVY);
  drawCentered("6 DECEMBER 2026", 512, 34, 7, WHITE);
  fillRect(212, 118, 600, 3, GOLD);
  drawCentered("THE WORLD IN ONE IMAGE", 512, 128, 3, GOLD);
  drawCentered("SUNDAY  -  SIX STORIES FROM AROUND THE GLOBE", 512, 158, 2, [0xd8, 0xd8, 0xd8]);

  // Story grid: 2 cols x 3 rows
  const gx = 26;
  const gy = 196;
  const cw = 472;
  const ch = 238;
  const gapX = 16;
  const gapY = 14;
  for (let i = 0; i < STORIES.length; i++) {
    const s = STORIES[i];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = gx + col * (cw + gapX);
    const y = gy + row * (ch + gapY);

    fillRect(x, y, cw, ch, WHITE);
    rectBorder(x, y, cw, ch, 2, NAVY);
    fillRect(x, y, cw, 10, s.color);

    // Story number badge (top right)
    const num = String(i + 1);
    fillRect(x + cw - 52, y + 22, 34, 34, s.color);
    drawCentered(num, x + cw - 35, y + 30, 3, WHITE);

    // Kicker
    drawText(s.kicker, x + 18, y + 26, 2, s.color);
    // Title (up to 2 lines, scale 3)
    const titleLines = wrap(s.title, cw - 36, 3);
    let ty = y + 58;
    for (const ln of titleLines.slice(0, 2)) {
      drawText(ln, x + 18, ty, 3, INK);
      ty += 26;
    }
    // Body (up to 4 lines, scale 2)
    const bodyLines = wrap(s.body, cw - 36, 2);
    let by = y + 116;
    for (const ln of bodyLines.slice(0, 4)) {
      drawText(ln, x + 18, by, 2, INK);
      by += 19;
    }
    // Thin rule above footer of cell
    fillRect(x + 18, y + ch - 26, cw - 36, 2, [0xcc, 0xcc, 0xcc]);
    drawText("6 DEC 2026", x + 18, y + ch - 18, 1, GREY);
  }

  // Footer
  fillRect(6, 946, W - 12, 72, NAVY);
  drawCentered("ALL SIX STORIES AS REPORTED ON SUNDAY, 6 DECEMBER 2026", 512, 962, 2, WHITE);
  drawCentered("SOURCES: REUTERS  -  BBC  -  AP  -  SCMP  -  THE VERGE", 512, 990, 2, GOLD);
}

// ---------------------------------------------------------------- main
function main(): void {
  render();
  const png = encodePNG();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "entry.png");
  fs.writeFileSync(outPath, png);
  console.log(`wrote ${outPath} (${png.length} bytes, ${W}x${H})`);
}

main();
