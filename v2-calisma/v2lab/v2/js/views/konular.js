// Konular — Fetih'in ikinci bölmesi: bütün konular, durum, not, testler, kaçan sorular. CSS: css/konular.css (önek kn-).
// Yol: #/fetih/konular[/<"TYT|Fizik|Optik">]. Dışa açılan: fetihBas(secili) — Harita | Konular seçimi, fetih.js de kullanır.
// Haritadaki her iş burada da vardır: altıgene dokun = "Test çözdüm". VoiceOver'ın haritaya giden yolu bu listedir.
import { html, ham, simge, dn, satir, bolmeli, cipler, bos, altigen, altigenSira, bildir, sayfaAc, sayac, menuAc, paylas, geriOgesi, tumuSatiri, katla, $, $$ } from "../ui.js";
import { db, exams as kayitlar, cfg, defter, seans, adres, git, ekran, yerel, bugun, sakla, v2, v2Yaz } from "../ortak.js";
import { SABLON, KONU_DURUM, KONU_DURUM_ACIKLAMA, HATA_KODU, konuYaz, fetihAdet, fetihOzeti, fetihRaporu, testSayisi, testEkle, testSil, yanlisRef, yanlisYeri, deftereTasi, seri, tarihUzun, kisaAdi, yuzde, bugun as gunYap } from "../core.js";
import { konuDenemeleri, kaybinYarisi, testBasarisi, gunFarki, SONRAKI_ADIM, saglamGunleri } from "../motor.js"; import { aktif, ayirRef } from "../oturum.js"; import { metinBirlestir } from "../birles.js";

export const fetihBas = secili => bolmeli({ secenekler: [["harita", "Harita"], ["konular", "Konular"]], secili, etiket: "Görünüm", href: v => adres("fetih", v) });

/* ================= hesap ================= */
const KOK = adres("fetih", "konular"), KOD = Object.fromEntries(HATA_KODU), AY = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const BOS_AYAR = { series: [], topics: {}, pending: [], reminders: [] }, SIRA = [["kayip", "Kayba göre"], ["eski", "Uzun süredir bakılmayan"], ["ad", "Ada göre"]];
/** Kayıttaki günü "YYYY-AA-GG" yapar. Saatli kayıt ("2026-12-20T10:00:00Z") cihazın gününe çevrilir, "24.12.2026" da okunur, tanınmayan tarih "" olur. */
function gunu(s) {
  s = String(s ?? "").trim(); if (/^\d{4}-\d\d-\d\d$/.test(s)) return gunFarki(s, s) === 0 ? s : "";
  const t = /^\d{4}-\d\d-\d\d[T ]\d/.test(s) && new Date(s.replace(" ", "T")); if (t) return isNaN(t) ? gunu(s.slice(0, 10)) : gunYap(t);
  const n = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(s); return n ? gunu(`${n[3]}-${n[2].padStart(2, "0")}-${n[1].padStart(2, "0")}`) : "";
}
const gunlu = x => { const d = gunu(x.date); return d === (x.date ?? "") ? x : { ...x, date: d } };
/** Bu ekranın okuduğu denemeler: günler tek biçimde. Yazarken belge kimliğiyle yeniden alınır, kayda dokunulmaz. */
const duzgun = sakla(E => E.map(gunlu)), exams = () => duzgun(kayitlar());
const kapsam = e => e.kind === "AYT" ? "AYT" : "TYT", kisalt = (s, n = 32) => s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
const denemeAdi = e => `${e.kind === "BRANS" ? seri(cfg(), e.series)?.label || "Branş" : e.kind} ${kisaAdi(e)}`.trim();
const turYol = e => e.kind === "BRANS" ? "brans" : kapsam(e).toLowerCase(), topla = (L, f) => L.reduce((a, x) => a + f(x), 0);

/**
 * Bir sınavın bütün konuları. Kayıtta grup boşsa konu adı kullanılır, adet yoksa 1 sayılır: satırdaki sayı = altıgen sayısı = sorular.
 * → [{k, sc, ders, grup, t:{s,n}, rows:[{e,m,i,a,hx}], tot, y, b, u, gun:Set, seanslar}]   hx: [{on,saglam,disi}]
 */
const topluKonu = sakla((E, C, D, S, sc) => {
  const M = new Map(), al = (ders, grup) => { const k = `${sc}|${ders}|${grup}`; if (!M.has(k)) M.set(k, { k, sc, ders, grup, t: C.topics?.[k], rows: [], gun: new Set(), seanslar: [] }); return M.get(k) };
  for (const e of E) if (kapsam(e) === sc) (e.mistakes || []).forEach((m, i) => { al(m.ders || "", m.grup || m.konu || "").rows.push({ e, m, i, a: Math.max(1, +m.adet || 1) }) });
  for (const k of Object.keys(C.topics || {})) { const [s, ders, ...g] = k.split("|"); if (s === sc && g.join("|")) al(ders, g.join("|")) }
  for (const q of D) if ((q.sinav || "TYT") === sc) { const g = M.get(`${sc}|${q.ders}|${q.grup || q.unite || q.konu}`); if (g) (q.reviews || []).forEach(r => gunu(r?.date) && g.gun.add(gunu(r.date))) }
  for (const d of S) for (const s of d.list || []) { const g = s.konu && M.get(s.konu); if (g) { const gun = gunu(d.date || d.id); if (gun) g.gun.add(gun); g.seanslar.push({ ...s, date: gun }) } }
  for (const g of M.values()) {
    const sonKayip = g.rows.reduce((a, r) => (r.e.date || "") > a ? r.e.date : a, "");
    g.rows.sort((a, b) => (b.e.date || "").localeCompare(a.e.date || "") || (b.e.no || 0) - (a.e.no || 0) || a.i - b.i);
    for (const r of g.rows) {
      const { e, m, a } = r, n = testSayisi(m); (m.testler || []).forEach(t => gunu(t?.date) && g.gun.add(gunu(t.date)));
      r.neden = m.defter ? "defter" : !e.date ? "tarih" : e.date < (C.fetihStart || "") ? "eski" : !fetihAdet(m, e, C) ? "bilmiyorum" : "";
      r.hx = Array.from({ length: a }, (_, i) => ({ on: i < n, disi: !!r.neden, saglam: i < n && saglamGunleri(m, { date: gunu(m.testler[i]?.date) }, sonKayip).length > 1 }));
    }
    g.tot = topla(g.rows, r => r.a); g.y = topla(g.rows, r => r.m.durum === "Yanlış" ? r.a : 0); g.b = g.tot - g.y; g.u = topla(g.rows, r => r.m.tip === "BİLİNMEYEN KONU" ? r.a : 0);
    g.hx = g.rows.flatMap(r => r.hx); g.son = [...g.gun].sort().at(-1) || "";
  }
  return [...M.values()].sort((a, b) => b.tot - a.tot || a.grup.localeCompare(b.grup, "tr") || a.k.localeCompare(b.k));
});
const saklaIki = { TYT: null, AYT: null }; // iki sınavın sonucu ayrı saklanır, geçiş anında yeniden hesaplanmaz
const konular = sc => { const g = [exams(), cfg(), defter(), seans()], s = saklaIki[sc]; if (s && g.every((x, i) => x === s.g[i])) return s.L; const L = topluKonu(...g, sc); saklaIki[sc] = { g, L }; return L };
const konuBul = k => konular((k || "").startsWith("AYT|") ? "AYT" : "TYT").find(g => g.k === k);
const adi = g => g.grup || "Konusu yazılmamış";
const hexSay = H => ({ on: H.filter(h => h.on && !h.disi).length, acik: H.filter(h => !h.on && !h.disi).length, disi: H.filter(h => h.disi).length });
const acikYer = g => { const r = g.rows.find(r => !r.neden && testSayisi(r.m) < r.a); return r && yanlisRef(r.e, r.i) };
/** Test sonuçları: girilmiş testler ve bu konunun oturumları. Yanlışı yazılmamış sonuç orana girmez, altıgen oturumu zaten test olarak yazılıdır. */
const yazili = x => x != null && x !== "", testleri = g => g.rows.flatMap(r => r.m.testler || []);
const basari = g => testBasarisi([...testleri(g), ...g.seanslar.filter(s => !s.ref && s.soru && s.tur !== "karisik").map(s => ({ d: Math.max(0, s.soru - (+s.y || 0) - (+s.b || 0)), y: s.y, b: s.b }))].filter(t => yazili(t.d) && yazili(t.y)));
/** Konu bilinmiyor mu? Durum yoksa kayıtların çoğu "BİLİNMEYEN KONU" ise evet (öneri motoruyla aynı). */
const calisilacak = g => g.t?.s ? ["Bilmiyorum", "Çalışıyorum"].includes(g.t.s) : g.u > g.tot / 2;
const onceki = d => { const n = gunFarki(d, bugun()); return n <= 0 ? "bugün" : n === 1 ? "dün" : n + " gün önce" };

/* ================= süzgeç ================= */
const suz = () => ({ ders: "", durum: "", sira: "kayip", ...yerel.al("konu-suz", {}) }), suzYaz = p => yerel.koy("konu-suz", { ...suz(), ...p });
const sinavi = k => k ? (k.startsWith("AYT|") ? "AYT" : "TYT") : yerel.al("konu-sc", "TYT");
function sirala(L, s) {
  if (s === "ad") return [...L].sort((a, b) => adi(a).localeCompare(adi(b), "tr")); if (s !== "eski") return L;
  return [...L].sort((a, b) => (a.t?.s === "Çalışmıyorum") - (b.t?.s === "Çalışmıyorum") || a.son.localeCompare(b.son) || b.tot - a.tot);
}

/* ================= liste ================= */
let iriYazi = false; // büyük yazıda "+9" aynı satırda kalsın diye daha az altıgen
const hexN = () => (ekran.genis ? 11 : ekran.g >= 700 ? 24 : ekran.g < 360 ? 7 : 10) - (iriYazi ? 3 : 0);
function konuSatiri(g, sec, f) {
  const s = hexSay(g.hx), H = [...g.hx].sort((a, b) => a.disi - b.disi || b.on - a.on), alt = [!f.ders && (g.ders || "Ders yok"), g.t?.s, f.sira === "eski" && (g.son ? onceki(g.son) : "hiç çalışılmadı")].filter(Boolean).join(" · ");
  return satir({ k: g.k, git: adres("fetih", "konular", g.k), ders: g.ders || "yok", ad: adi(g), alt, ek: g.tot ? html`<span class="kn-hx">${altigenSira(H, hexN())}</span>` : "", son: g.tot || null, secili: sec,
    etiket: [adi(g), g.ders, g.t?.s, g.tot ? `${g.tot} kayıp` : "kayıp yok", s.on && s.on + " fethedildi", s.acik && s.acik + " açık", f.sira === "eski" && (g.son ? onceki(g.son) : "hiç çalışılmadı")].filter(Boolean).join(", ") });
}
const scSec = sc => bolmeli({ is: "sc", secili: sc, etiket: "Sınav", secenekler: [["TYT", "TYT"], ["AYT", "AYT"]] });
function listeCiz(H, sc, k, G, f) {
  iriYazi = parseFloat(getComputedStyle(document.documentElement).fontSize) > 24;
  const D = [...new Set(H.map(g => g.ders))].map(d => [d, topla(H.filter(g => g.ders === d), g => g.tot)]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr"));
  const dersli = H.filter(g => !f.ders || g.ders === f.ders), say = d => dersli.filter(g => (g.t?.s || "-") === d).length, L = gorunen(H, k, f), kayip = L.filter(g => g.tot), temiz = L.filter(g => !g.tot), top = topla(kayip, g => g.tot);
  const y = f.sira === "kayip" ? kaybinYarisi(kayip.map(g => g.tot)) : 0, bol = y > 0 && kayip.length > 3 && y < kayip.length, sat = g => konuSatiri(g, ekran.genis && g === G, f), grup = (A, k) => html`<ul class="gl kn-l" data-k="${k}">${A.map(sat)}</ul>`;
  const cumle = bol ? `${f.durum ? "Bu listede kaybın" : f.ders ? f.ders + " kaybının" : "Kaybın"} yarısı ${y} konuda.` : `${L.length} konu${top ? `, ${top} kayıp` : ""}.`;
  return html`${ekran.g < 820 ? html`<button type="button" class="alan ara kn-ara" data-k="ara" data-is="ara">${simge("ara")}Konu, deneme, soru</button>` : ""}
    <div class="kn-ders" data-k="ders">${cipler({ is: "ders", secili: f.ders, etiket: "Ders", L: [{ v: "", ad: "Tümü", sayi: topla(H, g => g.tot) || null }, ...D.map(([d, n]) => ({ v: d, ad: d || "Ders yok", ders: d || "yok", sayi: n || null }))] })}</div>
    <div class="kn-suz" data-k="suz">${scSec(sc)}<label class="acilir"><select data-girdi="durumSuz" aria-label="Durum">${[["", "Durum: tümü"], ...KONU_DURUM.map(d => [d, d]), ["-", "Yazılmamış"]].filter(([v]) => !v || v === f.durum || say(v)).map(([v, ad]) => html`<option value="${v}" ${v === f.durum ? ham("selected") : ""}>${ad}${v ? ` (${say(v)})` : ""}</option>`)}</select></label></div>
    ${!L.length ? html`<div class="bos" data-k="yok"><p>Bu süzgeçte konu yok.</p><button type="button" class="d" data-is="suzSil">Süzgeci kaldır</button></div>` : html`<div class="kn-bas" data-k="cumle"><h2 class="t3">${cumle}</h2>${kayip.length ? html`<span aria-hidden="true">Kayıp</span>` : ""}</div>
    ${bol ? html`${grup(kayip.slice(0, y), "l1")}<p class="kn-bol" data-k="bol"><span>Kaybın yarısı</span></p>${grup(kayip.slice(y), "l2")}` : kayip.length ? grup(kayip, "l1") : ""}
    ${temiz.length ? html`${kayip.length ? html`<h2 class="gb" data-k="t-b">Kayıp yok</h2>` : ""}${grup(temiz, "l3")}` : ""}`}`;
}
const uyar = (g, f) => (!f.ders || g.ders === f.ders) && (!f.durum || (g.t?.s || "-") === f.durum);
/** Açık konu süzgece uymasa da listede kalır: durumu değişen satır parmağın altından kaçmaz. */
const gorunen = (H, k, f) => sirala(H.filter(g => g.k === k || uyar(g, f)), f.sira);

/* ================= ayrıntı ================= */
const ANA_DERS = ["Matematik", "Fizik", "Kimya", "Biyoloji"], oturumDers = g => ANA_DERS.includes(g.ders) ? `${g.sc} ${g.ders}` : g.ders || "Diğer";
const oturumVeri = (g, tur, dk, ref) => ham(Object.entries({ is: "oturum-ac", ders: oturumDers(g), sc: g.sc, konu: g.grup ? g.k : "", tur, dk, ref }).filter(x => x[1]).map(([a, v]) => String(html`data-${a}="${v}"`)).join(" "));
const kayma = n => ({ 1: "inde", 2: "sinde", 3: "ünde", 4: "ünde" })[n];

/** Son denemelerde bu konu: her sütun bir deneme, her altıgen bir kayıp. */
function denemeler(g) {
  const D = konuDenemeleri(exams(), g.sc, g.ders, bugun()); if (!D.length || !g.tot) return "";
  const K = D.map(e => [e, g.rows.filter(r => r.e === e).flatMap(r => r.hx)]), n = K.filter(x => x[1].length).length, s = hexSay(K.flatMap(x => x[1])); let ay = "";
  const metin = D.length === 1 ? `Son denemede ${n ? "kaçtı" : "kaçmadı"}.` : n ? `Son ${D.length} denemenin ${n}'${kayma(n)} kaçtı.` : `Son ${D.length} ${g.sc}'de kaçmadı.`;
  return html`<h2 class="gb" data-k="d-b">Denemelerde</h2><div class="kart" data-k="d"><p class="t3">${metin}</p>
    ${n ? html`<div class="kn-sut" ${dn(g.ders)} role="img" aria-label="${K.map(([e, h]) => `${tarihUzun(e.date)}, ${denemeAdi(e)}: ${h.length || "yok"}`).join(". ")}">${K.map(([e, h]) => { const [, m, d] = e.date.split("-"), yeniAy = m !== ay; ay = m; return html`<div><span class="kn-yig">${h.length ? h.slice(0, 5).map(x => altigen(x.disi ? "disi" : x.saglam ? "saglam" : x.on ? "fethedildi" : "acik")) : ham("<i></i>")}${h.length > 5 ? html`<b class="num">+${h.length - 5}</b>` : ""}</span><small class="num">${+d}<br>${yeniAy ? AY[+m - 1] : ham("&nbsp;")}</small></div>` })}</div>
    <p class="kn-lej num" ${dn(g.ders)}>${s.on ? html`<span>${altigen("fethedildi")}${s.on} fethedildi</span>` : ""}${s.acik ? html`<span>${altigen("acik")}${s.acik} açık</span>` : ""}${s.disi ? html`<span>${altigen("disi")}${s.disi} harita dışı</span>` : ""}</p>` : ""}</div>`;
}

/** Hata kodları ve en çok görülen kodun sonraki adımı (arastirma Kural 5). Kayıpların yarısı ya da 5 soru kodlanmadan dağılım da adım da yok. */
function kodlar(g, birincil) {
  if (!g.tot) return ""; const kodlu = topla(g.rows, r => KOD[r.m.hk] ? r.a : 0), yeter = kodlu >= 5 || kodlu > g.tot / 2, kodsuz = g.tot - kodlu;
  const sonKod = k => g.rows.findIndex(r => r.m.hk === k); // eşitlikte en yeni görülen kod önde
  const S = !yeter ? [] : HATA_KODU.map(([k, ad]) => [k, ad, topla(g.rows, r => r.m.hk === k ? r.a : 0)]).filter(x => x[2]).sort((a, b) => b[2] - a[2] || sonKod(a[0]) - sonKod(b[0])), bosRow = g.rows.find(r => !KOD[r.m.hk] && r.m.img) || g.rows.find(r => !KOD[r.m.hk]);
  const a = S.length && SONRAKI_ADIM[S[0][0]]; let adim = "";
  if (a) {
    const T = a.is === "defter" ? tasinacak(g, S[0][0]) : [], ic = (ad, ok) => html`<span class="st-o"><small>${S[0][1]} için sonraki adım</small><b>${ad}</b>${ad === a.metin ? "" : html`<small>${a.metin}</small>`}</span>${ok ? simge("ileri", "ok") : ""}`, tur = a.tur || "soru";
    if (a.is === "defter") adim = T.length ? html`<button type="button" class="st" data-is="defterAl" data-konu="${g.k}" data-kod="${S[0][0]}">${ic(`${T.length} soruyu deftere al`, true)}</button>` : html`<div class="st">${ic(a.metin)}</div>`;
    else adim = aktif() || birincil.tur === tur ? html`<div class="st">${ic(a.ad)}</div>` : html`<button type="button" class="st" ${oturumVeri(g, tur, a.dk)}>${ic(`${a.dk} dk ${a.ad.toLocaleLowerCase("tr")}`, true)}</button>`; // aynı türü baştaki düğme başlatır, ikinci başlat yok
  }
  return html`<h2 class="gb" data-k="k-b">Neden kaçtı?</h2><ul class="gl" data-k="k" ${dn(g.ders)}>${S.map(([k, ad, n]) => html`<li data-k="kod-${k}"><div class="st kn-kod"><b>${ad}</b><span class="kn-pay" aria-hidden="true"><i style="width:${n / g.tot * 100}%"></i></span><b class="num">${n}</b></div></li>`)}${bosRow ? satir({ k: "kodsuz", git: adres("denemeler", turYol(bosRow.e), bosRow.e.id, bosRow.i), ad: yeter ? "Kodsuz" : `${kodlu} / ${g.tot} kodlu`, alt: "Kodsuz ilk soruyu aç", son: yeter ? kodsuz : null }) : ""}</ul>${adim ? html`<div class="gl kn-adim" data-k="adim">${adim}</div>` : ""}`;
}
/** Deftere gidebilecek sorular: kodu bu olan, defterde olmayan, testi çözülmemiş ve hangi soru olduğu belli olan */
const tasinacak = (g, kod) => g.rows.filter(r => r.m.hk === kod && !r.m.defter && !testSayisi(r.m) && (r.m.img || r.m.soruNo));

const dyb = t => [t.d != null && t.d + " doğru", t.y != null && t.y + " yanlış", t.b != null && t.b + " boş"].filter(Boolean).join(", ");
function calismalar(g) {
  const L = [...g.rows.flatMap(r => (r.m.testler || []).map((t, i) => ({ date: gunu(t?.date), t: t || {}, r, i }))), ...g.seanslar.filter(s => !s.ref).map(s => ({ date: s.date, s }))].sort((a, b) => b.date.localeCompare(a.date)); if (!L.length) return "";
  const G = uzun.has("c" + g.k) ? L : L.slice(0, 5);
  return html`<h2 class="gb" data-k="c-b">Çalışmalar</h2><ul class="gl" data-k="c">${G.map((x, i) => x.t ? satir({ k: "t" + yanlisRef(x.r.e, x.r.i) + x.i, is: "testAc", id: yanlisRef(x.r.e, x.r.i) + "|" + x.i, on: html`<span ${dn(g.ders)}>${altigen("fethedildi")}</span>`, ad: x.date ? tarihUzun(x.date) : "Tarihsiz test", alt: dyb(x.t) || "Sonuç yazılmadı", sonAlt: ekran.g >= 700 ? kisalt(denemeAdi(x.r.e), 28) : "", ok: true, etiket: `Test, ${x.date ? tarihUzun(x.date) : "tarihsiz"}, ${dyb(x.t) || "sonuç yazılmadı"}` })
    : satir({ k: "s" + (x.s.id || i), on: html`<span class="kn-saat">${simge("saat")}</span>`, ad: tarihUzun(x.date), alt: [`${x.s.dk || 0} dk`, x.s.tur === "karisik" && "karışık", x.s.soru && x.s.soru + " soru", x.s.y && x.s.y + " yanlış", x.s.b && x.s.b + " boş"].filter(Boolean).join(", ") }))}${dahasi("c" + g.k, L.length, G.length)}</ul>`;
}
const uzun = new Set(), dahasi = (k, n, g) => n > g ? tumuSatiri({ is: "uzat", v: k, n }) : "";

const soruYaz = m => m.soruNo ? /^\d+$/.test(m.soruNo) ? m.soruNo + ". soru" : "Soru " + m.soruNo : "";
function sorular(g) {
  if (!g.rows.length) return ""; const R = uzun.has("s" + g.k) ? g.rows : g.rows.slice(0, 5);
  return html`<h2 class="gb" data-k="s-b">Sorular</h2><ul class="gl kn-sor" data-k="s" ${dn(g.ders)}>${R.map(({ e, m, i, a, neden, hx }) => {
    const n = Math.min(a, testSayisi(m)), ref = yanlisRef(e, i), ad = denemeAdi(e), soru = [soruYaz(m), m.durum].filter(Boolean).join(", "), alt = [soru, KOD[m.hk], neden === "defter" ? "Defterde" : "", m.grup && m.konu && m.konu !== m.grup ? m.konu : ""].filter(Boolean).join(" · "), h = altigen(neden ? "disi" : n >= a ? (hx[0].saglam ? "saglam" : "fethedildi") : "acik");
    return html`<li data-k="${ref}">${neden ? html`<span class="kn-hex" title="Haritada yok">${h}</span>` : html`<button type="button" class="kn-hex" data-is="test" data-id="${ref}" aria-label="${`${n >= a ? "Test çözüldü, sonucu aç" : "Test çözdüm"}: ${ad}${soruYaz(m) ? ", " + soruYaz(m) : ""}${a > 1 ? `, ${n} / ${a}` : ""}`}">${h}${a > 1 ? html`<small class="num">${n}/${a}</small>` : ""}</button>`}<a class="st" href="${adres("denemeler", turYol(e), e.id, i)}"><span class="st-o"><b>${ad}</b>${alt ? html`<small>${alt}</small>` : ""}</span>${m.img ? simge("foto", "kn-foto") : ""}<span class="st-s num"><small>${e.date ? `${+e.date.slice(8)} ${AY[+e.date.slice(5, 7) - 1]}` : ""}</small></span>${simge("ileri", "ok")}</a></li>` })}${dahasi("s" + g.k, g.rows.length, R.length)}</ul>`;
}

/* Not kendiliğinden kaydolur: yazı durunca, alandan çıkınca ya da ekran değişince. not: {k, v, a}, a = öğrenci yazmaya başladığında alanda duran kayıt. */
let not = null, notT = 0; const notu = k => cfg().topics?.[k]?.n || "";
/** a: alandaki ilk yazı, b: öğrencinin yazdığı, s: kayıttaki şimdiki hal. Öteki cihaz da değiştirdiyse satır satır birleşir: iki yanın eklediği kalır, ortak satır ikilenmez, sildiği satır geri gelmez. */
function notBirles(a, b, s) {
  if (b === a || s === a || !s || (b && !a)) return metinBirlestir(a, b, s, "n");
  const [A, B, S] = [a, b, s].map(x => x ? x.split("\n") : []), R = S.filter(x => !A.includes(x) || B.includes(x)); let yer = -1;
  B.forEach((x, i) => {
    if (R.includes(x)) { yer = R.indexOf(x) + 1; return } if (A.includes(x)) return; // ortak satır · ötekinin sildiği satır
    if (yer < 0) { const son = B.slice(i + 1).find(y => R.includes(y)); yer = son == null ? R.length : R.indexOf(son) } else while (yer < R.length && !B.includes(R[yer])) yer++;
    R.splice(yer++, 0, x);
  });
  return R.join("\n").trim();
}
function notYaz() {
  clearTimeout(notT); const n = not; not = null; if (!n) return; const a = n.a.trim(), b = n.v.trim(); let son = b;
  db.guncelle("meta", "config", c => { const s = (c.topics?.[n.k]?.n || "").trim(); son = notBirles(a, b, s); return son === s ? c : konuYaz(c, n.k, { n: son }, bugun()) }, { taslak: BOS_AYAR, etiket: "Not" });
  const ta = $("#yan .kn-not"); if (ta?.dataset.konu === n.k) notTazele(ta); if (son !== b && b !== a) bildir("Yazı iki cihazda değişmiş. İkisi de duruyor.", { sure: 5000 });
}
/** Kaydedilmemiş yazı yoksa alan kayıttaki notu gösterir, odaktayken de; imleç kendi yazısının içinde kalır */
function notTazele(ta) {
  if (not) return; const n = notu(ta.dataset.konu), v = ta.value.trim(); ta._a = n; if (v === n.trim()) return;
  const odak = document.activeElement === ta, bas = v ? n.indexOf(v) : -1, yer = bas < 0 ? n.length : bas + Math.min(ta.selectionStart, v.length); ta.value = n; if (odak) ta.setSelectionRange(yer, yer);
}
document.addEventListener("visibilitychange", () => { if (document.hidden) notYaz() }); addEventListener("pagehide", notYaz);

function ayrinti(g) {
  const b = basari(g), calis = calisilacak(g), ref = calis ? "" : acikYer(g), pr = calis ? { tur: "konu", dk: 40 } : { tur: "soru", dk: 20 }, s = hexSay(g.hx), notV = not?.k === g.k ? not.v : notu(g.k), du = KONU_DURUM.indexOf(g.t?.s);
  const kucuk = !b.s ? (testleri(g).some(t => yazili(t?.d)) ? "Yanlış sayısı yazılmadı" : "Sonuç yok") : b.s < 10 ? "Veri az" : b.s < 20 ? "" : yuzde(b.oran).replace(",0", "");
  return { baslik: adi(g), arac: g.rows.length || g.t || db.gecmis().length ? html`<button type="button" class="yuv dolu" data-is="konuMenu" data-konu="${g.k}" aria-label="Diğer" aria-haspopup="menu">${simge("nokta3")}</button>` : "", alt: `${g.sc} ${g.ders || "Ders yok"}${g.tot ? ` · ${[g.y && g.y + " yanlış", g.b && g.b + " boş"].filter(Boolean).join(", ")}` : ""}`,
    ic: html`<div class="kn" data-k="kn"><div class="kn-ust" ${dn(g.ders)}><div class="dgr">${aktif() || !g.grup ? "" : html`<button type="button" class="d ders" ${oturumVeri(g, ref ? "fetih" : pr.tur, pr.dk, ref)}>${simge("oynat")}${calis ? "40 dk konu çalış" : "20 dk test çöz"}</button>`}${s.on + s.acik ? html`<a class="d" href="${haritaYolu(g)}">${simge("fetih")}Haritada gör</a>` : ""}</div></div>
    <dl class="kn-say num"><div><dd>${g.tot}</dd><dt>Kayıp</dt></div><div><dd>${g.gun.size}</dd><dt>Çalışılan gün${g.son ? html`<small>Son: ${onceki(g.son)}</small>` : ""}</dt></div><div><dd>${b.s ? html`${b.d}<i>/${b.s}</i>` : "–"}</dd><dt>Test doğrusu${kucuk ? html`<small>${kucuk}</small>` : ""}</dt></div></dl>
    ${g.grup ? html`<h2 class="gb" data-k="du-b">Durum</h2><div class="cips sar" data-k="du" role="group" aria-label="Durum">${KONU_DURUM.map(d => html`<button type="button" class="cip" data-is="durum" data-konu="${g.k}" data-v="${d}" aria-pressed="${String(g.t?.s === d)}">${d}</button>`)}</div>${du >= 0 ? html`<p class="i2 kn-dac" data-k="du-a">${KONU_DURUM_ACIKLAMA[du]}</p>` : ""}
    <textarea class="alan kn-not" data-k="not-${g.k}" data-girdi="not" data-konu="${g.k}" rows="1" maxlength="${Math.max(600, notV.length + 100)}" placeholder="Not: eksik kalan kısım" aria-label="Not">${notV}</textarea>` : ""}
    ${denemeler(g)}${sorular(g)}${kodlar(g, pr)}${calismalar(g)}</div>` };
}
const haritaYolu = g => { const r = g.rows.find(r => !r.neden && testSayisi(r.m) < r.a) || g.rows.find(r => !r.neden); return r ? adres("fetih", "harita", `${yanlisRef(r.e, r.i)}|${Math.min(r.a - 1, testSayisi(r.m))}`) : adres("fetih", "harita") };

/* ================= yazan işler ================= */
const altigenSayisi = () => fetihOzeti(exams(), cfg(), bugun()).t;
/** Durum haritayı değiştirdiyse söyler; değiştirmediyse satırdaki tik yeter. */
function haritaSoyle(once, geri) { const f = altigenSayisi() - once; if (f && geri) bildir(f < 0 ? `Haritadan ${-f} altıgen çıktı` : `${f} altıgen açıldı`, { geri }) }
const yanlis = (ref, m) => { const [id, i] = ayirRef(ref), e = db.al("exams", id), mi = yanlisYeri(e, i, m); return mi < 0 ? null : { id, mi, e, m: e.mistakes[mi] } };
const yanlisYaz = (y, f, etiket) => db.guncelle("exams", y.id, e => { const i = yanlisYeri(e, y.mi, y.m); return i < 0 ? e : f(e, i) }, { etiket });
/** Testin şimdiki sırası; silinmişse -1. Eski kayıtta kimlik yoksa sırası ve günüyle bulunur. */
function testYeri(L, t, sira) {
  if (t.id) return L.findIndex(x => x?.id === t.id); const ayni = x => x && !x.id && (x.date || "") === (t.date || ""); if (ayni(L[sira])) return sira;
  const B = L.filter(ayni); return B.length === 1 ? L.indexOf(B[0]) : -1;
}

/** Bir testin sonucu: Fetih haritası da bu sayfayı açar. bek: {m, t} verilirse soru ve test sırasına değil kendisine göre bulunur. */
export function testSonucu(ref, sira, bek) {
  const y = yanlis(ref, bek?.m), L = y?.m.testler || [], no = bek ? testYeri(L, bek.t, sira) : sira, t = L[no]; if (!t) { if (bek) bildir("Bu test silinmiş."); return }
  const v = x => x == null || x === "" ? null : +x || 0, SAYI = ["d", "y", "b"], simdi = { d: v(t.d), y: v(t.y), b: v(t.b) }, vardi = SAYI.some(k => simdi[k] != null), ad = y.m.grup || y.m.konu || y.m.ders || "Konu yok";
  const gecerli = d => vardi && SAYI.every(k => d[k] == null) ? true : d.d == null ? "Doğru sayısını yaz" : d.d + (d.y || 0) + (d.b || 0) ? true : "Soru sayısı 0 olamaz";
  /** Testin sorusu: kimlikli test hangi soruda duruyorsa odur, yoksa beklenen sorunun yeri */
  const soruYeri = e => { const i = t.id && e ? e.mistakes.findIndex(m => testYeri(m.testler || [], t) >= 0) : -1; return i >= 0 ? i : yanlisYeri(e, y.mi, y.m) };
  /** Yalnız bu formda değişen sayılar kaydın son haline yazılır. → "" yazıldı | "test" | "soru" | "deneme": o kayıt silinmiş, hiçbir şey yazılmadı. yeniden: silineni geri koyar */
  const yazdir = (d, yeniden) => {
    let yok = ""; const fark = Object.fromEntries(SAYI.filter(k => d[k] !== d.ilk[k]).map(k => [k, d[k]]));
    const g = db.toplu(`${kisalt(ad)} sonucu`, tx => {
      let e = tx.al("exams", y.id), i = soruYeri(e); if (i < 0) { yok = e ? "soru" : "deneme"; if (!yeniden) return; if (e) i = e.mistakes.push(structuredClone(y.m)) - 1; else { e = structuredClone(y.e); i = y.mi } }
      const T = e.mistakes[i].testler ||= [], n = testYeri(T, t, no); if (n >= 0) Object.assign(T[n], fark); else { yok ||= "test"; if (!yeniden) return; T.splice(Math.min(no, T.length), 0, { ...t, ...fark }) }
      tx.yaz("exams", y.id, e);
    });
    if (g) bildir("Sonuç yazıldı", { geri: g }); return yeniden ? "" : yok;
  };
  const s = sayfaAc({ ad: `test-${t.id || ref + "-" + no}`, baslik: "Test sonucu", durum: { ...simdi, ilk: simdi }, gecerli,
    ciz: d => html`<p class="t3 kn-tad">${ad}</p><p class="i2 kn-talt">${[gunu(t.date) ? tarihUzun(gunu(t.date)) : "Tarih yok", denemeAdi(y.e), soruYaz(y.m)].filter(Boolean).join(" · ")}</p>${sayac({ ad: "d", etiket: "Doğru", deger: d.d })}${sayac({ ad: "y", etiket: "Yanlış", deger: d.y })}${sayac({ ad: "b", etiket: "Boş", deger: d.b })}<button type="button" class="d sil tam" data-is="sil">Testi sil</button>`,
    isler: { eksi: (el, e, z) => { const a = el.dataset.ad; z.d[a] = Math.max(0, (z.d[a] || 0) - 1) }, artir: (el, e, z) => { const a = el.dataset.ad; z.d[a] = Math.min(999, (z.d[a] || 0) + 1) },
      sil: (el, e, z) => { const g = db.guncelle("exams", y.id, e => { const i = soruYeri(e), n = i < 0 ? -1 : testYeri(e.mistakes[i].testler || [], t, no); return n < 0 ? e : testSil(e, i, n) }, { etiket: "Test silindi" }); z.kapat(); bildir(g ? "Test silindi" : "Bu test silinmiş.", { geri: g }) } },
    girdi: { sayi: (x, el, e, z) => { const s = x.replace(/\D/g, ""); z.d[el.dataset.ad] = s === "" ? null : +s; if (s !== x) el.value = s } },
    kaydet(d, z) {
      const yok = yazdir(d); if (!yok) return; z.def.ad = ""; yerel.koy(`taslak-test-${t.id || ref + "-" + no}`, null); // silinen testin taslağı bir daha açılamaz: yazılan açık sayfada durur
      if (yok === "soru" && !y.m.id) bildir("Yazılmadı. Bu soru listede artık yok.", { sahip: z }); // kimliksiz soru düzenlenmiş de olabilir, ikincisi eklenmez
      else bildir(`Bu ${yok} silinmiş.`, { sahip: z, eylem: ["Yeniden kaydet", () => { if (z.acik && gecerli(z.d) === true) { yazdir(z.d, true); z.kapat() } }] }); return false;
    } });
  if (s.taslakti) { const o = s.d.ilk || simdi; for (const k of SAYI) if (s.d[k] === o[k]) s.d[k] = simdi[k]; s.d.ilk = simdi; s.ciz() } // taslakta dokunulmamış sayılar kaydın son halini alır
}

export function konuEkle({ sc = sinavi(), ders = "" } = {}) {
  if (!SABLON[sc].some(x => x[0] === ders)) ders = "";
  const ad = d => d.ad.replace(/\|/g, "/").replace(/\s+/g, " ").trim(), var_ = d => konular(d.sc).find(g => g.ders === d.ders && katla(g.grup) === katla(ad(d)));
  sayfaAc({ ad: "konu-ekle", baslik: "Konu ekle", durum: { sc, ders, ad: "", s: "" }, dolu: d => !!(d.ad.trim() || d.s), gecerli: d => !d.ders ? "Ders seç" : !ad(d) ? "Konu adını yaz" : var_(d) ? "Bu konu listede var." : !d.s ? "Durum seç" : true,
    ciz: d => html`<div class="kn-ekle">${bolmeli({ is: "sc", secili: d.sc, etiket: "Sınav", sinif: "tam", secenekler: [["TYT", "TYT"], ["AYT", "AYT"]] })}<h3>Ders</h3>${cipler({ is: "ders", secili: d.ders, etiket: "Ders", L: SABLON[d.sc].map(([x]) => ({ v: x, ad: x, ders: x })) })}<label class="et">Konu<input class="alan" type="text" maxlength="80" enterkeyhint="done" autocomplete="off" data-girdi="ad" value="${d.ad}"></label><h3>Durum</h3>${cipler({ is: "s", secili: d.s, etiket: "Durum", L: KONU_DURUM.map(x => ({ v: x, ad: x })) })}</div>`,
    isler: { sc: (el, e, z) => { z.d.sc = el.dataset.v; if (!SABLON[z.d.sc].some(x => x[0] === z.d.ders)) z.d.ders = "" }, ders: (el, e, z) => { z.d.ders = el.dataset.v }, s: (el, e, z) => { z.d.s = el.dataset.v } }, girdi: { ad: (v, el, e, z) => { z.d.ad = v } },
    kaydet: d => { const k = `${d.sc}|${d.ders}|${ad(d)}`, once = altigenSayisi(), g = db.guncelle("meta", "config", c => konuYaz(c, k, { s: d.s }, bugun()), { taslak: BOS_AYAR, etiket: `${kisalt(ad(d))} eklendi` }); yerel.koy("konu-sc", d.sc); git(adres("fetih", "konular", k), { yerine: ekran.genis }); haritaSoyle(once, g) } });
}

const siraAc = el => menuAc(el, SIRA.map(([v, ad]) => ({ ad, secili: suz().sira === v, is: () => suzYaz({ sira: v }) })));
const isler = {
  sc(el) { yerel.koy("konu-sc", el.dataset.v); notYaz(); git(KOK, { yerine: true }); $("#ana").scrollTop = 0 },
  ders(el) { suzYaz({ ders: el.dataset.v }) }, suzSil() { suzYaz({ ders: "", durum: "" }) }, uzat(el) { uzun.add(el.dataset.v) },
  menu(el) {
    const sc = el.dataset.sc; menuAc(el, [{ ad: "Sırala", simge: "tut", is: () => siraAc(el) }, { ad: "Konu ekle", simge: "arti", is: () => konuEkle({ sc, ders: suz().ders }) },
      altigenSayisi() ? { ad: "Koç raporu", simge: "paylas", is: () => { paylas("Koç raporu", fetihRaporu(exams(), cfg(), bugun())) } } : null, { ad: "Uzay ve ısı tablosu", simge: "ileri", is: () => { location.href = "../app.html#uzay" } }, geriOgesi()]);
  },
  konuMenu(el) {
    const g = konuBul(el.dataset.konu); if (!g) return; const one = (v2().odak || []).includes(g.k);
    menuAc(el, [g.grup && g.rows.length && g.t?.s !== "Çalışmıyorum" ? { ad: "Önerilerde öne al", ...(one ? { secili: true } : {}), is: () => bildir(one ? "Önerilerde öne alınmıyor" : "Önerilerde öne alındı", { geri: v2Yaz(d => ({ odak: one ? d.odak.filter(x => x !== g.k) : [...(d.odak || []), g.k] }), `${kisalt(adi(g))} önceliği`) }) } : null, geriOgesi(), !g.rows.length && g.t ? { ad: "Konuyu sil", simge: "sil", kirmizi: true, is: () => { not = null; const x = db.guncelle("meta", "config", c => konuYaz(c, g.k, { s: "", n: "" }, bugun()), { etiket: `${kisalt(adi(g))} silindi` }); git(KOK, { yerine: true }); bildir("Konu silindi", { geri: x }) } } : null]);
  },
  durum(el) { const { konu: k, v } = el.dataset, once = altigenSayisi(), g = db.guncelle("meta", "config", c => konuYaz(c, k, { s: c.topics?.[k]?.s === v ? "" : v }, bugun()), { taslak: BOS_AYAR, etiket: `Durum: ${v}` }); haritaSoyle(once, g) },
  test(el) {
    const ref = el.dataset.id, y = yanlis(ref); if (!y) return; const a = Math.max(1, +y.m.adet || 1), n = testSayisi(y.m), ad = kisalt(y.m.grup || y.m.konu || y.m.ders || "Test");
    if (n >= a) return testSonucu(ref, n - 1); // dolu altıgen silmez: yazılmış sonucu açar, silme oradadır
    const g = yanlisYaz(y, (e, i) => testEkle(e, i, { date: bugun() }), `${ad} fethedildi`); if (!g) return;
    el.classList.remove("yeni"); void el.offsetWidth; el.classList.add("yeni"); const t = yanlis(ref, y.m)?.m.testler.at(-1); bildir(`${ad} fethedildi`, { geri: g, eylem: ["Sonucu yaz", () => testSonucu(ref, n, { m: y.m, t })] });
  },
  testAc(el) { const [ref, i] = ayirRef(el.dataset.id); testSonucu(ref, i) },
  defterAl(el) {
    const g = konuBul(el.dataset.konu); if (!g) return; const T = tasinacak(g, el.dataset.kod), once = altigenSayisi(); let n = 0;
    const geri = db.toplu(`${T.length} soru deftere alındı`, tx => { for (const r of T) { const e = tx.al("exams", r.e.id), i = yanlisYeri(e, r.i, r.m), s = i >= 0 && deftereTasi(e, i, bugun()); if (s) { if (!tx.al("defter", s.q.id)) tx.yaz("defter", s.q.id, s.q); tx.yaz("exams", e.id, s.e); n++ } } }), f = once - altigenSayisi();
    if (geri) bildir(`${n} soru deftere alındı${f > 0 ? `. Haritadan ${f} altıgen çıktı.` : ""}`, { geri });
  },
};

let gosterilen = "";
export default {
  ciz([k]) {
    const sc = sinavi(k), H = konular(sc), f = suz(); if (f.ders && !H.some(g => g.ders === f.ders)) f.ders = "";
    const arac = html`${fetihBas("konular")}${H.length ? html`<button type="button" class="yuv dolu" data-is="menu" data-sc="${sc}" aria-label="Diğer" aria-haspopup="menu">${simge("nokta3")}</button>` : ""}`;
    if (!H.length) return { baslik: "Fetih", arac, ana: html`${konular(sc === "TYT" ? "AYT" : "TYT").length ? html`<div class="kn-suz" data-k="suz">${scSec(sc)}</div>` : ""}${bos("Konu yok. İlk denemeyle liste dolar.", "Deneme gir", "deneme-gir", { tur: sc })}<button type="button" class="d sade kn-bek" data-is="ekleBos" data-sc="${sc}">Konu ekle</button>` };
    const acik = k && H.find(g => g.k === k), G = acik || (ekran.genis ? gorunen(H, null, f)[0] : null);
    return { baslik: "Fetih", arac, secili: !!acik, geri: KOK, duzen: "liste", dar: "it", ana: listeCiz(H, sc, acik?.k, G, f), yan: G ? ayrinti(G) : { ic: "" } };
  },
  isler: { ...isler, ekleBos: el => { konuEkle({ sc: el.dataset.sc }) } },
  girdi: { durumSuz(v) { suzYaz({ durum: v }) }, not(v, el) { if (not && not.k !== el.dataset.konu) notYaz(); not = { k: el.dataset.konu, v, a: not?.a ?? el._a ?? notu(el.dataset.konu) }; clearTimeout(notT); notT = setTimeout(notYaz, 1200) } },
  sonra(ana, [k], yan) {
    if (k) { if (yerel.al("konu-sc", "TYT") !== sinavi(k)) yerel.koy("konu-sc", sinavi(k)) } const ta = $(".kn-not", yan); if (not && ta?.dataset.konu !== not.k) notYaz();
    if (ta) { if (!ta._b) { ta._b = 1; ta.addEventListener("blur", notYaz) } notTazele(ta); if (!CSS.supports("field-sizing", "content")) { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px" } }
    // Bağlantıyla gelen konu listede görünür olsun; elle seçilen satır zaten görünür, yerinden oynamaz
    if (ekran.genis && k && k !== gosterilen) { const s = $(".st[aria-current]", ana), r = s?.getBoundingClientRect(), u = ana.getBoundingClientRect(); if (r && (r.top < u.top + 70 || r.bottom > u.bottom)) s.scrollIntoView({ block: "center" }) } gosterilen = k || "";
  },
  kapat() { notYaz(); gosterilen = "" },
};
