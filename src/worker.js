// Serves the static site from ./public and a small API that lists the legal
// publications (kanun, kararname, yönetmelik, yargı kararları…) of a given
// day's Resmî Gazete, read from its official daily index (fihrist).

const RG = 'https://www.resmigazete.gov.tr';

// Subsections that are never shown (not legal developments for the site).
const SKIP_SUB = [/ATAMA/, /SEÇME KARARI|SEÇİM KARARI/, /ANDLAŞMA|ANLAŞMA/, /İLÂN|İLAN/];
// Items that are dropped by title (university internal regulations etc.).
const SKIP_TITLE = [/Üniversitesi\b/, /Döviz Kurları/, /Siyasi Parti Mali Denetimi/, /Menşeli/, /Tarife Kontenjanı/];
// Cumhurbaşkanı kararları about individual projects, expropriations and privatisations.
const SKIP_CB = /Taşınmaz|Kamulaştır|Enerji İletim|Enerji Nakil|Özelleştirme İdaresi|Koordinat|Toplulaştırma|Projesi|İnşaatı|Tesisinin|Yıllık Programı/;

const TYPES = [
  [/^KANUN/, 'Kanun'],
  [/CUMHURBAŞKANLIĞI KARARNAME/, 'Cumhurbaşkanlığı Kararnamesi'],
  [/CUMHURBAŞKANLIĞI GENELGE|^GENELGE/, 'Genelge'],
  [/CUMHURBAŞKANI KARAR/, 'Cumhurbaşkanı Kararı'],
  [/YÖNETMELİK/, 'Yönetmelik'],
  [/TEBLİĞ/, 'Tebliğ'],
  [/ANAYASA MAHKEMESİ/, 'Anayasa Mahkemesi'],
  [/YARGITAY/, 'Yargıtay'],
  [/DANIŞTAY/, 'Danıştay'],
  [/UYUŞMAZLIK MAHKEMESİ/, 'Uyuşmazlık Mahkemesi'],
  [/TBMM|MECLİS/, 'TBMM Kararı'],
  [/H[ÂA]KİMLER VE SAVCILAR/, 'HSK Kararı'],
  [/KURUL/, 'Kurul Kararı'],
];

const decode = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const text = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const typeOf = (sub) => {
  for (const [re, name] of TYPES) if (re.test(sub)) return name;
  return sub.charAt(0) + sub.slice(1).toLocaleLowerCase('tr');
};

export function parseFihrist(html) {
  const head = html.match(/preview-title[^>]*>([\s\S]*?)<br/);
  const title = head ? text(head[1]) : '';
  const sayi = (title.match(/ve (\d+) Sayılı/) || [])[1] || null;
  const start = html.indexOf('id="html-content"');
  if (start < 0) return null;
  const body = html.slice(start, html.indexOf('</div>\n', html.indexOf('<hr>', start)) + 1 || undefined);
  const re = /<div class="(card-title html-title|html-subtitle)"[^>]*>([\s\S]*?)<\/div>|<div class="fihrist-item[^"]*"><a href="([^"]+)"[^>]*>([\s\S]*?)<\/a><\/div>/g;
  let bolum = '', sub = '', m;
  const items = [];
  while ((m = re.exec(body))) {
    if (m[1] === 'card-title html-title') { bolum = text(m[2]); sub = ''; continue; }
    if (m[1] === 'html-subtitle') { sub = text(m[2]); continue; }
    const baslik = text(m[4]).replace(/^[–—-]+\s*/, '');
    if (/İLÂN|İLAN/.test(bolum)) continue;
    if (!sub || SKIP_SUB.some((r) => r.test(sub))) continue;
    if (SKIP_TITLE.some((r) => r.test(baslik))) continue;
    let url = decode(m[3]);
    if (url.startsWith('/')) url = RG + url;
    const tur = typeOf(sub);
    if (tur === 'Cumhurbaşkanı Kararı' && SKIP_CB.test(baslik)) continue;
    items.push({ tur, baslik, url });
  }
  return { sayi, items };
}

async function fetchDay(tarih, mukerrer) {
  const url = `${RG}/fihrist?tarih=${tarih}${mukerrer ? '&mukerrer=1' : ''}`;
  const r = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; site-fihrist-reader)' } });
  if (r.status >= 300 && r.status < 400) return null; // no issue (or no mükerrer) that day
  if (!r.ok) throw new Error('upstream ' + r.status);
  return parseFihrist(await r.text());
}

const istanbulToday = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);

async function api(request, ctx) {
  const u = new URL(request.url);
  const tarih = u.searchParams.get('tarih') || istanbulToday();
  const today = istanbulToday();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarih) || tarih > today || tarih < '2000-01-01') {
    return Response.json({ error: 'Geçersiz tarih' }, { status: 400 });
  }
  const cache = caches.default;
  const key = new Request(`${u.origin}/api/resmi-gazete?tarih=${tarih}&v=2`);
  const hit = await cache.match(key);
  if (hit) return hit;
  let data, ttl;
  try {
    const [asil, muk] = await Promise.all([fetchDay(tarih, false), fetchDay(tarih, true).catch(() => null)]);
    data = { tarih, yayimlandi: !!asil, sayi: asil?.sayi || null, items: [...(asil?.items || []), ...(muk?.items || []).map((i) => ({ ...i, mukerrer: true }))], kaynak: `${RG}/fihrist?tarih=${tarih}` };
    ttl = tarih === today ? 1800 : (asil ? 30 * 86400 : 6 * 3600);
  } catch (e) {
    return Response.json({ tarih, error: 'Resmî Gazete’ye şu an ulaşılamıyor.', kaynak: `${RG}/fihrist?tarih=${tarih}` }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
  const res = Response.json(data, { headers: { 'Cache-Control': `public, max-age=${Math.min(ttl, 3600)}` } });
  const toCache = new Response(res.clone().body, res);
  toCache.headers.set('Cache-Control', `public, max-age=${ttl}`);
  ctx.waitUntil(cache.put(key, toCache));
  return res;
}

export default {
  async fetch(request, env, ctx) {
    const u = new URL(request.url);
    if (u.pathname === '/api/resmi-gazete') return api(request, ctx);
    return env.ASSETS.fetch(request);
  },
};
