// Writes the icons and the link preview card into public/, from Pom (public/pom/smiling.webp):
// `just icons`, after a change to his art. The outputs are committed, so a build needs none of it.
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { strokes } from '../src/lib/scribble.mjs';

const POM = 'public/pom/smiling.webp';
const GROUND = '#fbf9f7';

/** Pom, `size` square, his art `share` of it, on `background` (transparent if none). */
async function pom(size, share, background) {
  const inner = Math.round(size * share);
  const art = await sharp(POM).resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: background ?? { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: art, gravity: 'center' }])
    .png()
    .toBuffer();
}

writeFileSync('public/icon-192.png', await pom(192, 1));
writeFileSync('public/icon-512.png', await pom(512, 1));
// A maskable icon keeps its art inside the middle 80%: a launcher may crop the rest.
writeFileSync('public/icon-maskable-512.png', await pom(512, 0.7, GROUND));
writeFileSync('public/apple-touch-icon.png', await pom(180, 0.84, GROUND));

// favicon.ico: one 48 by 48 PNG inside an ICO's header, which every browser reads.
const png = await pom(48, 1);
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(48, 6);
header.writeUInt8(48, 7);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(22, 18);
writeFileSync('public/favicon.ico', Buffer.concat([header, png]));

// The card a link preview shows, 1200 by 630: the name, the line, and Pom.
const words = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="${GROUND}"/>
  <rect x="0" y="590" width="1200" height="40" fill="#9e1b34"/>
  <text x="80" y="125" font-family="Helvetica Neue, Arial, sans-serif" font-size="44" font-weight="700" fill="#9e1b34">proptastic</text>
  <text font-family="Helvetica Neue, Arial, sans-serif" font-size="76" font-weight="800" fill="#191413" letter-spacing="-2">
    <tspan x="80" y="235">Your tests pass.</tspan>
    <tspan x="80" y="315">They only check</tspan>
    <tspan x="80" y="395">what someone</tspan>
    <tspan x="80" y="475">thought of.</tspan>
  </text>
  <g transform="translate(478 392) rotate(-4) scale(0.86)" fill="none" stroke="#9e1b34" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
    ${strokes.map(({ d, x, y }) => `<path d="${d}" transform="translate(${x} ${y})"/>`).join('')}
  </g>
  <text x="80" y="545" font-family="Helvetica Neue, Arial, sans-serif" font-size="30" fill="#3d3532">Property-based testing for Java, Kotlin, Rust and Swift</text>
</svg>`;
const art = await sharp(POM).resize(360, 400, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
writeFileSync(
  'public/card.png',
  await sharp(Buffer.from(words)).composite([{ input: art, left: 780, top: 140 }]).png().toBuffer(),
);
console.log('icons and card written');
