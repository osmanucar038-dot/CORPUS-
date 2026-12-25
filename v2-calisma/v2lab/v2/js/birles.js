// CORPUS 2 — üç yönlü, alan bilen birleştirme. Saf modül.
//   taban: iki tarafın ayrıldığı hal, benim: bu cihaz, onlar: sunucudaki yeni hal.
// Kural: tek tarafın değiştirdiği alan o tarafındır. İkisi de değiştirdiyse yeni olan kazanır.
// Listelerde ekleme kaybolmaz; "sildi" ile "düzenledi" çakışırsa düzenleme kazanır.
import { gunKur, toplamSureMi, soruOzetiMi, toplamYazisi, ozetYazisi, gunaEkle, gunCikar, alanTasi } from "./ajanda-metin.js";

const nesne = x => x !== null && typeof x === "object" && !Array.isArray(x);
export const klon = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));

/** Derin eşitlik. Anahtar sırası önemsiz (jsonb sırayı değiştirir), undefined alan yok sayılır. */
export function esit(a, b, atla) {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => esit(x, b[i]));
  for (const k in a) if (!atla?.has(k) && !esit(a[k], b[k])) return false;
  for (const k in b) if (!atla?.has(k) && b[k] !== undefined && a[k] === undefined) return false;
  return true;
}
const DAMGA = new Set(["updatedAt", "updatedBy"]);
/** Belge eşitliği: kayıt damgaları (updatedAt, updatedBy) sayılmaz. */
export const esitVeri = (a, b) => a == null || b == null ? (a ?? null) === (b ?? null) : esit(a, b, DAMGA);

// Anahtar sırasından bağımsız metin
const kanon = x => Array.isArray(x) ? "[" + x.map(kanon).join() + "]" : nesne(x) ? "{" + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => k + ":" + kanon(x[k])).join() + "}" : JSON.stringify(x);

/* ---------- liste kuralları ---------- */
// Aynı anahtar tekrar ederse sıra numarası eklenir: "Matematik", "Matematik#1"
function anahtarla(L, f) { const say = new Map(); return (L || []).filter(x => x != null).map(x => { const k = String(f(x)), n = say.get(k) || 0; say.set(k, n + 1); return [n ? k + "#" + n : k, x] }) }

function siraliBirlesim(b, m, t) {
  // b,m,t: [[anahtar, öge]]. Sıra: yalnız bir taraf sıraladıysa onunki, yoksa sunucununki.
  const M = new Map(m), T = new Map(t), kb = b.map(x => x[0]), km = m.map(x => x[0]), kt = t.map(x => x[0]);
  const ortak = (a, c) => a.filter(k => c.includes(k)).join("\u0001");
  const benimSira = ortak(kt, kb) === ortak(kb, kt) && ortak(km, kt) !== ortak(kt, km);
  const [ana, yan, anaH] = benimSira ? [km, kt, M] : [kt, km, T];
  const son = [...ana];
  yan.forEach((k, i) => {
    if (anaH.has(k)) return;
    if (yan.slice(i).every(x => !kb.includes(x))) { son.push(k); return } // sona eklenen sonda kalır
    let j = -1; for (let p = i - 1; p >= 0 && j < 0; p--) j = son.indexOf(yan[p]);
    j++;
    // Aynı yere ana taraf da eklediyse onların ardına: var olan sıra numaraları kaymaz
    while (j < son.length && !yan.includes(son[j]) && !kb.includes(son[j])) j++;
    son.splice(j, 0, k);
  });
  return son;
}
function anahtarliListe(b, m, t, kural, c) {
  const B = new Map(b), M = new Map(m), T = new Map(t), son = [];
  for (const k of siraliBirlesim(b, m, t)) {
    const bv = B.get(k), mv = M.get(k), tv = T.get(k);
    if (mv === undefined && bv !== undefined && esit(bv, tv)) continue; // ben sildim, onlar dokunmadı
    if (tv === undefined && bv !== undefined && esit(bv, mv)) continue; // onlar sildi, ben dokunmadım
    son.push(mv === undefined ? tv : tv === undefined ? mv : uc(bv, mv, tv, kural.oge || {}, c));
  }
  return son;
}
// Değişmeyen küçük kayıtlar (test sonucu, tekrar, bağlantı): eklenen/çıkan farkı uygulanır
function degerListesi(b, m, t, kural, c) {
  const f = x => kural.kimlik && x?.id ? "id:" + x.id : kanon(x), say = L => { const s = new Map(); (L || []).forEach(x => { const k = f(x); s.set(k, (s.get(k) || 0) + 1) }); return s };
  const B = say(b), M = say(m), T = say(t), son = [];
  const hedef = new Map(); for (const k of new Set([...B.keys(), ...M.keys(), ...T.keys()])) {
    const nb = B.get(k) || 0, nm = M.get(k) || 0, nt = T.get(k) || 0, topla = Math.max(0, nt + nm - nb);
    // tekil: iki tarafın eklediği aynı kayıt birdir (yanıtı kaybolmuş yazma da böyle ikilenmez)
    hedef.set(k, (kural.tekil || k.startsWith("id:")) && nm > nb && nt > nb ? Math.max(nm, nt) : topla);
  }
  const bul = (L, k) => (L || []).find(x => f(x) === k);
  for (const x of [...(t || []), ...(m || [])]) {
    const k = f(x), n = hedef.get(k); if (!(n > 0)) continue; hedef.set(k, n - 1);
    son.push(k.startsWith("id:") ? uc(bul(b, k), bul(m, k) ?? x, bul(t, k) ?? x, { her: { dolu: true } }, c) : x); // aynı kimliğin iki hali alan alan birleşir
  }
  return son;
}

/* ---------- mistakes[]: kimliği olmayan satırları hizalama ---------- */
function yanlisBenzer(a, b, i, j) {
  if (esit(a, b)) return 100;
  const cift = (k, p) => a[k] && b[k] ? (String(a[k]) === String(b[k]) ? p : -p) : 0, ayni = (k, p) => a[k] && a[k] === b[k] ? p : 0;
  const s = cift("id", 20) + cift("img", 8) + cift("soruNo", 6) + cift("defter", 6) + ayni("konu", 4) + ayni("grup", 3) + ayni("ders", 2) + ayni("durum", 1) + (i === j ? 2 : 0);
  return s >= 5 ? s : -Infinity;
}
// En yüksek toplam benzerlikle, sırayı bozmadan eşler → Map(tabanSıra → yanSıra)
function hizala(B, X) {
  const n = B.length, k = X.length, D = Array.from({ length: n + 1 }, () => new Float64Array(k + 1)), S = [];
  for (let i = n - 1; i >= 0; i--) { S[i] = []; for (let j = k - 1; j >= 0; j--) { const s = S[i][j] = yanlisBenzer(B[i], X[j], i, j); D[i][j] = Math.max(D[i + 1][j], D[i][j + 1], s > 0 ? s + D[i + 1][j + 1] : 0) } }
  const E = new Map();
  for (let i = 0, j = 0; i < n && j < k;) {
    if (S[i][j] > 0 && D[i][j] === S[i][j] + D[i + 1][j + 1]) E.set(i++, j++);
    else if (D[i][j] === D[i + 1][j]) i++; else j++;
  }
  return E;
}
function yanlislar(b, m, t, kural, c) {
  [b, m, t] = [b, m, t].map(L => (L || []).filter(Boolean));
  const em = hizala(b, m), et = hizala(b, t);
  // İki taraf aynı satırı iki ayrı konuya çevirdiyse bunlar düzenleme değil, iki ayrı yeni yanlıştır
  const ad = x => [x.id || "", x.ders, x.grup, x.konu, x.img || "", x.soruNo || ""].join("\u0001");
  for (const [i, j] of [...em]) if (et.has(i)) { const [x, y, z] = [b[i], m[j], t[et.get(i)]].map(ad); if (x !== y && x !== z && y !== z && b[i].konu !== m[j].konu && b[i].konu !== t[et.get(i)].konu) { em.delete(i); et.delete(i) } }
  const M = new Map([...em].map(([x, y]) => [y, "b" + x])), T = new Map([...et].map(([x, y]) => [y, "b" + x]));
  // İki tarafın da eklediği aynı soru tek satır olur
  const yeniT = t.map((x, j) => [x, j]).filter(([, j]) => !T.has(j));
  yeniT.forEach(([, j]) => T.set(j, "t" + j));
  m.forEach((x, i) => {
    if (M.has(i)) return;
    const p = yeniT.findIndex(([y]) => esit(x, y) || (x.id && x.id === y.id) || (x.img && x.img === y.img && String(x.soruNo || "") === String(y.soruNo || "")));
    M.set(i, p >= 0 ? "t" + yeniT.splice(p, 1)[0][1] : "m" + i);
  });
  return anahtarliListe(b.map((x, i) => ["b" + i, x]), m.map((x, i) => [M.get(i), x]), t.map((x, i) => [T.get(i), x]), kural, c);
}

/* ---------- log: satır satır birleştir, sonra günü yeniden kur ---------- */
// Toplam süre ve soru özeti satırı tektir, sayısı ayrıca hesaplanır (toplamlar). Oturumun kendi satırı kimliğiyle tanınır:
// iki cihazda aynı metinle biten iki oturum iki satır kalır.
const iskelet = s => s.toLocaleLowerCase("tr").replace(/\([^)]*\)/g, " ").replace(/[\d.,]+/g, "").replace(/\s+/g, " ").trim();
const OTR = "\u0002", ozel = k => k[0] === OTR || k[0] === "=";
function satirAnahtar(g, yeni) {
  const L = g.lines || [], ad = L.map(x => toplamSureMi(x) ? "=toplam" : soruOzetiMi(x) ? "=ozet" : x);
  for (const id of yeni) { const s = g.oturum[id].satir; if (!s) continue; let i = L.length - 1; while (i >= 0 && !(L[i] === s && ad[i] === s)) i--; if (i >= 0) ad[i] = OTR + id }
  return anahtarla(L.map((x, i) => [ad[i], x]), x => x[0]).map(([k, [, x]]) => [k, x]);
}
function satirlar(kb, km, kt, c) {
  let son = anahtarliListe(kb, km, kt, {}, c);
  const var_ = L => new Set(L.map(x => x[0])), B = var_(kb), M = var_(km), T = var_(kt);
  const ekM = km.filter(([k]) => !B.has(k) && !T.has(k) && !ozel(k)), ekT = kt.filter(([k]) => !B.has(k) && !M.has(k) && !ozel(k));
  const giden = new Set(kb.filter(([k]) => !M.has(k) && !T.has(k)).map(([, x]) => iskelet(x)));
  // İkisi de aynı satırın sayısını değiştirdiyse yalnız yenisi kalır
  for (const [, x] of ekM) {
    const s = iskelet(x), y = ekT.find(([, z]) => iskelet(z) === s); if (!y || !giden.has(s)) continue;
    const at = c.benimYeni ? y[1] : x, i = son.indexOf(at); if (i >= 0) son.splice(i, 1);
  }
  const top = son.filter(toplamSureMi); if (top.length) son = [...son.filter(x => !toplamSureMi(x)), top.at(-1)];
  return son;
}
/** Aynı oturumun iki yazımı: soru sayısı yazılmış olan, ikisi de yazılmışsa yenisi */
const oturumSec = (m, t, c) => (m.soru || 0) > 0 !== (t.soru || 0) > 0 ? (m.soru ? m : t) : c.benimYeni ? m : t;
const GUN_ALAN = ["lines", "items", "min", "soruTop", "videoTop", "off", "note", "soruCalc", "dkCalc"];
const sec = (x, L) => Object.fromEntries(L.filter(k => x?.[k] !== undefined).map(k => [k, x[k]]));
function gunBirlestir(b, m, t, c) {
  // İki cihazda da bitirilen oturum: üç hale de aynı yazım konur, böylece bir kez sayılır
  for (const id of Object.keys(m?.oturum || {})) {
    if (!t?.oturum?.[id] || b?.oturum?.[id] || esit(m.oturum[id], t.oturum[id]) && !m.oturum[id].satir) continue;
    const w = oturumSec(m.oturum[id], t.oturum[id], c), m1 = gunCikar(m, id), t1 = gunCikar(t, id); if (!m1 || !t1) continue;
    const ek = { ...w, id }, d = m.date || t.date; m = gunaEkle(m1, d, w.satir, ek); t = gunaEkle(t1, d, w.satir, ek); b = gunaEkle(b, d, w.satir, ek);
  }
  const at = x => Object.fromEntries(Object.entries(x || {}).filter(([k]) => !GUN_ALAN.includes(k)));
  const disi = uc(at(b), at(m), at(t), {}, c), bg = sec(b, GUN_ALAN), mg = sec(m, GUN_ALAN), tg = sec(t, GUN_ALAN);
  const yeni = (x, y) => Object.keys(x?.oturum || {}).filter(id => !y?.oturum?.[id]), ym = yeni(m, b), yt = yeni(t, b);
  if ((esit(mg, tg) && !(ym.length && yt.length)) || esit(bg, mg)) return { ...disi, ...tg };
  if (esit(bg, tg)) return { ...disi, ...mg };
  if (!Array.isArray(mg.lines) || !Array.isArray(tg.lines)) return { ...disi, ...(c.benimYeni ? mg : tg) };
  /* Sayılar: oturumların payı her zaman toplanır. Kalanı elle yazılandır: iki yanda da yeni satır varsa farklar toplanır, yalnız sayı değiştiyse yenisi kalır. */
  const pay = (x, y, f) => yeni(x, y).reduce((a, id) => a + f(x.oturum[id]), 0) - yeni(y, x).reduce((a, id) => a + f(y.oturum[id]), 0);
  const B0 = new Set(bg.lines || []), ekli = g => (g.lines || []).some(x => !B0.has(x) && !toplamSureMi(x) && !soruOzetiMi(x)), ikiIs = ekli(mg) && ekli(tg);
  const sayi = (k, f) => {
    if (m[k] == null && t[k] == null) return null; const pm = pay(m, b, f), pt = pay(t, b, f), M = m[k] == null ? null : m[k] - pm, T = t[k] == null ? null : t[k] - pt, B = b?.[k] ?? null;
    const el = M == null ? T : T == null ? M : M === T ? M : M === B ? T : T === B ? M : B == null || !ikiIs ? (c.benimYeni ? M : T) : M + T - B; return Math.max(0, el + pm + pt);
  };
  const min = sayi("min", o => o.dk || 0), soru = sayi("soruTop", o => o.soru || 0), video = sayi("videoTop", o => o.konu ? o.dk || 0 : 0);
  const L = satirlar(satirAnahtar({ lines: bg.lines, oturum: b?.oturum || {} }, []), satirAnahtar(m, ym), satirAnahtar(t, yt), c).map(x => {
    if (toplamSureMi(x)) return min == null || gunKur("2000-01-01", [x]).min === min ? x : toplamYazisi(min, x);
    if (!soruOzetiMi(x) || soru == null) return x; const g = gunKur("2000-01-01", [x]); return g.soruTop === soru && (video == null || g.videoTop === video) ? x : ozetYazisi(x, soru, video);
  });
  if (esit(L, tg.lines) && (tg.min ?? null) === min && (tg.soruTop ?? null) === soru) return { ...disi, ...tg };
  if (esit(L, mg.lines) && (mg.min ?? null) === min && (mg.soruTop ?? null) === soru) return { ...disi, ...mg };
  const g = gunKur(disi.date, L), not = x => alanTasi(gunKur(disi.date, L), x).note; if (min != null) g.min = min; if (soru != null) g.soruTop = soru; if (video != null) g.videoTop = video;
  g.note = [...new Set([not(m), not(t)].flatMap(x => x.split(" · ")).filter(Boolean))].join(" · "); g.off ||= !!uc(bg.off, mg.off, tg.off, {}, c);
  return { ...disi, ...g };
}

/* ---------- genel birleştirme ---------- */
// Öğrencinin elle yazdığı metinler: iki cihazda birden değiştiyse eşitlemede ikisi de kalır (eski üstte), çağırana (kayip) bildirilir. Değer: araya giren ayraç; tek satırlık alanda satır başı olmaz
const METIN = new Map([["n", "\n"], ["note", "\n"], ["not", "\n"], ["text", " · "], ["title", " · "], ["ifthen", " · "]]);
/** İki yanda da değişmiş metin. taban varsa parça parça (satır ya da " · ") birleşir: iki yanın eklediği kalır, ortak parça ikilenmez, birinin sildiği geri gelmez. */
function ikiYazi(eski, yeni, ara, taban = "") {
  if (!taban.trim()) return yeni.includes(eski.trim()) ? yeni : eski.includes(yeni.trim()) ? eski : eski.trimEnd() + ara + yeni;
  const [A, B, S] = [taban, yeni, eski].map(x => x.trim() ? x.trim().split(ara) : []), R = S.filter(x => !A.includes(x) || B.includes(x)); let yer = -1;
  B.forEach((x, i) => {
    if (R.includes(x)) { yer = R.indexOf(x) + 1; return } if (A.includes(x)) return;
    // İki yan aynı parçayı uzattıysa ("a" → "a b" ve "a b c") uzun olanı kalır
    const j = R.findIndex(z => !A.includes(z) && !B.includes(z) && (z.includes(x) || x.includes(z)) && A.some(p => p && x.includes(p) && z.includes(p))); if (j >= 0) { if (x.length > R[j].length) R[j] = x; yer = j + 1; return }
    if (yer < 0) { const son = B.slice(i + 1).find(y => R.includes(y)); yer = son == null ? R.length : R.indexOf(son) } else while (yer < R.length && !B.includes(R[yer])) yer++;
    R.splice(yer++, 0, x);
  });
  return R.join(ara);
}
/** Açık formdaki serbest metin: alan açıldığındaki hal, öğrencinin yazdığı ve kayıttaki şimdiki hal. İki yan da değiştirdiyse ikisi de kalır (kayıttaki üstte). */
export const metinBirlestir = (acilista, benim, simdiki, alan = "note") => {
  const [a, b, s] = [acilista, benim, simdiki].map(x => x == null ? "" : String(x));
  if (b === a || b === s) return s;
  if (s === a || !s.trim()) return b;
  return ikiYazi(s, b, METIN.get(alan) || "\n", a); // burada silinen, öteki cihazda yazılan yazı kalır
};
const damgaMax = (a, b) => (a || "") > (b || "") ? a : b;
function uc(b, m, t, kural, c) {
  if (esit(m, t)) return t;
  if (kural.ozel) return kural.ozel(b, m, t, kural, c);
  if (b !== undefined) { if (esit(b, m)) return t; if (esit(b, t)) return m }
  if (kural.dolu && (m == null || t == null)) return m ?? t; // yazılmış değer boşa yeğdir
  if ((kural.deger || kural.anahtar || kural.yanlis) && (Array.isArray(m) || Array.isArray(t))) { m ??= []; t ??= [] } // olmayan liste boş listedir
  if (m === undefined) return t; if (t === undefined) return m; // sildi × düzenledi → düzenleme
  if (nesne(m) && nesne(t)) return nesneler(nesne(b) ? b : {}, m, t, kural, c);
  if (Array.isArray(m) && Array.isArray(t)) {
    const B = Array.isArray(b) ? b : [];
    if (kural.anahtar) return anahtarliListe(anahtarla(B, kural.anahtar), anahtarla(m, kural.anahtar), anahtarla(t, kural.anahtar), kural, c);
    if (kural.deger) return degerListesi(B, m, t, kural, c);
    if (kural.yanlis) return yanlislar(B, m, t, kural, c);
  }
  return c.benimYeni ? m : t;
}
function nesneler(b, m, t, kural, c) {
  const son = {}, bitti = new Set();
  // Birlikte anlamlı alanlar bölünmez (box+next+done gibi)
  for (const g of kural.grup || []) {
    const [B, M, T] = [b, m, t].map(x => sec(x, g));
    if (esit(M, T) || esit(B, M) || esit(B, T)) continue;
    Object.assign(son, c.benimYeni ? M : T); g.forEach(k => bitti.add(k));
  }
  for (const k of new Set([...Object.keys(t), ...Object.keys(m)])) {
    if (bitti.has(k)) continue;
    const ara = METIN.get(k) ?? kural.metin;
    if (ara && c.kayip && typeof m[k] === "string" && typeof t[k] === "string" && m[k] !== t[k] && m[k] !== b[k] && t[k] !== b[k]) { const [e, y] = c.benimYeni ? [t[k], m[k]] : [m[k], t[k]], iki = ikiYazi(e, y, ara, typeof b[k] === "string" ? b[k] : ""); if (iki !== y && iki !== e) c.kayip.push(e); son[k] = iki; continue }
    const v = k === "updatedAt" ? damgaMax(m[k], t[k]) : k === "updatedBy" ? (c.benimYeni ? m[k] ?? t[k] : t[k] ?? m[k]) : uc(b[k], m[k], t[k], kural.alan?.[k] || kural.her || {}, c);
    if (v !== undefined) son[k] = v;
  }
  return son;
}

/* ---------- plan blokları: eski kayıtta kimlik yok, sonradan verilir ---------- */
// Tabanda kimliksiz duran blok, bir yanda kimlik almışsa yine aynı bloktur: dersi ve o dersin kaçıncısı olduğuyla eşlenir
function bloklariBirlestir(b, m, t, _, c) {
  b ||= []; m ||= []; t ||= []; const bk = new Set(b.map(x => x.id).filter(Boolean)), adli = L => { const say = new Map(); return L.map(x => { if (x.id && bk.has(x.id)) return ["i:" + x.id, x]; const n = (say.get(x.ders) || 0) + 1; say.set(x.ders, n); return ["d:" + x.ders + "#" + n, x] }) };
  const B = adli(b), taban = new Set(B.map(x => x[0])), yan = L => anahtarla(adli(L).map(([k, x]) => [k.startsWith("d:") && !taban.has(k) ? "i:" + (x.id || k) : k, x]), x => x[0]).map(([k, [, x]]) => [k, x]);
  return anahtarliListe(B, yan(m), yan(t), {}, c);
}

/* ---------- meta/v2: süren oturum bölünmez ---------- */
/**
 * İki cihazda iki ayrı oturum sürdüyse sonra başlayan sürer, öbürü "yarim" listesine geçer: Bugün'de sorulur, süresi kaybolmaz.
 * Bir yanda bitirilip öbür yanda sürdürülen oturum da oraya geçer; yazılmış olanı ekran göstermez (kimliği seans listesindedir).
 */
function v2Birlestir(b, m, t, _, c) {
  const ayir = ({ sayac, yarim, ...x } = {}) => x, B = b?.sayac || null, M = m.sayac || null, T = t.sayac || null, dusen = [];
  let s; if (esit(M, T) || esit(B, M)) s = T; else if (esit(B, T)) s = M;
  else if (M && T && M.id !== T.id) { s = (M.bas || 0) > (T.bas || 0) || (M.bas === T.bas && M.id > T.id) ? M : T; dusen.push(yarimYap(s === M ? T : M, s.bas)) }
  else if (M && T) s = c.benimYeni ? M : T;
  else { const v = M || T; if (B && v.id === B.id) { s = null; dusen.push(yarimYap(v)) } else s = v }
  const L = uc(b?.yarim, m.yarim, t.yarim, { anahtar: x => x.id }, c) || [], son = { ...uc(ayir(b), ayir(m), ayir(t), {}, c), sayac: s };
  if (dusen.length || L.length || m.yarim || t.yarim) son.yarim = [...L, ...dusen.filter(x => !L.some(y => y.id === x.id))]; if (!("sayac" in m) && !("sayac" in t)) delete son.sayac; return son;
}
/** Oturumu durdurup kapatır: süresi kapanan durakla sabitlenir. bit: öbür oturumun başlangıcı; 1 dakikadan kısa kalacaksa şimdi */
function yarimYap(s, bit) {
  const o = klon(s), D = o.duraklar ||= []; if (D.length && D.at(-1)[1] == null) return o;
  const son = Math.max(o.bas, ...D.map(d => d[1] || 0)); D.push([bit > son + 6e4 ? bit : Math.max(son, Date.now()), null]); return o;
}

/* ---------- defter: iki cihazda çizilen iki çözüm ---------- */
const DEFTER = { grup: [["box", "next", "done"], ["cozum", "cozumAt"]], alan: { reviews: { deger: true, tekil: true }, eskiCozum: { anahtar: x => x.img }, neden: { metin: " · " } } };
/** Kartta tek "son çözüm" olur; öbür cihazın yeni çizimi eskiCozum'a geçer, karttan düşmez */
function defterBirlestir(b, m, t, _, c) {
  if (b !== undefined) { if (esit(b, m)) return t; if (esit(b, t)) return m }
  const son = nesneler(b || {}, m, t, DEFTER, c), yeni = x => !(x.reviews || []).length;
  if (b === undefined && yeni(m) !== yeni(t)) Object.assign(son, sec(yeni(m) ? t : m, ["box", "next", "done", "created"])); // iki cihaz aynı soruyu taşıdı: tekrar edilmiş kart başa dönmez
  if (!son.cozum && !m.cozum && !t.cozum) return son;
  const E = (son.eskiCozum || []).filter(x => x.img !== son.cozum); for (const x of [t, m]) if (x.cozum && x.cozum !== b?.cozum && x.cozum !== son.cozum && !E.some(y => y.img === x.cozum)) E.push({ img: x.cozum, cizgi: x.cozum.replace(/^cz-/, "czs-"), at: x.cozumAt || "" });
  if (E.length || son.eskiCozum) son.eskiCozum = E; return son;
}

/* ---------- koleksiyon kuralları ---------- */
const TESTLER = { deger: true, kimlik: true };
const KURAL = {
  exams: { grup: [["kind", "series", "no", "name"]], alan: {
    scores: { anahtar: x => x.ders, oge: { grup: [["soru", "d", "y", "b", "kayitNet"]] } },
    mistakes: { yanlis: true, oge: { grup: [["ders", "grup"]], alan: { testler: TESTLER } } } } },
  log: { ozel: (b, m, t, _, c) => gunBirlestir(b, m, t, c) },
  plan: { alan: { blocks: { ozel: bloklariBirlestir } } },
  defter: { ozel: defterBirlestir },
  seans: { alan: { list: { anahtar: x => x.id, oge: { ozel: (b, m, t, _, c) => { const w = oturumSec(m, t, c); return b === undefined ? { ...(w === m ? t : m), ...w } : nesneler(b, m, t, { her: { dolu: true } }, c) } } } } }, // v2: günün oturumları
  "meta/v2": { ozel: v2Birlestir },
  "meta/config": { alan: {
    series: { anahtar: x => x.id }, topics: { her: { alan: { u: { ozel: (_, m, t) => damgaMax(m, t) } } } },
    pending: { deger: true, tekil: true }, reminders: { anahtar: x => x.id || x.at + "|" + x.text } } },
  "meta/space": { alan: { notes: { anahtar: x => x.id, oge: { grup: [["x", "y"]] } }, links: { deger: true, tekil: true }, pos: { her: { her: {} } } } },
};

/**
 * Bir belgenin üç halini birleştirir. Girdileri değiştirmez, yeni kopya döner.
 * @param o.kayip     verilirse (eşitleme), iki yanda da değişen metinlerin ikisi de tutulur ve eskisi bu diziye eklenir
 * @param o.benimYeni iki taraf aynı alanı değiştirdiyse bu cihaz mı kazansın (varsayılan evet)
 */
export function birlestir(coll, id, taban, benim, onlar, { benimYeni = true, kayip = null } = {}) {
  return klon(uc(taban ?? undefined, benim, onlar, KURAL[coll + "/" + id] || KURAL[coll] || {}, { benimYeni, kayip }));
}
