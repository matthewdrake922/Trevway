// Makes favicon.svg/.ico, app icons, the logo PNG for schema, and the 1200x630 share image.
// Usage: node build/icons.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'build', 'media', 'icons');
fs.mkdirSync(OUT, { recursive: true });

const white = fs.readFileSync(path.join(ROOT, 'src/blobs/logo-white.svg'), 'utf8');
const markPath = white.match(/<path d="([^"]+)"/)[1]; // first path = the T water-drop mark

// Square icon: brand blue tile, white T mark, large enough to read at 16px.
const iconSvg = (r) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${r}" fill="#004eff"/><g transform="translate(32 33) scale(0.4) translate(-89.3 -83.2)"><path fill="#fff" d="${markPath}"/></g></svg>`;
fs.writeFileSync(path.join(OUT, 'favicon.svg'), iconSvg(14));

const browser = await chromium.launch();
const page = await browser.newPage();
async function png(svg, size, file) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.screenshot({ path: path.join(OUT, file), omitBackground: true });
}
await png(iconSvg(14), 32, 'favicon-32.png');
await png(iconSvg(14), 16, 'favicon-16.png');
await png(iconSvg(0), 180, 'apple-touch-icon.png');
await png(iconSvg(0), 192, 'icon-192.png');
await png(iconSvg(0), 512, 'icon-512.png');
execFileSync('convert', [path.join(OUT, 'favicon-16.png'), path.join(OUT, 'favicon-32.png'), path.join(OUT, 'favicon.ico')]);
fs.rmSync(path.join(OUT, 'favicon-16.png')); fs.rmSync(path.join(OUT, 'favicon-32.png'));

// Logo PNG (for structured data, which wants a raster logo)
const blue = fs.readFileSync(path.join(ROOT, 'src/blobs/logo-blue.svg'), 'utf8');
await page.setViewportSize({ width: 600, height: 177 });
await page.setContent(`<html><body style="margin:0;background:#fff">${blue.replace('width="466.28" height="137.38"', 'width="600" height="177"')}</body></html>`);
await page.screenshot({ path: path.join(OUT, 'logo-blue.png') });

// Share image: hero still under navy, glow from the bottom right, white logo, homepage headline.
const font = (f) => 'file://' + path.join(ROOT, 'src/vendor', f);
const hero = 'file://' + path.join(ROOT, 'src/blobs/80ced5dda3eda9d12066537e78c88226.jpg');
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(`<html><head><style>
@font-face{font-family:Inter;src:url(${font('inter.woff2')});font-weight:100 900}
@font-face{font-family:'DM Sans';src:url(${font('dm-sans.woff2')});font-weight:100 1000}
body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#0d1426;font-family:'DM Sans'}
.bg{position:absolute;inset:0;background:url(${hero}) center 60%/cover}
.ov{position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,20,38,.88),rgba(13,20,38,.78) 55%,rgba(13,20,38,.9))}
.gl{position:absolute;inset:0;background:radial-gradient(90% 80% at 100% 100%,rgba(11,70,236,.5),rgba(11,62,214,.28) 30%,rgba(11,58,209,.1) 60%,rgba(13,20,38,0) 85%)}
.c{position:absolute;left:80px;top:72px;right:80px;bottom:72px;display:flex;flex-direction:column;justify-content:space-between;color:#fff}
h1{margin:0;font-family:Inter;font-weight:600;letter-spacing:-.035em;font-size:104px;line-height:.94}
h1 span{color:#004eff}
p{margin:0;font-size:28px;color:#d3d9e6}
.row{display:flex;justify-content:space-between;align-items:flex-end}
.t{font-size:24px;color:#c9d0df}.t b{color:#fff;font-weight:600}.s{color:#ffc21a;letter-spacing:3px;margin-right:12px}
</style></head><body><div class="bg"></div><div class="ov"></div><div class="gl"></div>
<div class="c">${white.replace('width="466.28" height="137.38"', 'width="260" height="77"')}
<div><h1>Your property,<br><span>kept clean.</span></h1><p style="margin-top:22px">Exterior cleaning for homes across the Twin Cities Metro.</p></div>
<div class="row"><div class="t"><span class="s">★★★★★</span><b>5.0</b> from 135 Google reviews</div><div class="t">trevway.com · (612) 814-0351</div></div></div>
</body></html>`, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(OUT, 'og-image.jpg'), type: 'jpeg', quality: 86 });
await browser.close();
console.log(fs.readdirSync(OUT));
