// CORPUS 2 — üç yönlü, alan bilen birleştirme. Saf modül.
//   taban: iki tarafın ayrıldığı hal, benim: bu cihaz, onlar: sunucudaki yeni hal.
// Kural: tek tarafın değiştirdiği alan o tarafındır. İkisi de değiştirdiyse yeni olan kazanır.
// Listelerde ekleme kaybolmaz; "sildi" ile "düzenledi" çakışırsa düzenleme kazanır.
import { gunKur, toplamSureMi } from "./ajanda-metin.js";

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
function anahtarla(L, f) { const say = new Map(); return (L || []).map(x => { const k = String(f(x)), n = say.get(k) || 0; say.set(k, n + 1); return [n ? k + "#" + n : k, x] }) }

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
  for (const x of [...(t || []), ...(m || [])]) { const k = f(x), n = hedef.get(k); if (n > 0) { son.push(x); hedef.set(k, n - 1) } }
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
  b ||= []; m ||= []; t ||= [];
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
const iskelet = s => toplamSureMi(s) ? "=toplam" : s.toLocaleLowerCase("tr").replace(/\([^)]*\)/g, " ").replace(/[\d.,]+/g, "").replace(/\s+/g, " ").trim();
function satirlar(b, m, t, c) {
  const kb = anahtarla(b, x => x), km = anahtarla(m, x => x), kt = anahtarla(t, x => x), var_ = L => new Set(L.map(x => x[0]));
  let son = anahtarliListe(kb, km, kt, {}, c);
  const B = var_(kb), M = var_(km), T = var_(kt);
  const ekM = km.filter(([k]) => !B.has(k) && !T.has(k)), ekT = kt.filter(([k]) => !B.has(k) && !M.has(k));
  const giden = new Set(kb.filter(([k]) => !M.has(k) && !T.has(k)).map(([, x]) => iskelet(x)));
  // İkisi de aynı satırın sayısını değiştirdiyse (ör. toplam süre) yalnız yenisi kalır
  for (const [, x] of ekM) {
    const s = iskelet(x), y = ekT.find(([, z]) => iskelet(z) === s); if (!y || !(s === "=toplam" || giden.has(s))) continue;
    const at = c.benimYeni ? y[1] : x, i = son.indexOf(at); if (i >= 0) son.splice(i, 1);
  }
  const top = son.filter(toplamSureMi); if (top.length === 1) son = [...son.filter(x => !toplamSureMi(x)), top[0]];
  return son;
}
const GUN_ALAN = ["lines", "items", "min", "soruTop", "videoTop", "off", "note", "soruCalc", "dkCalc"];
const sec = (x, L) => Object.fromEntries(L.filter(k => x?.[k] !== undefined).map(k => [k, x[k]]));
function gunBirlestir(b, m, t, c) {
  const at = x => Object.fromEntries(Object.entries(x || {}).filter(([k]) => !GUN_ALAN.includes(k)));
  const disi = uc(at(b), at(m), at(t), {}, c), bg = sec(b, GUN_ALAN), mg = sec(m, GUN_ALAN), tg = sec(t, GUN_ALAN);
  if (esit(mg, tg) || esit(bg, mg)) return { ...disi, ...tg };
  if (esit(bg, tg)) return { ...disi, ...mg };
  if (!Array.isArray(mg.lines) || !Array.isArray(tg.lines)) return { ...disi, ...(c.benimYeni ? mg : tg) };
  const L = satirlar(bg.lines || [], mg.lines, tg.lines, c);
  if (esit(L, tg.lines)) return { ...disi, ...tg };
  if (esit(L, mg.lines)) return { ...disi, ...mg };
  const g = gunKur(disi.date, L); g.off ||= !!uc(bg.off, mg.off, tg.off, {}, c);
  return { ...disi, ...g };
}

/* ---------- genel birleştirme ---------- */
const damgaMax = (a, b) => (a || "") > (b || "") ? a : b;
function uc(b, m, t, kural, c) {
  if (esit(m, t)) return t;
  if (kural.ozel) return kural.ozel(b, m, t, kural, c);
  if (b !== undefined) { if (esit(b, m)) return t; if (esit(b, t)) return m }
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
    const v = k === "updatedAt" ? damgaMax(m[k], t[k]) : k === "updatedBy" ? (c.benimYeni ? m[k] ?? t[k] : t[k] ?? m[k]) : uc(b[k], m[k], t[k], kural.alan?.[k] || kural.her || {}, c);
    if (v !== undefined) son[k] = v;
  }
  return son;
}

/* ---------- koleksiyon kuralları ---------- */
const TESTLER = { deger: true, kimlik: true };
const KURAL = {
  exams: { grup: [["kind", "series", "no", "name"]], alan: {
    scores: { anahtar: x => x.ders, oge: { grup: [["soru", "d", "y", "b", "kayitNet"]] } },
    mistakes: { yanlis: true, oge: { grup: [["ders", "grup"]], alan: { testler: TESTLER } } } } },
  log: { ozel: (b, m, t, _, c) => gunBirlestir(b, m, t, c) },
  plan: { alan: { blocks: { anahtar: x => x.id || x.ders } } },
  defter: { grup: [["box", "next", "done"], ["cozum", "cozumAt"]], alan: { reviews: { deger: true, tekil: true } } },
  seans: { alan: { list: { anahtar: x => x.id } } }, // v2: günün oturumları
  "meta/config": { alan: {
    series: { anahtar: x => x.id }, topics: { her: { alan: { u: { ozel: (_, m, t) => damgaMax(m, t) } } } },
    pending: { deger: true, tekil: true }, reminders: { anahtar: x => x.id || x.at + "|" + x.text } } },
  "meta/space": { alan: { notes: { anahtar: x => x.id, oge: { grup: [["x", "y"]] } }, links: { deger: true, tekil: true }, pos: { her: { her: {} } } } },
};

/**
 * Bir belgenin üç halini birleştirir. Girdileri değiştirmez, yeni kopya döner.
 * @param o.benimYeni iki taraf aynı alanı değiştirdiyse bu cihaz mı kazansın (varsayılan evet)
 */
export function birlestir(coll, id, taban, benim, onlar, { benimYeni = true } = {}) {
  return klon(uc(taban ?? undefined, benim, onlar, KURAL[coll + "/" + id] || KURAL[coll] || {}, { benimYeni }));
}
