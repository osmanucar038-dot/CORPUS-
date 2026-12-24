// Bugün — "Şimdi ne yapayım?" Tek ders, tek Başla, altında gün. Net, sayaç, grafik YOK.
// SAHİBİ: bugun mühendisi. Dışa açılanlar: planDuzenle({gun}), hatirlatmaEkle(). CSS: css/bugun.css. Şimdiki hal çalışan iskelettir.
import { html, ham, simge, dn, satir, liste, bos, bildir, sayfaAc, planAdi, blokSuresi, secSor } from "../ui.js";
import { db, bugun, exams, cfg, log, planlar, defter, veri, v2, v2Yaz, sinavaGun, ekran, sakla, adres, yenile, yerel } from "../ortak.js";
import { planGetir, tarihUzun, kodListesi, sure, enerjiVer, ENERJI } from "../core.js"; import * as O from "../oturum.js"; import { konuPuanlari, konuOnerileri, neden } from "../motor.js"; import { bekleyenler, GUNLUK_SINIR } from "../tekrar.js";

const GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"], saatYaz = d => `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`;
const puan = sakla((e, c, d, l, s, v, g) => konuPuanlari({ exams: e, cfg: c, defter: d, log: l, seans: s, v2: v }, g));
let secili = null; // elle seçilen blok
const plan = () => planGetir(planlar(), bugun(), bugun());
const sirada = p => { const A = (p?.blocks || []).filter(b => !b.done); return A.find(b => b.id === secili) || A[0] || null };
const adYaz = d => { const [a, b] = planAdi(d); return html`${a}${b ? html`<small>${b}</small>` : ""}` };

function simdi(p) {
  const s = O.aktif(); if (s) { const n = O.sayilar(s); return html`<section class="simdi" data-k="simdi" ${dn(s.ders)}><h2>${s.konu ? html`${s.konu.split("|")[2]}<small>${s.ders}</small>` : adYaz(s.ders)}</h2><div class="akis"><i style="--p:${n.oran.toFixed(3)}"></i></div><p class="bilgi num"><b>${O.duruyor(s) ? "Durdu" : n.bitti ? n.fazla + " dk fazladan" : n.kalan + " dk kaldı"}</b>${n.bitti ? "" : " · Bitiş " + saatYaz(n.bitis)}</p><div class="dgr"><button type="button" class="d ders" data-is="git" data-h="#/seans">Oturuma dön</button><button type="button" class="d" data-is="oturum-bitir">Bitir</button></div></section>` }
  if (!p?.blocks?.length) return bos("Plan yok. Bir kez yaz, her gün gelsin.", "Planı yaz", "plan-duzenle");
  const b = sirada(p); if (!b) return html`<section class="simdi" data-k="simdi" data-d="yok"><h2>Bugünlük tamam.</h2><p class="bilgi">${p.blocks.length} dersin hepsi bitti.</p></section>`; const dk = O.blokDk(b) || O.VARSAYILAN_DK;
  return html`<section class="simdi" data-k="simdi" ${dn(b.ders)}><h2>${adYaz(b.ders)}</h2><p class="bilgi num"><b>${sure(dk).replace(/^0 sa /, "")}</b> · Bitiş ${saatYaz(new Date(Date.now() + dk * 6e4))}</p><div class="dgr"><button type="button" class="d ders" data-is="oturum-ac" data-ders="${b.ders}" data-dk="${dk}" data-plan="${b.id}" data-tur="${/^Branş|Sosyal branş/.test(b.ders) ? "brans" : b.ders === "Defter tekrarı" ? "defter" : b.ders === "Deneme analizi" ? "analiz" : "soru"}">${simge("oynat")}Başla</button><button type="button" class="d" data-is="tikle" data-id="${b.id}">Bitti</button>${p.blocks.filter(x => !x.done).length > 1 ? html`<button type="button" class="d" data-is="baska">Başka ders</button>` : ""}</div></section>`;
}
const blok = (b, sec) => { const [ad, ek] = planAdi(b.ders), dk = O.blokDk(b); return html`<li class="bl${b.done ? " bitti" : ""}${sec ? " secili" : ""}" data-k="${b.id}" ${dn(b.ders)} style="--dk:${dk || 40}"><button type="button" class="kut" data-is="tikle" data-id="${b.id}" aria-pressed="${String(!!b.done)}" aria-label="${b.ders} ${b.done ? "bitti" : "bitmedi"}"><i>${b.done ? simge("tik") : ""}</i></button><button type="button" class="gov" data-is="sec" data-id="${b.id}" ${b.done ? "disabled" : ""}><span>${ad}</span>${ek ? html`<em>${ek}</em>` : ""}<u>${blokSuresi(b)}</u></button></li>` };

function oneri() {
  const en = log().find(g => g.date === bugun())?.enerji || 0, o = konuOnerileri(puan(exams(), cfg(), defter(), log(), db.hepsi("seans"), v2(), bugun()), bugun(), { ertele: v2().ertele, enerji: en }), dn_ = bekleyenler(defter(), bugun(), v2().sinav.TYT).length;
  const L = [o.test && [o.test, "fetih" && "soru", 20, "test"], o.konu && [o.konu, "konu", 40, "konu"]].filter(Boolean).map(([t, tur, dk, ne]) => satir({ k: t.k, git: adres("fetih", "konular", t.k), ders: t.ders, ad: t.grup, alt: `${t.sc} ${t.ders} · ${neden(t)}`, son: dk + " dk", sonAlt: ne }));
  if (dn_) L.push(satir({ k: "tekrar", git: "#/defter", on: simge("defter"), ad: `${Math.min(dn_, GUNLUK_SINIR)} soru tekrar`, alt: "Karışık set", son: "" })); return L;
}
const bekleyen = () => { const k = kodListesi(exams(), cfg()).length, P = cfg().pending || []; return [...(k ? [satir({ k: "kod", git: "#/denemeler/tyt", ad: "Kod bekleyen soru", son: k })] : []), ...P.map((p, i) => satir({ k: "p" + i, is: "bekleyen", id: i, ad: p.text, alt: "Sonucu bekliyor", ok: true }))] };

export default {
  ciz() {
    const p = plan(), g = new Date(), b = sirada(p), O_ = p?.blocks?.length ? oneri() : [], W = bekleyen(), en = log().find(x => x.date === bugun())?.enerji, bitti = p?.blocks?.length && !b, dkT = f => (p?.blocks || []).filter(f).reduce((a, x) => a + O.blokDk(x), 0);
    return {
      baslik: "Bugün", alt: `${tarihUzun(bugun())} ${GUN[g.getDay()]} · Sınava ${sinavaGun()} gün`, arac: "", duzen: "esit", dar: "alt",
      ana: html`${simdi(p)}${p?.blocks?.length ? html`<h2 class="gb" data-k="gun-b">Gün<button type="button" class="d" data-is="plan-duzenle">Düzenle</button></h2><ul class="gun-s" data-k="gun">${p.blocks.map(x => blok(x, (O.aktif() ? O.aktif().plan : b?.id) === x.id))}</ul>${p.ifthen ? html`<p class="niyet" data-k="niyet">${p.ifthen}</p>` : ""}` : ""}`,
      yan: { ic: html`${O_.length ? html`<h2 class="gb" data-k="on-b">${bitti ? "Sıradaki iş" : "Vaktin kalırsa"}</h2>${liste(O_)}` : ""}${W.length ? html`<h2 class="gb" data-k="be-b">Bekleyenler</h2>${liste(W)}` : ""}<h2 class="gb" data-k="en-b">Enerji<span>${en ? ENERJI[en] : ""}</span></h2><div class="enerji" data-k="en" role="group" aria-label="Enerji">${[1, 2, 3, 4, 5].map(i => html`<button type="button" data-is="enerji" data-v="${i}" aria-pressed="${String(en === i)}" aria-label="${ENERJI[i]}">${i}</button>`)}</div><ul class="gl" data-k="ay" style="margin-top:32px">${satir({ k: "ayar", git: "#/ayarlar", on: simge("ayar"), ad: "Ayarlar" })}</ul>` },
    };
  },
  isler: {
    bekleyen(el) { import("./deneme-giris.js").then(m => m.denemeGir({ pending: +el.dataset.id })) },
    tikle(el) { const p = plan(), b = p.blocks.find(x => x.id === el.dataset.id), g = O.planTiki(bugun(), b.id, !b.done, `${planAdi(b.ders)[0]} ${b.done ? "geri açıldı" : "bitti"}`); if (secili === b.id) secili = null; bildir(`${planAdi(b.ders)[0]} ${b.done ? "geri açıldı" : "bitti"}`, { geri: g }) },
    sec(el) { secili = el.dataset.id }, baska() { const A = plan().blocks.filter(b => !b.done), i = A.findIndex(b => b.id === sirada(plan()).id); secili = A[(i + 1) % A.length].id },
    enerji(el) { const v = +el.dataset.v, d = db.al("log", bugun()); db.yaz("log", bugun(), enerjiVer(d, bugun(), d?.enerji === v ? undefined : v), { etiket: "Enerji" }) },
  },
};
export function planDuzenle() { sayfaAc({ baslik: "Planı düzenle", taslak: false, ciz: () => html`<p class="i2">Bu sayfa yapılacak.</p>` }) }
export function hatirlatmaEkle() { sayfaAc({ baslik: "Hatırlatma", taslak: false, ciz: () => html`<p class="i2">Bu sayfa yapılacak.</p>` }) }
