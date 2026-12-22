// Builds the static Trevway site from the design canvas artboards.
// Usage: node build/build.mjs   (output goes to ./docs, which GitHub Pages serves)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { CONFIG } from './config.mjs';
import { PAGES, ROUTES } from './pages.mjs';
import { privacyBody, notFoundBody } from './extra-pages.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'docs');
const MEDIA = path.join(ROOT, 'build', 'media'); // cache of converted images and videos
const SITE = CONFIG.siteUrl;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets', 'img'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'assets', 'video'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'assets', 'fonts'), { recursive: true });
fs.mkdirSync(path.join(MEDIA, 'img'), { recursive: true });

const read = (p) => fs.readFileSync(p, 'utf8');
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const hash = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);

// ---------- artboard parsing ----------
function artboard(name) {
  const src = read(path.join(SRC, 'canvas', name + '.dc.html'));
  const x = src.slice(src.indexOf('<x-dc>') + 6, src.lastIndexOf('</x-dc>'));
  const body = x.replace(/<helmet>[\s\S]*?<\/helmet>/, '').trim();
  return body;
}

// ---------- links ----------
function fixLinks(html) {
  return html.replace(/href="([A-Za-z]+)\.dc\.html(#[^"]*)?"/g, (m, name, hashPart) => {
    const r = ROUTES[name];
    if (!r) throw new Error('No route for ' + name);
    return `href="${r}${hashPart || ''}"`;
  });
}

// ---------- images ----------
const IMG_W = [640, 1280, 1920];
const blobNames = {};
const usedNames = new Set();
function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 6).join('-');
}
function imgInfo(id, alt) {
  if (blobNames[id]) return blobNames[id];
  const file = path.join(SRC, 'blobs', id + '.jpg');
  const [w, h] = execFileSync('identify', ['-format', '%w %h', file]).toString().split(' ').map(Number);
  let base = slug(alt || id.slice(0, 8)) || id.slice(0, 8);
  if (usedNames.has(base)) base += '-' + id.slice(0, 4);
  usedNames.add(base);
  const widths = IMG_W.filter((x) => x < w).concat(w <= 1920 ? [w] : []).filter((v, i, a) => a.indexOf(v) === i);
  const out = [];
  for (const tw of widths) {
    const fname = `${base}-${tw}.webp`;
    const cached = path.join(MEDIA, 'img', id + '-' + tw + '.webp');
    if (!fs.existsSync(cached)) {
      execFileSync('convert', [file, '-resize', `${tw}x`, '-strip', '-quality', '72', '-define', 'webp:method=6', cached]);
    }
    fs.copyFileSync(cached, path.join(OUT, 'assets', 'img', fname));
    out.push({ w: tw, url: `/assets/img/${fname}` });
  }
  const mid = out.find((o) => o.w >= 1280) || out[out.length - 1];
  blobNames[id] = { w, h, srcset: out.map((o) => `${o.url} ${o.w}w`).join(', '), src: mid.url, list: out };
  return blobNames[id];
}

const LOGOS = {
  f2d3bdb483d9c917015723870beed55c: '/assets/logo-white.svg',
  '737b120a46bf4beb3bae0a5068e0417c': '/assets/logo-blue.svg',
};
const VIDEOS = {
  '8e89ceb3d17630a627c3a60e50d6225c': 'home',
  b1d4b823d8243bd04ce6814db70ae3db: 'window-cleaning',
  fbf274be948ffbf938bf667e2bf1837f: 'pressure-washing',
  '64d0a94b41b8a31605a88ff7402b6351': 'gutter-cleaning',
};

// Where the subject sits on a phone. The phone hero shows about a third of a 16:9 frame,
// so these move the crop so the person or house is in the middle of the screen.
// Videos: the poster (first frame). Once the portrait cut loads it is centred already.
const PHONE_POS = {
  'home': 56, 'window-cleaning': 67, 'pressure-washing': 9, 'gutter-cleaning': 91,
  'a-large-stone-home-with-clean': 67,
  'a-trevway-tech-squeegeeing-a-window': 75,
  'aerial-view-of-a-twin-cities': 57,
  'a-large-stone-home-after-a': 57,
};
function phonePos(key, style) {
  if (!(key in PHONE_POS)) return style;
  const y = ((style || '').match(/object-position:\s*\S+\s+(\S+?)(;|$)/) || [])[1] || '50%';
  return `${style}; --mpos: ${PHONE_POS[key]}% ${y}`;
}

// Hero overlay strength per page, so every hero is as bright as the benchmark: the
// window cleaning scene that opens the home video. Each number scales how much of the
// photo shows through the navy gradient (1 = the canvas overlay). Measured from the
// average brightness of each hero's photo, or the whole video, as cropped at
// 1440x900 (desktop) and 390x844 (phone). Re-measure if a hero photo changes.
const HERO_OVERLAY = {
  '/': { desktop: 0.97, phone: 0.95 },
  '/quote/': { desktop: 1.50, phone: 0.93 },
  '/about/': { desktop: 0.82 },
  '/contact/': { desktop: 1.39, phone: 0.87 },
  '/reviews/': { desktop: 0.95, phone: 0.79 },
  '/services/': { desktop: 0.96, phone: 0.91 },
  '/season-pass/': { desktop: 0.9, phone: 0.65 }, // set darker by hand: the blue heading needs more contrast
  '/service-areas/': { desktop: 1.36, phone: 1.01 },
  '/window-cleaning/': { desktop: 0.94, phone: 1.08 },
  '/gutter-cleaning/': { desktop: 0.93, phone: 0.77 },
  '/pressure-washing/': { desktop: 0.95, phone: 0.86 },
};
const OVERLAY_STOPS = [[0, 0.86], [40, 0.8], [72, 0.62], [100, 0.9]];
const OVERLAY_CSS = 'linear-gradient(180deg, rgba(13,20,38,.86) 0%, rgba(13,20,38,.8) 40%, rgba(13,20,38,.62) 72%, rgba(13,20,38,.9) 100%)';
function overlay(k) {
  return 'linear-gradient(180deg, ' + OVERLAY_STOPS.map(([at, a]) => `rgba(13,20,38,${(1 - (1 - a) * k).toFixed(3)}) ${at}%`).join(', ') + ')';
}
function fixOverlay(html, route) {
  const f = HERO_OVERLAY[route];
  if (!f) return html;
  const i = html.indexOf(`background: ${OVERLAY_CSS}`);
  if (i < 0 || i > html.indexOf('</section>')) throw new Error(route + ': hero overlay not found');
  let style = `background: ${overlay(f.desktop)}`;
  if (f.phone) style += `; --ovm: ${overlay(f.phone)}`;
  return html.slice(0, i) + style + html.slice(i + `background: ${OVERLAY_CSS}`.length);
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return m ? m[1] : null;
}

// Returns { html, preload } ; first image/poster inside the first <section> loads eagerly.
function fixMedia(html) {
  let preload = '';
  const firstSectionEnd = html.indexOf('</section>');
  let heroDone = false;
  html = html.replace(/<video\b[^>]*>/g, (tag, off) => {
    const id = attr(tag, 'src').replace('/_blob/', '');
    const pid = attr(tag, 'poster').replace('/_blob/', '');
    const name = VIDEOS[id];
    if (!name) throw new Error('Unknown video ' + id);
    for (const s of ['720', '1080', 'portrait']) {
      fs.copyFileSync(path.join(MEDIA, 'video', `${name}-${s}.mp4`), path.join(OUT, 'assets', 'video', `${name}-${s}.mp4`));
    }
    const p = imgInfo(pid, name + ' video poster');
    const small = p.list.find((o) => o.w >= 1280) || p.list[p.list.length - 1];
    if (off < firstSectionEnd && !heroDone) {
      heroDone = true;
      preload = `<link rel="preload" as="image" href="${small.url}" fetchpriority="high">`;
    }
    const style = phonePos(name, attr(tag, 'style'));
    return `<video data-src-sm="/assets/video/${name}-720.mp4" data-src-lg="/assets/video/${name}-1080.mp4" data-src-portrait="/assets/video/${name}-portrait.mp4" poster="${small.url}" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1" style="${style}">`;
  });
  html = html.replace(/<img\b[^>]*>/g, (tag, off) => {
    const src = attr(tag, 'src');
    if (!src || !src.startsWith('/_blob/')) return tag;
    const id = src.replace('/_blob/', '');
    if (LOGOS[id]) {
      return tag.replace(`src="${src}"`, `src="${LOGOS[id]}" width="466" height="137"`);
    }
    const alt = attr(tag, 'alt') || '';
    const info = imgInfo(id, alt);
    const eager = off < firstSectionEnd && !heroDone;
    let t = tag.replace(`src="${src}"`, `src="${info.src}" srcset="${info.srcset}" sizes="100vw" width="${info.w}" height="${info.h}"`);
    if (eager) {
      heroDone = true;
      t = t.replace('<img ', '<img fetchpriority="high" ');
      const key = Object.keys(PHONE_POS).find((k) => info.src.includes('/' + k + '-'));
      if (key) t = t.replace(/style="([^"]*)"/, (m, st) => `style="${phonePos(key, st)}"`);
      // Photos with two people too far apart for a phone crop show whole, as a strip under the text.
      if (info.src.includes('/matt-drake-and-tyler-arneson-co-')) t = t.replace('<img ', '<img data-strip ');
      preload = `<link rel="preload" as="image" imagesrcset="${info.srcset}" imagesizes="100vw" fetchpriority="high">`;
    } else {
      t = t.replace('<img ', '<img loading="lazy" decoding="async" ');
    }
    return t;
  });
  if (html.includes('/_blob/')) throw new Error('Unconverted blob: ' + html.match(/\/_blob\/[0-9a-f]+/)[0]);
  return { html, preload };
}

// ---------- interactive pieces ----------
function fixTemplates(html) {
  // Before/after sliders: CSS variable --p on the slider box, set by site.js.
  html = html.replace(/clip-path: \{\{clip\d\}\}/g, 'clip-path: inset(0 calc(100% - var(--p, 50%)) 0 0)');
  html = html.replace(/left: \{\{line\d\}\}/g, 'left: calc(var(--p, 50%) - 1.5px)');
  html = html.replace(/left: \{\{knob\d\}\}/g, 'left: calc(var(--p, 50%) - 24px)');
  html = html.replace(/value="\{\{p\d\}\}" onChange="\{\{slide\d\}\}"/g, 'value="50" data-ba');
  // Service tabs
  html = html.replace(/onClick="\{\{pick(\d)\}\}"/g, (m, n) => `data-tab="${n}" aria-pressed="${n === '1'}"`);
  html = html.replace(/\{\{tab(line|bg|fg)(\d)\}\}/g, (m, k, n) => {
    const on = n === '1';
    return { line: on ? '#0d1426' : '#c9d0de', bg: on ? '#0d1426' : 'transparent', fg: on ? '#ffffff' : '#0b1020' }[k];
  });
  html = html.replace(/style="display: \{\{show(\d)\}\}(;?)/g, (m, n, semi) => `data-panel="${n}" style="display: ${n === "1" ? "block" : "none"}${semi}`);
  return html;
}

function headerHtml(route) {
  let h = artboard('Header');
  h = h.replace('<sc-if value="{{open}}" hint-placeholder-val="{{ false }}">', '<div data-menu hidden>');
  h = h.replace('<sc-if value="{{svcOpen}}" hint-placeholder-val="{{ false }}">', '<div data-svc id="menu-services" hidden>');
  h = h.replace(/<\/sc-if>/g, '</div>');
  // keep "Get a Free Quote" as one flex item so the button gap doesn't double the word space
  h = h.replace(/<span class="hqx">Get a <\/span>Free Quote/g, '<span><span class="hqx">Get a </span>Free Quote</span>');
  h = h.replace('onClick="{{toggle}}" aria-label="Open menu"', 'data-menu-open aria-label="Open menu" aria-expanded="false" aria-haspopup="dialog"');
  h = h.replace(/onClick="\{\{close\}\}"/g, 'data-menu-close');
  h = h.replace('onClick="{{toggleSvc}}" aria-expanded="{{svcOpen}}"', 'data-svc-toggle aria-expanded="false" aria-controls="menu-services"');
  h = h.replace('transform: {{chev}};', '');
  h = h.replace('<aside class="drawer"', '<aside class="drawer" role="dialog" aria-modal="true" aria-label="Site menu"');
  h = fixLinks(h);
  // current page marker
  h = h.replace(new RegExp(`(<a\\b[^>]*href="${route.replace(/[/]/g, '\\/')}")`, 'g'), '$1 aria-current="page"');
  return h;
}
function footerHtml() {
  let f = fixLinks(artboard('Footer'));
  // Privacy link in the bottom row, next to the copyright.
  f = f.replace('<p>© 2026 Trevway Exterior Cleaning. Savage, Minnesota.</p>',
    '<p>© 2026 Trevway Exterior Cleaning. Savage, Minnesota. <a href="/privacy/" style="color: #525b70; text-decoration: underline; text-underline-offset: 3px; margin-left: 8px">Privacy Policy</a></p>');
  return f;
}

// ---------- special page tweaks ----------
function quoteEmbed(html) {
  const start = html.indexOf('<!-- BLUEWORKS FORM');
  const end = html.indexOf('</form>') + '</form>'.length;
  if (start < 0 || end < start) throw new Error('Quote form markers not found');
  const embed = `<div class="bw-card" style="background: #fff; border-radius: 28px 0 28px 28px; padding: clamp(12px, 2.4vw, 32px); overflow: hidden; min-width: 0">
<iframe data-blueworks-form src="${CONFIG.blueworks.iframeSrc}" title="Get a free quote from Trevway Exterior Cleaning" loading="eager" style="display: block; width: 100%; min-height: ${CONFIG.blueworks.minHeight}px; border: 0"></iframe>
<noscript><p style="padding: 16px 8px; font-size: 17px"><a href="${CONFIG.blueworks.directUrl}">Open the quote form</a></p></noscript>
</div>`;
  return html.slice(0, start) + embed + html.slice(end);
}
function liveMap(html) {
  const comment = html.match(/<!-- Real site: swap this still[\s\S]*?-->/);
  if (!comment) throw new Error('Map comment not found');
  html = html.replace(comment[0], '');
  html = html.replace('<div style="aspect-ratio: 4 / 3.4; border-radius: 28px 0 28px 28px; overflow: hidden">',
    '<div class="area-map" style="position: relative; aspect-ratio: 4 / 3.4; border-radius: 28px 0 28px 28px; overflow: hidden; background: #eef0f3">');
  html = html.replace(/(<img [^>]*alt="Street map of Trevway service areas[^>]*>)/, '$1<div id="area-map" data-map aria-label="Map of Trevway service areas across the south and west Twin Cities metro, with home base in Savage" role="region" style="position: absolute; inset: 0; opacity: 0; transition: opacity 300ms ease-out"></div>');
  return html;
}

// ---------- head ----------
function businessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    '@id': SITE + '/#business',
    name: 'Trevway Exterior Cleaning',
    url: SITE + '/',
    logo: SITE + '/assets/logo-blue.png',
    image: SITE + '/og-image.jpg',
    telephone: '+1-612-814-0351',
    email: 'info@trevway.com',
    priceRange: 'Free quotes',
    address: { '@type': 'PostalAddress', addressLocality: 'Savage', addressRegion: 'MN', postalCode: '55378', addressCountry: 'US' },
    geo: { '@type': 'GeoCoordinates', latitude: 44.7792, longitude: -93.3363 },
    areaServed: CONFIG.cities.map((c) => ({ '@type': 'City', name: c + ', MN' })),
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' }],
    founder: [{ '@type': 'Person', name: 'Matt Drake' }, { '@type': 'Person', name: 'Tyler Arneson' }],
    foundingDate: '2025',
    hasMap: 'https://maps.google.com/maps?cid=551369205618200972',
    sameAs: ['https://maps.google.com/maps?cid=551369205618200972'],
    makesOffer: ['Window Cleaning', 'Pressure Washing', 'Gutter Cleaning'].map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s, areaServed: 'Twin Cities Metro, MN' } })),
  };
}
function serviceSchema(page) {
  if (!page.service) return null;
  return {
    '@context': 'https://schema.org', '@type': 'Service', name: page.service, serviceType: page.service,
    provider: { '@id': SITE + '/#business' }, areaServed: 'Twin Cities Metro, MN', url: SITE + page.route,
  };
}

let CSS, JS_URL;
function head(page, preload) {
  const url = SITE + page.route;
  const ld = [page.route === '/' || page.route === '/contact/' || page.route === '/service-areas/' ? businessSchema() : null, serviceSchema(page)].filter(Boolean);
  const e = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(page.title)}</title>
<meta name="description" content="${e(page.description)}">
<link rel="canonical" href="${url}">
${page.noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta name="theme-color" content="#0d1426">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Trevway Exterior Cleaning">
<meta property="og:title" content="${e(page.ogTitle || page.title)}">
<meta property="og:description" content="${e(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Trevway Exterior Cleaning. Your property, kept clean.">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin>
${preload}
<style>${CSS}</style>
<script>window.TREVWAY=${JSON.stringify({ ga: CONFIG.gaId, pixel: CONFIG.metaPixelId })};</script>
<script defer src="${JS_URL}"></script>
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body>
`;
}

// ---------- assets ----------
function buildAssets() {
  const fontCss = `@font-face{font-family:'Inter';font-style:normal;font-weight:100 900;font-display:swap;src:url(/assets/fonts/inter.woff2) format('woff2')}
@font-face{font-family:'DM Sans';font-style:normal;font-weight:100 1000;font-display:swap;src:url(/assets/fonts/dm-sans.woff2) format('woff2')}
`;
  const strip = (s) => s.replace(/<\/?style>/g, '').trim();
  const page = strip(read(path.join(SRC, 'pagestyle.css')));
  const header = strip(read(path.join(SRC, 'headerstyle.css')))
    .replace('body{margin:0;background:#0d1426}', '').replace('h1,h2,h3,p{margin:0}', '').replace('a{color:#004eff}a:hover{color:#0039bd}', '');
  CSS = fontCss + page + '\n' + header + '\n' + read(path.join(ROOT, 'build', 'extra.css'));
  CSS = CSS.replace(/\n{2,}/g, '\n');
  fs.copyFileSync(path.join(SRC, 'vendor', 'inter.woff2'), path.join(OUT, 'assets', 'fonts', 'inter.woff2'));
  fs.copyFileSync(path.join(SRC, 'vendor', 'dm-sans.woff2'), path.join(OUT, 'assets', 'fonts', 'dm-sans.woff2'));
  fs.mkdirSync(path.join(OUT, 'assets', 'maplibre'), { recursive: true });
  for (const f of ['maplibre-gl.js', 'maplibre-gl.css', 'LICENSE.txt']) fs.copyFileSync(path.join(SRC, 'vendor', f), path.join(OUT, 'assets', 'maplibre', f));
  const js = read(path.join(ROOT, 'build', 'site.js'));
  const jsName = `site.${hash(js)}.js`;
  write(path.join(OUT, 'assets', jsName), js);
  JS_URL = '/assets/' + jsName;
  for (const f of ['logo-white.svg', 'logo-blue.svg']) fs.copyFileSync(path.join(SRC, 'blobs', f), path.join(OUT, 'assets', f));
  // icons, share image, logo png (made by build/icons.mjs)
  const icons = path.join(MEDIA, 'icons');
  for (const f of fs.readdirSync(icons)) fs.copyFileSync(path.join(icons, f), path.join(OUT, f === 'logo-blue.png' ? 'assets/logo-blue.png' : f));
  write(path.join(OUT, 'site.webmanifest'), JSON.stringify({
    name: 'Trevway Exterior Cleaning', short_name: 'Trevway', start_url: '/', display: 'browser', background_color: '#0d1426', theme_color: '#0d1426',
    icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
  }, null, 2));
}

// ---------- pages ----------
function buildPage(page) {
  let body = page.body ? page.body() : artboard(page.board);
  if (page.board === 'Quote') body = quoteEmbed(body);
  if (page.board === 'ServiceAreas') body = liveMap(body);
  body = fixTemplates(body);
  body = body.replace(/<div style="position: relative"><dc-import name="Header"[^>]*><\/dc-import><\/div>/, () => `<div style="position: relative; z-index: 20">${headerHtml(page.route)}</div>`);
  body = body.replace(/<dc-import name="Header"[^>]*><\/dc-import>/, () => headerHtml(page.route));
  body = body.replace(/<dc-import name="Footer"[^>]*><\/dc-import>/, () => footerHtml());
  body = fixLinks(body);
  body = body.replace(/ hint-[a-z-]+="[^"]*"/g, '');
  body = body.replace(/\s+onsubmit="return false"/g, '');
  const { html, preload } = fixMedia(fixOverlay(body, page.route));
  if (/\{\{|<sc-|<dc-import|\.dc\.html/.test(html)) throw new Error(page.route + ': leftover template syntax ' + html.match(/\{\{[^}]*\}\}|<sc-[a-z]+|<dc-import|\S+\.dc\.html/)[0]);
  // Blue words in headings on navy: the brand's on-dark blue (#4D84FF, 5.3:1 on navy)
  // instead of #004EFF (3.1:1). These spans only appear on navy sections; buttons keep #004EFF.
  const main = html.replace(/<span style="color: #004eff">/g, '<span style="color: #4d84ff">')
    .replace(/^<div style="width: 100%;/, '<div id="top" style="width: 100%;');
  const doc = head(page, preload) + main + '\n</body>\n</html>\n';
  const file = page.route === '/' ? 'index.html' : page.route === '/404/' ? '404.html' : page.route.slice(1) + 'index.html';
  write(path.join(OUT, file), doc);
  return file;
}

buildAssets();
const allPages = [...PAGES,
  { route: '/privacy/', title: 'Privacy Policy | Trevway Exterior Cleaning', description: 'How Trevway Exterior Cleaning collects, uses and protects your information when you visit trevway.com or request a quote.', body: privacyBody },
  { route: '/404/', title: 'Page not found | Trevway Exterior Cleaning', description: 'That page could not be found.', body: notFoundBody, noindex: true },
];
for (const p of allPages) console.log('built', buildPage(p));

// sitemap + robots
const today = new Date().toISOString().slice(0, 10);
write(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages.filter((p) => !p.noindex).map((p) => `  <url><loc>${SITE}${p.route}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
write(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
write(path.join(OUT, 'CNAME'), CONFIG.domain + '\n');
write(path.join(OUT, '.nojekyll'), '');
console.log('done');
