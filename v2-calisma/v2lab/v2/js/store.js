// CORPUS 2 — veri katmanı. Ekran hep yerel veriyi okur; ağ arkada çalışır.
//   satir  : sunucudan bilinen son hal (IndexedDB'de önbellek)
//   kuyruk : henüz onaylanmamış yerel değişiklik, belge başına bir giriş (IndexedDB'de kalıcı)
// Yazma: update … where version = bildiğim. Tutmazsa sunucudaki hal çekilir, birles.js ile birleştirilir, yeniden denenir.
import { klon, esit, esitVeri, birlestir } from "./birles.js";

const SB_URL = "https://fzgnngeobnopdoskerkv.supabase.co", SB_KEY = "sb_publishable_9pHeSjJcW-KkGHO5rgyVUQ_zhT9lHcj"; // herkese açık anahtar
/** Eski uygulamayla aynı oturumu paylaşan istemci (supabase.js önce yüklenmiş olmalı). */
export const istemci = () => window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

const AD = "corpus2", GECMIS_EN_COK = 100, FOTO_BUTCE = 100e6, FOTO_BELLEK = 60, SAYFA = 500, DEMET = 40;
const BEKLE = [2e3, 5e3, 15e3, 30e3, 60e3];
const bekle = ms => new Promise(r => setTimeout(r, ms));
const rast = n => Math.random().toString(36).slice(2, 2 + n);
const simdiISO = () => new Date().toISOString();
const dondur = x => { if (x && typeof x === "object" && !Object.isFrozen(x)) { Object.freeze(x); for (const k in x) dondur(x[k]) } return x };

/* ================= kalıcı depo ================= */
const BOLUM = ["satir", "kuyruk", "gecmis", "kv", "foto", "fotoBilgi", "fotoKuyruk"];
/** IndexedDB deposu. Açılamazsa (özel sekme) null döner. */
export async function idbDepo(ad = AD) {
  if (typeof indexedDB === "undefined") return null;
  let db = null;
  const ac = () => new Promise((ok, no) => {
    const r = indexedDB.open(ad, 1), t = setTimeout(() => no(new Error("idb zaman aşımı")), 4000);
    r.onupgradeneeded = () => BOLUM.forEach(b => r.result.createObjectStore(b));
    r.onsuccess = () => { clearTimeout(t); db = r.result; db.onversionchange = () => { db.close(); db = null }; db.onclose = () => { db = null }; ok(db) };
    r.onerror = r.onblocked = () => { clearTimeout(t); no(r.error || new Error("idb engelli")) };
  });
  try { await ac() } catch { return null }
  // iOS arka plandan dönünce bağlantıyı düşürebilir: bir kez yeniden açılır
  const islem = async (bolum, kip, f) => {
    for (let i = 0; ; i++) try {
      if (!db) await ac();
      return await new Promise((ok, no) => { const t = db.transaction(bolum, kip); let s; t.oncomplete = () => ok(s && s.result); t.onabort = t.onerror = () => no(t.error || new Error("idb")); s = f(t) });
    } catch (e) { if (i || e?.name === "QuotaExceededError") throw e; try { db?.close() } catch { } db = null }
  };
  return {
    kalici: true,
    hepsi: async b => { let k; const v = await islem([b], "readonly", t => { k = t.objectStore(b).getAllKeys(); return t.objectStore(b).getAll() }); return k.result.map((x, i) => [x, v[i]]) },
    al: (b, k) => islem([b], "readonly", t => t.objectStore(b).get(k)),
    /** [[bölüm, anahtar, değer|undefined=sil]…] tek işlemde */
    yaz: L => L.length ? islem([...new Set(L.map(x => x[0]))], "readwrite", t => { for (const [b, k, v] of L) v === undefined ? t.objectStore(b).delete(k) : t.objectStore(b).put(v, k) }) : Promise.resolve(),
    temizle: () => islem(BOLUM, "readwrite", t => { BOLUM.forEach(b => t.objectStore(b).clear()) }),
    kapat: () => { db?.close(); db = null },
  };
}
/** Bellek deposu: test ve IndexedDB'siz ortam. */
export function bellekDepo(ic = Object.fromEntries(BOLUM.map(b => [b, new Map()]))) {
  return {
    kalici: false, ic, hepsi: async b => [...ic[b]].map(([k, v]) => [k, structuredClone(v)]), al: async (b, k) => structuredClone(ic[b].get(k)),
    yaz: async L => { for (const [b, k, v] of L) v === undefined ? ic[b].delete(k) : ic[b].set(k, structuredClone(v)) },
    temizle: async () => BOLUM.forEach(b => ic[b].clear()), kapat() { },
  };
}

/* ================= yardımcılar ================= */
const yol = (coll, id) => coll + "/" + id;
const ayir = k => { const i = k.indexOf("/"); return [k.slice(0, i), k.slice(i + 1)] };
/** Kayıttaki günü "YYYY-AA-GG" yapar. Saatli kayıt cihazın gününe çevrilir, "24.12.2026" da okunur, tanınmayan tarih "" olur. */
export function gunOku(s) {
  s = String(s ?? "").trim(); if (/^\d{4}-\d\d-\d\d$/.test(s)) return isNaN(Date.parse(s + "T12:00:00Z")) ? "" : s;
  const t = /^\d{4}-\d\d-\d\d[T ]\d/.test(s) && new Date(s.replace(" ", "T")); if (t) return isNaN(t) ? gunOku(s.slice(0, 10)) : [t.getFullYear(), t.getMonth() + 1, t.getDate()].map(n => String(n).padStart(2, "0")).join("-");
  const n = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(s); return n ? gunOku(`${n[3]}-${n[2].padStart(2, "0")}-${n[1].padStart(2, "0")}`) : "";
}
/** Liste olmayan alan boş listedir, bozuk (null) öge atlanır */
const dizi = v => !Array.isArray(v) ? [] : v.some(x => x == null) ? v.filter(x => x != null) : v;
/** Nesne beklenen listede başka hiçbir şey kalmaz: [null], ["x"] */
const nesneler = v => { const L = dizi(v); return L.every(x => typeof x === "object") ? L : L.filter(x => typeof x === "object") };
const altListe = (L, ...K) => { let y = L; L.forEach((x, i) => K.forEach(k => { if (x[k] === undefined) return; const n = nesneler(x[k]); if (n !== x[k]) { if (y === L) y = [...L]; y[i] = { ...y[i], [k]: n } } })); return y };
const sayiYap = v => typeof v === "string" && v.trim() && Number.isFinite(+v) ? +v : v;
/** Eski uygulamanın okurken yaptığı tamamlamalar: eksik listeler boş, id/date satır kimliğinden. */
function bicim(coll, id, d) {
  if (coll === "exams") return { ...d, id, date: gunOku(d.date), scores: nesneler(d.scores), mistakes: altListe(nesneler(d.mistakes), "testler", "saglam") };
  if (coll === "log") { const y = { ...d, date: id, lines: dizi(d.lines), items: nesneler(d.items) }; for (const k of ["min", "soruTop", "videoTop"]) if (k in d) y[k] = sayiYap(d[k]); return y }
  if (coll === "plan") return { ...d, date: id, blocks: nesneler(d.blocks) };
  if (coll === "defter") return { ...d, id, ...("reviews" in d ? { reviews: nesneler(d.reviews) } : {}) };
  if (coll === "seans") return { ...d, list: nesneler(d.list) };
  if (id === "config") { const y = { series: [], topicStatus: {}, ...d }; for (const k of ["series", "pending", "reminders"]) if (k in y) y[k] = nesneler(y[k]); y.series = altListe(y.series, "parts"); return y }
  if (id === "space") return { pos: {}, notes: [], links: [], ...d };
  return d;
}
const b64Coz = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer };
const b64Yap = buf => { const u = new Uint8Array(buf); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s) };
class AgHatasi extends Error { constructor(m) { super(m); this.tur = "ag" } }
class YetkiHatasi extends Error { constructor(m) { super(m); this.tur = "yetki" } }

/* ================= depo ================= */
/**
 * @param o.sb     supabase istemcisi (varsayılan istemci())
 * @param o.depo   idbDepo()/bellekDepo() (varsayılan IndexedDB, olmazsa bellek)
 * @param o.gecikme yazmadan önce art arda dokunuşları toplama süresi (ms)
 */
export function storeOlustur({ sb = istemci(), depo = null, gecikme = 250, zamanAsimi = 20000 } = {}) {
  const satir = new Map(), kuyruk = new Map(), gorunum = new Map(), koll = new Map(), gecmis = [], silinen = new Map();
  const sekme = rast(8), dinler = new Map(), yazilmamis = new Map();
  let hal = "aciliyor", nesil = 0, dokunus = 0, sayac = 0, uid = null, sahip = null, cevrimici = typeof navigator === "undefined" || navigator.onLine !== false;
  let gecici = false, saklanan = 0; // gecici: IndexedDB açılamadı, kuyruk localStorage'da tutulur. saklanan: giriş beklerken diskte duran kayıt sayısı
  let sonEsitleme = null, sonHata = null, diskHata = false, tamOnbellek = false, basliyor = null, gonderiyor = null, cekiyor = null, kanal = null, canli = false, bindi = false;

  /* ---------- dinleyiciler ---------- */
  const kirli = new Set(); let haberVar = false;
  const cagir = (ad, ...x) => { for (const f of [...(dinler.get(ad) || [])]) try { f(...x) } catch (e) { console.error(e) } };
  function haber(k) {
    kirli.add(k); if (haberVar) return; haberVar = true;
    queueMicrotask(() => { haberVar = false; const K = [...kirli]; kirli.clear(); if (!K.length) return; const C = new Set(K.map(x => ayir(x)[0])); K.forEach(x => cagir(x, gorunum.get(x))); C.forEach(c => cagir(c, hepsi(c))); cagir("*", K) });
  }
  function dinle(ad, f) { if (!dinler.has(ad)) dinler.set(ad, new Set()); dinler.get(ad).add(f); return () => dinler.get(ad)?.delete(f) }
  let durumSon = "";
  function durum() {
    const bekleyen = kuyruk.size || (hal === "giris" ? saklanan : 0), bekleyenFoto = foto.kuyruk.size, n = bekleyen + bekleyenFoto;
    const metin = hal === "giris" ? "Giriş gerekli" : hal === "erisim-yok" ? "Bu hesabın erişimi yok" : !cevrimici ? (n ? `Çevrimdışı · ${n} değişiklik bekliyor` : "Çevrimdışı") : diskHata || gecici ? "Cihaza kaydedilemiyor" : sonHata && n ? `${n} değişiklik gönderilemedi` : n ? "Kaydediliyor…" : cekiyor && !sonEsitleme ? "Eşitleniyor…" : "Eşitlendi";
    return { hal, cevrimici, canli, bekleyen, bekleyenFoto, gonderiyor: !!gonderiyor, sonEsitleme, hata: diskHata || gecici ? "disk" : sonHata, kalici: !!depo?.kalici, /** Kayıtlar cihazda var ama depo şu an açılamıyor */ kapali: gecici && doluMu(), metin };
  }
  function durumHaber() { const d = durum(), s = JSON.stringify(d); if (s !== durumSon) { durumSon = s; cagir("durum", d) } }
  const olay = o => cagir("olay", o);

  /* ---------- yerel durum ---------- */
  const yerel = k => { const e = kuyruk.get(k); return e ? e.veri ?? undefined : satir.get(k)?.data };
  function gorunumYenile(k) {
    const [c, id] = ayir(k), d = yerel(k), eski = gorunum.get(k);
    if (d === undefined) { if (eski === undefined) return; gorunum.delete(k); koll.get(c)?.delete(id) }
    else { const y = dondur(bicim(c, id, klon(d))); if (eski && esit(eski, y)) return; gorunum.set(k, y); if (!koll.has(c)) koll.set(c, new Map()); koll.get(c).set(id, y) }
    listeOn.delete(c); haber(k);
  }
  const listeOn = new Map();
  const hepsi = c => { if (!listeOn.has(c)) listeOn.set(c, Object.freeze([...(koll.get(c) || new Map())].sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => x[1]))); return listeOn.get(c) };
  const al = (c, id) => gorunum.get(yol(c, id));

  // Diske yazım sırası korunur; bitmeyenler sayfa kapanırken localStorage'a kopyalanır
  let diskSira = Promise.resolve(), tampon = null;
  // Yazımlar toplanır: biri sürerken gelenler sonraki tek işlemde birlikte iner
  function diske(L) {
    if (!depo) return Promise.resolve();
    if (gecici) acilKayit(); const im = {}; for (const [b, k] of L) if (b === "kuyruk" || b === "fotoKuyruk") yazilmamis.set(b + k, im);
    if (tampon) { tampon.L.push([L, im]); return tampon.soz }
    const T = tampon = { L: [[L, im]] }, n = nesil, topla = () => { const M = new Map(); T.L.forEach(([X]) => X.forEach(x => { const a = x[0] + "\u0001" + x[1]; M.delete(a); M.set(a, x) })); return [...M.values()] };
    const yazT = () => n === nesil ? depo.yaz(topla()) : null;
    return T.soz = diskSira = diskSira.then(() => { if (tampon === T) tampon = null; return yazT() }).catch(e => { if (e?.name !== "QuotaExceededError") throw e; return depo.yaz(foto.yerAc()).then(yazT) })
      .then(() => { for (const [X, m] of T.L) for (const [b, k] of X) if (yazilmamis.get(b + k) === m) yazilmamis.delete(b + k); if (diskHata) { diskHata = false; durumHaber() } }, e => { if (n !== nesil) return; diskHata = true; acilKayit(); console.error("corpus2 disk", e); durumHaber() });
  }
  const satirKayit = k => ["satir", k, satir.get(k) && { data: satir.get(k).data, v: satir.get(k).v, t: satir.get(k).t }];
  const girisKayit = k => { const e = kuyruk.get(k); return ["kuyruk", sekme + "|" + k, e && { ...e }] };
  // Diske inmemiş kuyruk. Depo hiç yoksa her değişiklikte bütün kuyruk yazılır, sunucuya varana kadar silinmez.
  const acilKayit = () => { try { const L = [...kuyruk.values()].filter(e => gecici || yazilmamis.has("kuyruk" + sekme + "|" + e.k)); if (L.length) localStorage.setItem(AD + "-acil", JSON.stringify({ uid, L })); else if (gecici && uid && hal !== "giris") localStorage.removeItem(AD + "-acil") } catch { } };
  const acilSil = () => { try { if (!gecici) localStorage.removeItem(AD + "-acil") } catch { } };
  const doluMu = () => { try { return !!localStorage.getItem(AD + "-dolu") } catch { return false } };
  /** Önbelleğin kime ait ve tam olduğu. Dolu işareti localStorage'da da durur: depo açılamazsa kayıtların silinmediği bilinir. */
  const bilgiYaz = () => { diske([["kv", "bilgi", { uid, sahip, sonEsitleme, tam: tamOnbellek }]]); if (tamOnbellek && depo.kalici) try { localStorage.setItem(AD + "-dolu", "1") } catch { } };

  const satirKoy = (k, data, v, t) => { satir.set(k, { data, v, t, z: ++dokunus }); silinen.delete(k) };
  const satirSil = k => { satir.delete(k); silinen.set(k, ++dokunus) };

  /** Yerel değişiklik: veri null ise silme. ilk: belge yokken kullanılan taslak (başka cihaz da aynı taslaktan başladıysa birleşir). */
  function degistir(k, veri, ilk) {
    let e = kuyruk.get(k);
    if (!e) { const r = satir.get(k), [coll, id] = ayir(k); e = { k, coll, id, taban: r?.data ?? null, tv: r?.v ?? null, tt: r?.t ?? null, ilk: ilk ?? null, giden: null, sira: ++sayac } }
    e = { ...e, veri, n: ++sayac, zaman: Date.now(), hata: null };
    if (!e.giden && esitVeri(e.veri, e.taban)) kuyruk.delete(k); else kuyruk.set(k, e);
    gorunumYenile(k);
  }

  /** Sunucudaki yeni hali işler (row null: silinmiş). Bekleyen değişiklik varsa birleştirir. */
  function uzakGeldi(k, row, zorla) {
    const b = satir.get(k);
    if (row) {
      if (b && !zorla && !(row.version > b.v || (row.updated_at !== b.t && Date.parse(row.updated_at) > Date.parse(b.t)))) return;
      if (b && b.v === row.version && b.t === row.updated_at && !kuyruk.has(k)) return;
      satirKoy(k, row.data, row.version, row.updated_at);
    } else { if (!b && !kuyruk.has(k)) { silinen.set(k, ++dokunus); return } satirSil(k) }
    if (kuyruk.has(k)) yenidenTabanla(k);
    diske([satirKayit(k), girisKayit(k)]); gorunumYenile(k); durumHaber();
  }
  function yenidenTabanla(k) {
    const e = { ...kuyruk.get(k) }, r = satir.get(k), g = e.giden; let cakis = null;
    if (g && (r ? g.d !== null && esit(g.d, r.data) : g.d === null)) { /* gelen, bizim gönderdiğimiz */ }
    else if (e.veri === null) { if (r && !esitVeri(r.data, e.taban)) { cakis = "silme-iptal"; e.veri = r.data } }
    else if (!r) { if (e.tv !== null) { if (esitVeri(e.veri, e.taban)) e.veri = null; else cakis = "geri-geldi" } }
    else {
      const benimYeni = e.zaman >= (Date.parse(r.data?.updatedAt) || Date.parse(r.t) || 0);
      let ortak = e.taban ?? e.ilk ?? undefined;
      // Yanıtı kaybolan yazma sunucuya varmış, üstüne başkası da yazmışsa ortak nokta bizim gönderdiğimizdir
      // (iki yönde de denenir: yalnız "onlar kazanır" ile bakılsa aynı alanı değiştiren her çakışma varmış gibi görünür)
      const vardi = !!g?.d && [false, true].every(b => esitVeri(birlestir(e.coll, e.id, ortak, g.d, r.data, { benimYeni: b }), r.data));
      if (vardi) ortak = g.d; const veri = e.veri, kayip = [];
      e.veri = birlestir(e.coll, e.id, ortak, veri, r.data, { benimYeni, kayip });
      if (kayip.length) olay({ tur: "metin-kaybi", coll: e.coll, id: e.id, metin: kayip.join("\n") });
      // Kısmen duruyorsa (başkası bir parçasını geri almış): gönderdikten sonra yaptığım geri almalar yine uygulanır
      if (g?.d && !vardi) e.veri = birlestir(e.coll, e.id, g.d, veri, e.veri, { benimYeni, kayip: [] }); // birleşen iki yazı da kalır
      if (!esitVeri(e.veri, r.data)) cakis = "birlesti";
    }
    e.giden = null; e.taban = r?.data ?? null; e.tv = r?.v ?? null; e.tt = r?.t ?? null;
    if (esitVeri(e.veri, e.taban)) kuyruk.delete(k); else kuyruk.set(k, e);
    if (cakis) olay({ tur: cakis, coll: e.coll, id: e.id });
  }

  /* ---------- toplu yazma ve geri alma ---------- */
  /**
   * Birden çok belgeyi tek adımda değiştirir. f(tx): tx.guncelle(coll,id,fn,{taslak}), tx.yaz(coll,id,veri,{ilk}), tx.sil(coll,id), tx.al(coll,id).
   * → geri alma kimliği; hiçbir şey değişmediyse null.
   */
  function toplu(etiket, f, { gecmissiz = false } = {}) {
    if (hal !== "hazir" && !(hal === "giris" && uid)) throw new Error("Veri hazır değil");
    const once = new Map(), T = new Map(), oku = k => T.has(k) ? T.get(k).veri ?? undefined : yerel(k);
    const koy = (c, id, veri, ilk, damgasiz, tarihHam) => { const k = yol(c, id); if (!once.has(k)) once.set(k, yerel(k) ?? null); if (veri) { veri = klon(veri); if (!tarihHam) tarihKoru(c, k, veri); if (!damgasiz) { veri.updatedAt = simdiISO(); if (c === "exams" || c === "log") veri.updatedBy = "konsol" } } T.set(k, { veri, ilk: ilk ?? T.get(k)?.ilk ?? null }) };
    // Okunamayan tarih ("Aralık sonu") ekrana boş gider; öğrenci tarihi değiştirmedikçe kayıtta olduğu gibi kalır
    const tarihKoru = (c, k, veri) => { const h = c === "exams" && !veri.date && oku(k)?.date; if (h && !gunOku(h)) veri.date = h };
    const bic = (c, id) => { const d = oku(yol(c, id)); return d === undefined ? undefined : bicim(c, id, klon(d)) };
    f({
      al: bic,
      guncelle(c, id, fn, { taslak } = {}) { let d = bic(c, id), ilk = null; if (d === undefined) { if (!taslak) return false; ilk = klon(taslak); d = klon(taslak) } const y = typeof fn === "function" ? fn(d) ?? d : { ...d, ...fn }; koy(c, id, y, ilk); return true },
      yaz(c, id, veri, { ilk } = {}) { const s = oku(yol(c, id)); koy(c, id, ilk && s !== undefined && !esitVeri(s, ilk) ? birlestir(c, id, klon(ilk), klon(veri), s) : veri) },
      sil(c, id) { if (oku(yol(c, id)) !== undefined) koy(c, id, null) },
      hamYaz: (c, id, veri) => koy(c, id, veri, null, false, true), // geri alırken: tarih önceki haline, boşsa boşa döner
      geriKoy: (c, id, veri) => koy(c, id, veri, null, true), // silineni kendi damgasıyla geri yazar
    });
    const adimlar = [];
    for (const [k, { veri, ilk }] of T) { const o = once.get(k), [c, id] = ayir(k); if (o && veri ? esitVeri(bicim(c, id, o), bicim(c, id, veri)) && yaziliTarih(c, o) === yaziliTarih(c, veri) : o === veri) continue; degistir(k, veri, ilk); adimlar.push({ k, once: o, sonra: veri, ilk }) }
    if (!adimlar.length) return null;
    const L = adimlar.map(x => girisKayit(x.k)); let gid = null;
    if (!gecmissiz) { gid = Date.now().toString(36) + rast(5); const g = { id: gid, etiket: etiket || "", zaman: Date.now(), adimlar }; gecmis.push(g); L.push(["gecmis", gid, g]); while (gecmis.length > GECMIS_EN_COK) L.push(["gecmis", gecmis.shift().id, undefined]) }
    diske(L); durumHaber(); gonderPlanla(gecikme); return gid;
  }
  /** Okunamayan tarih görünümde boştur: "Aralık sonu" ile "" farkı ancak yazıldığı halinden anlaşılır */
  const yaziliTarih = (c, d) => c === "exams" && d.date && !gunOku(d.date) ? String(d.date).trim() : "";
  const guncelle = (c, id, fn, o = {}) => toplu(o.etiket, tx => tx.guncelle(c, id, fn, o));
  const yaz = (c, id, veri, o = {}) => toplu(o.etiket, tx => tx.yaz(c, id, veri, o));
  const sil = (c, id, o = {}) => toplu(o.etiket, tx => tx.sil(c, id));
  /** Yalnız o adımın yaptığını geri alır; sonradan yapılan başka değişiklikler kalır. */
  function geriAl(gid) {
    const i = gecmis.findIndex(g => g.id === gid); if (i < 0) return false; const g = gecmis[i]; let oldu = false;
    toplu("", tx => {
      for (const { k, once, sonra, ilk } of [...g.adimlar].reverse()) {
        const [c, id] = ayir(k), s = yerel(k);
        if (sonra === null) { if (s === undefined) { tx.geriKoy(c, id, once); oldu = true } continue }
        if (s === undefined) continue;
        if (once === null && (esitVeri(s, sonra) || !ilk)) { if (esitVeri(s, sonra)) { tx.sil(c, id); oldu = true } continue }
        const y = birlestir(c, id, klon(sonra), klon(once ?? ilk), klon(s), { benimYeni: false });
        if (!esitVeri(y, s)) { tx.hamYaz(c, id, y); oldu = true }
      }
    }, { gecmissiz: true });
    gecmis.splice(gecmis.findIndex(g => g.id === gid), 1); diske([["gecmis", gid, undefined]]); return oldu;
  }

  /* ---------- ağ ---------- */
  function hataCevir(e, status) {
    const m = e?.message || String(e), kod = e?.code || "";
    if (status === 401 || kod === "42501" || /^PGRST30/.test(kod) || /jwt|row-level security/i.test(m)) return new YetkiHatasi(m);
    if (status === 0 || status === 408 || status === 429 || status >= 500 || (!kod && /fetch|network|load failed|abort|time?out|zaman/i.test(m))) return new AgHatasi(m);
    const h = new Error(m); h.kod = kod; return h;
  }
  async function ag(sorgu) {
    const n = nesil, ac = typeof AbortController === "undefined" ? null : new AbortController(); let t;
    if (typeof navigator !== "undefined" && navigator.onLine === false) { cevrimici = false; throw new AgHatasi("çevrimdışı") }
    if (sorgu.retry) sorgu = sorgu.retry(false); // yeniden denemeyi kuyruk yapar
    if (ac && sorgu.abortSignal) sorgu = sorgu.abortSignal(ac.signal);
    let r; try { r = await Promise.race([sorgu, new Promise((_, no) => { t = setTimeout(() => { no(new AgHatasi("zaman aşımı")); ac?.abort() }, zamanAsimi) })]) }
    catch (e) { r = { error: e } } finally { clearTimeout(t) }
    if (n !== nesil) throw new AgHatasi("kapandı");
    if (r.error) { const h = r.error.tur ? r.error : hataCevir(r.error, r.status); if (h.tur === "ag") { cevrimici = false; if (!cekT) cekPlanla() } else cevrimici = true; throw h }
    cevrimici = true; return r;
  }
  // Oturum düşmüşse RLS hata vermez, boş döner: boşu "silinmiş" sanmamak için erişim ayrıca doğrulanır
  async function erisimKontrol() { const { data } = await ag(sb.rpc("claim_owner")); if (data !== true) throw new YetkiHatasi("erişim yok"); sahip = uid }
  async function oturumGerek() {
    let r, t; try { r = await Promise.race([sb.auth.getSession(), new Promise(ok => { t = setTimeout(ok, 10000, { error: { message: "timeout" }, data: {} }) })]) } catch (e) { r = { error: e, data: {} } } finally { clearTimeout(t) }
    if (r.data?.session) return r.data.session;
    if (r.error || (typeof navigator !== "undefined" && navigator.onLine === false)) { cevrimici = false; throw new AgHatasi("oturum yenilenemedi") }
    throw new YetkiHatasi("oturum yok");
  }
  const satirAl = async k => { const [c, id] = ayir(k); return (await ag(sb.from("docs").select("coll,id,data,version,updated_at").eq("coll", c).eq("id", id).maybeSingle())).data || null };

  async function gonderBir(k) {
    for (let i = 0; i < 8; i++) {
      const e = kuyruk.get(k); if (!e) return;
      // Önceki denemenin yanıtı gelmedi: yazıldı mı bilinmiyor, önce sunucuya bakılır
      if (e.giden) { const s = await satirAl(k); if (!s) await erisimKontrol(); uzakGeldi(k, s, true); continue }
      const { coll, id, veri } = e, T = () => sb.from("docs"); let q;
      if (veri === null && e.tv === null) { const r = await satirAl(k); if (r) { uzakGeldi(k, r, true); continue } await erisimKontrol(); if (kuyruk.get(k)?.veri === null) { kuyruk.delete(k); satirSil(k); diske([girisKayit(k), satirKayit(k)]) } continue }
      if (e.tv === null) q = T().insert({ coll, id, data: veri }).select("version,updated_at");
      else { q = veri === null ? T().delete() : T().update({ data: veri }); q = q.eq("coll", coll).eq("id", id).eq("version", e.tv); if (e.tt) q = q.eq("updated_at", e.tt); q = q.select("version,updated_at") }
      e.giden = { d: veri }; diske([girisKayit(k)]);
      let r; try { r = await ag(q) } catch (h) { if (h.kod === "23505") r = { data: [] }; else throw h }
      const y = [].concat(r.data || [])[0];
      if (y) { onayla(k, veri, y); continue }
      const s = await satirAl(k); if (!s) await erisimKontrol(); uzakGeldi(k, s, true);
    }
    if (kuyruk.has(k)) throw new Error("çakışma sürüyor");
  }
  function onayla(k, veri, y) {
    const b = satir.get(k), e = kuyruk.get(k);
    if (b && b.v > y.version && Date.parse(b.t) >= Date.parse(y.updated_at)) { if (e?.giden) kuyruk.set(k, { ...e, giden: null }) } // yanıt gelmeden daha yenisi işlendi
    else {
      if (veri === null) satirSil(k); else satirKoy(k, veri, y.version, y.updated_at);
      if (e) { const x = { ...e, giden: null, hata: null, taban: veri, tv: veri === null ? null : y.version, tt: veri === null ? null : y.updated_at }; if (esitVeri(x.veri, veri)) kuyruk.delete(k); else kuyruk.set(k, x) }
    }
    sonEsitleme = simdiISO(); diske([satirKayit(k), girisKayit(k)]); gorunumYenile(k); durumHaber();
  }

  let gonderT = null, denemeNo = 0;
  function gonderPlanla(ms) { clearTimeout(gonderT); gonderT = setTimeout(() => { gonder().catch(() => { }) }, ms) }
  /** Bekleyen her şeyi gönderir. Her şey gittiyse true. */
  function gonder() {
    if (gonderiyor) return gonderiyor;
    if (hal !== "hazir" || (!kuyruk.size && !foto.kuyruk.size)) return Promise.resolve(!kuyruk.size && !foto.kuyruk.size);
    const n = nesil;
    gonderiyor = (async () => {
      let yetkiDenendi = false; sonHata = null; const atla = new Set();
      try {
        await oturumGerek();
        for (; ;) {
          const e = [...kuyruk.values()].filter(e => !atla.has(e.k)).sort((a, b) => a.sira - b.sira)[0]; if (!e) break;
          try { await gonderBir(e.k) } catch (h) {
            if (h.tur === "ag") throw h;
            if (h.tur === "yetki") { if (yetkiDenendi) throw h; yetkiDenendi = true; await oturumGerek(); await erisimKontrol(); continue }
            // Tek belgeye özgü hata diğerlerini durdurmaz, belge kuyrukta kalır
            atla.add(e.k); sonHata = h.message; const x = kuyruk.get(e.k); if (x) kuyruk.set(e.k, { ...x, hata: h.message });
          }
        }
        await foto.gonder();
      } catch (h) { if (n !== nesil) return false; if (h.tur === "yetki") yetkiDustu(h); else if (h.tur !== "ag") sonHata = h.message }
      return n === nesil && !kuyruk.size && !foto.kuyruk.size;
    })().finally(() => {
      if (n !== nesil) return; gonderiyor = null; durumHaber();
      if (hal === "hazir" && (kuyruk.size || foto.kuyruk.size)) gonderPlanla(cevrimici && !sonHata ? 0 : BEKLE[Math.min(denemeNo++, BEKLE.length - 1)]); else denemeNo = 0;
    });
    durumHaber(); return gonderiyor;
  }

  async function sayfala(alan) {
    const son = []; for (; ;) {
      const { data, count } = await ag(sb.from("docs").select(alan, { count: "exact" }).order("coll").order("id").range(son.length, son.length + SAYFA - 1));
      son.push(...data); if (!data.length || (count != null ? son.length >= count : false)) return son;
    }
  }
  let cekTekrar = false, cekT = null, cekNo = 0;
  /** Başarısız istekten sonra kendiliğinden yeniden bakar: bağlantı işareti takılı kalmaz, başka cihazın değişikliği gelir */
  function cekPlanla() { const n = nesil; clearTimeout(cekT); cekT = setTimeout(() => { cekT = null; if (n === nesil && hal === "hazir" && gorunur()) cek() }, BEKLE[Math.min(cekNo++, BEKLE.length - 1)]) }
  /** Sunucudaki değişiklikleri çeker: önce küçük sürüm listesi, sonra yalnız değişen belgeler. */
  function cek() {
    if (cekiyor) { cekTekrar = true; return cekiyor }
    const n = nesil;
    cekiyor = (async () => {
      do {
        cekTekrar = false; const z = dokunus; await oturumGerek();
        let tam = !satir.size, L = await sayfala(tam ? "coll,id,data,version,updated_at" : "coll,id,version,updated_at");
        if (!L.length || sahip !== uid) { await erisimKontrol(); if (!L.length) { L = await sayfala("coll,id,data,version,updated_at"); if (L.length) tam = true } }
        const eskidi = k => (satir.get(k)?.z || 0) > z || (silinen.get(k) || 0) > z; // çekim sırasında değişen belgeye dokunma
        if (tam) L.forEach(r => { const k = yol(r.coll, r.id); if (!eskidi(k)) uzakGeldi(k, r) });
        else {
          const D = L.filter(r => { const b = satir.get(yol(r.coll, r.id)); return !b || b.v !== r.version || b.t !== r.updated_at }), G = new Map();
          D.forEach(r => { if (!G.has(r.coll)) G.set(r.coll, []); G.get(r.coll).push(r.id) });
          for (const [c, I] of G) for (let i = 0; i < I.length; i += DEMET) (await ag(sb.from("docs").select("coll,id,data,version,updated_at").eq("coll", c).in("id", I.slice(i, i + DEMET)))).data.forEach(r => { const k = yol(r.coll, r.id); if (!eskidi(k)) uzakGeldi(k, r) });
          const var_ = new Set(L.map(r => yol(r.coll, r.id)));
          for (const k of [...satir.keys()]) if (!var_.has(k) && !eskidi(k)) { const s = await satirAl(k); if (!eskidi(k)) uzakGeldi(k, s) } // listede yok: silindiği tek tek doğrulanır
        }
        tamOnbellek = true; sonEsitleme = simdiISO(); bilgiYaz();
      } while (cekTekrar && n === nesil);
      cekNo = 0; clearTimeout(cekT); cekT = null; return true;
    })().catch(h => { if (n !== nesil) return false; if (h.tur === "yetki") yetkiDustu(h); else if (h.tur !== "ag") sonHata = h.message; else if (!cekT) cekPlanla(); return false })
      .finally(() => { if (n === nesil) { cekiyor = null; durumHaber() } });
    durumHaber(); return cekiyor;
  }

  let kanalT = null, kanalNo = 0;
  function canliBaglan() {
    if (kanal) { const e = kanal; kanal = null; sb.removeChannel(e) } canli = false; clearTimeout(kanalT);
    const n = nesil; const c = kanal = sb.channel("docs-v2-" + sekme);
    c.on("postgres_changes", { event: "*", schema: "public", table: "docs" }, p => {
      if (n !== nesil || kanal !== c) return;
      if (p.eventType === "DELETE") { const o = p.old || {}; if (o.coll && o.id) { const k = yol(o.coll, o.id); if (satir.has(k) || kuyruk.has(k)) uzakGeldi(k, null) } else cek(); return }
      const r = p.new || {}; if (!r.coll) { cek(); return }
      // Büyük satırda gövde gelmeyebilir; o zaman sürüm listesiyle çekilir
      if (r.data == null || r.version == null) cek(); else uzakGeldi(yol(r.coll, r.id), r);
    });
    c.subscribe(s => {
      if (n !== nesil || kanal !== c) return; canli = s === "SUBSCRIBED"; durumHaber();
      if (canli) { kanalNo = 0; cek() } else kanalT = setTimeout(() => { if (kanal === c && gorunur()) canliBaglan() }, BEKLE[Math.min(kanalNo++, 4)]);
    });
  }

  /* ---------- sayfa yaşamı ---------- */
  const gorunur = () => typeof document === "undefined" || !document.hidden;
  let gizliT = 0, uyanT = null;
  function uyan(kanalda) { if (hal !== "hazir") return; clearTimeout(uyanT); kaliciDene(); uyanT = setTimeout(() => { if (kanalda || !canli) canliBaglan(); denemeNo = 0; cek(); gonder().catch(() => { }) }, 50) }
  function bagla() {
    if (bindi || typeof window === "undefined") return; bindi = true;
    document.addEventListener("visibilitychange", () => { if (document.hidden) { gizliT = Date.now(); acilKayit(); if (kuyruk.size) gonderPlanla(0) } else uyan(Date.now() - gizliT > 5000) });
    window.addEventListener("pagehide", acilKayit); window.addEventListener("pageshow", e => { if (e.persisted) uyan(true) });
    window.addEventListener("online", () => { cevrimici = true; uyan(true) }); window.addEventListener("offline", () => { cevrimici = false; durumHaber() });
    setInterval(() => { if (gorunur() && hal === "hazir" && (!canli || kuyruk.size || !cevrimici)) uyan(false); if (gorunur()) kaliciDene() }, 120000);
  }

  /* ---------- oturum ---------- */
  const saklananUid = () => { try { return JSON.parse(localStorage.getItem(sb.auth.storageKey))?.user?.id || null } catch { return null } };
  function halYaz(h) { if (hal !== h) { hal = h; durumHaber() } }
  // Oturum düştü ama kullanıcı çıkmadı: veri ve kuyruk cihazda kalır, giriş istenir
  function yetkiDustu(h) { sonHata = null; halYaz(h.message === "erişim yok" ? "erisim-yok" : "giris") }
  async function bellegiBosalt() {
    nesil++; clearTimeout(gonderT); clearTimeout(kanalT); clearTimeout(uyanT); clearTimeout(cekT); cekT = null; if (kanal) { const c = kanal; kanal = null; try { sb.removeChannel(c) } catch { } } canli = false;
    const K = [...gorunum.keys()]; satir.clear(); kuyruk.clear(); gorunum.clear(); koll.clear(); listeOn.clear(); silinen.clear(); gecmis.length = 0; yazilmamis.clear(); foto.bosalt(); sahip = null; sonEsitleme = sonHata = null; gonderiyor = cekiyor = tampon = null; tamOnbellek = false; K.forEach(haber);
  }
  async function hepsiniSil() { await bellegiBosalt(); await diskSira.catch(() => { }); diskSira = Promise.resolve(); await depo.temizle(); saklanan = 0; try { localStorage.removeItem(AD + "-acil"); localStorage.removeItem(AD + "-dolu") } catch { } }

  /** Diskte duran, sunucuya gitmemiş kayıt sayısı */
  const bekleyenSay = o => new Set([...o.Q.map(x => x[1].k), ...(o.acil?.L || []).map(e => e.k)]).size + o.FQ.length;
  let deneniyor = false;
  /**
   * Açılamayan depo sonradan açılırsa ona geçer. Eldeki kayıtlar, geri alma yığını ve bekleyen fotoğraflar yazılır;
   * depoda eski oturumdan kalan kuyruk varsa o da alınır. Geçiş tek adımdır, arada yazılan kaybolmaz.
   */
  async function kaliciDene() {
    if (!gecici || deneniyor || !uid || !/^(hazir|yukleniyor)$/.test(hal)) return false; deneniyor = true;
    try {
      const y = await idbDepo(); if (!y) return false; const n = nesil, B = await y.al("kv", "bilgi"); if ((B && B.uid !== uid) || n !== nesil) { y.kapat(); return false }
      const L = gecmis.map(g => ["gecmis", g.id, g]); foto.diskListesi(L);
      if (tamOnbellek) { const disk = await y.hepsi("satir"); for (const [k] of disk) if (!satir.has(k)) L.push(["satir", k, undefined]); for (const k of satir.keys()) L.push(satirKayit(k)); L.push(["kv", "bilgi", { uid, sahip, sonEsitleme, tam: true }]) }
      await y.yaz(L); const o = await diskten(y); if (n !== nesil) { y.kapat(); return false }
      if (tamOnbellek) o.S = [...satir.keys()].map(k => [k, satirKayit(k)[2]]); const var_ = new Set(o.G.map(x => x[0])); gecmis.forEach(g => var_.has(g.id) || o.G.push([g.id, g])); o.acil = { uid, L: [...kuyruk.values()] };
      bellegiBosalt(); depo = y; gecici = diskHata = false; yukle(o); if (tamOnbellek) { bilgiYaz(); halYaz("hazir") }
      if (hal === "hazir") { canliBaglan(); cek(); gonderPlanla(0) } durumHaber(); return true;
    } catch (e) { console.warn("corpus2 depo", e); return false } finally { deneniyor = false }
  }

  async function diskten(depo_ = depo) {
    const [S, Q, G, B, FB, FQ] = await Promise.all([depo_.hepsi("satir"), depo_.hepsi("kuyruk"), depo_.hepsi("gecmis"), depo_.al("kv", "bilgi"), depo_.hepsi("fotoBilgi"), depo_.hepsi("fotoKuyruk")]);
    let acil = null; try { acil = JSON.parse(localStorage.getItem(AD + "-acil") || "null") } catch { }
    return { S, Q, G, B, FB, FQ, acil };
  }
  function yukle({ S, Q, G, B, FB, FQ, acil }) {
    for (const [k, r] of S) satirKoy(k, r.data, r.v, r.t); sonEsitleme = B?.sonEsitleme || null; sahip = B?.sahip || null; tamOnbellek = !!B?.tam;
    gecmis.push(...G.map(x => x[1]).sort((a, b) => a.zaman - b.zaman)); foto.yukle(FB, FQ);
    // Başka sekmeden ya da yarım kalan oturumdan değişiklikler bu sekmeye alınır
    const L = [], hepsiQ = new Map(); for (const [ak, e] of Q) { L.push(["kuyruk", ak, undefined]); hepsiQ.set(ak, e) }
    if (acil && acil.uid === uid) for (const e of acil.L) { const es = [...hepsiQ].find(([, x]) => x.k === e.k && x.n <= e.n && x.sira === e.sira); hepsiQ.set(es ? es[0] : "acil|" + e.k, e) }
    for (const e of [...hepsiQ.values()].sort((a, b) => a.zaman - b.zaman)) {
      const v = kuyruk.get(e.k), r = satir.get(e.k); sayac = Math.max(sayac, e.n, e.sira); kuyruk.set(e.k, { ...e });
      // Satır bu cihazda yoksa (depo açılamadı ya da önbellek eksik) silinmiş sayılmaz: taban korunur, birleştirme sunucudaki hal gelince yapılır
      if (r && (r.v !== e.tv || r.t !== e.tt)) yenidenTabanla(e.k);
      if (v) { const y = kuyruk.get(e.k); if (!y) kuyruk.set(e.k, v); else if (y.veri !== null && v.veri !== null) kuyruk.set(e.k, { ...y, giden: null, veri: birlestir(e.coll, e.id, y.taban ?? y.ilk ?? undefined, y.veri, v.veri) }) }
    }
    for (const k of kuyruk.keys()) L.push(girisKayit(k)); if (L.length || acil) diske(L).then(acilSil);
    for (const k of new Set([...satir.keys(), ...kuyruk.keys()])) gorunumYenile(k);
  }
  let silOnay = false; // öğrenci "sil ve gir" dedi
  const oturumBasladi = (id, okunan) => basliyor ||= oturumAc(id, okunan).finally(() => { basliyor = null });
  async function oturumAc(id, okunan) {
    okunan ||= await diskten(); const sahibi = okunan.B?.uid || okunan.acil?.uid || null;
    if (sahibi && sahibi !== id) { // başka hesap: eskisinin verisi gösterilmez, gönderilmemiş kaydı varsa sorulmadan silinmez
      const n = bekleyenSay(okunan); if (n && !silOnay) { saklanan = n; halYaz("giris"); durumHaber(); return hal }
      await hepsiniSil(); okunan = null;
    }
    uid = id; saklanan = 0;
    if (okunan && !satir.size && !kuyruk.size) yukle(okunan);
    if (tamOnbellek) halYaz("hazir"); else { // yarım kalmış ilk indirme tam veri gibi gösterilmez
      halYaz("yukleniyor"); const ok = await cek(); if (!ok && hal === "yukleniyor") { ilkYukle(); return hal } if (hal !== "yukleniyor") return hal; halYaz("hazir");
    }
    bilgiYaz(); canliBaglan(); cek(); gonderPlanla(0); return hal;
  }
  // İlk açılışta ağ yoksa bağlantı gelene kadar dener
  function ilkYukle() { const n = nesil; setTimeout(async () => { if (n !== nesil || hal !== "yukleniyor") return; if (gecici && await kaliciDene() && hal === "hazir") return; if (await cek()) { if (hal === "yukleniyor") { halYaz("hazir"); canliBaglan(); gonderPlanla(0) } } else ilkYukle() }, 3000) }

  /**
   * Açılış. Önbellek varsa ağ beklemeden "hazir" döner.
   * → "hazir" | "yukleniyor" (ilk açılış, ağ bekleniyor) | "giris" | "erisim-yok"
   */
  async function baslat() {
    if (!depo) { depo = await idbDepo(); if (!depo) { depo = bellekDepo(); gecici = true; setTimeout(kaliciDene, 3000) } } bagla(); try { navigator.storage?.persist?.() } catch { }
    const okuP = diskten().catch(e => { if (!depo.kalici) throw e; console.error("corpus2 disk", e); depo = bellekDepo(); gecici = true; setTimeout(kaliciDene, 3000); return diskten() }); let id = saklananUid();
    if (!id) { try { id = (await oturumGerek()).user.id } catch (h) { if (h.tur === "ag") id = (await okuP).B?.uid || null } }
    sb.auth.onAuthStateChange?.((ev, s) => setTimeout(() => {
      if (ev === "SIGNED_OUT" && hal === "hazir") halYaz("giris");
      else if (s?.user && hal === "giris") oturumBasladi(s.user.id).catch(() => { });
    }, 0));
    const okunan = await okuP;
    if (!id) { if (okunan.B && !okunan.Q.length && !okunan.FQ.length && !okunan.acil) await hepsiniSil(); else saklanan = bekleyenSay(okunan); halYaz("giris"); return hal }
    return oturumBasladi(id, okunan);
  }
  const girisHata = e => /confirm/i.test(e.message) ? "E-postana gelen onay bağlantısına dokun, sonra giriş yap" : /invalid/i.test(e.message) ? "E-posta ya da şifre yanlış" : /fetch|network|load failed/i.test(e.message) ? "İnternet yok" : "Olmadı: " + e.message;
  /**
   * → {tamam:true} | {tamam:false, hata:"kısa Türkçe metin"}. Cihazda başka hesabın gönderilmemiş kaydı varsa
   * {tamam:false, baska:true, bekleyen:n}: hiçbir şey silinmez; silmeyi öğrenci seçerse zorla:true ile yeniden çağrılır.
   */
  async function giris(email, password, { kayit = false, zorla = false, sure = 16000 } = {}) {
    silOnay = zorla; try { return await girisIc(email, password, kayit, sure) } finally { silOnay = false }
  }
  async function girisIc(email, password, kayit, sure) {
    let t; const r = await Promise.race([kayit ? sb.auth.signUp({ email, password }) : sb.auth.signInWithPassword({ email, password }), new Promise(ok => { t = setTimeout(ok, sure, { yavas: true }) })]).finally(() => clearTimeout(t));
    if (r.yavas) return { tamam: false, hata: "Bağlantı yavaş. Tekrar dene." };
    if (r.error) return { tamam: false, hata: girisHata(r.error) };
    if (!r.data?.session) return { tamam: false, hata: "E-postana gelen onay bağlantısına dokun, sonra giriş yap" };
    await oturumBasladi(r.data.session.user.id);
    if (hal === "giris" && saklanan) { const n = saklanan; await Promise.race([Promise.resolve(sb.auth.signOut({ scope: "local" })).catch(() => { }), bekle(4000)]); return { tamam: false, baska: true, bekleyen: n, hata: "Önceki hesabın kaydı bekliyor." } }
    return hal === "erisim-yok" ? { tamam: false, hata: "Bu hesabın CORPUS verisine erişimi yok" } : { tamam: true };
  }
  /** Çıkış: önce bekleyenleri gönderir. Gidemeyen varsa {tamam:false,bekleyen}; zorla:true ile yine de çıkar. Yerel veri silinir. */
  async function cikis({ zorla = false } = {}) {
    if (kuyruk.size || foto.kuyruk.size) await Promise.race([gonder(), bekle(8000)]);
    const n = kuyruk.size + foto.kuyruk.size; if (n && !zorla) return { tamam: false, bekleyen: n };
    hal = "cikiliyor"; const anahtar = sb.auth.storageKey; await hepsiniSil();
    await Promise.race([Promise.resolve(sb.auth.signOut({ scope: "local" })).catch(() => { }), bekle(4000)]);
    try { if (anahtar) localStorage.removeItem(anahtar) } catch { } // çevrimdışıyken signOut oturumu bırakabilir
    uid = null; halYaz("giris"); return { tamam: true };
  }

  /* ================= görseller ================= */
  const foto = (() => {
    const bilgi = new Map(), kuyrukF = new Map(), url = new Map(), ucan = new Map(); let toplam = 0, calisan = 0; const sirada = [];
    const degisken = id => id.startsWith("czs-"); // kalem çizgileri aynı kimlikle yeniden yazılır
    const ustune = (id, u) => { const e = url.get(id); if (e && e !== u) URL.revokeObjectURL(e); url.delete(id); url.set(id, u); while (url.size > FOTO_BELLEK) { const [k, v] = url.entries().next().value; url.delete(k); URL.revokeObjectURL(v) } return u };
    async function sakla(id, mime, bytes, giden) {
      const L = [], eski = bilgi.get(id); toplam += bytes.byteLength - (eski?.boyut || 0); bilgi.set(id, { boyut: bytes.byteLength, son: Date.now() });
      if (toplam > FOTO_BUTCE) for (const [k, b] of [...bilgi].sort((a, b) => a[1].son - b[1].son)) { if (toplam <= FOTO_BUTCE * .9) break; if (k === id || kuyrukF.has(k)) continue; toplam -= b.boyut; bilgi.delete(k); L.push(["foto", k, undefined], ["fotoBilgi", k, undefined]) }
      if (giden) { kuyrukF.set(id, giden); L.push(["fotoKuyruk", id, giden]) }
      L.push(["foto", id, { mime, bytes }], ["fotoBilgi", id, bilgi.get(id)]);
      if (giden) { bekleyenBayt.set(id, { mime, bytes }); const n = nesil; await diske(L); if (n === nesil && depo.kalici && !yazilmamis.has("fotoKuyruk" + id)) bekleyenBayt.delete(id) } else diske(L);
    }
    const bekleyenBayt = new Map(); // diske inene kadar bellekte
    const yerelAl = async id => bekleyenBayt.get(id) || (bilgi.has(id) ? await diskSira.then(() => depo.al("foto", id)).catch(() => null) : null);
    const slot = async f => { if (calisan >= 4) await new Promise(r => sirada.push(r)); calisan++; try { return await f() } finally { calisan--; sirada.shift()?.() } };
    async function uzakAl(id) {
      const { data } = await slot(() => ag(sb.from("blobs").select("mime,b64").eq("id", id).maybeSingle())); if (!data) return null;
      const o = { mime: data.mime || "image/jpeg", bytes: b64Coz(data.b64 || "") }; sakla(id, o.mime, o.bytes); return o;
    }
    /** {mime,bytes} | null (sunucuda yok). Ağ yoksa ve yerelde de yoksa hata atar. */
    function al(id) {
      if (ucan.has(id)) return ucan.get(id);
      const p = (async () => {
        if (degisken(id) && !kuyrukF.has(id) && cevrimici) try { return await uzakAl(id) } catch (h) { const y = await yerelAl(id); if (y) return y; throw h }
        const y = await yerelAl(id); if (y) { const b = bilgi.get(id); if (b) b.son = Date.now(); return y } return uzakAl(id);
      })().finally(() => ucan.delete(id)); ucan.set(id, p); return p;
    }
    return {
      kuyruk: kuyrukF, al,
      /** <img src> için adres. Görsel yoksa "". Adresi saklama, her çizimde yeniden iste (bellek sınırlı). */
      async url(id) { if (!id) return ""; if (url.has(id)) { const u = url.get(id); url.delete(id); url.set(id, u); return u } const o = await al(id); return o ? url.get(id) || ustune(id, URL.createObjectURL(new Blob([o.bytes], { type: o.mime }))) : "" },
      /** application/json görsel kaydı (czs-…: kalem çizgileri) */
      async json(id) { const o = await al(id); return o ? JSON.parse(new TextDecoder().decode(o.bytes)) : null },
      /** Kendi kimliğiyle yazar (cz-…, czs-…); çevrimdışıyken sıraya girer. veri: Blob | ArrayBuffer | JSON nesnesi */
      async koy(id, mime, veri) { const bytes = veri instanceof ArrayBuffer ? veri : typeof Blob !== "undefined" && veri instanceof Blob ? await veri.arrayBuffer() : new TextEncoder().encode(JSON.stringify(veri)).buffer; const u = url.get(id); if (u) { url.delete(id); URL.revokeObjectURL(u) } await sakla(id, mime, bytes, { tur: "upsert", n: ++sayac }); durumHaber(); gonderPlanla(gecikme); return id },
      /** Yeni fotoğraf: 1600 px JPEG'e küçültür, hemen kimlik döner, yükleme arkada. */
      async ekle(dosya) { const { mime, blob } = await kucult(dosya), id = "b" + Date.now().toString(36) + rast(6); await sakla(id, mime, await blob.arrayBuffer(), { tur: "insert", n: ++sayac }); durumHaber(); gonderPlanla(gecikme); return id },
      /** Kota dolunca: gönderilmeyi beklemeyen bütün görselleri diskten atar */
      yerAc() { const L = []; for (const [k, b] of [...bilgi]) if (!kuyrukF.has(k)) { toplam -= b.boyut; bilgi.delete(k); L.push(["foto", k, undefined], ["fotoBilgi", k, undefined]) } return L },
      /** Daha gönderilmemiş fotoğrafı bırakır (ekleme geri alındı) */
      vazgec(id) { if (!kuyrukF.delete(id)) return false; bekleyenBayt.delete(id); toplam -= bilgi.get(id)?.boyut || 0; bilgi.delete(id); diske([["fotoKuyruk", id, undefined], ["foto", id, undefined], ["fotoBilgi", id, undefined]]); durumHaber(); return true },
      async gonder() {
        for (const [id, g] of [...kuyrukF]) {
          const o = await yerelAl(id); const bitti = () => { if (kuyrukF.get(id)?.n === g.n) { kuyrukF.delete(id); bekleyenBayt.delete(id); diske([["fotoKuyruk", id, undefined]]) } };
          if (!o) { sonHata = "Fotoğraf cihazda bulunamadı"; bitti(); continue }
          const kayit = { id, mime: o.mime, b64: b64Yap(o.bytes) };
          try { await ag(g.tur === "insert" ? sb.from("blobs").insert(kayit) : sb.from("blobs").upsert(kayit)); bitti() } catch (h) { if (h.kod === "23505") bitti(); else if (h.tur) throw h; else sonHata = h.message }
          durumHaber();
        }
      },
      /** Depo sonradan açılınca: gönderilmemiş fotoğraflar */
      diskListesi(L) { for (const [id, g] of kuyrukF) { const o = bekleyenBayt.get(id); if (o) L.push(["foto", id, o], ["fotoBilgi", id, bilgi.get(id)], ["fotoKuyruk", id, g]) } },
      yukle(FB, FQ) { for (const [k, b] of FB) { bilgi.set(k, b); toplam += b.boyut } for (const [k, g] of FQ) kuyrukF.set(k, g) },
      bosalt() { url.forEach(u => URL.revokeObjectURL(u)); url.clear(); bilgi.clear(); kuyrukF.clear(); bekleyenBayt.clear(); ucan.clear(); toplam = 0 },
    };
  })();

  return {
    baslat, giris, cikis, durum, dinle, hepsi, al, toplu, guncelle, yaz, sil, geriAl,
    /** Bütün belgeler, tablodaki biçimiyle: [{coll,id,data}]. Fotoğraflar yok. */
    dokum: () => [...gorunum].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, data]) => { const [coll, id] = ayir(k); return { coll, id, data } }),
    /** Kayıttaki tarih okunamıyorsa yazıldığı hali, yoksa "" */
    hamTarih: id => { const h = yerel(yol("exams", id))?.date; return h && !gunOku(h) ? String(h).trim() : "" },
    /** Geri alınabilecek son adımlar, yeniden eskiye: [{id,etiket,zaman}] */
    gecmis: () => gecmis.map(({ id, etiket, zaman }) => ({ id, etiket, zaman })).reverse(),
    /** Elle eşitle: gönder + çek. Her şey gittiyse true. */
    async esitle() { if (hal !== "hazir") return false; denemeNo = 0; if (!canli) canliBaglan(); const [a, b] = await Promise.all([gonder(), cek()]); return a && b },
    foto: { url: foto.url, al: foto.al, json: foto.json, koy: foto.koy, ekle: foto.ekle, vazgec: foto.vazgec },
    /** Test ve kapanış için: ağ ve zamanlayıcıları durdurur, yerel veriye dokunmaz. */
    async kapat() { await diskSira.catch(() => { }); nesil++; clearTimeout(gonderT); clearTimeout(kanalT); clearTimeout(uyanT); clearTimeout(cekT); if (kanal) sb.removeChannel(kanal); hal = "kapali" },
  };
}

async function kucult(dosya, en = 1600) {
  const cizilir = async () => { try { return await createImageBitmap(dosya, { imageOrientation: "from-image" }) } catch { const im = new Image(), u = URL.createObjectURL(dosya); try { im.src = u; await im.decode(); return im } finally { setTimeout(() => URL.revokeObjectURL(u), 1000) } } };
  const im = await cizilir(), g = im.width || im.naturalWidth, y = im.height || im.naturalHeight, s = Math.min(1, en / Math.max(g, y)), cv = document.createElement("canvas");
  cv.width = Math.round(g * s); cv.height = Math.round(y * s); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); im.close?.();
  const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .82)); cv.width = cv.height = 0; if (!blob) throw new Error("Fotoğraf okunamadı"); return { mime: "image/jpeg", blob };
}
