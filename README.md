# trevway.com

Static site for Trevway Exterior Cleaning, built from the design canvas artboards.

- `src/canvas/` the canvas artboards (`.dc.html`), `src/blobs/` their photos, videos and logos
- `build/` the build: `pages.mjs` (URLs, SEO titles and descriptions), `config.mjs` (Google Analytics ID, Meta Pixel ID, BlueWorks form), `site.js`, `extra.css`, `extra-pages.mjs` (privacy policy, 404)
- `docs/` the built site that GitHub Pages serves. Don't edit by hand.

Rebuild after any change (needs Node, ImageMagick, ffmpeg and Playwright):

    ./build/videos.sh        # only when videos change
    node build/icons.mjs     # only when the logo changes
    node build/build.mjs
