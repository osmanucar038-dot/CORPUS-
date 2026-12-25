// Fetih haritasının tuvali: kamera, dokunma, çizim, bölge adları. Kayıt bilmez, kayıt yazmaz; ne çizeceğini fetih.js verir.
// Birimler: dünya = altıgen yarıçapı 1. Ekran = dünya × R + (tx, ty), CSS pikseli.
import { yerel } from "../ortak.js"; import { dersKod, azHareket } from "../ui.js"; import { gozXY, xyGoz } from "../harita.js"; import { ALTIGEN_YON } from "../core.js";

const S3 = Math.sqrt(3), AP = S3 / 2, A = 60, EN = 2 * A + 1, goz = (q, r) => Math.abs(q) > A || Math.abs(r) > A ? -1 : (q + A) * EN + r + A;
const YON = ALTIGEN_YON.map((_, i) => [Math.cos(Math.PI / 3 * i), Math.sin(Math.PI / 3 * i)]), sinirla = (v, a, b) => Math.max(a, Math.min(b, v));
/** Dokunma sınırı: altıgen bundan darsa ilk dokunuş yakınlaştırır */
export const SECILIR = 44; const R_SEC = SECILIR / S3, R_COK = 120 / S3, R_SIG = 44, YAZI = '-apple-system,BlinkMacSystemFont,system-ui,sans-serif';

let cv = null, c = null, bak = null, olay = {}, W = 0, H = 0, D = 1, renk = {}, olcek = 1;
let T = [], G = new Int16Array(EN * EN), B = [], kutu = [0, 0, 1, 1], imzaT = null, yerIz = "", yerNo = 0;          // altıgenler, göz → sıra + 1, bölgeler
let suz = null, sec = -1, yol = null, fx = [];                                               // süzgeç (Set|null), seçili sıra, hazır çizim yolları, fetih canlandırması
let R = 20, tx = 0, ty = 0, sigik = true, ucus = null, hiz = null, kare = 0, kirli = false, sonKare = 0;
let sonL = null, ad = new Map(), adR = 0, durgun = true, kayT = 0;

/* ================= veri ================= */
/**
 * L: [{id, q, r, ders, konu, ad, on, saglam}] — bütün altıgenler. suzgec: parlak kalacak id'ler ya da null. secili: id | ""
 * Yeni fethedilen altıgen kısa bir kez canlanır. Aynı L nesnesi yeniden gelirse geometri kurulmaz.
 */
export function ver(L, { suzgec = null, secili = "" }) {
  if (L !== imzaT) {
    const eski = imzaT && new Map(T.map(t => [t.id, t.on])), yeni = !imzaT || T.length !== L.length; imzaT = L; G.fill(0);
    T = L.map(t => { const [x, y] = gozXY(t.q, t.r, 1); return { ...t, x, y, kod: dersKod(t.ders) } }); T.forEach((t, i) => { const g = goz(t.q, t.r); if (g >= 0) G[g] = i + 1 });
    for (const t of T) t.p = kose(t); const iz_ = T.map(t => t.q + "," + t.r + t.ders).join(";"); if (iz_ !== yerIz) { yerIz = iz_; yerNo++ } bolgeKur(); kutu = T.reduce((k, t) => [Math.min(k[0], t.x - AP), Math.min(k[1], t.y - 1), Math.max(k[2], t.x + AP), Math.max(k[3], t.y + 1)], [1e9, 1e9, -1e9, -1e9]);
    if (eski) { const f = T.filter(t => t.on && eski.get(t.id) === false); fx = f.length <= 6 ? f.map(t => ({ id: t.id, t0: performance.now(), v: 0 })) : [] } if (yeni) { ad.clear(); if (cv && sigik) sigdir(true) }
  }
  const degisti = suz !== suzgec || L !== sonL; sonL = L; suz = suzgec; sec = secili ? T.findIndex(t => t.id === secili) : -1; if (!degisti) return iste(); yol = null; if (cv && W) { olcuKur(); if (durgun && !ucus) adYerles() } iste();
}
const komsu = (t, i) => { const g = goz(t.q + ALTIGEN_YON[i][0], t.r + ALTIGEN_YON[i][1]); return g < 0 ? null : T[G[g] - 1] || null };
/** Köşeler: aynı konu arası ince, konu arası biraz, ders arası belirgin boşluk */
function kose(t) {
  const k = ALTIGEN_YON.map((_, i) => { const n = komsu(t, i); return AP - (!n ? .04 : n.ders !== t.ders ? .085 : n.konu !== t.konu ? .055 : .025) });
  return k.map((d, i) => { const j = (i + 1) % 6, [a, b] = YON[i], [e, f] = YON[j], z = a * f - e * b; return [t.x + (d * f - k[j] * b) / z, t.y + (a * k[j] - e * d) / z] });
}
function bolgeKur() {
  const M = new Map(); for (const t of T) { if (!M.has(t.ders)) M.set(t.ders, { ders: t.ders, kod: t.kod, L: [], kiyi: [], x: 0, y: 0 }); const b = M.get(t.ders); b.L.push(t); b.x += t.x; b.y += t.y; for (let i = 0; i < 6; i++) if (!komsu(t, i)) b.kiyi.push([t.x + YON[i][0] * AP, t.y + YON[i][1] * AP, i]) }
  B = [...M.values()]; for (const b of B) { b.x /= b.L.length; b.y /= b.L.length }
  // Aynı rengi paylaşan sosyal dersler önce yer seçer: adsız ayırt edilemezler. Sonra büyükten küçüğe.
  B.sort((a, b) => (b.kod === "sos") - (a.kod === "sos") || b.L.length - a.L.length);
}

/* ================= görüş alanı ================= */
/** Haritanın görünen kısmı: panel ve sekme çubuğu düşülür. engel: üstüne altıgen gelmeyecek kutular (sığdırınca) */
function alan() {
  const h = cv.parentNode, hr = h.getBoundingClientRect(), K = [...h.querySelectorAll("[data-engel]")].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== "hidden").map(e => { const k = e.getBoundingClientRect(); return [k.left - hr.left, k.top - hr.top, k.right - hr.left, k.bottom - hr.top] }), p = document.body.dataset.panel === "1" ? document.getElementById("c-yan") : null; let x = 14, y = 8, x1 = W - 14, y1 = H - Math.max(12, K.reduce((a, e) => Math.max(a, H - e[3]), 0));
  if (p) { const r = hr, u = p.offsetTop - r.top, s = p.offsetLeft; if (p.offsetHeight > innerHeight * .8) x1 = Math.min(x1, s - r.left - 8); else y1 = Math.min(y1, u - 8) }
  return { x, y, w: Math.max(40, x1 - x), h: Math.max(40, y1 - y), engel: p ? [] : K.map(e => [e[0] - 10, e[1] - 10, e[2] + 10, e[3] + 10]) };
}
const kesisir = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

/* ================= bölge adları ================= */
const KALK = .07; // fethedilen altıgen bu kadar yükselir
const puntoTam = () => (W < 350 ? 12 : W < 500 ? 13 : 14) * Math.min(1.35, olcek), PUNTO_AZ = 11;
/** Şu an yerleşen adların puntosu. Sığmayan yerde sıra: önce sayı düşer, sonra yazı küçülür, ad en son düşer */
let punto = 13;
function olcuKur() { for (const b of B) { const L = suz ? b.L.filter(t => suz.has(t.id)) : b.L; b.yok = !L.length; b.ad = b.ders; b.say = b.yok ? "" : `${L.filter(t => t.on).length}/${L.length}`; b.en = new Map(); b.sade = false } puntoYap(punto) }
/** Adın ve sayının eni */
const enler = (b, p) => { let e = b.en.get(p); if (!e) { c.font = `600 ${p}px ${YAZI}`; const w = c.measureText(b.ad).width; c.font = `500 ${p}px ${YAZI}`; b.en.set(p, e = [w, b.say ? c.measureText(b.say).width : 0]) } return e };
function puntoYap(p, sade = false) { punto = p; for (const b of B) { [b.w1, b.w2] = enler(b, p); b.sade = sade } }
/** Denenecek kutular: [en, boy, iki satır mı] */
const kutular = (b, s) => b.sade || !b.w2 ? [[b.w1, s, 0]] : [[b.w1 + 6 + b.w2, s, 0], [Math.max(b.w1, b.w2), s * 2 - 2, 1]];
/** Kutunun altında altıgen var mı (ekran pikseli, r: yarıçap) */
function karada(k, r, X, Y, pay = 3) { const a = Math.max(4, r * .6), x0 = k[0] - pay, x1 = k[2] + pay, y0 = k[1] - pay, y1 = k[3] + pay, nx = Math.ceil((x1 - x0) / a), ny = Math.ceil((y1 - y0) / a); for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const [q, z] = xyGoz(x0 + (x1 - x0) * i / nx - X, y0 + (y1 - y0) * j / ny - Y, r), g = goz(q, z); if (g >= 0 && G[g]) return true } return false }
/** Karanın küçük resmi: ad ararken binlerce kutu buna sorulur. Kutunun içi tek toplamla okunur. Aynı büyüklük bir kez çizilir */
const resimler = new Map(); function resim(r) {
  const an = yerNo + "|" + r; let z = resimler.get(an); if (z) return z; const a = Math.max(1, r / 24), x0 = kutu[0] * r - 2 * a, y0 = kutu[1] * r - 2 * a, en = Math.ceil((kutu[2] * r - x0) / a) + 3, boy = Math.ceil((kutu[3] * r - y0) / a) + 3, N = new Int32Array(en * boy);
  for (const t of T) { const x = (t.x * r - x0) / a, y = (t.y * r - y0) / a, h = r / a; for (let j = Math.max(0, Math.round(y - h)); j < y + h && j < boy - 1; j++) { const w = Math.min(AP * h, (h - Math.abs(j + .5 - y)) * S3); if (w > 0) N.fill(1, (j + 1) * en + 1 + Math.round(x - w), (j + 1) * en + 1 + Math.round(x + w)) } }
  for (let j = 1; j < boy; j++) for (let i = 1, s = 0, k = j * en + 1; i < en; i++, k++) { s += N[k]; N[k] = N[k - en] + s }
  if (resimler.size > 24) resimler.delete(resimler.keys().next().value); resimler.set(an, z = { a, x0, y0, en, boy, N }); return z;
}
const resimKutu = (z, x0, y0, x1, y1) => { const i0 = sinirla(Math.round((x0 - z.x0) / z.a), 0, z.en - 1), j0 = sinirla(Math.round((y0 - z.y0) / z.a), 0, z.boy - 1) * z.en, i1 = sinirla(Math.round((x1 - z.x0) / z.a), 0, z.en - 1), j1 = sinirla(Math.round((y1 - z.y0) / z.a), 0, z.boy - 1) * z.en; return z.N[j1 + i1] - z.N[j0 + i1] - z.N[j1 + i0] + z.N[j0 + i0] > 0 };
const resimNokta = (z, x, y) => { const i = Math.floor((x - z.x0) / z.a) + 1, j = Math.floor((y - z.y0) / z.a) + 1; if (i < 1 || j < 1 || i >= z.en || j >= z.boy) return false; const k = j * z.en + i, N = z.N; return N[k] - N[k - 1] - N[k - z.en] + N[k - z.en - 1] > 0 };
/** yaziKarada'nın arama sırasındaki hızlısı: açıkça karada olan kutu resimden elenir, kalanına tam bakılır */
const yaziResimde = (z, k, r, X, Y) => resimKutu(z, k[0] - X + 1, k[1] - Y + 3, k[2] - X - 1, k[3] - Y + KALK * r - 2) || yaziKarada(k, r, X, Y);
/** Yazı altıgene değiyor mu. Satır kutusunun üst ve alt payı boştur, sayılmaz */
const yaziKarada = (k, r, X, Y) => karada([k[0], k[1] + 2, k[2], k[3] - 1 + KALK * r], r, X, Y, 1);
/** Kılavuz çizgisi [x, y, x, y, …] → düz parçalar */
const parca = b => { const L = []; if (b) for (let i = 2; i < b.length; i += 2) L.push([b[i - 2], b[i - 1], b[i], b[i + 1]]); return L };
const kutuAl = (a, r, X, Y) => { const x = a.x * r + X + a.ox, y = a.y * r + Y + a.oy; return [x, y, x + a.w, y + a.h] };
/** Her bölgeye kıyısında, denizde bir yer arar. eski: korunacak yerler. Sayısıyla sığmayan yalnız adıyla denenir. → Map(ders → yer), sığmayan yer almaz */
function yerAra(r, X, Y, sinir, engel, eski, once) {
  const M = new Map(), dolu = [...engel], s = Math.round(punto * 1.3), kara = resim(r), ic = k => k[0] >= sinir[0] && k[1] >= sinir[1] && k[2] <= sinir[2] && k[3] <= sinir[3], uygun = k => ic(k) && !dolu.some(d => kesisir(k, d)) && !yaziResimde(kara, k, r, X, Y);
  const al = (b, a) => { M.set(b.ders, a); const k = kutuAl(a, r, X, Y); dolu.push([k[0] - 6, k[1] - 3, k[2] + 6, k[3] + 3]); for (const [e, f, g, h] of parca(a.bag)) { const X0 = a.x * r + X, Y0 = a.y * r + Y, n = Math.ceil(Math.hypot(g - e, h - f) / 6); for (let i = 0; i <= n; i++) { const x = X0 + e + (g - e) * i / n, y = Y0 + f + (h - f) * i / n; dolu.push([x - 3, y - 3, x + 3, y + 3]) } } };
  if (eski) for (const b of B) { const a = eski.get(b.ders); if (a && a.w && uygun(kutuAl(a, r, X, Y))) al(b, a) }
  for (const sayisiz of [false, true]) for (const K of [B.filter(b => b.kod === "sos"), once || [], B.filter(b => b.kod !== "sos")]) for (const f of [b => bitisikAra(b, r, X, Y, s, sinir, uygun), b => bagAra(b, r, X, Y, s, sinir, uygun, dolu)]) for (const b of K) if (!M.has(b.ders) && !(sayisiz && (b.sade || !b.w2))) { const once = b.sade; b.sade ||= sayisiz; const a = f(b); b.sade = once; if (a) al(b, a) }
  return M;
}
/** Kıyıya bitişik en iyi yer. topla verilirse en iyisini seçmez, bütün uygun yerleri toplar */
function bitisikAra(b, r, X, Y, s, sinir, uygun, topla) {
  let en = null; const boy = kutular(b, s), ortak = { p: punto, sade: b.sade };
  for (const [x, y, i] of b.kiyi) {
    const kx = x * r + X, ky = y * r + Y; if (kx < sinir[0] - 60 || kx > sinir[2] + 60 || ky < sinir[1] - 60 || ky > sinir[3] + 60) continue; const [cx, cy] = YON[i], px = 7;
    for (const [w, h, iki] of boy) {
      const yerler = Math.abs(cx) > .9 ? [0, -.5, .5].map(f => [cx > 0 ? px : -px - w, -h / 2 + f * h]) : [0, .3, .6].map(f => [cx > 0 ? cx * px - f * w : cx * px - w + f * w, cy > 0 ? cy * px : cy * px - h]).concat([[cx > 0 ? px : -px - w, -h / 2]]);
      for (const [ox, oy] of yerler) {
        const a = { x, y, ox, oy, w, h, iki, ...ortak }, k = kutuAl(a, r, X, Y); let q = Math.hypot((k[0] + k[2]) / 2 - b.x * r - X, (k[1] + k[3]) / 2 - b.y * r - Y) / r + iki * 1.1; if (en && !topla && q - 2 >= en.q) continue; if (!uygun(k)) continue;
        // Yanındaki kıyı kimin? Başka dersin kıyısına, hele aynı renge yakın durmasın
        const u = r * .75 + 4, mx = (k[0] + k[2]) / 2, my = (k[1] + k[3]) / 2; for (const [ax, ay] of [[k[0] - u, my], [k[2] + u, my], [k[0], k[1] - u], [mx, k[1] - u], [k[2], k[1] - u], [k[0], k[3] + u], [mx, k[3] + u], [k[2], k[3] + u]]) { const [gq, gr] = xyGoz(ax - X, ay - Y, r), g = goz(gq, gr), n = g < 0 ? null : T[G[g] - 1]; if (n) q += n.ders === b.ders ? -.45 : n.kod === b.kod ? 2.4 : .9 }
        if (topla) topla(q * 6, a, k); else if (!en || q < en.q) en = { q, a };
      }
    }
  }
  return en?.a;
}
const KISA = [14, 22, 32, 44, 58, 74, 92, 112], UZUN = [...KISA, 134, 160, 190];
/** Kıyıya sığmayan ad biraz açıkta durur, ince bir çizgiyle bölgesine bağlanır. Çizgi altıgenin ve başka adın üstünden geçmez */
function bagAra(b, r, X, Y, s, sinir, uygun, dolu, topla, dirsek) {
  let en = null; const boy = kutular(b, s), ortak = { p: punto, sade: b.sade }, kara = resim(r);
  const bos = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, u = x - X, v = y - Y; if (resimNokta(kara, u, v) || dolu.some(d => x > d[0] && x < d[2] && y > d[1] && y < d[3])) return false } return true };
  for (const [x, y, i] of b.kiyi) {
    const kx = x * r + X, ky = y * r + Y; if (kx < sinir[0] || kx > sinir[2] || ky < sinir[1] || ky > sinir[3]) continue;
    for (const aci of [0, -.35, .35, -.7, .7, -1.05, 1.05]) {
      const t = Math.PI / 3 * i + aci, cx = Math.cos(t), cy = Math.sin(t);
      for (const L of topla ? UZUN : KISA) {
        if (en && L >= en.q) break; const ux = cx * L, uy = cy * L; if (!bos(kx + cx * 4, ky + cy * 4, kx + ux, ky + uy)) break;
        for (const [w, h, iki] of boy) for (const [ox, oy] of [[cx > 0 ? ux + 4 : ux - 4 - w, uy - (iki ? s / 2 : h / 2)], ...(Math.abs(cy) > .5 ? [[ux - w / 2, cy > 0 ? uy + 2 : uy - 2 - h]] : [])]) {
          const q = L + iki * 6 + Math.abs(aci) * 4, a = { x, y, ox, oy, w, h, iki, ...ortak, bag: [cx * 2, cy * 2, ux, uy] }; const k = kutuAl(a, r, X, Y); if (topla) { if (topla.gerek(18 + q * .5, a, k) && uygun(k)) topla(18 + q * .5, a, k) } else if ((!en || q < en.q) && uygun(k)) en = { q, a };
        }
        // Dar koydan çıkan çizgi bir kez kırılır
        if (dirsek && L <= 134 && Math.abs(aci) < .8) for (const yon of [-1.57, 1.57, -.79, .79]) { const u = t + yon, dx = Math.cos(u), dy = Math.sin(u); for (const L2 of [14, 28, 44, 62, 82, 104]) { const ex = ux + dx * L2, ey = uy + dy * L2; if (![0, -5, 5].every(n => bos(kx + ux + dx * 5 - dy * n, ky + uy + dy * 5 + dx * n, kx + ex - dy * n, ky + ey + dx * n))) break; for (const [w, h, iki] of boy) for (const [ox, oy] of [[dx > 0 ? ex + 4 : ex - 4 - w, ey - (iki ? s / 2 : h / 2)], ...(Math.abs(dy) > .5 ? [[ex - w / 2, dy > 0 ? ey + 2 : ey - 2 - h]] : [])]) { const q = 40 + (L + L2 + iki * 6) * .5, a = { x, y, ox, oy, w, h, iki, ...ortak, bag: [cx * 2, cy * 2, ux, uy, ex, ey] }, k = kutuAl(a, r, X, Y); if (topla.gerek(q, a, k) && uygun(k)) topla(q, a, k) } } }
      }
    }
  }
  return en?.a;
}
/*
 * Dört sosyal ders aynı kahverengi: adları birlikte yerleşir, sırayla değil. Sırayla yerleşince birinin çizgisi ötekinin tek yolunu kapatıyordu.
 * birlikteAday: verilen büyüklükte her dersin olası yerleri (kara sabitken bir kez). dirsek: çizgisi kırılabilecek dersler. birlikteSec: birbirine değmeyen en iyi takım.
 */
const SOS = () => B.filter(b => b.kod === "sos" && b.kiyi.length);
function birlikteAday(r, K, dirsek = []) {
  const s = Math.round(punto * 1.3), sinir = [-1e9, -1e9, 1e9, 1e9], kara = resim(r), uygun = k => !yaziResimde(kara, k, r, 0, 0);
  return K.map(b => {
    const M = new Map(), goz = (a, k) => ((Math.round(k[0] / 14) + 1e3) * 4e3 + Math.round(k[1] / 10) + 2e3) * 2 + a.iki, topla = (q, a, k) => { if (topla.gerek(q, a, k)) { const c = parca(a.bag?.map((v, i) => v + (i % 2 ? a.y : a.x) * r)), dis = [k[0] - 6, k[1] - 6, k[2] + 6, k[3] + 6]; for (const e of c) for (const i of [0, 2]) { dis[0] = Math.min(dis[0], e[i] - 6); dis[1] = Math.min(dis[1], e[i + 1] - 6); dis[2] = Math.max(dis[2], e[i] + 6); dis[3] = Math.max(dis[3], e[i + 1] + 6) } M.set(goz(a, k), { q, a, k, c, p: [k[0] - 6, k[1] - 3, k[2] + 6, k[3] + 3], dis }) } }; topla.gerek = (q, a, k) => !(M.get(goz(a, k))?.q <= q);
    bitisikAra(b, r, 0, 0, s, sinir, uygun, topla); bagAra(b, r, 0, 0, s, sinir, uygun, [], topla, dirsek.includes(b.ders)); return { ders: b.ders, L: [...M.values()].sort((a, b) => a.q - b.q) };
  });
}
const cizgiKutu = (c, k) => { let a = 0, b = 1; for (const [p, d, u, v] of [[c[0], c[2] - c[0], k[0], k[2]], [c[1], c[3] - c[1], k[1], k[3]]]) { if (Math.abs(d) < 1e-6) { if (p < u || p > v) return false; continue } const s = (u - p) / d, t = (v - p) / d; a = Math.max(a, Math.min(s, t)); b = Math.min(b, Math.max(s, t)) } return a <= b };
const yan_ = (a, b, x, y) => (a[2] - a[0]) * (y - a[1]) - (a[3] - a[1]) * (x - a[0]), uzak_ = (x, y, a) => { const u = a[2] - a[0], v = a[3] - a[1], t = sinirla(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1), 0, 1); return Math.hypot(x - a[0] - u * t, y - a[1] - v * t) },
  /** İki çizgi kesişiyor ya da 5 pikselden yakın */
  cizgiler = (a, b) => Math.min(uzak_(a[0], a[1], b), uzak_(a[2], a[3], b), uzak_(b[0], b[1], a), uzak_(b[2], b[3], a)) < 5 || yan_(a, b, b[0], b[1]) * yan_(a, b, b[2], b[3]) <= 0 && yan_(b, a, a[0], a[1]) * yan_(b, a, a[2], a[3]) <= 0;
const carpar = (a, b) => kesisir(a.dis, b.dis) && (kesisir(a.k, b.p) || a.c.some(c => cizgiKutu(c, b.p) || b.c.some(e => cizgiler(c, e))) || b.c.some(c => cizgiKutu(c, a.p)));
/** hepsi: takımın hepsi birden sığmıyorsa boşuna arama, null dön */
function birlikteSec(A, X, Y, sinir, engel, hepsi) {
  const S = [sinir[0] - X, sinir[1] - Y, sinir[2] - X, sinir[3] - Y], E = engel.map(e => [e[0] - X, e[1] - Y, e[2] - X, e[3] - Y]), en = { q: hepsi ? 1000 : 1e9, L: [] }; let is = 0;
  const K = A.map(({ ders, L }) => ({ ders, L: L.filter(({ k, c }) => k[0] >= S[0] && k[1] >= S[1] && k[2] <= S[2] && k[3] <= S[3] && !E.some(e => kesisir(k, e) || c.some(c => cizgiKutu(c, e)))) }));
  // Önce en az yeri kalan ad. Her yerleşen ad ötekilerin yerlerini eler; böylece çıkmaz sokak hemen görülür
  const ara = (K, q, yol) => {
    if (!K.length) { if (q < en.q) { en.q = q; en.L = yol } return } if (is > 2e5 || q + K.reduce((a, x) => a + (x.L[0]?.q ?? 1000), 0) >= en.q) return; const x = K.reduce((a, b) => b.L.length < a.L.length ? b : a), D = K.filter(k => k !== x), alt = D.reduce((a, x) => a + (x.L[0]?.q ?? 1000), q);
    for (const z of x.L) { if (alt + z.q >= en.q || is > 2e5) break; ara(D.map(k => { is += k.L.length; return { ders: k.ders, L: k.L.filter(y => !carpar(y, z)) } }), q + z.q, [...yol, [x.ders, z]]) } ara(D, q + 1000, yol);
  };
  ara(K, 0, []); return hepsi && !en.L.length ? null : new Map(en.L.map(([d, z]) => [d, { ...z.a }]));
}
const sosYok = (M, sayisiz) => B.filter(b => b.kod === "sos" && b.kiyi.length && (!M.has(b.ders) || sayisiz && M.get(b.ders).sade)).map(b => b.ders), sosSay = M => B.reduce((n, b) => n + (b.kod === "sos" && M.has(b.ders)), 0);
/** Durunca adlar yeniden yerleşir; yeri hâlâ uygun olan yerinden oynamaz */
function adYerles() {
  const a = alan(), S = [a.x - 8, a.y - 4, a.x + a.w + 8, a.y + a.h + 8], tam = sigik && sigOn?.R === R && sigOn.tx === tx && sigOn.ty === ty;
  if (tam) puntoYap(sigOn.p); else puntoYap(sigik && [...ad.values()][0]?.p || puntoTam()); const eski = new Map([...ad].filter(([, y]) => !y.cik && y.p === punto)); let M = yerAra(R, tx, ty, S, a.engel, eski);
  if (tam && adPuan(sigOn.M) > adPuan(M)) M = new Map([...sigOn.M].map(([d, y]) => [d, { ...y }]));
  else if (B.some(b => b.kod === "sos" && !M.has(b.ders) && b.kiyi.some(([x, y]) => x * R + tx > S[0] && x * R + tx < S[2] && y * R + ty > S[1] && y * R + ty < S[3]))) { let Z = birlikteSec(birlikteAday(R, SOS()), tx, ty, S, a.engel); if (sosYok(Z).length) Z = birlikteSec(birlikteAday(R, SOS(), sosYok(Z)), tx, ty, S, a.engel); if (Z.size > sosSay(M)) M = yerAra(R, tx, ty, S, a.engel, new Map([...[...eski].filter(([d]) => dersKod(d) !== "sos"), ...Z])) }
  for (const [d, y] of ad) { const n = M.get(d); if (!n) y.cik = true; else if (n !== y) { n.al = y.cik ? 0 : n.x === y.x && n.y === y.y && n.ox === y.ox && n.oy === y.oy ? y.al : 0; ad.set(d, n) } else y.cik = false } for (const [d, n] of M) if (!ad.has(d)) { n.al = 0; ad.set(d, n) }
}

/* ================= kamera ================= */
let sigOn = null; const sigler = new Map(); // son sığdırmalar: test işaretlemek, bildirim ya da dönüş aynı hesabı baştan yaptırmaz
/** Görünen adların değeri: ad her şeyden önce gelir, sonra sayısı. Denize hiç değmeyen bölge adsızdır, aranmaz */
const adPuan = M => B.reduce((s, b) => s + (!b.kiyi.length ? 0 : M.has(b.ders) ? (M.get(b.ders).sade ? -.4 : 0) : b.kod === "sos" ? -12 : -10), 0);
/** Bütün ülke, bütün adlar ve düğmelere pay. Adlar sığmazsa sırayla: kara biraz küçülür, sayılar düşer, yazı küçülür. Bir bölge ancak hiçbiri yetmezse adsız kalır */
function sigHesap() {
  const a = alan(), p0 = puntoTam(), an = [W, H, a.x, a.y, a.w, a.h, a.engel.map(e => e.map(Math.round)).join(), p0, yerNo, B.map(b => Math.round((enler(b, p0)[0] + enler(b, p0)[1]) / 4)).join()].join("|"); if (sigler.has(an)) return sigOn = sigler.get(an);
  const onceki = punto, [x0, y0, x1, y1] = kutu, gw = x1 - x0, gh = y1 - y0, enR = Math.min(R_SIG, a.w / gw, a.h / gh), sinir = [a.x - 8, a.y - 4, a.x + a.w + 8, a.y + a.h + 6], boyut = n => enR * .965 ** n; let en = null;
  /** Bu büyüklükte karanın düğmelere değmeden durabileceği yerler: [x, y, ortadan kayma] */
  const yerler = r => { const bx = (a.w - gw * r) / 2, by = (a.h - gh * r) / 2; return [[0, 0], [0, -.5], [0, -1], [.6, 0], [-.6, 0], [.6, -.6], [-.6, -.6], [.6, .6], [-.6, .6]].map(([u, v]) => [a.x + bx + u * bx - x0 * r, a.y + by + v * by - y0 * r, Math.abs(u) + Math.abs(v)]).filter(([X, Y]) => !a.engel.some(e => T.some(t => { const px = t.x * r + X, py = t.y * r + Y; return px + AP * r > e[0] && px - AP * r < e[2] && py + r > e[1] && py - r < e[3] }))) };
  const ceza = (n, kay) => -(p0 - punto) * .1 - n * .22 - kay * .1, eksik = () => B.some(b => b.kiyi.length && !en?.M.has(b.ders)), yaz = (M, n, r, [X, Y, kay]) => { const q = adPuan(M) + ceza(n, kay); if (!en || q > en.q) en = { q, p: punto, R: r, tx: X, ty: Y, M } };
  puntoYap(p0); const tam = () => en && B.every(b => !b.kiyi.length || en.M.get(b.ders)?.sade === false);
  for (const n of [0, 1, 2, 4, 6, 8]) { if (en && ceza(n, 0) <= en.q) break; const r = boyut(n); for (const y of yerler(r)) {
    if (en && ceza(n, y[2]) <= en.q) continue; const M = yerAra(r, y[0], y[1], sinir, a.engel); yaz(M, n, r, y);
    const yok = B.filter(b => b.kod !== "sos" && b.kiyi.length && M.get(b.ders)?.sade !== false); if (yok.length) yaz(yerAra(r, y[0], y[1], sinir, a.engel, null, yok), n, r, y); if (tam()) break } if (tam()) break }
  // Sosyal bir ad açıktaysa dördü birlikte aranır, yine olmazsa kırık çizgiyle
  if (!B.some(b => b.kod !== "sos" && b.kiyi.length && !en?.M.has(b.ders))) for (const dirsek of [0, 1]) { const yok = sosYok(en?.M || new Map(), !dirsek); if (!yok.length) break; let son = 9; for (let n = 0; n < 9 && n <= son; n += 2) { if (en && ceza(n, 0) <= en.q) break; const r = boyut(n), A = birlikteAday(r, SOS(), dirsek ? yok : []); for (const y of yerler(r)) {
    if (en && ceza(n, y[2]) <= en.q) continue; const Z = birlikteSec(A, y[0], y[1], sinir, a.engel, !dirsek); if (Z && !(en && ceza(n, y[2]) - (A.length - Z.size) * .4 <= en.q)) yaz(yerAra(r, y[0], y[1], sinir, a.engel, Z), n, r, y) } if (son === 9 && en && !sosYok(en.M, true).length) son = n + 2 } }
  // Hâlâ adsız bölge varsa bütün adlar birlikte ve sayısız, gerekirse daha küçük yazıyla aranır
  for (const p of eksik() ? [...new Set([p0, .8 * p0, .65 * p0, 0].map(p => Math.max(PUNTO_AZ, p)))] : []) { if (!eksik()) break; puntoYap(p, true); for (const n of p > PUNTO_AZ ? [0, 3, 6, 9] : [0, 3, 6, 9, 13]) { const r = boyut(n), A = birlikteAday(r, B.filter(b => b.kiyi.length), p > PUNTO_AZ ? [] : sosYok(en?.M || new Map())); for (const y of yerler(r)) { const Z = birlikteSec(A, y[0], y[1], sinir, a.engel); yaz(Z, n, r, y); if (!eksik()) break } if (!eksik()) break } }
  if (!en) { const r = enR * .8; en = { p: p0, R: r, tx: a.x + a.w / 2 - (x0 + x1) / 2 * r, ty: a.y + a.h / 2 - (y0 + y1) / 2 * r, M: new Map() } }
  // Düşen sayılar, yer kaldıysa geri gelir
  puntoYap(en.p); for (const b of B) if (en.M.get(b.ders)?.sade) { const M = yerAra(en.R, en.tx, en.ty, sinir, a.engel, new Map([...en.M].filter(([d]) => d !== b.ders))); if (adPuan(M) > adPuan(en.M)) en.M = M }
  puntoYap(onceki); if (sigler.size > 7) sigler.delete(sigler.keys().next().value); sigler.set(an, sigOn = en); return en;
}
export function sigdir(hemen) { if (!T.length || !cv) return; olcuKur(); const s = sigHesap(); sigik = true; uc({ R: s.R, tx: s.tx, ty: s.ty }, hemen); if (!ucus) puntoYap(s.p), ad = new Map([...s.M].map(([d, y]) => [d, { ...y, al: ad.get(d)?.al ?? 1 }])) }
const enAz = () => sigHesap().R;
/** Karanın merkezi görüşün dışına kaçmaz */
function sinirKoy(k = { R, tx, ty }) { const a = alan(), p = Math.min(a.w, a.h) * .3; k.tx = sinirla(k.tx, a.x + p - kutu[2] * k.R, a.x + a.w - p - kutu[0] * k.R); k.ty = sinirla(k.ty, a.y + p - kutu[3] * k.R, a.y + a.h - p - kutu[1] * k.R); return k }
function uc(h, hemen, sure = 360) { hiz = null; if (hemen || azHareket()) { R = h.R; tx = h.tx; ty = h.ty; ucus = null; durdu() } else { ucus = { a: { R, tx, ty }, b: h, t0: performance.now(), sure }; durgun = false } iste() }
const merkezle = (x, y, r) => { const a = alan(); return sinirKoy({ R: r, tx: a.x + a.w / 2 - x * r, ty: a.y + a.h / 2 - y * r }) };
export function yakin(f, X, Y, hemen) {
  const a = alan(), h = ucus?.b || { R, tx, ty }, r = sinirla(h.R * f, enAz(), R_COK); if (X == null) { const s = T[sec]; X = a.x + a.w / 2; Y = a.y + a.h / 2; if (s) { const sx = s.x * h.R + h.tx, sy = s.y * h.R + h.ty; if (sx > a.x && sx < a.x + a.w && sy > a.y && sy < a.y + a.h) { X = sx; Y = sy } } }
  if (r <= enAz() * 1.02 && f < 1) return sigdir(hemen); if (Math.abs(r - h.R) < .1) return; sigik = false; uc(sinirKoy({ R: r, tx: X - (X - h.tx) * r / h.R, ty: Y - (Y - h.ty) * r / h.R }), hemen, 260);
}
const R_YAKIN = () => W < 500 ? 46 : 52;
/** Altıgene gider; büyük ve görünürse kıpırdamaz. zorla: ilk dokunuş yakınlaşması */
export function odakla(id, { hemen = false, zorla = false } = {}) {
  const t = T.find(t => t.id === id); if (!t || !cv) return; const a = alan(), h = ucus?.b || { R, tx, ty }, x = t.x * h.R + h.tx, y = t.y * h.R + h.ty, p = h.R * 1.15, ic = x - p > a.x && x + p < a.x + a.w && y - p > a.y && y + p < a.y + a.h;
  if (!zorla && ic && h.R >= R_SEC) return; sigik = false; uc(merkezle(t.x, t.y, Math.max(h.R >= R_SEC ? h.R : 0, zorla || h.R < R_SEC ? R_YAKIN() : 0)), hemen);
}
export function bolgeye(ders) { const b = B.find(b => b.ders === ders); if (!b) return; const a = alan(), k = b.L.reduce((k, t) => [Math.min(k[0], t.x - 1.6), Math.min(k[1], t.y - 1.6), Math.max(k[2], t.x + 1.6), Math.max(k[3], t.y + 1.6)], [1e9, 1e9, -1e9, -1e9]); sigik = false; uc(merkezle((k[0] + k[2]) / 2, (k[1] + k[3]) / 2, sinirla(Math.min(a.w / (k[2] - k[0]), a.h / (k[3] - k[1])), enAz(), R_YAKIN()))) }
/** + ve − düğmelerinin sınırda olup olmadığı */
export const uclar = () => ({ yakin: R >= R_COK - .2, uzak: sigik });
let orta = null;
/** Panel kapandı: panelin üstündeki dar alanın ortası, geniş alanın ortasına gelir */
export function panelKapandi(o) { if (!cv || !o) return; const r = ucus?.b.R || R; if (sigik || r < enAz() * 1.08) return sigdir(); uc(merkezle(...o, r)) }
export const ortasi = () => orta;
let alanIz = "";
function durdu() { durgun = true; const a = alan(); alanIz = alanImza(); orta = [(a.x + a.w / 2 - tx) / R, (a.y + a.h / 2 - ty) / R]; adR = R; adYerles(); olay.durdu?.(); clearTimeout(kayT); kayT = setTimeout(sakla_, 200) }
function sakla_() { if (!cv || !W) return; const a = alan(); yerel.koy("harita-kam", { R: +R.toFixed(2), x: +((a.x + a.w / 2 - tx) / R).toFixed(3), y: +((a.y + a.h / 2 - ty) / R).toFixed(3), sigik }) }
/** Yön tuşu: seçiliden o yöndeki en yakın altıgen; seçili yoksa ortadaki */
export function yonde(dx, dy) { const s = T[sec]; if (!s) { const a = alan(), X = (a.x + a.w / 2 - tx) / R, Y = (a.y + a.h / 2 - ty) / R; return [...T].sort((a, b) => Math.hypot(a.x - X, a.y - Y) - Math.hypot(b.x - X, b.y - Y))[0]?.id } let en = null, p = 1e9; for (const t of T) { const x = t.x - s.x, y = t.y - s.y, i = x * dx + y * dy, yan = Math.abs(x * dy - y * dx); if (i < .5 || yan > i * 1.3) continue; const z = i + yan * 1.4; if (z < p) { p = z; en = t } } return en?.id }

/* ================= altıgenin içindeki konu adı ================= */
const UNLU = /[aeıioöuüâîûAEIİOÖUÜ]/;
/** Türkçe hece sınırları: ünsüz + ünlü çiftinden önce bölünür */
const heceler = w => { const H = []; let b = 0; for (let i = 2; i < w.length - 1; i++) if (!UNLU.test(w[i]) && UNLU.test(w[i + 1]) && UNLU.test(w.slice(b, i)) && i - b >= 2 && w.length - i >= 2) { H.push(w.slice(b, i)); b = i } H.push(w.slice(b)); return H };
const sig = new Map();
/** → {s: punto, L: [satır]} | null. En büyük punto, önce bölmeden, sonra heceden; olmazsa üç noktayla */
function adSigdir(metin, r, ust) {
  const an = metin + "|" + Math.round(r * 2) + "|" + olcek + ust; if (sig.has(an)) return sig.get(an); if (sig.size > 800) sig.clear(); const K = metin.split(/\s+/).filter(Boolean), min = Math.round(11 * Math.min(1.35, olcek)), cok = Math.max(min, Math.min(16 * Math.min(1.35, olcek), r * .3)); let son = null;
  const dene = (s, n, bol, kes) => {
    c.font = `600 ${s}px ${YAZI}`; const lh = s * 1.16, en = i => { const y = Math.max(Math.abs((i - n / 2) * lh + ust * r), Math.abs((i + 1 - n / 2) * lh + ust * r)); return 2 * Math.min(AP * r, (r - y) * S3) - r * .24 }, g = x => c.measureText(x).width, L = []; let sat = "", Q = [...K];
    while (Q.length) { const w = Q.shift(), a = sat ? sat + " " + w : w, e = en(L.length); if (L.length >= n) return null; if (g(a) <= e) { sat = a; continue } if (bol) { const h = heceler(w); let k = h.length - 1; for (; k > 0; k--) if (g((sat ? sat + " " : "") + h.slice(0, k).join("") + "-") <= e) break; if (k > 0) { L.push((sat ? sat + " " : "") + h.slice(0, k).join("") + "-"); sat = ""; Q.unshift(h.slice(k).join("")); continue } } if (kes && L.length === n - 1) { let z = a; while (z.length > 1 && g(z + "…") > e) z = z.slice(0, -1).trimEnd(); return { s, L: [...L, z + "…"] } } if (!sat) return null; L.push(sat); sat = ""; Q.unshift(w) }
    if (sat) L.push(sat); return L.length === n ? { s, L } : null;
  };
  for (let s = Math.floor(cok); s >= min && !son; s--) for (let n = 1; n <= 4 && !son; n++) son = dene(s, n, false); for (let s = Math.min(14, Math.floor(cok)); s >= min && !son; s--) for (let n = 2; n <= 4 && !son; n++) son = dene(s, n, true);
  if (!son && r >= 40) { for (const n of [4, 3, 2]) son ||= dene(min, n, true, true); if (!son) { c.font = `600 ${min}px ${YAZI}`; const e = 2 * AP * r - r * .24; let z = metin; while (z.length > 1 && c.measureText(z + "…").width > e) z = z.slice(0, -1).trimEnd(); son = { s: min, L: [z + "…"] } } } sig.set(an, son); return son;
}

/** Adların göründüğü en küçük yarıçap: konuların onda dokuzu kısalmadan sığınca, en geç 70 px altıgende. Yarısı adsız harita olmaz */
let adE = null; function adEsik() { if (adE?.T === T && adE.o === olcek) return adE.r; const K = [...new Set(T.map(t => t.ad))]; let r = Math.ceil(R_SEC); for (; r < 40; r += 2) if (K.filter(k => adSigdir(k, r, 0)).length >= K.length * .9) break; adE = { T, o: olcek, r }; return r }

/* ================= çizim ================= */
const iz = (p, P) => { p.moveTo(...P[0]); for (let i = 1; i < 6; i++) p.lineTo(...P[i]); p.closePath() }, karis = (h, k) => { const n = parseInt(h.slice(1), 16); return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v * k)).join()})` };
function yolKur() { yol = new Map(); const f = new Set(fx.map(x => x.id)); for (const t of T) { if (f.has(t.id)) continue; const a = `${t.kod}|${t.on ? 1 : 0}|${suz && !suz.has(t.id) ? 1 : 0}`; if (!yol.has(a)) yol.set(a, new Path2D()); iz(yol.get(a), t.p) } }
const renkAl = () => { const s = getComputedStyle(document.documentElement); renk = Object.fromEntries(["mat", "geo", "fiz", "kim", "biy", "tur", "sos", "yok"].map(k => [k, s.getPropertyValue("--" + k).trim()])); renk.brs = renk.biy; renk.yazi2 = s.getPropertyValue("--tx2").trim(); olcek = parseFloat(s.fontSize) / 17 };
function acik(p, k, a) { c.fillStyle = c.strokeStyle = renk[k]; c.globalAlpha = .25 * a; c.fill(p); c.globalAlpha = .75 * a; c.lineWidth = 1.5 / R; c.stroke(p) }
function dolu(p, k, a, v = 1) { c.globalAlpha = a; c.fillStyle = karis(renk[k], .52); c.fill(p); c.translate(0, -KALK * v); c.fillStyle = renk[k]; c.fill(p); c.translate(0, KALK * v) }
function ciz(t0) {
  if (!yol) { yolKur(); olcuKur() } c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(D * R, 0, 0, D * R, D * tx, D * ty); c.lineJoin = "round";
  for (const son of [0, 1]) for (const [a, p] of yol) { const [k, on, solgun] = a.split("|"); if (+on === son) (son ? dolu : acik)(p, k, +solgun ? .3 : 1) }
  for (const f of fx) { const t = T.find(x => x.id === f.id); if (!t) continue; const a = suz && !suz.has(t.id) ? .3 : 1, p = new Path2D(); iz(p, t.p); acik(p, t.kod, a); if (azHareket()) { dolu(p, t.kod, a * f.v); continue } const e = 1 - (1 - f.v) ** 3, b = new Path2D(), k = .2 + .8 * e; iz(b, t.p.map(([x, y]) => [t.x + (x - t.x) * k, t.y + (y - t.y) * k])); dolu(b, t.kod, a * Math.min(1, f.v * 2.5), 1 + 1.6 * Math.sin(Math.PI * f.v)) }
  c.globalAlpha = 1; c.setTransform(D, 0, 0, D, 0, 0); c.textAlign = "center"; c.textBaseline = "alphabetic"; const yaziVar = adR >= adEsik(), or = adR ? R / adR : 1;
  for (const t of T) {
    const x = t.x * R + tx, y = t.y * R + ty - (t.on ? KALK * R : 0); if (x < -R || y < -R || x > W + R || y > H + R) continue; const s = suz && !suz.has(t.id), n = yaziVar && !s ? adSigdir(t.ad, adR, t.saglam ? .22 : 0) : null; c.globalAlpha = s ? .3 : 1;
    if (t.saglam) { const k = n ? .2 : .36, my = y - (n ? .56 * R : 0); c.strokeStyle = "#000"; c.lineWidth = Math.max(1.8, R * (n ? .085 : .15)); c.lineCap = "round"; c.beginPath(); c.moveTo(x - k * R, my + .02 * R); c.lineTo(x - k * .28 * R, my + k * .72 * R); c.lineTo(x + k * R, my - k * .68 * R); c.stroke() }
    if (n) { const p = n.s * or, lh = p * 1.16; c.fillStyle = t.on ? "#000" : "#fff"; c.font = `600 ${p}px ${YAZI}`; n.L.forEach((l, i) => c.fillText(l, x, y + (t.saglam ? .22 * R : 0) + (i - n.L.length / 2) * lh + lh * .79)) }
  }
  const s = T[sec]; if (s) { c.globalAlpha = 1; c.setTransform(D * R, 0, 0, D * R, D * tx, D * (ty - (s.on ? KALK * R : 0))); c.strokeStyle = "#fff"; c.lineWidth = 3 / R; const p = new Path2D(), o = 1 + 1.2 / R; iz(p, s.p.map(([x, y]) => [s.x + (x - s.x) * o, s.y + (y - s.y) * o])); c.stroke(p); c.setTransform(D, 0, 0, D, 0, 0) }
  // bölge adları: yalnız denizde, tam görünüyorsa
  let suren = false; c.textAlign = "left"; for (const b of B) { const y = ad.get(b.ders); if (!y) continue; const p = y.p, kay = p * 1.3, [e1, e2] = enler(b, p), k = kutuAl(y, R, tx, ty), gor = !y.cik && k[0] >= 4 && k[1] >= 2 && k[2] <= W - 4 && k[3] <= H - 2 && (durgun && y.r === R || !yaziKarada(k, R, tx, ty)); if (durgun && gor) y.r = R; const h = gor ? 1 : 0, ad_ = azHareket() ? 1 : .14; if (y.al !== h) { y.al = h > y.al ? Math.min(1, y.al + ad_) : Math.max(0, y.al - ad_ * 1.6); suren = true } if (!y.al) { if (y.cik) ad.delete(b.ders); continue }
    if (y.bag) { c.globalAlpha = .75 * y.al * (b.yok ? .5 : 1); c.strokeStyle = renk[b.kod]; c.lineWidth = 1.5; const X = y.x * R + tx, Y = y.y * R + ty; c.beginPath(); c.moveTo(X + y.bag[0], Y + y.bag[1]); for (let i = 2; i < y.bag.length; i += 2) c.lineTo(X + y.bag[i], Y + y.bag[i + 1]); c.stroke() }
    c.globalAlpha = y.al * (b.yok ? .5 : 1); const orta = y.ox + y.w / 2 < 0 ? 1 : 0, w1 = y.iki && orta ? k[2] - e1 : k[0]; c.font = `600 ${p}px ${YAZI}`; c.fillStyle = "#fff"; c.fillText(b.ad, w1, k[1] + kay * .76); if (b.say && !y.sade) { c.font = `500 ${p}px ${YAZI}`; c.fillStyle = renk.yazi2; if (y.iki) c.fillText(b.say, orta ? k[2] - e2 : k[0], k[1] + kay * 1.7); else c.fillText(b.say, k[0] + e1 + 6, k[1] + kay * .76) } }
  // Yakındayken kara başlığın altında kesilmez, söner
  c.globalAlpha = 1; if (!sigik || document.body.hasAttribute("data-bildirim")) { c.globalCompositeOperation = "destination-out"; for (const [y, b] of sigik ? [[H, H - 20]] : [[0, 20], [H, H - 20]]) { const g = c.createLinearGradient(0, y, 0, b); g.addColorStop(0, "#000"); g.addColorStop(1, "transparent"); c.fillStyle = g; c.fillRect(0, Math.min(y, b), W, 20) } c.globalCompositeOperation = "source-over" }
  return suren;
}
function iste() { kirli = true; if (!kare && cv) kare = requestAnimationFrame(adim) }
function adim(t) {
  kare = 0; if (!cv) return; if (!W) return; const dt = Math.min(50, t - sonKare || 16); sonKare = t; let sur = false; const s = performance.now();
  if (ucus) { const p = Math.min(1, (s - ucus.t0) / ucus.sure), e = 1 - (1 - p) ** 3, { a, b } = ucus; R = a.R * (b.R / a.R) ** e; if (Math.abs(b.R - a.R) > .01) { const f = (R - a.R) / (b.R - a.R); tx = a.tx + (b.tx - a.tx) * f; ty = a.ty + (b.ty - a.ty) * f } else { tx = a.tx + (b.tx - a.tx) * e; ty = a.ty + (b.ty - a.ty) * e } if (p >= 1) { ucus = null; durdu() } sur = true }
  if (hiz) { tx += hiz[0] * dt; ty += hiz[1] * dt; const f = .994 ** dt, k = sinirKoy({ R, tx, ty }); if (k.tx !== tx) hiz[0] = 0; if (k.ty !== ty) hiz[1] = 0; tx = k.tx; ty = k.ty; hiz = [hiz[0] * f, hiz[1] * f]; if (Math.hypot(...hiz) < .02) { hiz = null; durdu() } sur = true }
  if (fx.length) { for (const f of fx) f.v = Math.min(1, (s - f.t0) / (azHareket() ? 150 : 380)); const b = fx.length; fx = fx.filter(f => f.v < 1); if (fx.length !== b) yol = null; sur = true }
  if (adR && (R / adR > 1.5 || R / adR < .7)) adR = R; kirli = false; if (ciz(s)) sur = true; if (sur) iste();
}

/* ================= dokunma ================= */
const P = new Map(); let basim = null, sonDok = null, iki = null, izS = [];
const nokta = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
const altta = (x, y) => { const [q, r] = xyGoz(x - tx, y - ty, R), g = goz(q, r); return g < 0 ? null : T[G[g] - 1] || null };
const adBul = (x, y) => B.find(b => { const a = ad.get(b.ders); if (!a || a.cik || a.al < .5) return false; const k = kutuAl(a, R, tx, ty), p = Math.max(6, (44 - a.h) / 2); return x > k[0] - 8 && x < k[2] + 8 && y > k[1] - p && y < k[3] + p });
function dokun(x, y, t) {
  const cift = sonDok && t - sonDok.t < 320 && Math.hypot(x - sonDok.x, y - sonDok.y) < 32; if (cift) { const u = sonDok.uctu; sonDok = null; if (!u) R >= R_COK * .98 ? sigdir() : yakin(1.8, x, y); return }
  const h = altta(x, y), b = h ? null : adBul(x, y); sonDok = { x, y, t, uctu: false };
  if (h && R * S3 < SECILIR - .01) { sonDok.uctu = true; return odakla(h.id, { zorla: true }) } if (h) return olay.sec(h.id); if (b) { sonDok.uctu = true; return bolgeye(b.ders) } olay.sec(null);
}
const bin = {
  pointerdown(e) { if (e.pointerType === "mouse" && e.button) return; try { cv.setPointerCapture(e.pointerId) } catch { } const n = nokta(e); if (!P.size) { basim = { n, t: e.timeStamp, yol: 0, durdurdu: !!hiz }; izS = [[...n, e.timeStamp]] } else if (basim) basim.yol = 99; P.set(e.pointerId, n); if (ucus) { ucus = null; durgun = false } hiz = null; iki = null },
  pointermove(e) {
    const o = P.get(e.pointerId); if (!o) return; const n = nokta(e); P.set(e.pointerId, n);
    if (P.size === 1) { basim.yol = Math.max(basim.yol, Math.hypot(n[0] - basim.n[0], n[1] - basim.n[1])); if (basim.yol <= 8) return; if (!basim.surdu) { basim.surdu = true; durgun = false } tx += n[0] - o[0]; ty += n[1] - o[1]; sigik = false; const k = sinirKoy({ R, tx, ty }); tx = k.tx; ty = k.ty; izS.push([...n, e.timeStamp]); if (izS.length > 6) izS.shift(); iste() }
    else if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (iki) { const az = enAz(), r = sinirla(R * d / iki.d, az * .82, R_COK * 1.12), f = r / R; tx = m[0] - (iki.m[0] - tx) * f; ty = m[1] - (iki.m[1] - ty) * f; R = r; sigik = false; durgun = false; const k = sinirKoy({ R, tx, ty }); tx = k.tx; ty = k.ty; iste() } iki = { d, m } }
  },
  pointerup(e) {
    if (!P.delete(e.pointerId)) return; iki = null; if (P.size) { izS = []; return } const [x, y] = nokta(e), b = basim; basim = null; if (e.type === "pointerup" && b && b.yol <= 8 && e.timeStamp - b.t < 600) { if (!durgun) durdu(); if (b.durdurdu) return iste(); return dokun(x, y, e.timeStamp) }
    const az = enAz(); if (R < az * 1.03) return sigdir(); if (R > R_COK) return uc(sinirKoy({ R: R_COK, tx: W / 2 - (W / 2 - tx) * R_COK / R, ty: H / 2 - (H / 2 - ty) * R_COK / R }), false, 200);
    const i = izS.filter(z => e.timeStamp - z[2] < 90), z = i[0], s = i.at(-1); if (b?.surdu && z && s && s[2] > z[2] && !azHareket()) { const v = [(s[0] - z[0]) / (s[2] - z[2]), (s[1] - z[1]) / (s[2] - z[2])], h = Math.hypot(...v); if (h > .15) { const k = Math.min(1, 3 / h); hiz = [v[0] * k, v[1] * k]; return iste() } } if (!durgun) { durdu(); iste() }
  },
  wheel(e) { e.preventDefault(); hiz = ucus = null; durgun = false; const [x, y] = nokta(e); if (e.ctrlKey || e.metaKey || (Math.abs(e.deltaY) >= 60 && !e.deltaX)) { const az = enAz(), r = sinirla(R * Math.exp(-sinirla(e.deltaY, -60, 60) * (e.ctrlKey ? .012 : .004)), az, R_COK), f = r / R; tx = x - (x - tx) * f; ty = y - (y - ty) * f; R = r; sigik = false } else { tx -= e.deltaX; ty -= e.deltaY; sigik = false } const k = sinirKoy({ R, tx, ty }); tx = k.tx; ty = k.ty; iste(); clearTimeout(tek); tek = setTimeout(() => { if (cv && !durgun) R < enAz() * 1.03 ? sigdir() : (durdu(), iste()) }, 140) },
  keydown(e) { olay.tus?.(e) },
}; bin.pointercancel = bin.pointerup; let tek = 0;

/* ================= bağlama ================= */
/** Tuvale bağlanır. olay: {sec(id|null), tus(e), durdu()}. Aynı tuval için yeniden çağrılabilir. ayniSec: seçim değişmedi, yani alan değiştiyse sebep dönme ya da bölünmedir */
export function bagla(yeni, o, ilkSec, ayniSec) {
  olay = o; if (yeni === cv) { if (olcum()) boy(); else if (ayniSec && sec >= 0 && alanIz !== alanImza()) ortala(); return } kapat(); cv = yeni; c = cv.getContext("2d"); renkAl(); for (const [a, f] of Object.entries(bin)) cv.addEventListener(a, f, a === "wheel" ? { passive: false } : undefined);
  bak = new ResizeObserver(() => { if (cv && olcum()) boy() }); bak.observe(cv.parentNode); olcum(); boy(true, ilkSec);
}
const olcum = () => { const g = cv.parentNode.clientWidth, h = cv.parentNode.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (g === W && h === H && d === D) return false; const once = [W, H]; W = g; H = h; D = d; olcum.once = once; return true };
/** Görünen alanın ölçüsü: panel yana ya da alta geçince değişir */
const alanImza = () => { const a = alan(); return [a.x, a.y, a.w, a.h].map(Math.round).join() };
/** Ekran döndü ya da bölündü: seçili altıgen panelin yeni yerine göre yeniden ortalanır */
function ortala() { const t = T[sec]; if (sigik && document.body.dataset.panel !== "1") { sigdir(true); return odakla(t.id, { hemen: true }) } sigik = false; uc(merkezle(t.x, t.y, sinirla(R >= R_SEC ? R : R_YAKIN(), enAz(), R_COK)), true) }
let bilVar = false;
function boy(ilk, ilkSec) {
  if (!W || !H) return; cv.width = Math.round(W * D); cv.height = Math.round(H * D); renkAl(); yol = null; if (!T.length) return; olcuKur(); const k = ilk && yerel.al("harita-kam");
  if (ilk) { if (k && !k.sigik && k.R) { const a = alan(); sigik = false; R = sinirla(k.R, enAz(), R_COK); tx = a.x + a.w / 2 - k.x * R; ty = a.y + a.h / 2 - k.y * R; const s = sinirKoy({ R, tx, ty }); tx = s.tx; ty = s.ty; durdu(); ad.forEach(y => { y.al = 1 }) } else { sigdir(true) } if (ilkSec) { odakla(ilkSec, { hemen: true }); ad.forEach(y => { y.al = 1 }) } }
  else {
    // Bildirim geçicidir: gelirken de giderken de altından harita kaymaz
    const bil = document.body.hasAttribute("data-bildirim"), gecici = olcum.once[0] === W && (bil || bilVar); bilVar = bil;
    if (gecici) sigik && !bil && sec < 0 ? sigdir(true) : durdu();
    else if (sec >= 0) ortala(); else if (sigik || !orta) sigdir(true); else { const r = sinirla(R, enAz(), R_COK); r < enAz() * 1.03 ? sigdir(true) : uc(merkezle(...orta, r), true) }
  }
  if (kare) { cancelAnimationFrame(kare); kare = 0 } ciz(); iste();
}
export function kapat() { clearTimeout(kayT); clearTimeout(tek); if (cv) { sakla_(); for (const [a, f] of Object.entries(bin)) cv.removeEventListener(a, f) } bak?.disconnect(); if (kare) cancelAnimationFrame(kare); kare = 0; bak = cv = c = null; W = H = 0; P.clear(); ucus = hiz = null; ad = new Map() }
/** Ölçümler için (deneme koşumu): ekrandaki altıgenler ve adlar */
export const durumOku = () => ({ R, tx, ty, W, H, sigik, durgun: durgun && !ucus && !hiz, fx: fx.length, T: T.map(t => ({ id: t.id, ders: t.ders, on: t.on, saglam: !!t.saglam, x: t.x * R + tx, y: t.y * R + ty })), ad: [...ad].map(([d, y]) => ({ d, k: kutuAl(y, R, tx, ty), al: y.al, p: y.p, sade: y.sade, kara: yaziKarada(kutuAl(y, R, tx, ty), R, tx, ty) })), alan: alan(), bolge: B.length, bolgeler: B.map(b => b.ders) });
