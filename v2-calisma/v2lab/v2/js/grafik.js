// CORPUS 2 — grafikler. Yazılar HTML'dir (SVG içinde yazı yok), o yüzden her genişlikte gerçek boyunda kalır.
// Her grafikte önce sonuç cümlesi ekranda yazılır, grafik onu gösterir (hig 4.7).
import { html, ham, kac } from "./html.js";
import { sayi2, tarihUzun, tarihKisa, net, sure } from "./core.js";
import { dn } from "./ders.js";

const gunNo = d => Date.parse(d + "T12:00:00Z") / 864e5;
/** Eksen adımı: yuvarlanmış uçlarla birlikte en çok 3 çizgi (dokunulan grafik, hig 4.7) */
const adim = (a, b) => { for (let k = 1; ; k *= 10) for (const s of [5, 10, 20, 25]) if (Math.ceil(b / (s * k)) - Math.floor(a / (s * k)) <= 2) return s * k };
/** Uçlar arasındaki ay başları [gün, ad]. İki yılı geçerse yıl başları; yıllar 12 adı geçmeyecek aralıkla: yanlış yazılmış yıl (0026) binlerce ad üretmez */
function eksenAdlari(a, b) {
  const [y0, m0] = a.split("-").map(Number), [y1, m1] = b.split("-").map(Number), n = (y1 - y0) * 12 + m1 - m0, iki = (x, k = 2) => String(x).padStart(k, "0");
  if (n <= 24) return Array.from({ length: Math.max(0, n) }, (_, i) => { const m = m0 + i, t = `${iki(y0 + Math.floor(m / 12), 4)}-${iki(m % 12 + 1)}-01`; return [t, tarihUzun(t).split(" ")[1]] }).filter(x => x[0] < b);
  const s = Math.ceil((y1 - y0) / 12); return Array.from({ length: Math.floor((y1 - y0) / s) }, (_, i) => y1 - i * s).filter(y => y > y0).reverse().map(y => [`${iki(y, 4)}-01-01`, String(y)]).filter(x => x[0] < b);
}
/**
 * Net gidişi. Noktalar tek denemeler, kalın çizgi son 5'in ortalaması (3 denemeden azsa çizilmez). Gerçek zaman ölçeği.
 * @param L motor.gidis(...).liste  @param o {ad:"TYT", secili:id, renk?:"mat", hedef?:sayı, birim:"net"}
 */
export function netGrafik(L, { ad = "", secili = "", renk = "", hedef = null } = {}) {
  if (!L.length) return html``;
  const V = [...L.map(p => p.net), ...L.map(p => p.ort).filter(x => x != null), ...(hedef ? [hedef] : [])]; let a = Math.min(...V), b = Math.max(...V); if (b - a < 20) { const o = (a + b) / 2; a = o - 10; b = o + 10 }
  const s = adim(a, b); a = Math.floor(a / s) * s; b = Math.ceil(b / s) * s; if (a < 0 && Math.min(...V) >= 0) { b -= a; a = 0 }
  const g0 = gunNo(L[0].date), g1 = gunNo(L.at(-1).date), X = d => g1 === g0 ? 50 : (gunNo(d) - g0) / (g1 - g0) * 100, Y = v => (b - v) / (b - a) * 100, yol = P => "M" + P.map(([x, y]) => x.toFixed(2) + " " + y.toFixed(2)).join("L");
  const O = L.filter(p => p.ort != null), iz = []; for (let v = a; v <= b + .01; v += s) iz.push(v);
  const son = L.at(-1), sec = L.find(p => p.id === secili) || son, oku = p => `${p.name || ad} · ${tarihUzun(p.date)} · ${sayi2(p.net)} net`;
  // Eksen tarihleri: ilk, son ve ay başları. Sığmayanı eksenSig() ölçüp gizler
  const ay = eksenAdlari(L[0].date, son.date).map(([t, ad]) => [ad, X(t)]);
  return html`<figure class="gr" data-grafik="${JSON.stringify(L.map(p => [+X(p.date).toFixed(2), +Y(p.net).toFixed(2), oku(p)]))}" ${renk ? ham(`data-d="${kac(renk)}"`) : ""}>
    <figcaption class="gr-oku num" aria-live="polite">${oku(sec)}</figcaption>
    <div class="gr-alan" role="img" aria-label="${`${ad} net grafiği, ${tarihKisa(L[0].date)} ile ${tarihKisa(son.date)} arası, ${a} ile ${b} net. Son net ${sayi2(son.net)}.`}">
      <div class="gr-iz" aria-hidden="true">${iz.map(v => html`<i style="top:${Y(v)}%"><span class="num">${v}</span></i>`)}${hedef ? html`<i class="hedef" style="top:${Y(hedef)}%"></i>` : ""}</div>
      <div class="gr-ic"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="ince" d="${yol(L.map(p => [X(p.date), Y(p.net)]))}"/>${O.length > 1 ? html`<path class="kalin" d="${yol(O.map(p => [X(p.date), Y(p.ort)]))}"/>` : ""}</svg>
        ${L.map(p => html`<b class="nk${p.id === sec.id ? " sec" : ""}" style="left:${X(p.date)}%;top:${Y(p.net)}%"></b>`)}<u class="gr-im" style="left:${X(sec.date)}%"></u></div></div>
    <div class="gr-ek num" aria-hidden="true"><span style="left:0">${tarihUzun(L[0].date)}</span>${ay.map(([t, x]) => html`<span class="o" style="left:${x}%">${t}</span>`)}${g1 > g0 ? html`<span class="s">${tarihUzun(son.date)}</span>` : ""}</div>
    <input class="gizli-odak" type="range" min="0" max="${L.length - 1}" value="${L.indexOf(sec)}" aria-label="${ad} denemeleri arasında gez" aria-valuetext="${oku(sec)}">
  </figure>`;
}
/**
 * Sütunlar (günler, haftalar). Hep 0'dan başlar. Dolu = yapıldı, plan:true = yapılacak (koyu, çerçeveli).
 * @param S [{ad, alt?, deger:"5 sa 10 dk", id?, secili?, parca:[{v, d:"mat", plan?}]}]
 * @param o {birim(v)→metin, iz:[0,120,240], is?: dokununca çalışacak data-is adı, etiket}
 */
export function sutunGrafik(S, { birim = v => v, iz, is = "", etiket = "" } = {}) {
  const T = S.map(s => s.parca.reduce((a, p) => a + p.v, 0)), enCok = Math.max(...T, 1); iz ||= [0]; const ust = Math.max(iz.at(-1), enCok);
  return html`<div class="sg" role="group" aria-label="${etiket}"><div class="gr-iz" aria-hidden="true">${iz.map(v => html`<i style="top:${(1 - v / ust) * 100}%"><span class="num">${v ? birim(v) : "0"}</span></i>`)}</div>
    <div class="sg-ic">${S.map((s, i) => { const ic = html`<span class="sg-c">${s.parca.filter(p => p.v > 0).map(p => html`<i ${dn(p.d)} class="${p.plan ? "plan" : ""}" style="height:${p.v / ust * 100}%"></i>`)}</span><span class="sg-a"><b>${s.ad}</b>${s.alt ? html`<small class="num">${s.alt}</small>` : ""}</span>`, al = `${s.ad} ${s.alt || ""}: ${s.deger ?? birim(T[i])}`; return is ? html`<button type="button" data-is="${is}" data-id="${s.id}" aria-pressed="${!!s.secili}" aria-label="${al}">${ic}</button>` : html`<div role="img" aria-label="${al}">${ic}</div>` })}</div></div>`;
}
/** Bir dersin soruları: her soru bir çizgi. Dolu = doğru, çerçeve = yanlış, soluk = boş. */
export const soruSeridi = ({ ders, soru, d, y, b }) => { const n = Math.min(+soru || 0, 200); return html`<span class="ss" ${dn(ders)} style="--n:${Math.max(n, 1)}" role="img" aria-label="${`${d} doğru, ${y} yanlış, ${b} boş`}">${Array.from({ length: n }, (_, i) => ham(`<i${i < d ? "" : i < +d + +y ? ' class="y"' : ' class="b"'}></i>`))}</span>` };
export const soruAciklama = () => html`<p class="lej" aria-hidden="true"><span><i></i>Doğru</span><span><i class="y"></i>Yanlış</span><span><i class="b"></i>Boş</span></p>`;
/** Denemenin tek çubuğu: ders renkleri, uzunluk = net / toplam soru. */
export const netCubugu = e => { const t = e.scores.reduce((a, s) => a + (+s.soru || 0), 0) || 1; return html`<span class="nc" aria-hidden="true">${e.scores.map(s => html`<i ${dn(s.ders)} style="width:${Math.max(0, net(s.d, s.y)) / t * 100}%"></i>`)}</span>` };
/** Yatay pay çubuğu */
export const payCubugu = (v, enCok, ders = "") => html`<span class="pc" ${dn(ders)} aria-hidden="true"><i style="width:${enCok ? Math.min(100, v / enCok * 100) : 0}%"></i></span>`;
export const dkBirim = v => sure(v);

/** Eksendeki ay adlarından birbirine ya da uçtaki tarihlere değeni gizler (gerçek genişliğe göre, 10 px boşluk) */
export function eksenSig(kok) {
  for (const e of kok.querySelectorAll(".gr-ek")) {
    const O = [...e.querySelectorAll(".o")]; O.forEach(o => { o.hidden = false }); const r = x => x?.getBoundingClientRect(), ilk = r(e.firstElementChild), son = r(e.querySelector(".s"));
    let sol = ilk ? ilk.right : -1e9; const sag = son ? son.left : 1e9; for (const o of O) { const b = r(o), sigar = b.left >= sol + 10 && b.right <= sag - 10; o.hidden = !sigar; if (sigar) sol = b.right }
  }
}

/* Parmakla ya da klavyeyle okuma: en yakın deneme üst satırda yazar. Belgeye bir kez bağlanır. */
function oku(f, i) { const L = JSON.parse(f.dataset.grafik), p = L[i]; if (!p) return; f.querySelector(".gr-oku").textContent = p[2]; f.querySelector(".gr-im").style.left = p[0] + "%"; f.querySelectorAll(".nk").forEach((n, j) => n.classList.toggle("sec", j === i)); const r = f.querySelector("input"); r.value = i; r.setAttribute("aria-valuetext", p[2]) }
export function grafikBagla() {
  const f = e => { const a = e.target.closest?.(".gr-alan"); if (!a || (e.type === "pointermove" && !e.buttons && e.pointerType !== "mouse")) return; const g = a.closest(".gr"), r = a.querySelector(".gr-ic").getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100; let en = 0, u = 1e9; JSON.parse(g.dataset.grafik).forEach((p, i) => { if (Math.abs(p[0] - x) < u) { u = Math.abs(p[0] - x); en = i } }); oku(g, en) };
  document.addEventListener("pointerdown", f); document.addEventListener("pointermove", f);
  document.addEventListener("input", e => { const g = e.target.closest?.(".gr"); if (g) oku(g, +e.target.value) });
}
