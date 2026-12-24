// Defter — bugünün tekrarları, soru, kalemle çözüm. SAHİBİ: defter mühendisi (kalem.js dahil). CSS: css/defter.css. Yol: #/defter/<id>, #/defter/tekrar (tam ekran). Dışa açılan: soruEkle().
import { html, ham, satir, bos, sayfaAc, konuAdi } from "../ui.js"; import { defter, bugun, v2, adres, ekran } from "../ortak.js"; import { bekleyenler, sonrakiGun, adimIzi, GUNLUK_SINIR } from "../tekrar.js"; import { tarihUzun } from "../core.js";
const iz = q => { const a = adimIzi(q); return html`<span class="iz" role="img" aria-label="${a.adim} / ${a.toplam} adım">${Array.from({ length: a.toplam }, (_, i) => ham(`<i${i < a.adim ? ' class="on"' : ""}></i>`))}</span>` };
export default {
  ciz([id]) {
    const D = defter(), B = bekleyenler(D, bugun(), v2().sinav.TYT), S = D.filter(q => !B.includes(q)), q = D.find(x => x.id === id) || (ekran.genis ? B[0] || D[0] : null); if (!D.length) return { baslik: "Defter", ana: bos("Soru yok.", "Soru ekle", "soru-ekle") };
    const sat = x => satir({ k: x.id, git: adres("defter", x.id), ders: x.ders, ad: `${x.sinav} ${x.ders}`, alt: x.kaynak, ek: html`<span style="margin-top:6px">${iz(x)}</span>`, son: sonrakiGun(x, v2().sinav.TYT) && sonrakiGun(x, v2().sinav.TYT) > bugun() ? tarihUzun(sonrakiGun(x, v2().sinav.TYT)) : "", secili: ekran.genis && x === q });
    return { baslik: "Defter", alt: B.length ? `${Math.min(B.length, GUNLUK_SINIR)} soru bugün` : "Bugün tekrar yok.", secili: !!id, geri: "#/defter", duzen: "liste", dar: "it",
      ana: html`${B.length ? html`<button type="button" class="d ana tam" data-is="git" data-h="#/defter/tekrar">Tekrara başla</button><h2 class="gb">Bugün</h2><ul class="gl">${B.slice(0, GUNLUK_SINIR).map(sat)}</ul>` : ""}<h2 class="gb">Sırada</h2><ul class="gl">${S.map(sat)}</ul>`,
      yan: q && { baslik: `${q.sinav} ${q.ders}`, alt: [q.kaynak, q.soruNo && q.soruNo + ". soru"].filter(Boolean).join(", "), ic: html`<div class="kagit">${q.img ? html`<img data-foto="${q.img}" alt="${konuAdi(q)} sorusu">` : html`<p style="color:#000;padding:40px">Fotoğraf yok.</p>`}</div>` } };
  }, isler: {},
};
export function soruEkle() { sayfaAc({ baslik: "Soru ekle", taslak: false, ciz: () => html`<p class="i2">Bu sayfa yapılacak.</p>` }) }
