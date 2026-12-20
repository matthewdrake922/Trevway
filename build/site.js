/* Trevway Exterior Cleaning: site behavior. No dependencies. */
(function () {
  'use strict';
  var cfg = window.TREVWAY || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- header menu ---------- */
  var menu = document.querySelector('[data-menu]');
  var opener = document.querySelector('[data-menu-open]');
  function openMenu() {
    if (!menu) return;
    menu.hidden = false;
    document.body.classList.add('menu-open');
    opener && opener.setAttribute('aria-expanded', 'true');
    var first = menu.querySelector('.xb');
    first && first.focus();
  }
  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    document.body.classList.remove('menu-open');
    opener && opener.setAttribute('aria-expanded', 'false');
    opener && opener.focus();
  }
  opener && opener.addEventListener('click', openMenu);
  $$('[data-menu-close]').forEach(function (b) { b.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) {
    if (!menu || menu.hidden) return;
    if (e.key === 'Escape') { closeMenu(); return; }
    if (e.key === 'Tab') { // keep focus inside the drawer
      var f = $$('a[href], button:not([tabindex="-1"])', menu.querySelector('aside')).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  var svcBtn = document.querySelector('[data-svc-toggle]');
  var svc = document.querySelector('[data-svc]');
  svcBtn && svc && svcBtn.addEventListener('click', function () {
    var open = svc.hidden;
    svc.hidden = !open;
    svcBtn.setAttribute('aria-expanded', String(open));
  });
  // On-page anchor links inside the menu close it first.
  menu && menu.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) closeMenu();
  });

  /* ---------- before / after sliders ---------- */
  $$('input[data-ba]').forEach(function (input) {
    var box = input.parentElement;
    var set = function () { box.style.setProperty('--p', input.value + '%'); };
    input.addEventListener('input', set);
    set();
  });

  /* ---------- service tabs ---------- */
  var tabs = $$('[data-tab]');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var n = tab.getAttribute('data-tab');
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-tab') === n;
        t.setAttribute('aria-pressed', String(on));
        t.style.borderColor = on ? '#0d1426' : '#c9d0de';
        t.style.background = on ? '#0d1426' : 'transparent';
        t.style.color = on ? '#ffffff' : '#0b1020';
      });
      $$('[data-panel]').forEach(function (p) { p.style.display = p.getAttribute('data-panel') === n ? 'block' : 'none'; });
    });
  });

  /* ---------- background videos: start after the page has loaded, small file on phones ---------- */
  var videos = $$('video[data-src-sm]');
  var saveData = navigator.connection && (navigator.connection.saveData || /(^|-)2g$/.test(navigator.connection.effectiveType || ''));
  function startVideos() {
    if (reduceMotion.matches || saveData) return;
    var big = window.matchMedia('(min-width: 900px)').matches;
    var tall = window.matchMedia('(max-width: 640px) and (orientation: portrait)').matches;
    videos.forEach(function (v) {
      if (!v.src) {
        var key = big ? 'data-src-lg' : (tall && v.hasAttribute('data-src-portrait') ? 'data-src-portrait' : 'data-src-sm');
        if (key === 'data-src-portrait') v.addEventListener('loadeddata', function () { v.classList.add('is-portrait'); }, { once: true });
        v.src = v.getAttribute(key);
      }
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  }
  if (videos.length) {
    var go = function () { setTimeout(startVideos, 200); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
    reduceMotion.addEventListener && reduceMotion.addEventListener('change', function () {
      if (reduceMotion.matches) videos.forEach(function (v) { v.pause(); }); else startVideos();
    });
    if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var v = en.target; if (!v.src || reduceMotion.matches) return;
          if (en.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
        });
      });
      videos.forEach(function (v) { vio.observe(v); });
    }
  }

  /* ---------- analytics: Google Analytics 4 and Meta Pixel (only when IDs are set) ---------- */
  function loadScript(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); return s; }
  if (cfg.ga) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', cfg.ga);
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga));
  }
  if (cfg.pixel) {
    /* Meta Pixel base code */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', cfg.pixel);
    window.fbq('track', 'PageView');
  }
  function track(gaEvent, params, metaEvent) {
    if (window.gtag) window.gtag('event', gaEvent, params || {});
    if (window.fbq && metaEvent) window.fbq('track', metaEvent, params || {});
  }
  window.trevwayTrack = track;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (/^tel:/.test(h)) track('click_to_call', { link_url: h }, 'Contact');
    else if (/^sms:/.test(h)) track('click_to_text', { link_url: h }, 'Contact');
    else if (/^mailto:/.test(h)) track('click_email', { link_url: h }, 'Contact');
    else if (/^\/quote\/?(#.*)?$/.test(h)) track('quote_click', { link_text: (a.textContent || '').trim().slice(0, 60) });
  });

  /* ---------- BlueWorks quote form ---------- */
  var bw = document.querySelector('iframe[data-blueworks-form]');
  if (bw) {
    // The BlueWorks form posts {type: 'blueworks-form:height', height} so the iframe can fit it with no inner scrollbar.
    window.addEventListener('message', function (e) {
      var d = e.data;
      if (e.source !== bw.contentWindow || !d || d.type !== 'blueworks-form:height' || typeof d.height !== 'number' || !isFinite(d.height)) return;
      bw.style.minHeight = '0';
      bw.style.height = Math.min(6000, Math.max(240, Math.ceil(d.height))) + 'px';
      bw.setAttribute('scrolling', 'no');
    });
  }

  /* ---------- Service Areas live map (MapLibre + OpenFreeMap positron) ---------- */
  var mapEl = document.querySelector('[data-map]');
  if (mapEl) {
    var started = false;
    var start = function () {
      if (started) return; started = true;
      var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/assets/maplibre/maplibre-gl.css'; document.head.appendChild(css);
      loadScript('/assets/maplibre/maplibre-gl.js').onload = initMap;
    };
    if ('IntersectionObserver' in window) {
      var mio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { mio.disconnect(); start(); } }, { rootMargin: '400px' });
      mio.observe(mapEl);
    } else start();
  }
  var MARK = '<svg viewBox="43 14 92 138" aria-hidden="true"><path fill="#fff" d="M 73.929688 136.160156 C 75.324219 136.890625 76.804688 137.527344 76.804688 137.527344 C 77.761719 137.957031 78.726562 138.347656 79.746094 138.664062 L 79.746094 78.554688 L 65.28125 78.554688 C 63.1875 82.039062 61.273438 85.5 59.480469 89.125 C 58.808594 90.472656 57.988281 92.300781 57.238281 94.535156 C 55.734375 99.023438 55.382812 102.597656 55.3125 103.375 C 54.871094 108.175781 55.515625 111.847656 55.65625 112.617188 C 55.65625 112.617188 58.488281 128.035156 73.929688 136.160156 M 122.71875 112.546875 C 123.195312 110 123.273438 107.699219 123.183594 105.765625 C 123.152344 103.476562 122.933594 100.839844 122.355469 97.964844 C 122.074219 96.546875 120.746094 90.332031 116.4375 83.234375 C 115.21875 81.226562 114.0625 79.640625 113.210938 78.546875 C 112.558594 78.550781 111.90625 78.554688 111.253906 78.558594 L 97.9375 78.554688 L 97.941406 138.921875 C 101.464844 137.691406 106.25 135.503906 110.972656 131.542969 C 113.027344 129.820312 114.703125 128.070312 116.0625 126.445312 C 118.171875 123.917969 121.46875 119.203125 122.71875 112.546875 M 100.671875 59.101562 L 90.617188 41.5625 L 89.421875 39.269531 L 89.007812 39.21875 C 88.65625 40.070312 88.363281 40.652344 87.929688 41.421875 C 84.773438 47.292969 81.511719 52.972656 78.046875 58.644531 C 78.007812 58.792969 77.90625 59.246094 78.03125 59.214844 L 78.707031 59.070312 Z M 108.957031 145.683594 C 101.136719 149.578125 92.628906 151.570312 83.859375 150.28125 C 67.820312 147.929688 58.050781 137.71875 55.417969 134.597656 C 47.308594 124.988281 45.460938 114.617188 44.9375 110.160156 C 44.757812 108.226562 44.621094 105.382812 44.941406 101.972656 C 44.941406 101.972656 45.425781 96.777344 47.433594 90.921875 C 49.734375 84.207031 55.492188 73.109375 64.574219 60.203125 L 65.65625 58.609375 C 69.382812 52.78125 72.851562 46.9375 76.226562 40.855469 C 80.808594 32.597656 84.910156 24.363281 89.230469 15.480469 C 93.464844 24.148438 97.574219 32.449219 102.164062 40.742188 C 106.722656 48.980469 111.570312 56.871094 116.816406 64.679688 C 123.277344 74.628906 130.015625 85.097656 132.734375 96.675781 L 133.449219 100.601562 C 133.535156 101.105469 133.644531 101.84375 133.71875 102.742188 C 133.785156 103.523438 133.789062 103.992188 133.757812 106.660156 C 133.734375 109.175781 133.722656 109.703125 133.617188 110.558594 C 133.519531 111.332031 133.402344 111.96875 133.308594 112.402344 C 132.90625 114.574219 132.273438 117.230469 131.226562 120.175781 C 129.96875 123.710938 128.617188 126.269531 128.113281 127.195312 C 124.441406 133.925781 119.980469 138.050781 118.980469 138.953125 C 117.929688 139.902344 114.355469 142.996094 108.957031 145.683594"/></svg>';
  // [name, lng, lat, label side]
  var CITIES = [
    ['Wayzata', -93.5066, 44.9741, 'r'], ['Minnetonka', -93.4633, 44.9133, 'r'], ['Edina', -93.3499, 44.8897, 'r'],
    ['Eden Prairie', -93.4708, 44.8547, 'r'], ['Chanhassen', -93.5306, 44.8622, 't'], ['Victoria', -93.6616, 44.8586, 'l'],
    ['Chaska', -93.6022, 44.7894, 'l'], ['Prior Lake', -93.4227, 44.7133, 'l'], ['Credit River', -93.3519, 44.6741, 'l'],
    ['Lakeville', -93.2427, 44.6497, 'l'], ['Burnsville', -93.2777, 44.7677, 'b'], ['Apple Valley', -93.2177, 44.7319, 'b'],
    ['Eagan', -93.1669, 44.8041, 'r'], ['Rosemount', -93.1258, 44.7394, 'r'], ['Farmington', -93.1436, 44.6402, 'r'],
  ];
  function el(cls, html) { var d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; }
  function initMap() {
    var ml = window.maplibregl; if (!ml) return;
    var phone = window.matchMedia('(max-width: 640px)').matches;
    var map = new ml.Map({
      container: mapEl,
      style: 'https://tiles.openfreemap.org/styles/positron',
      bounds: [[-93.76, 44.6], [-92.97, 45.0]],
      fitBoundsOptions: { padding: phone ? 8 : 24 },
      attributionControl: false,
      cooperativeGestures: true,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new ml.AttributionControl({ compact: false }), 'top-right');
    map.addControl(new ml.NavigationControl({ showCompass: false }), 'bottom-right');
    map.on('style.load', function () {
      // Our own markers are the only labels, as on the design.
      (map.getStyle().layers || []).forEach(function (l) { if (l.type === 'symbol') map.setLayoutProperty(l.id, 'visibility', 'none'); });
    });
    CITIES.forEach(function (c) {
      new ml.Marker({ element: el('mk mk-' + c[3], '<span>' + c[0] + '</span>') }).setLngLat([c[1], c[2]]).addTo(map);
    });
    [['Minneapolis', -93.265, 44.9778], ['St. Paul', -93.09, 44.9537]].forEach(function (c) {
      new ml.Marker({ element: el('mk mk-ref mk-r', '<span>' + c[0] + '</span>') }).setLngLat([c[1], c[2]]).addTo(map);
    });
    new ml.Marker({ element: el('mk mk-home', MARK + '<span class="hl1">Savage</span><span class="hl2">Home base</span>') }).setLngLat([-93.3363, 44.7792]).addTo(map);
    map.once('load', function () {
      mapEl.style.opacity = '1';
      var still = mapEl.previousElementSibling; if (still && still.tagName === 'IMG') setTimeout(function () { still.style.visibility = 'hidden'; }, 350);
    });
  }
})();
