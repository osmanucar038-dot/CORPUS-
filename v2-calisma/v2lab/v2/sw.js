// CORPUS 2 — servis çalışanı (kapsam: v2/). Yalnız uygulama dosyalarını tutar; Supabase'e giden hiçbir isteğe dokunmaz.
// Dosyalar hep tek bir takımdan gelir, yarım sürüm olmaz. Değişiklik dosyaların kendisinden anlaşılır:
// sürüm numarası artırmayı unutmak kimseyi eski sürümde bırakmaz.
// YENİ DOSYA EKLENİNCE BU LİSTEYE DE EKLE (test/tarayici.mjs eksik import'u yakalar).
const LISTE = ["./", "app.css", "css/bugun.css", "css/seans.css", "css/denemeler.css", "css/deneme-giris.css", "css/konular.css", "css/fetih.css", "css/ajanda.css", "css/defter.css", "css/ayarlar.css", "supabase.js", "manifest.webmanifest", "simge/apple-touch-icon.png", "simge/icon-192.png", "js/app.js", "js/ortak.js", "js/store.js", "js/birles.js", "js/core.js", "js/ajanda-metin.js", "js/motor.js", "js/oturum.js", "js/tekrar.js", "js/harita.js", "js/html.js", "js/yama.js", "js/simge.js", "js/ders.js", "js/grafik.js", "js/ui.js", "js/ara.js", "js/views/bugun.js", "js/views/seans.js", "js/views/denemeler.js", "js/views/deneme-giris.js", "js/views/konular.js", "js/views/fetih.js", "js/views/fetih-harita.js", "js/views/ajanda.js", "js/views/ajanda-satir.js", "js/views/defter.js", "js/views/kalem.js", "js/views/ayarlar.js", "js/views/ayarlar-geri.js"];
const ON = "corpus2-kabuk-", DURUM = "corpus2-durum", ADRES = LISTE.map(x => new URL(x, self.registration.scope).href), KOK = ADRES[0];

const durumOku = async () => { const r = await (await caches.open(DURUM)).match("/durum"); return r ? r.json() : {} };
const durumYaz = async d => (await caches.open(DURUM)).put("/durum", new Response(JSON.stringify(d)));
const indir = mod => Promise.all(ADRES.map(async a => { const r = await fetch(a, { cache: mod }); if (!r.ok) throw new Error(a + " " + r.status); return { a, r, bayt: new Uint8Array(await r.arrayBuffer()) } }));
// no-cache: tarayıcının bellek önbelleği, sürüm değişince eski modülü vermesin
async function takimKur(T) { const ad = ON + Date.now(), c = await caches.open(ad); await Promise.all(T.map(({ a, r, bayt }) => c.put(a, new Response(bayt, { headers: { "content-type": r.headers.get("content-type") || "text/plain", "cache-control": "no-cache" } })))); return ad }
const ayni = (a, b) => !!b && a.length === b.length && a.every((x, i) => x === b[i]);
async function supur() { const d = await durumOku(); for (const k of await caches.keys()) if (k.startsWith(ON) && k !== d.aktif && k !== d.bekleyen) await caches.delete(k) }

self.addEventListener("install", e => e.waitUntil((async () => { const ad = await takimKur(await indir("reload")), d = await durumOku(); await durumYaz(d.aktif ? { ...d, bekleyen: ad } : { aktif: ad }); await self.skipWaiting() })()));
self.addEventListener("activate", e => e.waitUntil((async () => { await supur(); await self.clients.claim() })()));

let bakiyor = null, sonBakis = 0;
/** Sunucudaki dosyalara bakar; biri bile değiştiyse bütün takımı yeniden indirir ve bekletir. */
function bak() {
  if (bakiyor || Date.now() - sonBakis < 20000) return bakiyor || Promise.resolve(); sonBakis = Date.now();
  return bakiyor = (async () => {
    const d = await durumOku(), c = await caches.open(d.bekleyen || d.aktif), T = await indir("no-cache"), eski = await Promise.all(ADRES.map(async a => { const r = await c.match(a); return r && new Uint8Array(await r.arrayBuffer()) }));
    if (T.every((x, i) => ayni(x.bayt, eski[i]))) return;
    await new Promise(r => setTimeout(r, 1500)); const T2 = await indir("no-cache");
    if (!T2.every((x, i) => ayni(x.bayt, T[i].bayt))) { sonBakis = 0; return } // yayın sürüyor, sonraki bakışta
    await durumYaz({ ...(await durumOku()), bekleyen: await takimKur(T2) }); await supur();
    for (const s of await self.clients.matchAll()) s.postMessage({ tur: "yeni-surum" });
  })().catch(() => { }).finally(() => { bakiyor = null });
}
async function gec() { const d = await durumOku(); if (d.bekleyen && await caches.has(d.bekleyen)) { await durumYaz({ aktif: d.bekleyen }); return d.bekleyen } return d.aktif }

self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url); if (q.method !== "GET" || u.origin !== location.origin) return;
  const acilis = q.mode === "navigate" && u.origin + u.pathname.replace(/index\.html$/, "") === KOK;
  if (acilis) { if (u.searchParams.has("taze")) return; e.respondWith((async () => { const c = await gec(), r = c && await caches.match(KOK, { cacheName: c }); e.waitUntil(bak()); return r || fetch(q) })()); return }
  const a = u.origin + u.pathname; if (!ADRES.includes(a)) return;
  e.respondWith((async () => { const d = await durumOku(); return d.aktif && await caches.match(a, { cacheName: d.aktif }) || fetch(q) })());
});
self.addEventListener("message", e => { if (e.data === "bak") { sonBakis = 0; e.waitUntil(bak()) } });
