// CORPUS 2 — Fetih haritasının yerleşimi (saf). Tek kara parçası: her ders bitişik bir bölge, bölgeler birbirine değer.
// Bir altıgen yerini aldı mı bir daha oynamaz: yerler meta/v2.harita'da durur ("denemeId|sıra|k" → [q,r]). Yeni deneme kıyıya eklenir.
import { fetihAdet, testSayisi, konuAnahtari, ALTIGEN_YON } from "./core.js";
const K = (q, r) => q + "," + r, XY = (q, r) => [Math.sqrt(3) * (q + r / 2), 1.5 * r], S = k => k.split(",").map(Number);
// Her dersin merkezden denize uzanan bir dilimi vardır; kimse kimsenin önünü kapatamaz. [ders, beklenen pay]. Dilim genişliği ilk kurulumda bir kez hesaplanır ve "#" anahtarında saklanır.
const DILIM = [["Matematik", 30], ["Geometri", 11], ["Fizik", 13], ["Kimya", 9], ["Biyoloji", 9], ["Türkçe", 14], ["Tarih", 4], ["Coğrafya", 3], ["Felsefe", 3], ["Din Kültürü", 3]], ALAN = 26, ACIKLIK = 3;
const paylar = L => { const n = {}; for (const t of L) n[t.ders] = (n[t.ders] || 0) + 1; const T = L.length || 1, w = DILIM.map(([d, p]) => Math.max(.065, (.4 * p / 99) + .6 * (n[d] || 0) / T)), S = w.reduce((a, b) => a + b, 0); return w.map(x => Math.round(x / S * 1000)) };
let sahipK = "", sahipM = null;
/** Göz → o gözün sahibi ders. Dar dilimlerin merkeze yakın kopuk gözleri komşu derse verilir. */
function sahipler(W) {
  const k = W.join(); if (k === sahipK) return sahipM; const M = new Map(), T = W.reduce((a, b) => a + b, 0);
  for (let q = -ALAN; q <= ALAN; q++) for (let r = -ALAN; r <= ALAN; r++) { if (Math.abs(q + r) > ALAN) continue; const [x, y] = XY(q, r); let a = ((Math.atan2(y, x) / (2 * Math.PI) + 1.5) % 1) * T, i = 0; while (a >= W[i] && i < W.length - 1) a -= W[i++]; M.set(K(q, r), i) }
  for (let i = 0; i < W.length; i++) { const P = parcalar(new Set([...M].filter(x => x[1] === i).map(x => x[0]))); for (const p of P.slice(1)) for (const c of p) M.set(c, -1) }
  for (let tur = 0; tur < 40; tur++) { const D = []; for (const [c, i] of M) if (i < 0) { const s = {}; const [q, r] = S(c); for (const [a, b] of ALTIGEN_YON) { const n = M.get(K(q + a, r + b)); if (n >= 0) s[n] = (s[n] || 0) + 1 } const e = Object.entries(s).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]; if (e) D.push([c, +e[0]]) } if (!D.length) break; for (const [c, i] of D) M.set(c, i) }
  sahipK = k; return sahipM = new Map([...M].map(([c, i]) => [c, DILIM[i]?.[0]]));
}

/** Haritadaki altıgenler, tarih sırasıyla. [{id:"eid|mi|k", e, m, mi, k, ders, grup, konu:"TYT|Fizik|Optik", on}] — sayısı core.fetihOzeti ile aynıdır. */
export function altigenler(exams, cfg, kaynak = "hepsi") {
  return exams.filter(e => e.date && e.date >= (cfg.fetihStart || "") && (kaynak === "hepsi" || (kaynak === "brans") === (e.kind === "BRANS"))).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    .flatMap(e => e.mistakes.flatMap((m, mi) => Array.from({ length: fetihAdet(m, e, cfg) }, (_, k) => ({ id: `${e.id}|${mi}|${k}`, e, m, mi, k, ders: m.ders, grup: m.grup || m.konu || "", konu: konuAnahtari(e.kind === "AYT" ? "AYT" : "TYT", m.ders, m.grup), on: k < testSayisi(m) }))));
}

/**
 * Yerleri hesaplar. eski: kayıtlı yerler. L her zaman BÜTÜN altıgenler olmalı (kaynak "hepsi"); süzgeç yalnız çizimde uygulanır.
 * → {yer:{id:[q,r]}, degisti:bool}   degisti ise v2Yaz(d => ({harita: yer})) ile sakla.
 * Listeden çıkan altıgenin (Defter'e giden, "Bilmiyorum" olan) yeri boşalır ama hatırlanır; geri gelince aynı yere konur, yeri dolmuşsa kıyıya.
 */
export function yerlestir(L, eski = {}) {
  // Kopuk parça yeniden yerleşince bölge toparlanıyorsa sonuç alınır. Toparlanmıyorsa kimse oynamaz: yoksa çok büyük haritada parçalar her kayıtta yer değiştirir ve kayıt hiç durmaz
  let y = L.every(t => eski[t.id]) ? { yer: eski, gorunen: Object.fromEntries(L.map(t => [t.id, eski[t.id]])) } : null, n = y && new Set(L.map(t => K(...eski[t.id]))).size === L.length ? kopuk(L, y.gorunen) : Infinity;
  while (n > 0) { const z = yerles(L, y ? y.yer : eski), m = kopuk(L, z.gorunen); if (m >= n) break; y = z; n = m }
  y ||= yerles(L, eski); return { ...y, degisti: JSON.stringify(Object.entries(y.yer).sort()) !== JSON.stringify(Object.entries(eski).sort()) };
}
/** Bölgelerden kopmuş parça sayısı */
function kopuk(L, g) { const B = new Map(); for (const t of L) { if (!B.has(t.ders)) B.set(t.ders, new Set()); B.get(t.ders).add(K(...g[t.id])) } let n = 0; for (const h of B.values()) n += parcalar(h).length - 1; return n }
function yerles(L, eski) {
  const W = eski["#"] || paylar(L), sahip = sahipler(W), yer = {}, dolu = new Map(), bolge = new Map();
  const koy = (t, q, r) => { const k = K(q, r); yer[t.id] = [q, r]; dolu.set(k, t); if (!bolge.has(t.ders)) bolge.set(t.ders, { h: new Set(), x: 0, y: 0 }); const b = bolge.get(t.ders), [x, y] = XY(q, r); b.h.add(k); b.x += x; b.y += y };
  const kalan = L.filter(t => { const p = eski[t.id]; if (p && !dolu.has(K(...p))) { koy(t, ...p); return false } return true });
  // Boşalan yer yüzünden kopan parçalar kıyıdan yeniden yerleşir
  for (const [d, b] of bolge) { const P = parcalar(b.h); for (const p of P.slice(1)) for (const k of p) { const t = dolu.get(k), [x, y] = XY(...S(k)); dolu.delete(k); b.h.delete(k); b.x -= x; b.y -= y; delete yer[t.id]; kalan.push(t) } if (!b.h.size) bolge.delete(d) }
  // İlk kurulumda konular bitişik olsun: ders içinde konuya göre, dersler birlikte büyür
  const G = new Map(); for (const t of kalan) { if (!G.has(t.ders)) G.set(t.ders, new Map()); const k = G.get(t.ders); if (!k.has(t.konu)) k.set(t.konu, []); k.get(t.konu).push(t) }
  const D = [...G].map(([ders, k]) => ({ ders, L: [...k.values()].sort((a, b) => b.length - a.length || a[0].konu.localeCompare(b[0].konu, "tr")).flat(), i: 0 })).sort((a, b) => b.L.length - a.L.length || a.ders.localeCompare(b.ders, "tr"));
  const KM = new Map(), komsu = k => { let n = KM.get(k); if (!n) { const [q, r] = S(k); KM.set(k, n = ALTIGEN_YON.map(([a, b]) => K(q + a, r + b))) } return n };
  // Boş kıyı gözleri ve denize açık gözler her altıgende baştan hesaplanmaz, konan altıgenle güncellenir. Yoksa çok altıgende ilk kurulum ekranı dondurur
  const kenarKur = H => { const s = new Set(); for (const k of H) for (const n of komsu(k)) if (!dolu.has(n)) s.add(n); return s }, tumu = kenarKur(dolu.keys()); for (const b of bolge.values()) b.kenar = kenarKur(b.h);
  let acik = disari(dolu, 8), sinir = acik.a;
  const ekle = (t, k) => {
    const [q, r] = S(k); koy(t, q, r); const b = bolge.get(t.ders); b.kenar ||= new Set(); tumu.delete(k); for (const x of bolge.values()) x.kenar.delete(k); for (const n of komsu(k)) if (!dolu.has(n)) { tumu.add(n); b.kenar.add(n) }
    if (Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) > sinir - 2) { acik = disari(dolu, 8); sinir = acik.a; return }
    // Konan göz denizi ancak çevresindeki açık gözler birden çok parçaysa bölebilir
    if (!acik.delete(k)) return; const N = komsu(k).map(n => acik.has(n)); if (N.filter((v, i) => v && !N[(i + 5) % 6]).length > 1) { acik = disari(dolu, 8); sinir = acik.a }
  };
  // Kendi diliminde kıyıya değen yeri olmayan ders bekler; öbürleri büyüyünce sırası gelir
  const kiyi = d => { if (!dolu.size) return sahip.get("0,0") === d || !DILIM.some(x => x[0] === d); for (const n of bolge.get(d)?.kenar || tumu) if (sahip.get(n) === d) return true; return false };
  for (; ;) {
    const S_ = D.filter(x => x.i < x.L.length).sort((a, b) => (a.i + .5) / a.L.length - (b.i + .5) / b.L.length); if (!S_.length) break; const d_ = S_.find(x => kiyi(x.ders)) || S_[0], t = d_.L[d_.i++];
    const b = bolge.get(t.ders); if (!dolu.size) { ekle(t, "0,0"); continue } let en = null;
    // Bölge tümüyle sarılmışsa (çok ender) en yakın kıyıya konur
    for (const k of b?.kenar.size ? b.kenar : tumu) {
      const [q, r] = S(k), [x, y] = XY(q, r), u = Math.hypot(x, y); let p = u * u * .8; if (b) p += ((x - b.x / b.h.size) ** 2 + (y - b.y / b.h.size) ** 2) * .9;
      if (sahip.get(k) !== t.ders) p += 400; let bosKom = 0;
      for (const n of komsu(k)) { const z = dolu.get(n); if (!z) bosKom++; else if (z.konu === t.konu) p -= 9; else if (z.ders === t.ders) p -= 5; else p -= 2 } if (!bosKom) p -= 20; if (!acik.has(k)) p -= 25; // iç boşluk önce dolar
      if (en && p >= en[0]) continue;
      // Kimseyi kapatma: bu göze konunca her ders hâlâ denize çıkabilmeli
      if (sahip.get(k) !== t.ders && bogar(k, t.ders)) p += 1e5; if (!en || p < en[0] || (p === en[0] && k < en[1])) en = [p, k];
    }
    ekle(t, en[1]);
  }
  function bogar(k, ders) { for (const [d, b] of bolge) { if (d !== ders && !komsu(k).some(n => b.h.has(n))) continue; let n = 0; if (d === ders) for (const c of komsu(k)) if (acik.has(c) && !b.kenar.has(c)) n++; for (const c of b.kenar) { if (n >= ACIKLIK) break; if (c !== k && acik.has(c) && komsu(c).filter(z => z !== k && !dolu.has(z)).length >= 2) n++ } if (n < ACIKLIK) return true } return false }
  const hatirla = {}; for (const id in eski) if (!yer[id] && id !== "#") hatirla[id] = eski[id];
  const son = { "#": W, ...hatirla, ...yer }; return { yer: son, gorunen: yer };
}
/** Kümenin bitişik parçaları, büyükten küçüğe */
export function parcalar(H) { const g = new Set(), P = []; for (const h of H) { if (g.has(h)) continue; const p = [h]; g.add(h); for (let i = 0; i < p.length; i++) { const [q, r] = S(p[i]); for (const [a, b] of ALTIGEN_YON) { const n = K(q + a, r + b); if (H.has(n) && !g.has(n)) { g.add(n); p.push(n) } } } P.push(p) } return P.sort((a, b) => b.length - a.length) }
/** Dışarıya (denize) açık boş gözler. pay: karanın dışında bakılan halka sayısı; .a bakılan yarıçaptır */
function disari(dolu, pay = 2) { let a = 1; for (const k of dolu.keys()) { const [q, r] = S(k); a = Math.max(a, Math.abs(q), Math.abs(r), Math.abs(q + r)) } a += pay; const g = new Set([K(a, 0)]), y = [[a, 0]]; while (y.length) { const [q, r] = y.pop(); for (const [x, z] of ALTIGEN_YON) { const Q = q + x, R = r + z, k = K(Q, R); if (Math.max(Math.abs(Q), Math.abs(R), Math.abs(Q + R)) > a || g.has(k) || dolu.has(k)) continue; g.add(k); y.push([Q, R]) } } g.a = a; return g }
/** Göz → piksel (merkez). R: altıgen yarıçapı */
export const gozXY = (q, r, R) => { const [x, y] = XY(q, r); return [x * R, y * R] };
/** Piksel → göz */
export function xyGoz(x, y, R) { const q = (Math.sqrt(3) / 3 * x - y / 3) / R, r = 2 / 3 * y / R, s = -q - r; let a = Math.round(q), b = Math.round(r), c = Math.round(s); const A = Math.abs(a - q), B = Math.abs(b - r), C = Math.abs(c - s); if (A > B && A > C) a = -b - c; else if (B > C) b = -a - c; return [a, b] }
