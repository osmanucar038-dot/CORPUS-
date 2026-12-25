// CORPUS 2 — arama: konu, deneme, defter sorusu. ⌘F ya da büyüteç. "ucgen" → "Üçgende Benzerlik".
import { html, sayfaAc, satir, liste, katla, bolmeli, konuAdi } from "./ui.js";
import { db, exams, cfg, defter, adres, yerel } from "./ortak.js"; import { konuHaritasi, denemeNet, sonucVar, sayi2, tarihUzun, etiket } from "./core.js";

const tara = (q, kap) => {
  const K = katla(q).split(/\s+/).filter(Boolean), puan = s => { const t = katla(s); return K.every(k => t.includes(k)) ? (t.startsWith(K[0]) ? 2 : 1) : 0 }, uy = sc => kap === "hepsi" || sc === kap;
  const konu = ["TYT", "AYT"].filter(uy).flatMap(sc => konuHaritasi(exams(), cfg(), sc).flatMap(([, L]) => L.map(g => ({ g, sc, p: puan(g.grup + " " + g.ders + " " + sc) })))).filter(x => x.p).sort((a, b) => b.p - a.p || b.g.tot - a.g.tot).slice(0, 12);
  const den = exams().filter(e => uy(e.kind === "AYT" ? "AYT" : "TYT")).map(e => ({ e, p: puan(etiket(e, cfg()) + " " + (e.publisher || "")) })).filter(x => x.p).sort((a, b) => (b.e.date || "").localeCompare(a.e.date || "")).slice(0, 6);
  const soru = defter().filter(d => uy(d.sinav || "TYT")).map(d => ({ d, p: puan([konuAdi(d), d.ders, d.kaynak].join(" ")) })).filter(x => x.p).slice(0, 6); return { konu, den, soru };
};
const konuSatir = ({ g, sc }) => satir({ k: "k" + sc + g.ders + g.grup, git: adres("fetih", "konular", `${sc}|${g.ders}|${g.grup}`), ders: g.ders, ad: g.grup, alt: `${sc} ${g.ders}`, son: g.tot ? g.tot + " kayıp" : "" });
/** Son açılan konular (app.js yazar); kapsamda olmayan ve artık bulunmayan konu çıkmaz */
const sonAcilan = kap => yerel.al("son-konular", []).flatMap(k => { const [sc, ders, ...g] = k.split("|"); if (kap !== "hepsi" && sc !== kap) return []; const x = konuHaritasi(exams(), cfg(), sc).flatMap(([, L]) => L).find(y => y.ders === ders && y.grup === g.join("|")); return x ? [{ g: x, sc }] : [] });
export function araAc() {
  const s = sayfaAc({ baslik: "Ara", taslak: false, durum: { q: "", kap: "hepsi" }, ciz: d => {
    const r = d.q.trim() ? tara(d.q, d.kap) : null, son = r ? [] : sonAcilan(d.kap);
    return html`<input class="alan ara" type="search" enterkeyhint="search" placeholder="Konu, deneme, soru" aria-label="Ara" data-girdi="q" value="${d.q}">${bolmeli({ is: "kap", secili: d.kap, etiket: "Kapsam", secenekler: [["hepsi", "Tümü"], ["TYT", "TYT"], ["AYT", "AYT"]] })}
    ${!r ? (son.length ? html`<h3 class="gb">Son açılanlar</h3>${liste(son.map(konuSatir))}` : "") : !r.konu.length && !r.den.length && !r.soru.length ? html`<p class="bos-s">Sonuç yok.</p>` : html`${r.konu.length ? html`<h3 class="gb">Konular</h3>${liste(r.konu.map(konuSatir))}` : ""}${r.den.length ? html`<h3 class="gb">Denemeler</h3>${liste(r.den.map(({ e }) => satir({ k: e.id, git: adres("denemeler", e.kind === "BRANS" ? "brans" : e.kind.toLowerCase(), e.id), ad: etiket(e, cfg()).replace(/ \(.*/, ""), alt: e.date ? tarihUzun(e.date) : db.hamTarih(e.id) || "Tarih yok", son: sonucVar(e) ? sayi2(denemeNet(e)) : "–" })))}` : ""}${r.soru.length ? html`<h3 class="gb">Defter</h3>${liste(r.soru.map(({ d }) => satir({ k: d.id, git: adres("defter", d.id), ders: d.ders, ad: konuAdi(d), alt: d.kaynak || d.ders })))}` : ""}`}`;
  }, girdi: { q: (v, el, e, s) => { s.d.q = v } }, isler: { kap: (el, e, s) => { s.d.kap = el.dataset.v } }, sonra: (el, s) => { if (!el._b) { el._b = 1; el.addEventListener("click", e => { if (e.target.closest("a[href]")) s.kapat() }) } } });
  s.el.querySelector("input").focus({ preventScroll: true }); // dokunuşun içinde: iPad klavyeyi ancak böyle açar
}
