// Fetih haritasının tuvali: kamera, dokunma, çizim, bölge adları. Kayıt bilmez, kayıt yazmaz; ne çizeceğini fetih.js verir.
// Birimler: dünya = altıgen yarıçapı 1. Ekran = dünya × R + (tx, ty), CSS pikseli.
import { yerel } from "../ortak.js"; import { dersKod, azHareket } from "../ui.js"; import { gozXY, xyGoz } from "../harita.js"; import { ALTIGEN_YON } from "../core.js";

const S3 = Math.sqrt(3), AP = S3 / 2, A = 60, EN = 2 * A + 1, goz = (q, r) => Math.abs(q) > A || Math.abs(r) > A ? -1 : (q + A) * EN + r + A;
const YON = ALTIGEN_YON.map((_, i) => [Math.cos(Math.PI / 3 * i), Math.sin(Math.PI / 3 * i)]), sinirla = (v, a, b) => Math.max(a, Math.min(b, v));
/** Dokunma sınırı: altıgen bundan darsa ilk dokunuş yakınlaştırır */
export const SECILIR = 44; const R_SEC = SECILIR / S3, R_COK = 120 / S3, R_SIG = 44, YAZI = '-apple-system,BlinkMacSystemFont,system-ui,sans-serif';

let cv = null, c = null, bak = null, olay = {}, W = 0, H = 0, D = 1, renk = {}, olcek = 1;
let T = [], G = new Int16Array(EN * EN), B = [], kutu = [0, 0, 1, 1], imzaT = null;          // altıgenler, göz → sıra + 1, bölgeler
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
    for (const t of T) t.p = kose(t); bolgeKur(); kutu = T.reduce((k, t) => [Math.min(k[0], t.x - AP), Math.min(k[1], t.y - 1), Math.max(k[2], t.x + AP), Math.max(k[3], t.y + 1)], [1e9, 1e9, -1e9, -1e9]);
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
const punto = () => (W < 350 ? 12 : W < 500 ? 13 : 14) * Math.min(1.35, olcek);
function olcuKur() { const p = punto(); for (const b of B) { const L = suz ? b.L.filter(t => suz.has(t.id)) : b.L; b.yok = !L.length; b.ad = b.ders; b.say = b.yok ? "" : `${L.filter(t => t.on).length}/${L.length}`; c.font = `600 ${p}px ${YAZI}`; b.w1 = c.measureText(b.ad).width; c.font = `500 ${p}px ${YAZI}`; b.w2 = b.say ? c.measureText(b.say).width : 0 } }
/** Kutunun altında altıgen var mı (ekran pikseli, r: yarıçap) */
function karada(k, r, X, Y, pay = 3) { const a = Math.max(4, r * .6), x0 = k[0] - pay, x1 = k[2] + pay, y0 = k[1] - pay, y1 = k[3] + pay, nx = Math.ceil((x1 - x0) / a), ny = Math.ceil((y1 - y0) / a); for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const [q, z] = xyGoz(x0 + (x1 - x0) * i / nx - X, y0 + (y1 - y0) * j / ny - Y, r), g = goz(q, z); if (g >= 0 && G[g]) return true } return false }
/** Yazı altıgene değiyor mu. Satır kutusunun üst ve alt payı boştur, sayılmaz */
const yaziKarada = (k, r, X, Y) => karada([k[0], k[1] + 2, k[2], k[3] - 1 + KALK * r], r, X, Y, 1);
const kutuAl = (a, r, X, Y) => { const x = a.x * r + X + a.ox, y = a.y * r + Y + a.oy; return [x, y, x + a.w, y + a.h] };
/** Her bölgeye kıyısında, denizde bir yer arar. eski: korunacak yerler. → Map(ders → yer), sığmayan yer almaz */
function yerAra(r, X, Y, sinir, engel, eski, once) {
  const M = new Map(), dolu = [...engel], p = punto(), s = Math.round(p * 1.3), ic = k => k[0] >= sinir[0] && k[1] >= sinir[1] && k[2] <= sinir[2] && k[3] <= sinir[3], uygun = k => ic(k) && !dolu.some(d => kesisir(k, d)) && !yaziKarada(k, r, X, Y);
  const al = (b, a) => { M.set(b.ders, a); const k = kutuAl(a, r, X, Y); dolu.push([k[0] - 6, k[1] - 3, k[2] + 6, k[3] + 3]); if (a.bag) { const [e, f, g, h] = a.bag, X0 = a.x * r + X, Y0 = a.y * r + Y, n = Math.ceil(Math.hypot(g - e, h - f) / 6); for (let i = 0; i <= n; i++) { const x = X0 + e + (g - e) * i / n, y = Y0 + f + (h - f) * i / n; dolu.push([x - 3, y - 3, x + 3, y + 3]) } } };
  if (eski) for (const b of B) { const a = eski.get(b.ders); if (a && a.w && uygun(kutuAl(a, r, X, Y))) al(b, a) }
  const bitisik = b => {
    let en = null; const boy = [[b.w1 + (b.w2 ? 6 + b.w2 : 0), s, 0], ...(b.w2 ? [[Math.max(b.w1, b.w2), s * 2 - 2, 1]] : [])];
    for (const [x, y, i] of b.kiyi) {
      const kx = x * r + X, ky = y * r + Y; if (kx < sinir[0] - 60 || kx > sinir[2] + 60 || ky < sinir[1] - 60 || ky > sinir[3] + 60) continue; const [cx, cy] = YON[i], px = 7;
      for (const [w, h, iki] of boy) {
        const yerler = Math.abs(cx) > .9 ? [0, -.5, .5].map(f => [cx > 0 ? px : -px - w, -h / 2 + f * h]) : [0, .3, .6].map(f => [cx > 0 ? cx * px - f * w : cx * px - w + f * w, cy > 0 ? cy * px : cy * px - h]).concat([[cx > 0 ? px : -px - w, -h / 2]]);
        for (const [ox, oy] of yerler) {
          const a = { x, y, ox, oy, w, h, iki }, k = kutuAl(a, r, X, Y); let q = Math.hypot((k[0] + k[2]) / 2 - b.x * r - X, (k[1] + k[3]) / 2 - b.y * r - Y) / r + iki * 1.1; if (en && q - 2 >= en.q) continue; if (!uygun(k)) continue;
          // Yanındaki kıyı kimin? Başka dersin kıyısına, hele aynı renge yakın durmasın
          const u = r * .75 + 4, mx = (k[0] + k[2]) / 2, my = (k[1] + k[3]) / 2; for (const [ax, ay] of [[k[0] - u, my], [k[2] + u, my], [k[0], k[1] - u], [mx, k[1] - u], [k[2], k[1] - u], [k[0], k[3] + u], [mx, k[3] + u], [k[2], k[3] + u]]) { const [gq, gr] = xyGoz(ax - X, ay - Y, r), g = goz(gq, gr), n = g < 0 ? null : T[G[g] - 1]; if (n) q += n.ders === b.ders ? -.45 : n.kod === b.kod ? 2.4 : .9 }
          if (!en || q < en.q) en = { q, a };
        }
      }
    }
    return en?.a;
  };
  for (const K of [B.filter(b => b.kod === "sos"), once || [], B.filter(b => b.kod !== "sos")]) for (const f of [bitisik, b => bagAra(b, r, X, Y, p, s, sinir, uygun, dolu)]) for (const b of K) if (!M.has(b.ders)) { const a = f(b); if (a) al(b, a) }
  return M;
}
/** Kıyıya sığmayan ad biraz açıkta durur, ince bir çizgiyle bölgesine bağlanır. Çizgi altıgenin ve başka adın üstünden geçmez */
function bagAra(b, r, X, Y, p, s, sinir, uygun, dolu) {
  let en = null; const boy = [[b.w1 + (b.w2 ? 6 + b.w2 : 0), s, 0], ...(b.w2 ? [[Math.max(b.w1, b.w2), s * 2 - 2, 1]] : [])];
  const bos = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, [q, z] = xyGoz(x - X, y - Y, r), g = goz(q, z); if (g >= 0 && G[g] || dolu.some(d => x > d[0] && x < d[2] && y > d[1] && y < d[3])) return false } return true };
  for (const [x, y, i] of b.kiyi) {
    const kx = x * r + X, ky = y * r + Y; if (kx < sinir[0] || kx > sinir[2] || ky < sinir[1] || ky > sinir[3]) continue;
    for (const aci of [0, -.35, .35, -.7, .7, -1.05, 1.05]) {
      const t = Math.PI / 3 * i + aci, cx = Math.cos(t), cy = Math.sin(t);
      for (const L of [14, 22, 32, 44, 58, 74, 92, 112]) {
        if (en && L >= en.q) break; const ux = cx * L, uy = cy * L; if (!bos(kx + cx * 4, ky + cy * 4, kx + ux, ky + uy)) break;
        for (const [w, h, iki] of boy) for (const [ox, oy] of [[cx > 0 ? ux + 4 : ux - 4 - w, uy - (iki ? s / 2 : h / 2)], ...(Math.abs(cy) > .5 ? [[ux - w / 2, cy > 0 ? uy + 2 : uy - 2 - h]] : [])]) {
          const q = L + iki * 6 + Math.abs(aci) * 4, a = { x, y, ox, oy, w, h, iki, bag: [cx * 2, cy * 2, ux, uy] }; if ((!en || q < en.q) && uygun(kutuAl(a, r, X, Y))) en = { q, a };
        }
      }
    }
  }
  return en?.a;
}
/** Durunca adlar yeniden yerleşir; yeri hâlâ uygun olan yerinden oynamaz */
function adYerles(hepsi) { const a = alan(), M = yerAra(R, tx, ty, [a.x - 8, a.y - 4, a.x + a.w + 8, a.y + a.h + 8], a.engel, hepsi ? null : new Map([...ad].filter(([, y]) => !y.cik))); for (const [d, y] of ad) { const n = M.get(d); if (!n) y.cik = true; else if (n !== y) { n.al = y.cik ? 0 : n.x === y.x && n.y === y.y && n.ox === y.ox && n.oy === y.oy ? y.al : 0; ad.set(d, n) } else y.cik = false } for (const [d, n] of M) if (!ad.has(d)) { n.al = 0; ad.set(d, n) } }

/* ================= kamera ================= */
let sigOn = null;
/** Bütün ülke, bütün adlar ve düğmelere pay: adların hepsi sığana dek küçülür */
function sigHesap() {
  const a = alan(), an = [W, H, a.x, a.y, a.w, a.h, a.engel.join(), punto(), suz ? [...suz].length + "|" + [...suz][0] : ""].join("|"); if (sigOn && sigOn.T === T && sigOn.an === an) return sigOn;
  const [x0, y0, x1, y1] = kutu, gw = x1 - x0, gh = y1 - y0, enR = Math.min(R_SIG, a.w / gw, a.h / gh), sinir = [a.x - 8, a.y - 4, a.x + a.w + 8, a.y + a.h + 6]; let en = null; olcuKur();
  for (let r = enR, n = 0; n < 9; n++, r *= .965) {
    const bx = (a.w - gw * r) / 2, by = (a.h - gh * r) / 2;
    for (const [fx_, fy] of [[0, 0], [0, -.5], [0, -1], [.6, 0], [-.6, 0], [.6, -.6], [-.6, -.6], [.6, .6], [-.6, .6]]) {
      const X = a.x + bx + fx_ * bx - x0 * r, Y = a.y + by + fy * by - y0 * r; if (a.engel.some(e => T.some(t => { const px = t.x * r + X, py = t.y * r + Y; return px + AP * r > e[0] && px - AP * r < e[2] && py + r > e[1] && py - r < e[3] }))) continue;
      let M = yerAra(r, X, Y, sinir, a.engel, null); const yok = B.filter(b => !M.has(b.ders) && b.kod !== "sos"); if (yok.length) { const N = yerAra(r, X, Y, sinir, a.engel, null, yok); if (N.size > M.size) M = N } const p = B.reduce((s, b) => s + (M.has(b.ders) ? b.kod === "sos" ? 3 : 1 : 0), 0) - n * .22 - (Math.abs(fx_) + Math.abs(fy)) * .1; if (!en || p > en.p) en = { p, R: r, tx: X, ty: Y, M, tam: M.size === B.length }; if (en.tam && en.R === r) break;
    }
    if (en?.tam) break;
  }
  if (!en) { const r = enR * .8; en = { R: r, tx: a.x + a.w / 2 - (x0 + x1) / 2 * r, ty: a.y + a.h / 2 - (y0 + y1) / 2 * r, M: new Map() } } return sigOn = { ...en, T, an };
}
export function sigdir(hemen) { if (!T.length || !cv) return; const s = sigHesap(); sigik = true; uc({ R: s.R, tx: s.tx, ty: s.ty }, hemen); if (!ucus) ad = new Map([...s.M].map(([d, y]) => [d, { ...y, al: ad.get(d)?.al ?? 1 }])) }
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
function durdu() { durgun = true; const a = alan(); orta = [(a.x + a.w / 2 - tx) / R, (a.y + a.h / 2 - ty) / R]; adR = R; adYerles(); olay.durdu?.(); clearTimeout(kayT); kayT = setTimeout(sakla_, 200) }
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
  let suren = false; c.textAlign = "left"; const p = punto(), kay = p * 1.3; for (const b of B) { const y = ad.get(b.ders); if (!y) continue; const k = kutuAl(y, R, tx, ty), gor = !y.cik && k[0] >= 4 && k[1] >= 2 && k[2] <= W - 4 && k[3] <= H - 2 && (durgun && y.r === R || !yaziKarada(k, R, tx, ty)); if (durgun && gor) y.r = R; const h = gor ? 1 : 0, ad_ = azHareket() ? 1 : .14; if (y.al !== h) { y.al = h > y.al ? Math.min(1, y.al + ad_) : Math.max(0, y.al - ad_ * 1.6); suren = true } if (!y.al) { if (y.cik) ad.delete(b.ders); continue }
    if (y.bag) { c.globalAlpha = .75 * y.al * (b.yok ? .5 : 1); c.strokeStyle = renk[b.kod]; c.lineWidth = 1.5; const X = y.x * R + tx, Y = y.y * R + ty; c.beginPath(); c.moveTo(X + y.bag[0], Y + y.bag[1]); c.lineTo(X + y.bag[2], Y + y.bag[3]); c.stroke() }
    c.globalAlpha = y.al * (b.yok ? .5 : 1); const orta = y.ox + y.w / 2 < 0 ? 1 : 0, w1 = y.iki && orta ? k[2] - b.w1 : k[0]; c.font = `600 ${p}px ${YAZI}`; c.fillStyle = "#fff"; c.fillText(b.ad, w1, k[1] + kay * .76); if (b.say) { c.font = `500 ${p}px ${YAZI}`; c.fillStyle = renk.yazi2; if (y.iki) c.fillText(b.say, orta ? k[2] - b.w2 : k[0], k[1] + kay * 1.7); else c.fillText(b.say, k[0] + b.w1 + 6, k[1] + kay * .76) } }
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
/** Tuvale bağlanır. olay: {sec(id|null), tus(e), durdu()}. Aynı tuval için yeniden çağrılabilir. */
export function bagla(yeni, o, ilkSec) {
  olay = o; if (yeni === cv) { if (olcum()) boy(); return } kapat(); cv = yeni; c = cv.getContext("2d"); renkAl(); for (const [a, f] of Object.entries(bin)) cv.addEventListener(a, f, a === "wheel" ? { passive: false } : undefined);
  bak = new ResizeObserver(() => { if (cv && olcum()) boy() }); bak.observe(cv.parentNode); olcum(); boy(true, ilkSec);
}
const olcum = () => { const g = cv.parentNode.clientWidth, h = cv.parentNode.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (g === W && h === H && d === D) return false; const once = [W, H]; W = g; H = h; D = d; olcum.once = once; return true };
function boy(ilk, ilkSec) {
  if (!W || !H) return; cv.width = Math.round(W * D); cv.height = Math.round(H * D); renkAl(); yol = null; sigOn = null; if (!T.length) return; const k = ilk && yerel.al("harita-kam");
  if (ilk) { olcuKur(); if (k && !k.sigik && k.R) { const a = alan(); sigik = false; R = sinirla(k.R, enAz(), R_COK); tx = a.x + a.w / 2 - k.x * R; ty = a.y + a.h / 2 - k.y * R; const s = sinirKoy({ R, tx, ty }); tx = s.tx; ty = s.ty; durdu(); ad.forEach(y => { y.al = 1 }) } else { sigdir(true) } if (ilkSec) { odakla(ilkSec, { hemen: true }); ad.forEach(y => { y.al = 1 }) } }
  // Bildirim geçicidir: altından harita kaymaz. Kapanınca zaten eski ölçü döner.
  else if (sigik && !document.body.hasAttribute("data-bildirim")) sigdir(true); else if (olcum.once[0] !== W) { tx += (W - olcum.once[0]) / 2; const s = sinirKoy({ R, tx, ty }); tx = s.tx; ty = s.ty; durdu() } else durdu();
  if (kare) { cancelAnimationFrame(kare); kare = 0 } ciz(); iste();
}
export function kapat() { clearTimeout(kayT); clearTimeout(tek); if (cv) { sakla_(); for (const [a, f] of Object.entries(bin)) cv.removeEventListener(a, f) } bak?.disconnect(); if (kare) cancelAnimationFrame(kare); kare = 0; bak = cv = c = null; W = H = 0; P.clear(); ucus = hiz = null; ad = new Map() }
/** Ölçümler için (deneme koşumu): ekrandaki altıgenler ve adlar */
export const durumOku = () => ({ R, tx, ty, W, H, sigik, durgun: durgun && !ucus && !hiz, fx: fx.length, T: T.map(t => ({ id: t.id, ders: t.ders, on: t.on, saglam: !!t.saglam, x: t.x * R + tx, y: t.y * R + ty })), ad: [...ad].map(([d, y]) => ({ d, k: kutuAl(y, R, tx, ty), al: y.al, kara: yaziKarada(kutuAl(y, R, tx, ty), R, tx, ty) })), alan: alan(), bolge: B.length });
