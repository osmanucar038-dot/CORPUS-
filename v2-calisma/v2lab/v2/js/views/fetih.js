// Fetih haritası — tek kara parçası, her altıgen bir test. SAHİBİ: fetih mühendisi. CSS: css/fetih.css. Yol: #/fetih/harita/<eid|mi|k>
import { html, bos } from "../ui.js"; import { exams, cfg, bugun } from "../ortak.js"; import { fetihOzeti } from "../core.js"; import { fetihBas } from "./konular.js"; import { altigenler, yerlestir, gozXY } from "../harita.js"; import { sakla, v2, v2Yaz } from "../ortak.js"; import { dersKod } from "../ui.js";
const say = sakla((e, c) => altigenler(e, c)), yer = sakla((L, y) => yerlestir(L, y));
export default {
  ciz([sec]) { const o = fetihOzeti(exams(), cfg(), bugun(), "hepsi"); if (!o.t) return { baslik: "Fetih", arac: fetihBas("harita"), ana: bos("İlk denemeyle harita açılır.", "Deneme gir", "deneme-gir") };
    return { baslik: "Fetih", arac: fetihBas("harita"), duzen: "harita", dar: "panel", secili: !!sec, geri: "#/fetih/harita", ana: html`<div class="puan num"><b>${o.d}</b><span class="i2">/ ${o.t} altıgen · Son 7 günde ${o.hafta}</span></div><div class="harita" data-sabit="harita"><canvas aria-label="Fetih haritası" role="img"></canvas></div>`, yan: sec ? { baslik: "Optik", alt: "TYT Fizik · Epsilon, 20 Aralık", ic: html`<div class="dgr" data-d="fiz"><button type="button" class="d ders">Test çözdüm</button></div>` } : { ic: html`<p class="i2" style="padding-top:calc(var(--ustbos) + 8px)">Bir altıgene dokun.</p>` } } }, isler: {},
  // İSKELET: yalnız sığdırılmış, durağan çizim. Yerine kamera, kıstırma, seçim ve bölge adları gelecek.
  sonra(kok) {
    const cv = kok.querySelector(".harita canvas"); if (!cv) return; const L = say(exams(), cfg()), Y = yer(L, v2().harita), P = L.map(t => [t, ...gozXY(...Y.gorunen[t.id], 1)]); if (Y.degisti) v2Yaz({ harita: Y.yer });
    const g = cv.clientWidth, h = cv.clientHeight, d = devicePixelRatio, st = getComputedStyle(document.documentElement), x = P.map(p => p[1]), y = P.map(p => p[2]), a = [Math.min(...x) - 1.2, Math.max(...x) + 1.2, Math.min(...y) - 1.2, Math.max(...y) + 1.2], R = Math.min((g - 32) / (a[1] - a[0]), (h - 110) / (a[3] - a[2]), 44);
    cv.width = g * d; cv.height = h * d; const c = cv.getContext("2d"); c.scale(d, d); c.translate(g / 2 - (a[0] + a[1]) / 2 * R, (h - 80) / 2 - (a[2] + a[3]) / 2 * R);
    for (const [t, X, Z] of P) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(X * R + R * .93 * Math.cos((60 * i + 30) * Math.PI / 180), Z * R + R * .93 * Math.sin((60 * i + 30) * Math.PI / 180)); c.closePath(); c.fillStyle = c.strokeStyle = st.getPropertyValue("--" + dersKod(t.ders)); c.globalAlpha = t.on ? 1 : .25; c.fill(); c.globalAlpha = t.on ? 1 : .75; c.lineWidth = 1.5; c.stroke() }
  },
};
