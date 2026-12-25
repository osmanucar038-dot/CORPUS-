// Fetih haritası — tek kara parçası, her altıgen bir test. SAHİBİ: fetih mühendisi. CSS: css/fetih.css. Yol: #/fetih/harita/<eid|mi|k>
// Tuval (kamera, dokunma, çizim) fetih-harita.js'tedir. Burada: süzgeç, sağdaki ayrıntı, kayıtlar.
import { html, simge, dn, satir, altigen, bos, bildir, sayfaAc, menuAc, paylas, geriOgesi, duyur } from "../ui.js"; import { db, exams, cfg, seans, bugun, v2, v2Yaz, sakla, yerel, adres, git, ekran } from "../ortak.js";
import { fetihOzeti, fetihListesi, fetihSay, fetihRaporu, testSayisi, testEkle, testSil, yanlisYeri, deftereTasi, konuAnahtari, seri, tarihUzun, gunEkle, kisaAdi, HATA_KODU } from "../core.js";
import { konuPuanlari, neden, SABIT, SAGLAM_GUN, saglamGunleri } from "../motor.js"; import { aktif } from "../oturum.js"; import { altigenler, yerlestir } from "../harita.js"; import { fetihBas, testSonucu } from "./konular.js"; import * as M from "./fetih-harita.js";

/* ================= hesap ================= */
const KAPSAM = e => e.kind === "AYT" ? "AYT" : "TYT", konuAd = m => m.grup || m.konu || "Konu yok", kisa = (s, n = 36) => s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
const denemeAdi = e => e.kind === "BRANS" ? `${seri(cfg(), e.series)?.label || "Branş"} ${kisaAdi(e)}`.trim() : `${e.kind} ${kisaAdi(e)}`.trim(), gunYaz = d => d ? tarihUzun(d) + (d.slice(0, 4) === bugun().slice(0, 4) ? "" : " " + d.slice(0, 4)) : "Tarih yok";
const anahtar = (e, m) => konuAnahtari(KAPSAM(e), m.ders, m.grup || m.konu || "");
/** Konunun kaçtığı en son deneme günü: "TYT|Fizik|Optik" → tarih */
const sonKayip = sakla(E => { const K = new Map(); for (const e of E) if (e.date) for (const m of e.mistakes) { const k = anahtar(e, m); if (e.date > (K.get(k) || "")) K.set(k, e.date) } return K });
/** Konudan çözülen son testin günü: haritadaki testler ve konunun süreli oturumları. Karışık set konunun testi sayılmaz */
const sonTest = sakla((E, S) => { const K = new Map(), koy = (k, g) => { if (g > (K.get(k) || "")) K.set(k, g) }; for (const e of E) for (const m of e.mistakes) for (const z of m.testler || []) if (z?.date) koy(anahtar(e, m), z.date); for (const d of S) for (const s of d.list || []) if (s.konu && +s.soru > 0 && s.tur !== "karisik") koy(s.konu, d.date); return K });
/**
 * Altıgenin hali. Sağlam = testten en az 7 gün sonra, iki ayrı günde başka soruda doğru. Konu sonraki denemede yine kaçarsa önceki işaretler sayılmaz, silinmez.
 * → {ad: "acik"|"fethedildi"|"saglam", test, acilis, isaret:[tarih], yine: konu testten sonra yine kaçtı ve o günden beri testi çözülmedi}
 */
export function altigenHali(E, e, m, k) {
  const test = (m.testler || [])[k]; if (k >= testSayisi(m)) return { ad: "acik", isaret: [] }; const g = test?.date || "", acilis = g && gunEkle(g, SAGLAM_GUN), an = anahtar(e, m), son = sonKayip(E).get(an) || "", isaret = saglamGunleri(m, test, son);
  return { ad: isaret.length >= 2 ? "saglam" : "fethedildi", test, acilis, isaret, yine: !!g && son > g && (sonTest(E, seans()).get(an) || "") < son };
}
const say = sakla((E, c) => altigenler(E, c).map(t => ({ ...t, ders: t.ders || "Diğer" }))), yer = sakla((L, y) => yerlestir(L, y));
/** Tuvalin çizdiği liste. Yerler meta/v2'den; sırası kayıtla aynı */
const cizim = sakla((L, Y, E) => L.map(t => ({ id: t.id, q: Y.gorunen[t.id][0], r: Y.gorunen[t.id][1], ders: t.ders, konu: anahtar(t.e, t.m), ad: konuAd(t.m), on: t.on, saglam: t.on && altigenHali(E, t.e, t.m, t.k).ad === "saglam" })));
const altilar = () => say(exams(), cfg()), bul = id => id ? altilar().find(t => t.id === id) || null : null;
const puanlar = sakla((exams, cfg, log, defter, seans, v2, gun) => konuPuanlari({ exams, cfg, log, defter, seans, v2 }, gun));
/** En çok 3 öneri: açık altıgeni olan, bugün ertelenmemiş, son testi en az 7 gün önce olan konular; farklı derslerden */
const siradaki = sakla((L, P, ertele, gun) => {
  const A = new Map(); for (const t of L) if (!t.on) { const k = anahtar(t.e, t.m); A.set(k, t) } // tarih sıralı: en yeni denemeninki kalır
  const U = P.filter(p => p.puan > 0 && A.has(p.k) && p.durum !== "Bilmiyorum" && !((ertele || {})[p.k] > gun) && (p.sonTestGun == null || p.sonTestGun >= SABIT.testArasi)), son = [], D = new Set();
  for (const p of U) if (son.length < 3 && !D.has(p.ders)) { D.add(p.ders); son.push({ t: A.get(p.k), neden: neden(p) }) } return son;
});
const parlak = sakla((L, Z) => Z ? L.filter(t => Z.has(t.id)) : L), oneri = () => siradaki(parlak(altilar(), suzgecli(altilar(), suz.kaynak, suz.eid)), puanlar(exams(), cfg(), db.hepsi("log"), db.hepsi("defter"), db.hepsi("seans"), db.al("meta", "v2"), bugun()), v2().ertele, bugun());

/* ================= süzgeç ================= */
const KAYNAK = [["hepsi", "Hepsi"], ["genel", "Genel"], ["brans", "Branş"]]; let suz = yerel.al("harita-suz") || { kaynak: "hepsi", eid: "" };
/** Süzünce bütün ülke görünür: parlayanlar ekran dışında kalmasın */
let suzuldu = false; const suzYap = s => { suzuldu = !!(s.eid || (s.kaynak && s.kaynak !== "hepsi")); suz = { kaynak: "hepsi", eid: "", ...s }; yerel.koy("harita-suz", suz.eid || suz.kaynak !== "hepsi" ? suz : null) };
const suzgecli = sakla((L, kaynak, eid) => eid ? new Set(L.filter(t => t.e.id === eid).map(t => t.id)) : kaynak !== "hepsi" ? new Set(L.filter(t => (kaynak === "brans") === (t.e.kind === "BRANS")).map(t => t.id)) : null);
const suzDeneme = () => { const e = suz.eid && exams().find(x => x.id === suz.eid); if (suz.eid && !e) suzYap({}); return e };

/* ================= kayıtlar ================= */
let kilit = 0; const dokunuldu = () => { const n = performance.now(); if (n - kilit < 450) return true; kilit = n; return false };
/** Son belgede yanlışı bulur ve değiştirir. f(e, mi) yeni denemeyi döner. Yanlış yerinde yoksa null */
function yanlisDegistir(t, etiket, f) { let oldu = false; const geri = db.guncelle("exams", t.e.id, e => { const mi = yanlisYeri(e, t.mi, t.m); if (mi < 0) return e; oldu = true; return f(e, mi) }, { etiket }); if (!oldu) bildir("Kayıt değişmiş. Altıgeni yeniden seç."); return oldu ? geri : null }
/** Kart kimliği sorudan türer: iki cihaz aynı soruyu çevrimdışı taşırsa aynı belgeye yazar. Kimliksiz eski soruda içerik ve kaçıncı eşi olduğu kullanılır. Kimlik başka bir sorunun kartındaysa sıradaki denenir */
const ozut = s => { let k = ""; for (let t = 0; t < 2; t++) { let a = 0xdeadbeef ^ t, b = 0x41c6ce57 ^ t; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); k += (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, "0").slice(-7) } return k };
function kartKimligi(e, mi) {
  const imza = m => [m.ders, m.grup, m.konu, m.durum, m.soruNo || "", m.img || ""].join("\u0001"), M = e.mistakes, m = M[mi], s = imza(m), kok = e.id + "\u0002" + (m.id || s + "\u0002" + M.slice(0, mi).filter(x => !x.id && imza(x) === s).length);
  for (let n = 0; ; n++) { const k = ozut(n ? kok + "\u0002" + n : kok); if (!M.some((x, i) => i !== mi && x.defter === k)) return k }
}
const testSec = (t, i) => adres("fetih", "harita", `${t.e.id}|${t.mi}|${i}`);
function denemeSec() {
  sayfaAc({ baslik: "Deneme seç", taslak: false, ciz: () => html`<ul class="gl">${fetihListesi(exams(), cfg()).map(e => { const s = fetihSay([e], cfg()); return satir({ k: e.id, is: "sec", id: e.id, ad: denemeAdi(e), alt: gunYaz(e.date), son: `${s.d}/${s.t}`, secili: e.id === suz.eid }) })}</ul>`,
    isler: { sec: (el, e, s) => { suzYap({ eid: el.dataset.id }); s.kapat() } } });
}

/* ================= ayrıntı ================= */
const HAL = { acik: "Açık", fethedildi: "Fethedildi", saglam: "Sağlam" }, sonucYazi = z => { const L = [["d", "doğru"], ["y", "yanlış"], ["b", "boş"]].filter(([k]) => z[k] != null && z[k] !== "").map(([k, a]) => `${z[k]} ${a}`); return L.join(", ") };
/** Ekrandaki yazım Bugün'le aynı: "TYT Tarih", "AYT Geometri". Dersi yazılmamışsa sınav eklenmez */
const dersYaz = (e, ders) => !ders || ders === "Diğer" ? "Ders yok" : /^(TYT|AYT) /.test(ders) ? ders : `${KAPSAM(e)} ${ders}`;
/** Oturumun ders adı ajanda satırını kurar ("Geo", "Tyt Fizik"); konular.js ile aynı */
const oturumDers = (e, ders) => /^(Matematik|Fizik|Kimya|Biyoloji)$/.test(ders) ? `${KAPSAM(e)} ${ders}` : ders || "Diğer";
function ayrinti(t) {
  const { e, m, k } = t, h = altigenHali(exams(), e, m, k), L = altilar(), an = anahtar(e, m), adsiz = !(m.grup || m.konu), ayni = adsiz ? [] : L.filter(x => !x.on && x.id !== t.id && anahtar(x.e, x.m) === an), T = m.testler || [], sonra = t.on && !ayni.length ? oneri()[0]?.t : null, ad = konuAd(m), kod = HATA_KODU.find(x => x[0] === m.hk)?.[1], bugunI = h.isaret.includes(bugun()), tur = e.kind === "BRANS" ? "brans" : e.kind.toLowerCase();
  const calis = aktif() ? "" : html`<button type="button" class="d" data-is="oturum-ac" data-ders="${oturumDers(e, m.ders)}" data-sc="${KAPSAM(e)}" data-konu="${adsiz ? "" : an}" data-tur="fetih" data-ref="${e.id}|${t.mi}" data-dk="20">${simge("oynat")}20 dk test çöz</button>`;
  // Fethedilen altıgende hemen üstte, açık olanda altta: sıradaki iş önce gelir. Düğmedir: "Test çözdüm"e çift dokunuşun ikincisi onu çalıştırmaz
  const devam = ayni.length ? satir({ k: "ayni", is: "devam", ok: true, id: sonrakiAyni(t, ayni).id, ders: m.ders, on: altigen("acik"), ad: `Bu konudan ${ayni.length} altıgen daha var`, alt: "Sıradakine geç" }) : sonra ? satir({ k: "sonra", is: "devam", ok: true, id: sonra.id, ders: sonra.ders, on: altigen("acik"), ad: "Sıradaki yer", alt: `${konuAd(sonra.m)} · ${dersYaz(sonra.e, sonra.ders)}` }) : "";
  const altYazi = h.ad === "acik" ? "" : h.ad === "saglam" ? "Ayrı günlerde iki kez doğru." : gunYaz(h.test?.date);
  return { baslik: ad, alt: dersYaz(e, m.ders), ic: html`<div class="f-ay" data-k="${t.id}" data-uzun="${ad.length > 34 ? "1" : ""}" ${dn(m.ders)}>
    <div class="f-hal" data-k="hal">${altigen(h.ad)}<p><b>${HAL[h.ad]}</b>${altYazi ? html`<span class="i2">${altYazi}</span>` : ""}</p></div>
    ${h.ad === "acik" ? html`<div class="dgr es" data-k="is"><button type="button" class="d ders" data-is="coz">Test çözdüm</button>${calis}</div>` : ""}
    ${h.yine ? html`<p class="f-not" data-k="yine">${ad} yine çıktı. Bir test daha çöz.</p>` : ""}
    ${t.on && devam ? html`<ul class="gl f-devam" data-k="devam">${devam}</ul>` : ""}
    ${h.ad === "fethedildi" ? html`<section class="f-sag" data-k="saglam"><h2 class="gb">Sağlam<span class="num">${h.isaret.length}/2</span></h2><p class="i2">Karışık sette iki ayrı gün doğru yap.${h.acilis && bugun() < h.acilis ? ` En erken ${gunYaz(h.acilis)}.` : ""}</p>${h.acilis && bugun() < h.acilis ? "" : bugunI ? html`<p class="f-not">Bugün işaretlendi. İkincisini başka bir gün yap.</p>` : html`<button type="button" class="d tam" data-is="saglam">Başka soruda doğru yaptım</button>`}</section>` : ""}
    ${T.length ? html`<h2 class="gb" data-k="tb">${T.length > 1 ? "Testler" : "Test"}</h2><ul class="gl f-test" data-k="tl">${T.map((z, i) => html`<li data-k="${(z?.id || z?.date || "") + i}"><button type="button" class="st" data-is="sonuc" data-id="${i}" aria-label="${gunYaz(z?.date)} testi, ${sonucYazi(z || {}) || "sonuç yazılmadı"}. Sonucu değiştir"><span class="st-o"><b>${gunYaz(z?.date)}</b><small class="num">${sonucYazi(z || {}) || "Sonucu yaz"}</small></span></button><button type="button" class="yuv" data-is="testsil" data-id="${i}" aria-label="${gunYaz(z?.date)} testini sil">${simge("sil")}</button></li>`)}</ul>` : ""}
    <h2 class="gb" data-k="sb">Soru</h2>${m.img ? html`<a class="kagit f-foto" data-k="foto" href="${adres("denemeler", tur, e.id, t.mi)}" aria-label="Soruyu aç"><img data-foto="${m.img}" alt="${ad} sorusu"></a>` : ""}
    <ul class="gl" data-k="sl">${satir({ k: "soru", git: adres("denemeler", tur, e.id, t.mi), ad: `${denemeAdi(e)}${m.soruNo ? `, ${m.soruNo}. soru` : ""}`, alt: [gunYaz(e.date), m.durum, kod].filter(Boolean).join(" · ") })}${t.on ? "" : devam}</ul>
    <button type="button" class="d sade f-tasi" data-k="tasi" data-is="tasi">Deftere taşı</button></div>` };
}
/** Aynı konunun açık altıgenleri arasında dolaşır: listedeki yerinden sonraki, yoksa baştaki */
const sonrakiAyni = (t, ayni) => { const L = altilar(), i = L.indexOf(t); return ayni.find(x => L.indexOf(x) > i) || ayni[0] };
/** Seçim yokken geniş ekranın sağı: sıradaki yer ve bölgeler */
function bosYan(o) {
  const S = oneri(), G = new Map(), Z = suzgecli(altilar(), suz.kaynak, suz.eid); for (const t of altilar()) { if (Z && !Z.has(t.id)) continue; const b = G.get(t.ders) || [0, 0]; b[0] += t.on; b[1]++; G.set(t.ders, b) }
  const bolgeler = html`<ul class="gl" data-k="bl">${[...G].sort((a, b) => b[1][1] - a[1][1] || a[0].localeCompare(b[0], "tr")).map(([d, [x, n]]) => satir({ k: d, is: "bolge", id: d, ders: d, ad: d, son: `${x}/${n}`, etiket: `${d}, ${n} altıgenden ${x} tanesi fethedildi. Haritada göster` }))}</ul>`;
  if (!S.length) return { baslik: "Bölgeler", alt: o.t === o.d ? "Hepsi senin." : "", ic: bolgeler };
  return { baslik: "Sıradaki yer", ic: html`<ul class="gl" data-k="sy">${S.map(({ t, neden }) => satir({ k: t.id, git: adres("fetih", "harita", t.id), ders: t.ders, on: altigen("acik"), ad: konuAd(t.m), alt: `${dersYaz(t.e, t.ders)} · ${neden}` }))}</ul><h2 class="gb" data-k="bb">Bölgeler</h2>${bolgeler}` };
}

/* ================= ekran ================= */
/** yerL: yerleri en son kaydedilen liste. Aynı liste için ikinci kez yazılmaz, kayıt kendini tetiklemez */
let sonSec = "", yerL = null;
const ozet = sakla((E, c, gun, kaynak, eid) => { if (!eid) return fetihOzeti(E, c, gun, kaynak); const e = E.find(x => x.id === eid), { t, d } = fetihSay(e ? [e] : [], c), hb = gunEkle(gun, -7); return { t, d, hafta: (e?.mistakes || []).reduce((a, m) => a + (m.testler || []).filter(z => z?.date > hb).length, 0) } });
const secimKaldir = () => git(adres("fetih", "harita"), { yerine: ekran.genis });
export default {
  ciz([id]) {
    const hepsi = ozet(exams(), cfg(), bugun(), "hepsi", ""); const secenek = html`<button type="button" class="yuv dolu" data-is="menu" aria-label="Diğer" aria-haspopup="menu">${simge("nokta3")}</button>`, arac = html`${fetihBas("harita")}${hepsi.t ? secenek : ""}`;
    if (!hepsi.t) return { baslik: "Fetih", arac, ana: bos("İlk denemeyle harita açılır.", "Deneme gir", "deneme-gir") };
    const D = suzDeneme(), o = ozet(exams(), cfg(), bugun(), suz.kaynak, D ? D.id : ""), t = bul(id), suzAd = D ? kisa(denemeAdi(D), 28) : suz.kaynak !== "hepsi" ? KAYNAK.find(x => x[0] === suz.kaynak)[1] : "", kisaYer = ekran.y < 500, S = !t && !ekran.genis ? oneri()[0] : null;
    const cip = suzAd ? html`<button type="button" class="cip" data-k="suz" data-is="suz-kaldir" aria-label="Süzgeç: ${suzAd}. Kaldır"><span class="f-c">${suzAd}</span>${simge("kapat")}</button>` : "", yazi = `/ ${o.t} altıgen · Son 7 günde ${o.hafta}`;
    return {
      baslik: "Fetih", arac: kisaYer ? html`${cip}${arac}` : arac, alt: kisaYer ? `${o.d} ${yazi}` : "", duzen: "harita", dar: "panel", secili: !!t, geri: "#/fetih/harita",
      ana: html`${kisaYer ? "" : html`<div class="puan num" data-k="puan"><p><b>${o.d}</b> <span class="i2">${yazi}</span></p>${cip}</div>`}<div class="harita" data-k="harita"><canvas data-sabit="harita" tabindex="0" role="img" aria-label="Fetih haritası"></canvas><div class="f-altlik" data-k="alt">${S ? html`<a class="d f-sira" data-engel="1" data-k="sira" href="${adres("fetih", "harita", S.t.id)}">Sıradaki yer</a>` : ""}<div class="f-yakin" data-engel="1" data-k="yakin" role="group" aria-label="Yakınlık"><button type="button" data-is="uzak" aria-label="Uzaklaştır">${simge("eksi")}</button><button type="button" data-is="yakin" aria-label="Yakınlaştır">${simge("arti")}</button><button type="button" data-is="sigdir" aria-label="Sığdır">${simge("sigdir")}</button></div></div></div>`,
      yan: t ? ayrinti(t) : ekran.genis ? bosYan(hepsi) : { ic: "" },
    };
  },
  isler: {
    menu(el) { menuAc(el, [...KAYNAK.map(([v, ad]) => ({ ad, secili: !suz.eid && suz.kaynak === v, is: () => suzYap({ kaynak: v }) })), { ad: "Tek deneme", secili: !!suz.eid, is: denemeSec }, "-", { ad: "Koç raporu", simge: "paylas", is: () => paylas("Koç raporu", fetihRaporu(exams(), cfg(), bugun(), suz.kaynak)) }, geriOgesi()]) },
    "suz-kaldir"() { suzYap({}) }, yakin() { M.yakin(1.6) }, uzak() { M.yakin(1 / 1.6) }, sigdir() { M.sigdir() }, bolge(el) { M.bolgeye(el.dataset.id) },
    devam(el) { if (!dokunuldu()) git(adres("fetih", "harita", el.dataset.id), { yerine: true }) },
    coz() { const t = bul(sonSec); if (!t || dokunuldu()) return; let i = 0; const ad = kisa(konuAd(t.m)), geri = yanlisDegistir(t, `${ad} fethedildi`, (e, mi) => { i = testSayisi(e.mistakes[mi]); return testEkle(e, mi, { date: bugun() }) }); if (!geri) return; if (i !== t.k) git(testSec(t, i), { yerine: true }); bildir(`${ad} fethedildi`, { geri }) },
    saglam() { const t = bul(sonSec); if (!t || dokunuldu()) return; const g = bugun(), ad = kisa(konuAd(t.m)), geri = yanlisDegistir(t, `${ad} işareti`, (e, mi) => { const c = structuredClone(e), m = c.mistakes[mi]; if (!(m.saglam || []).some(x => x?.date === g)) m.saglam = [...(m.saglam || []), { date: g }]; return c }); if (!geri) return; const y = bul(sonSec), h = y && altigenHali(exams(), y.e, y.m, y.k); bildir(h?.ad === "saglam" ? `${ad} sağlam` : `${ad} 1/2`, { geri }) },
    sonuc(el) { const t = bul(sonSec); if (t && !dokunuldu()) testSonucu(`${t.e.id}|${t.mi}`, +el.dataset.id) },
    testsil(el) { const t = bul(sonSec), i = +el.dataset.id, z = t?.m.testler?.[i]; if (!t || dokunuldu()) return; const geri = yanlisDegistir(t, `${kisa(konuAd(t.m))} testi silindi`, (e, mi) => { const T = e.mistakes[mi].testler || [], j = z?.id ? T.findIndex(x => x?.id === z.id) : i; return j < 0 ? e : testSil(e, mi, j) }); if (geri) bildir("Test silindi", { geri }) },
    tasi() { const t = bul(sonSec); if (!t || dokunuldu()) return; let oldu = false; const ad = kisa(konuAd(t.m)), geri = db.toplu(`${ad} deftere taşındı`, tx => { const e = tx.al("exams", t.e.id), mi = e ? yanlisYeri(e, t.mi, t.m) : -1, r = mi < 0 ? null : deftereTasi(e, mi, bugun()); if (!r) return; const k = kartKimligi(e, mi); if (!tx.al("defter", k)) tx.yaz("defter", k, { ...r.q, id: k, not: e.mistakes[mi].not || "" }); r.e.mistakes[mi].defter = k; tx.guncelle("exams", e.id, () => r.e); oldu = true }); if (!oldu) return bildir("Kayıt değişmiş. Altıgeni yeniden seç."); secimKaldir(); bildir("Deftere taşındı", { geri, eylem: ["Defterde gör", () => git("#/defter")] }) },
  },
  sonra(ana, [id], yan) {
    const cv = ana.querySelector(".harita canvas"); if (!cv) { M.kapat(); sonSec = ""; return } const L = altilar(), Y = yer(L, v2().harita); if (Y.degisti && L !== yerL) { yerL = L; v2Yaz({ harita: Y.yer }) }
    const C = cizim(L, Y, exams()), t = bul(id), yeni = (t?.id || "") !== sonSec, ilk = sonSec === "" && cv._ilk === undefined; cv._ilk = false; sonSec = t?.id || ""; suzDeneme();
    const o = ozet(exams(), cfg(), bugun(), "hepsi", ""); cv.setAttribute("aria-label", `Fetih haritası. ${o.t} altıgen, ${o.d} fethedildi. ${t ? `Seçili: ${konuAd(t.m)}, ${HAL[altigenHali(exams(), t.e, t.m, t.k).ad].toLocaleLowerCase("tr")}. ` : ""}Aynı işler Konular listesinde.`);
    const orta = M.ortasi(); M.ver(C, { suzgec: suzgecli(L, suz.kaynak, suz.eid), secili: sonSec }); M.bagla(cv, { sec, tus, durdu: dugmeler }, sonSec, !yeni); if (yeni && !ilk && sonSec) M.odakla(sonSec); else if (suzuldu) M.sigdir(); else if (yeni && !ilk && !ekran.genis) M.panelKapandi(orta); suzuldu = false; if (yeni && !ekran.genis) yan.scrollTop = 0; dugmeler(true); cek(yan);
  },
  kapat() { M.kapat(); sonSec = "" },
};
/** Çift dokunuşun ikincisi yeni açılan panele değil haritaya gider */
let perdeT = 0; const perde = () => { const y = document.getElementById("c-yan"); if (!y || ekran.genis || document.body.dataset.panel === "1") return; y.style.pointerEvents = "none"; clearTimeout(perdeT); perdeT = setTimeout(() => { y.style.pointerEvents = "" }, 340) };
const sec = id => { if (id === null) { if (sonSec) { secimKaldir() } return } if (id !== sonSec) perde(), git(adres("fetih", "harita", id), { yerine: !!sonSec }) };
function dugmeler() { const u = M.uclar(), k = document.querySelector(".f-yakin"); if (!k) return; for (const [ad, v] of [["yakin", u.yakin], ["uzak", u.uzak], ["sigdir", u.uzak]]) { const b = k.querySelector(`[data-is=${ad}]`); v ? b.setAttribute("aria-disabled", "true") : b.removeAttribute("aria-disabled") } }
const OK = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
function tus(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return; if (OK[e.key] || (e.key === "Enter" && !sonSec)) { e.preventDefault(); const id = M.yonde(...(OK[e.key] || [0, 0])); if (id) { sec(id); const t = bul(id); if (t) duyur(`${konuAd(t.m)}, ${dersYaz(t.e, t.ders)}, ${HAL[altigenHali(exams(), t.e, t.m, t.k).ad].toLocaleLowerCase("tr")}`) } }
  else if (e.key === "+" || e.key === "=") M.yakin(1.6); else if (e.key === "-") M.yakin(1 / 1.6); else if (e.key === "0") M.sigdir();
}
/** Dar ekranda paneli tutamağından aşağı çekince kapanır */
function cek(yan) {
  const c = yan?.parentNode; if (!c || c._cek) return; c._cek = true; let y0 = null, dy = 0; const acik = () => document.body.dataset.panel === "1" && document.body.dataset.sekme === "fetih";
  c.addEventListener("pointerdown", e => { if (!acik() || !e.target.closest(".tutamak,.bas") || e.target.closest(".bas button")) return; y0 = e.clientY; dy = 0 });
  addEventListener("pointermove", e => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); if (dy > 6) { c.style.transition = "none"; c.style.transform = `translateY(${dy}px)` } });
  const bit = e => { if (y0 == null) return; y0 = null; c.style.transition = ""; c.style.transform = ""; if (dy > 6) { const yut = x => { x.stopPropagation(); x.preventDefault() }; addEventListener("click", yut, { capture: true, once: true }); setTimeout(() => removeEventListener("click", yut, true), 60) } if (e.type === "pointerup" && dy > 80 && acik()) secimKaldir() }; addEventListener("pointerup", bit); addEventListener("pointercancel", bit);
}
