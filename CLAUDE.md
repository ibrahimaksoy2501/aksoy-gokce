# aksoy-gokce

Website of Aksoy & Gökçe Hukuk ve Danışmanlık Bürosu. The site lives in `public/`.

- Pages: `index.html` (ana sayfa), `buromuz.html`, `calisma-alanlari.html`, `avukatlarimiz.html`, `yayinlar.html` (articles live in `yayinlar/<slug>.html`, listed on `yayinlar.html`), `iletisim.html`, `mevzuat.html` (links to official texts on mevzuat.gov.tr; no law texts are hosted), `kvkk.html` (KVKK aydınlatma metni ve çerez bilgisi). Links use clean URLs (`/buromuz`), which Cloudflare serves from the `.html` files.
- SEO: `public/sitemap.xml` and `public/robots.txt` use the primary domain `xn--aksoygokceavukatlk-u0c.com.tr`; add any new page to `sitemap.xml`. Business details for Google are in the `application/ld+json` block in `index.html`.
- `src/worker.js` (set as `main` in `wrangler.jsonc`) serves the static assets and `/api/resmi-gazete?tarih=YYYY-MM-DD`, which reads that day's Resmî Gazete fihrist (and mükerrer) and returns only legal publications (kanun, kararname, yönetmelik, tebliğ, genelge, yargı kararları); the live list on `mevzuat.html` uses it. Filters (SKIP_SUB, SKIP_TITLE, SKIP_CB) drop atama, ilan, university regulations and project/expropriation decisions.
- Shared styles and scripts: `public/assets/site.css`, `public/assets/site.js`. Header, footer and icon sprite are repeated in each page — update all pages when changing them.
- Cloudflare Web Analytics snippet (cookieless) sits just before `</body>` in every page; add it to any new page.

## Deploy

Cloudflare deploys the `main` branch automatically. Always commit and push site changes directly to `main`.

## Makaleler

- Her makaleyi yayınlamadan önce kanun maddelerini resmî metinden (mevzuat.gov.tr, Resmî Gazete) doğrula; madde numarası, süre ve şartları metinle karşılaştır.
- Yargıtay ve diğer yüksek mahkeme kararlarına yalnızca künyesi (daire, E., K.) ve içeriği en az iki bağımsız kaynakta aynı şekilde geçiyorsa atıf yap; doğrulanamayan karar numarası yazma. Kullanılan kararları makalenin sonunda listele.
- Doğrulanamayan veya tartışmalı konuları kesin ifadeyle yazma; kullanıcıya hangi noktaların doğrulandığını, hangilerinin doğrulanamadığını bildir.
- mevzuat.gov.tr'den indirirken tarayıcı User-Agent başlığı kullan (ör. `curl -A "Mozilla/5.0 ..." https://www.mevzuat.gov.tr/MevzuatMetin/1.5.6102.pdf`); PDF'ler `pdftotext` ile okunur.
- Yayınlarımız sayfasında öne çıkan (siyah) kart kentsel dönüşüm makalesi olarak kalır; yeni makaleler onun hemen arkasına eklenir ve `sitemap.xml`'e eklenir.
