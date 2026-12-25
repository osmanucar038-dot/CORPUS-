// CORPUS 2 — bütün ekranların paylaştığı durum: tek depo, tek saat, tek gezinme. DOM'a dokunmaz.
import { storeOlustur } from "./store.js";
import * as C from "./core.js";

export const db = storeOlustur();
/** Cihazın yerel günü "YYYY-AA-GG" */
export const bugun = () => C.bugun();

/* ---------- veri kısayolları (hepsi donmuş, değiştirme) ---------- */
export const exams = () => db.hepsi("exams"), log = () => db.hepsi("log"), planlar = () => db.hepsi("plan"), defter = () => db.hepsi("defter"), seans = () => db.hepsi("seans");
export const cfg = () => db.al("meta", "config") || { series: [], topics: {}, pending: [], reminders: [] };
const V2 = { sinav: { TYT: "2027-06-19", AYT: "2027-06-20" }, hedef: {}, ertele: {}, odak: [], harita: {}, sayac: null };
/** Yalnız v2'nin ayar belgesi (docs meta/v2), varsayılanlarla */
export const v2 = () => { const d = v2Temiz(db.al("meta", "v2")); return { ...V2, ...d, sinav: { ...V2.sinav, ...v2Temiz(d.sinav) } } };
/** null alan hiç yokmuş gibi okunur; başlangıcı olmayan sayaç gösterilmez, hedefi yazılmamışsa 40 dk sayılır */
const v2Temiz = d => { const y = Object.fromEntries(Object.entries(d || {}).filter(([, v]) => v != null)); if (y.sayac) y.sayac = Number.isFinite(y.sayac.bas) && y.sayac.bas > 0 && y.sayac.id ? { ...y.sayac, hedefDk: +y.sayac.hedefDk || 40 } : null; return y };
/** meta/v2'yi değiştirir. etiket verilirse geri alınabilir adım olur. → geri alma kimliği | null */
export const v2Yaz = (degis, etiket) => db.toplu(etiket || "", tx => tx.guncelle("meta", "v2", d => ({ ...d, ...(typeof degis === "function" ? degis({ ...V2, ...v2Temiz(d) }) : degis) }), { taslak: {} }), { gecmissiz: !etiket });
export const veri = () => ({ exams: exams(), cfg: cfg(), log: log(), planlar: planlar(), defter: defter(), seans: seans(), v2: v2() });
export const sinavaGun = () => Math.round((Date.parse(v2().sinav.TYT + "T12:00:00Z") - Date.parse(bugun() + "T12:00:00Z")) / 864e5);

/** Aynı girdiler değişmedikçe hesabı saklar: const f = sakla((exams,cfg)=>…); f(exams(),cfg()) */
export const sakla = f => { let g = null, s; return (...x) => { if (!g || x.length !== g.length || x.some((v, i) => v !== g[i])) { s = f(...x); g = x } return s } };

/* ---------- cihaza özel küçük ayarlar (localStorage, önek corpus2-) ---------- */
export const yerel = {
  al(k, yok = null) { try { const v = localStorage.getItem("corpus2-" + k); return v == null ? yok : JSON.parse(v) } catch { return yok } },
  koy(k, v) { try { v == null ? localStorage.removeItem("corpus2-" + k) : localStorage.setItem("corpus2-" + k, JSON.stringify(v)) } catch { } },
};

/** Çalışma günü: gece 04.00'e kadar, dünün planında açık ders varsa ya da ona bu gece dokunulduysa dün. "Dün | Bugün" seçimi geçerlidir. Bugün ve Ajanda aynı günü gösterir. */
export function calismaGunu() {
  const b = bugun(); if (new Date().getHours() >= 4) return b; const d = C.gunEkle(b, -1), p = C.planGetir(planlar(), d, d); if (!p?.blocks?.length) return b;
  const s = yerel.al("bugun-gece"); if (s?.gece === b) return s.gun === d ? d : b;
  return v2().sayac?.gun === d || p.blocks.some(x => !x.done) || Date.parse(p.updatedAt) >= new Date().setHours(0, 0, 0, 0) ? d : b;
}

/* ---------- gezinme ---------- */
/** "#/a/b%7Cc" → ["a","b|c"] */
export const yolOku = (h = location.hash) => h.replace(/^#\/?/, "").split("/").filter(Boolean).map(x => { try { return decodeURIComponent(x) } catch { return x } });
/** adres("denemeler","tyt",id) → "#/denemeler/tyt/<kodlanmış id>" */
export const adres = (...p) => "#/" + p.filter(x => x != null && x !== "").map(x => encodeURIComponent(x)).join("/");
/** Uygulamanın kendi gittiği son adres. Adres başka türlü değiştiyse (Geri hareketi) app.js açık sayfaya sorar. */
export let gidilen = "";
/** Gider. yerine:true geçmişe yeni giriş eklemez (seçim, süzgeç değişimi). */
export function git(h, { yerine = false } = {}) { if (h === location.hash) return yenile(); gidilen = h; if (yerine) { history.replaceState(null, "", h); yenile() } else location.hash = h }

/* ---------- yeniden çizim: app.js bağlar ---------- */
let _ciz = () => { }, _bekle = false;
export const cizimBagla = f => { _ciz = f };
/** Görünen ekranı bir sonraki karede yeniden çizer. Art arda çağrı tek çizimdir. */
export function yenile() { if (_bekle) return; _bekle = true; requestAnimationFrame(() => { _bekle = false; _ciz() }) }

/** Ekran ölçüsü. app.js günceller. genis: iki bölme · ustte: sekme çubuğu üstte · dar: iPhone yerleşimi */
export const ekran = { g: 0, y: 0, genis: false, ustte: false, dar: true };
