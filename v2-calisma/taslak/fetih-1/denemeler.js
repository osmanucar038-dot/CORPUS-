// Denemeler — liste (sol) + deneme ayrıntısı (sağ). SAHİBİ: denemeler mühendisi. CSS: css/denemeler.css. Yol: #/denemeler/<tyt|ayt|brans>/<denemeId>/<yanlışSırası>
import { html, dn, satir, bolmeli, bos, netGrafik, netCubugu, soruSeridi, soruAciklama, konuAdi } from "../ui.js"; import { exams, cfg, adres, bugun, ekran } from "../ortak.js";
import { genel, denemeNet, denemeToplam, sayi2, tarihUzun, etiket, net } from "../core.js"; import { gidis, FARK_SOZU } from "../motor.js";
const TUR = { tyt: "TYT", ayt: "AYT", brans: "BRANS" };
export default {
  ciz([t = "tyt", id]) {
    const tur = TUR[t] || "TYT", L = (tur === "BRANS" ? exams().filter(e => e.kind === "BRANS" && !e.full) : genel(exams(), tur)).slice().sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.no || 0) - (a.no || 0)), G = tur !== "BRANS" ? gidis(exams(), tur, bugun()) : null, e = L.find(x => x.id === id) || (ekran.genis ? L[0] : null);
    const arac = bolmeli({ secenekler: [["tyt", "TYT"], ["ayt", "AYT"], ["brans", "Branş"]], secili: t, etiket: "Deneme türü", href: v => adres("denemeler", v) });
    if (!L.length) return { baslik: "Denemeler", arac, ana: bos("Deneme yok.", "Deneme gir", "deneme-gir", { tur }) };
    return { baslik: "Denemeler", arac, secili: !!id, geri: adres("denemeler", t), duzen: "liste", dar: "it",
      ana: html`${G?.son != null ? html`<div class="net-b"><span class="dev">${sayi2(G.son)}</span><p><b>Son net</b>${G.ort5 != null && !G.erken ? `Son ${Math.min(5, G.n)} ortalama ${sayi2(G.ort5)}. ` : "Eğilim için erken. "}${G.sinif ? FARK_SOZU[G.sinif] + "." : ""}</p></div>${netGrafik(G.liste, { ad: tur, secili: e?.id })}` : ""}<h2 class="gb">Tüm denemeler</h2><ul class="gl">${L.map(x => satir({ k: x.id, git: adres("denemeler", t, x.id), secili: ekran.genis && x === e, ad: tur === "BRANS" ? etiket(x, cfg()) : x.name, alt: [x.date && tarihUzun(x.date), x.publisher].filter(Boolean).join(", "), ek: netCubugu(x), son: sayi2(denemeNet(x)) }))}</ul>`,
      yan: e && ayrinti(e) };
  }, isler: {},
};
function ayrinti(e) {
  const T = denemeToplam(e);
  return { baslik: `${e.kind === "BRANS" ? "" : e.kind + " "}${e.name}`, alt: [e.date && tarihUzun(e.date), e.publisher].filter(Boolean).join(", "), ic: html`<div class="net-b"><span class="dev">${sayi2(T.net)}</span><p class="num">${T.d} doğru, ${T.y} yanlış, ${T.b} boş</p></div>${soruAciklama()}<div style="margin-top:8px">${e.scores.map(s => html`<div class="ds"><b>${s.ders}</b>${soruSeridi(s)}<span class="n num">${sayi2(net(s.d, s.y))}</span></div>`)}</div>
    ${[...new Set(e.mistakes.map(m => m.ders))].map(d => html`<h2 class="gb">${d}</h2><div class="sk" ${dn(d)}>${e.mistakes.map((m, i) => [m, i]).filter(([m]) => m.ders === d).map(([m, i]) => html`<button type="button" class="${m.durum === "Yanlış" ? "" : "b"}" data-is="git" data-h="${adres("denemeler", e.kind === "BRANS" ? "brans" : e.kind.toLowerCase(), e.id, i)}" aria-label="${`${m.soruNo ? m.soruNo + ". soru, " : ""}${konuAdi(m)}, ${m.durum}`}">${m.soruNo || "–"}<small>${m.hk || ""}</small></button>`)}</div>`)}` };
}
