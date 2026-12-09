# aksoy-gokce

Website of Aksoy & Gökçe Hukuk ve Danışmanlık Bürosu. The site lives in `public/`.

- Pages: `index.html` (ana sayfa), `buromuz.html`, `calisma-alanlari.html`, `avukatlarimiz.html`, `yayinlar.html` (articles live in `yayinlar/<slug>.html`, listed on `yayinlar.html`), `iletisim.html`, `mevzuat.html` (links to official texts on mevzuat.gov.tr; no law texts are hosted), `kvkk.html` (KVKK aydınlatma metni ve çerez bilgisi). Links use clean URLs (`/buromuz`), which Cloudflare serves from the `.html` files.
- SEO: `public/sitemap.xml` and `public/robots.txt` use the primary domain `xn--aksoygokceavukatlk-u0c.com.tr`; add any new page to `sitemap.xml`. Business details for Google are in the `application/ld+json` block in `index.html`.
- `src/worker.js` (set as `main` in `wrangler.jsonc`) serves the static assets and `/api/resmi-gazete?tarih=YYYY-MM-DD`, which reads that day's Resmî Gazete fihrist (and mükerrer) and returns only legal publications (kanun, kararname, yönetmelik, tebliğ, genelge, yargı kararları); the live list on `mevzuat.html` uses it. Filters (SKIP_SUB, SKIP_TITLE, SKIP_CB) drop atama, ilan, university regulations and project/expropriation decisions.
- Shared styles and scripts: `public/assets/site.css`, `public/assets/site.js`. Header, footer and icon sprite are repeated in each page — update all pages when changing them.

## Deploy

Cloudflare deploys the `main` branch automatically. Always commit and push site changes directly to `main`.
