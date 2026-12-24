// Ajanda — hafta grafiği, gün, haftalar. SAHİBİ: ajanda mühendisi. CSS: css/ajanda.css. Yol: #/ajanda/<YYYY-AA-GG>. Dışa açılan: gunYaz({gun}).
import { html, satir, sutunGrafik, sayfaAc, bos } from "../ui.js"; import { log, bugun, adres, ekran, git } from "../ortak.js"; import { haftaBasi, gunEkle, gunAdi, haftaOzeti, haftalar, sure, tarihUzun, binlik, ajandaDersi, AJANDA_DERS, gunSoru } from "../core.js";
export default {
  ciz([g]) {
    const gun = g || bugun(), ws = haftaBasi(gun), H = haftaOzeti(log(), ws), K = log().find(x => x.date === gun), G = Array.from({ length: 7 }, (_, i) => gunEkle(ws, i));
    const S = G.map(d => { const k = log().find(x => x.date === d), t = {}; let top = 0; k?.items.forEach(i => { const a = AJANDA_DERS[ajandaDersi(i)]?.[0] || "yok", v = i.dk + i.sure || (i.soru + i.brans); t[a] = (t[a] || 0) + v; top += v }); return { ad: gunAdi(d), alt: String(+d.slice(8)), id: d, secili: d === gun, deger: sure(k?.min ?? 0), parca: Object.entries(t).map(([d, v]) => ({ d, v: top ? v / top * (k.min || 0) : 0 })) } });
    return { baslik: "Ajanda", alt: `${tarihUzun(ws)} – ${tarihUzun(gunEkle(ws, 6))}`, secili: !!g, geri: "#/ajanda", duzen: "esit", dar: "alt",
      ana: html`<p class="t3" style="margin-bottom:16px">${sure(H.mi)}, ${binlik(H.so)} soru.</p>${sutunGrafik(S, { iz: [0, 180, 360, 540], birim: v => v / 60 + " sa", is: "gun", etiket: "Haftanın günleri" })}<h2 class="gb">Haftalar</h2><ul class="gl">${haftalar(log()).reverse().slice(0, 8).map(w => satir({ k: w.ws, git: adres("ajanda", w.ws), ad: `${tarihUzun(w.ws)} – ${tarihUzun(w.we)}`, alt: binlik(w.so) + " soru", son: sure(w.mi) }))}</ul>`,
      yan: { baslik: ekran.genis ? tarihUzun(gun) : "", alt: K ? `${sure(K.min)}, ${gunSoru(K)} soru` : "", ic: K ? html`<ul class="gl">${K.items.map((i, n) => satir({ k: "i" + n, ders: i.d, ad: i.raw }))}</ul>` : bos("Bugün yazılmadı.", "Günü yaz", "gun-yaz", { gun }) } };
  }, isler: { gun(el) { git(adres("ajanda", el.dataset.id), { yerine: true }) } },
};
export function gunYaz() { sayfaAc({ baslik: "Günü yaz", taslak: false, ciz: () => html`<p class="i2">Bu sayfa yapılacak.</p>` }) }
