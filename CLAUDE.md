# aksoy-gokce

Website of Aksoy & Gökçe Hukuk ve Danışmanlık Bürosu. The site lives in `public/`.

- Pages: `index.html` (ana sayfa), `buromuz.html`, `calisma-alanlari.html`, `avukatlarimiz.html`, `yayinlar.html` (articles live in `yayinlar/<slug>.html`, listed on `yayinlar.html`), `iletisim.html`, `mevzuat.html` (links to official texts on mevzuat.gov.tr; no law texts are hosted), `kvkk.html` (KVKK aydınlatma metni ve çerez bilgisi). Links use clean URLs (`/buromuz`), which Cloudflare serves from the `.html` files.
- SEO: `public/sitemap.xml` and `public/robots.txt` use the primary domain `xn--aksoygokceavukatlk-u0c.com.tr`; add any new page to `sitemap.xml`. Business details for Google are in the `application/ld+json` block in `index.html`.
- Shared styles and scripts: `public/assets/site.css`, `public/assets/site.js`. Header, footer and icon sprite are repeated in each page — update all pages when changing them.

## Deploy

Cloudflare deploys the `main` branch automatically. Always commit and push site changes directly to `main`.
