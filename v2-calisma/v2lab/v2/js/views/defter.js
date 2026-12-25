// Defter — bugünün tekrarları, soru, kalemle çözüm. SAHİBİ: defter mühendisi (kalem.js dahil). CSS: css/defter.css.
// Yol: #/defter[/<id>] liste + soru · #/defter/tekrar günün turu (tam ekran) · #/defter/tekrar/<id> tek soru. Dışa açılan: soruEkle({id?, dosyalar?}).
// v2'nin defter belgesine eklediği alanlar: gec (tekrar.js) · cevap "A".."E" · neden {"YYYY-AA-GG": metin} · eskiCozum (kalem.js) · reviews[].benzer
import { html, ham, simge, dn, satir, bos, cipler, bolmeli, sayac, sayfaAc, menuAc, bildir, bildirimKapat, geriOgesi, tumuSatiri, konuAdi, altigen, katla } from "../ui.js";
import { db, defter, exams, cfg, planlar, bugun, v2, adres, git, yenile, yerel, ekran, sakla } from "../ortak.js";
import { bekleyenler, oturumSirasi, sonrakiGun, tekrarla, adimIzi, benzerZamani, GUNLUK_SINIR } from "../tekrar.js";
import { metinBirlestir } from "../birles.js"; import { tarihUzun, gunEkle, HATA_KODU, SABLON, konuHaritasi, defterYeni, planGetir, kisaAdi, yanlisYeri } from "../core.js"; import { SONRAKI_ADIM } from "../motor.js";
import * as O from "../oturum.js"; import { kalemKur, kalemCubugu, kalemIsleri, cozumler, cozumCizgileri, yedekleriKurtar, araclar, aracYap } from "./kalem.js";

/* ================= ortak ================= */
const sinav = () => v2().sinav.TYT, al = id => db.al("defter", id), KOD = Object.fromEntries(HATA_KODU);
const dersYaz = q => [q.sinav, q.ders].filter(Boolean).join(" ") || "Ders yok", yerYaz = q => [q.kaynak, q.soruNo && `${q.soruNo}.\u00a0soru`].filter(Boolean).join(", ");
/** Günü olmayan kart: sınavdan önce gün kalmadıysa artık tekrar yoktur */
const gunYaz = g => !g ? (gunEkle(bugun(), 1) >= sinav() ? "Tekrar yok" : "Tarih yok") : g <= bugun() ? "Bugün" : g === gunEkle(bugun(), 1) ? "Yarın" : tarihUzun(g);
const gunKucuk = g => { const x = gunYaz(g); return /^(Bugün|Yarın)$/.test(x) ? x.toLocaleLowerCase("tr") : x };
/** Günlük sınırdan bugün kalan hak: bugün yanıtlanan her kart bir yer tutar */
const yapilan = sakla((D, g) => D.filter(q => q.reviews?.some(r => r.date === g)).length), hakAl = g => Math.max(0, GUNLUK_SINIR - yapilan(defter(), g));
/** Biten kartın sözü. Son haftalarda eklenip bir kez doğru yapılan soru sağlam sayılmaz (arastirma Kural 1): "" */
const saglamMi = q => (q.reviews || []).some(r => r.benzer && r.ok) ? "Sağlam" : +q.box >= 4 || dogruSerisi(q) > 1 ? "Şimdilik sağlam" : "", bitenYaz = q => saglamMi(q) || "Bir kez doğru";
/** Çözümün günü; aynı gün birden çok çözüm varsa saatiyle */
const iki = n => String(n).padStart(2, "0"), anGun = at => { const d = new Date(at); return isNaN(d) ? at.slice(0, 10) : `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}` };
const cozumGunu = (c, C) => { if (!c.at) return ""; const g = anGun(c.at), d = new Date(c.at); return tarihUzun(g) + (!isNaN(d) && C.some(x => x !== c && x.at && anGun(x.at) === g) ? ` ${iki(d.getHours())}.${iki(d.getMinutes())}` : "") };
const ADIM = ["1 gün", "3 gün", "7 gün", "21 gün", "30 gün", "45 gün", "Son"];
const adim = q => adimIzi(q).adim, iz = q => { const { dolu } = adimIzi(q); return html`<span class="iz">${ADIM.map((_, i) => ham(`<i${dolu[i] ? ' class="on"' : ""}></i>`))}</span>` };
/** Yedi adımlık yol: dolu = geçildi */
const yolCiz = q => { const { dolu, sira, adim: a } = adimIzi(q); return html`<ol class="yol" role="img" aria-label="Tekrar yolu, 7 adımdan ${a} tanesi geçildi">${ADIM.map((ad, i) => html`<li class="${dolu[i] ? "on" : i === sira ? "sira" : ""}">${altigen(dolu[i] ? "saglam" : "acik")}<span>${ad.split(" ")[0]}${ad.includes(" ") ? ham("<em> gün</em>") : ""}</span></li>`)}</ol>` };
/** Sorunun deneme bağı: {e, mi} | null */
const baglar = sakla(E => { const M = new Map(); E.forEach(e => e.mistakes.forEach((m, mi) => m.defter && M.set(m.defter, { e, mi }))); return M });
const denemeYolu = b => adres("denemeler", b.e.kind === "BRANS" ? "brans" : b.e.kind === "AYT" ? "ayt" : "tyt", b.e.id, b.mi);
/** Kod hem deftere hem geldiği denemeye yazılır; boş = kodu kaldır */
function kodYaz(q, kod) { const b = baglar(exams()).get(q.id); return db.toplu(kod ? `Kod: ${KOD[kod]}` : "Kod kaldırıldı", tx => { tx.guncelle("defter", q.id, d => { d.hk = kod; return d }); if (b) tx.guncelle("exams", b.e.id, e => { const m = e.mistakes.find(x => x.defter === q.id); if (m) { if (kod) m.hk = kod; else delete m.hk } return e }) }) }
const kodlar = q => html`<div class="cips sar" role="group" aria-label="Neden kaçtı?">${HATA_KODU.map(([k, ad]) => html`<button type="button" class="cip" data-is="kod" data-id="${q.id}" data-v="${k}" aria-pressed="${String(q.hk === k)}">${ad}</button>`)}</div>`;
const nedenler = q => Object.entries(q.neden || {}).filter(([, t]) => t).sort((a, b) => b[0].localeCompare(a[0]));

/* ================= küçük resim: ekrana girince, tek tek, 1600 px'lik görseli bellekte tutmadan ================= */
const kucuk = new Map(); let sira = Promise.resolve(), gozcu = null;
const kucukYap = id => { if (!kucuk.has(id)) { const p = sira.then(async () => { const u = await db.foto.url(id); if (!u) return ""; const im = new Image(); im.src = u; await im.decode(); const c = document.createElement("canvas"), g = im.naturalWidth, y = im.naturalHeight, s = Math.max(264 / g, 192 / y); c.width = 176; c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 176, 128); x.drawImage(im, 0, 0, g * s, y * s); const v = c.toDataURL("image/jpeg", .8); im.src = ""; c.width = c.height = 0; return v }); sira = p.catch(() => { }); kucuk.set(id, p); p.catch(() => kucuk.delete(id)) } return kucuk.get(id) };
const kresim = q => html`<span class="df-kr" data-k="kr" data-sabit="${q.img || "yok"}" data-img="${q.img || ""}" aria-hidden="true"></span>`;
function resimleriBagla(kok) {
  gozcu ||= new IntersectionObserver(L => L.forEach(x => { if (!x.isIntersecting) return; const e = x.target; gozcu.unobserve(e); kucukYap(e.dataset.img).then(u => { if (u) e.style.backgroundImage = `url(${u})`; else e.classList.add("yok") }, () => { e.classList.add("yok"); delete e.dataset.gz }) }), { rootMargin: "200px" });
  kok.querySelectorAll(".df-kr[data-img]:not([data-img='']):not([data-gz])").forEach(e => { e.dataset.gz = "1"; gozcu.observe(e) });
}

/* ================= liste ve soru ================= */
let suzgec = yerel.al("defter-ders", ""), hepsiAcik = false, detay = { id: "", coz: -1, konu: false };
const LISTE_ILK = 40;
const bol = sakla((D, g, s) => { const B = bekleyenler(D, g, s), V = new Set(B), k = q => sonrakiGun(q, s, g) || "9999"; const K = D.filter(q => !V.has(q)); return { B, S: K.filter(q => sonrakiGun(q, s, g) || !q.done).sort((a, b) => k(a).localeCompare(k(b))), T: K.filter(q => q.done && !sonrakiGun(q, s, g)).sort((a, b) => ((b.reviews || []).at(-1)?.date || "").localeCompare((a.reviews || []).at(-1)?.date || "")) } });
function sorusatiri(q, tur, secili) {
  const g = sonrakiGun(q, sinav(), bugun()), gizli = tur === "bugun" || tur === "kalan", ad = gizli ? dersYaz(q) : konuAdi(q), tam = [dersYaz(q), yerYaz(q)].filter(Boolean).join(" · "), alt = gizli ? yerYaz(q) : tur === "sirada" && q.img && (ekran.g < 700 || ekran.genis) ? dersYaz(q) /* dar listede kaynak ayrıntıda durur */ : tam, son = tur === "sirada" ? gunYaz(g) : tur === "kalan" ? "Yarın" : "";
  return satir({ k: q.id, git: adres("defter", q.id), ders: q.ders || "yok", on: html`<i class="rk"></i>${kresim(q)}`, ad, alt: alt || undefined, ek: tur === "biten" ? html`<small>${bitenYaz(q)}</small>` : iz(q), sonAlt: son, secili, etiket: [ad, gizli ? alt : tam, tur === "biten" ? bitenYaz(q) : `7 adımdan ${adim(q)}`, son].filter(Boolean).join(", ") });
}
function listeCiz(id) {
  const D = defter(); if (!D.length) return { baslik: "Defter", ana: bos("Soru yok.", "Soru ekle", "soru-ekle") };
  const { B, S, T } = bol(D, bugun(), sinav()), dersler = [...new Set(D.map(q => q.ders).filter(Boolean))].map(d => [d, D.filter(q => q.ders === d).length]).sort((a, b) => b[1] - a[1]); if (suzgec && !dersler.some(x => x[0] === suzgec)) suzgec = "";
  const f = L => suzgec ? L.filter(q => q.ders === suzgec) : L, R = turVar(), surer = R && !R.bitti, hak = hakAl(bugun()),
    set = surer ? R.ids.filter(i => !R.sonuc[i]).map(al).filter(x => B.includes(x)) : oturumSirasi(B, hak), kalan = B.filter(x => !set.includes(x)), // liste = turun soracağı sorular, aynı sırayla
    b = f(set), ka = f(kalan), s = f(S), t = f(T), q = al(id) || (ekran.genis ? b[0] || ka[0] || s[0] || t[0] || D[0] : null), sat = tur => x => sorusatiri(x, tur, ekran.genis && x === q), sirada = [...ka.map(x => [x, "kalan"]), ...s.map(x => [x, "sirada"])], baska = O.aktif() && O.aktif().tur !== "defter", yarin = S[0] && sonrakiGun(S[0], sinav(), bugun());
  return {
    baslik: "Defter", alt: set.length ? `${set.length} soru bugün` : kalan.length ? `Bugünlük tamam. ${kalan.length} soru yarına kaldı.` : `${yapilan(D, bugun()) ? "Bugünlük tamam." : "Bugün tekrar yok."}${yarin ? ` Sıradaki ${gunKucuk(yarin)}.` : ""}`, secili: !!id && !!q, geri: "#/defter", duzen: "liste", dar: "it",
    ana: html`${set.length || kalan.length || surer ? html`<button type="button" class="d${set.length || surer ? " ana" : ""} df-basla" data-k="basla" data-is="${surer ? "turaDon" : "turBasla"}">${surer ? "Tekrara dön" : !set.length ? `${Math.min(kalan.length, GUNLUK_SINIR)} soru daha çöz` : baska ? "Tekrarı aç" : "Tekrara başla"}</button>` : ""}
      ${dersler.length > 1 ? html`<div class="df-suz" data-k="suz">${cipler({ is: "suz", etiket: "Ders", secili: suzgec, L: [{ v: "", ad: "Tümü", sayi: D.length }, ...dersler.map(([d, n]) => ({ v: d, ad: d, ders: d, sayi: n }))] })}</div>` : ""}
      ${b.length ? html`<h2 class="gb" data-k="h-b">Bugün${ka.length ? html`<span>${ka.length} soru yarına kalır</span>` : ""}</h2><ul class="gl df-l" data-k="l-b">${b.map(sat("bugun"))}</ul>` : ""}
      ${sirada.length ? html`<h2 class="gb" data-k="h-s">Sırada<span class="num">${sirada.length}</span></h2><ul class="gl df-l" data-k="l-s">${(hepsiAcik ? sirada : sirada.slice(0, LISTE_ILK)).map(([x, tur]) => sat(tur)(x))}${sirada.length > LISTE_ILK && !hepsiAcik ? tumuSatiri({ is: "hepsi", n: sirada.length }) : ""}</ul>` : ""}
      ${t.length ? html`<details class="df-bit" data-k="bit"><summary><h2>Bitenler</h2><span class="num">${t.length}</span>${simge("asagi")}</summary><ul class="gl df-l">${t.map(sat("biten"))}</ul></details>` : ""}
      ${!b.length && !sirada.length && !t.length ? html`<p class="bos-s">${suzgec} sorusu yok.</p>` : ""}`,
    yan: q && soruCiz(q, B.includes(q), !!(set.length || surer) && ekran.genis, kalan.includes(q)),
  };
}
function soruCiz(q, bekliyor, baskaAna, yarina) {
  if (detay.id !== q.id) detay = { id: q.id, coz: -1, konu: false };
  const g = sonrakiGun(q, sinav(), bugun()), gizli = bekliyor && !detay.konu, C = cozumler(q), c = C[detay.coz], foto = c?.foto || q.img, b = baglar(exams()).get(q.id), N = nedenler(q), son = (q.reviews || []).slice(-6).reverse();
  const bilgi = [[gizli ? "" : "Not", gizli ? "" : q.not], ["Doğru cevap", c || !bekliyor ? q.cevap : ""]].filter(x => x[0] && x[1]);
  return {
    baslik: gizli ? dersYaz(q) : konuAdi(q), alt: [gizli ? "" : dersYaz(q), yerYaz(q)].filter(Boolean).join(" · "), arac: html`<button type="button" class="yuv dolu" data-is="soruMenu" data-id="${q.id}" aria-label="Diğer" aria-haspopup="menu">${simge("nokta3")}</button>`,
    ic: html`<div class="df-s" data-k="s-${q.id}" ${dn(q.ders)}>
      ${C.length ? html`<div class="df-coz" data-k="coz">${cipler({ is: "coz", etiket: "Çözümler", secili: String(detay.coz), L: [{ v: "-1", ad: "Soru" }, ...C.map((x, i) => ({ v: String(i), ad: `Çözüm ${cozumGunu(x, C)}`.trim() }))] })}</div>` : ""}
      ${c ? html`<div class="df-foto cz" data-k="cz-${c.t}" data-sabit="${q.id}-${c.t}"></div>` : html`<div class="kagit df-foto" data-k="foto-${foto}">${foto ? html`<img data-foto="${foto}" alt="${gizli ? dersYaz(q) : konuAdi(q)} sorusu">` : html`<p class="df-yok">Fotoğraf yok.${yerYaz(q) ? html`<span>${yerYaz(q)}</span>` : ""}</p>`}</div>`}
      <div class="dgr df-dg" data-k="dg"><button type="button" class="d${baskaAna ? "" : " ana"}" data-is="git" data-h="${adres("defter", "tekrar", q.id)}">${simge("kalem")}Kalemle çöz</button>${gizli ? html`<button type="button" class="d${baskaAna ? "" : " buyuk"}" data-is="konuAc">Konuyu göster</button>` : ""}</div>
      <section data-k="yol"><h2 class="gb">Tekrar<span>${q.done && !g ? bitenYaz(q) : g ? (g <= bugun() && !yarina ? "Bugün" : `Sıradaki ${yarina ? "yarın" : gunKucuk(g)}`) : gunYaz(g)}</span></h2>${yolCiz(q)}${son.length ? html`<p class="i2 df-gec num">${son.map(r => `${r.date ? tarihUzun(r.date) : "Tarih yok"} ${r.ok ? "doğru" : "yanlış"}${r.benzer ? " (benzer)" : ""}`).join(" · ")}</p>` : ""}</section>
      ${gizli ? "" : html`<section data-k="kod"><h2 class="gb">Neden kaçtı?</h2>${kodlar(q)}${q.hk && SONRAKI_ADIM[q.hk]?.metin ? html`<p class="i2 df-gec">${SONRAKI_ADIM[q.hk].metin}</p>` : ""}${N.length ? html`<ul class="gl df-ned">${N.map(([gun, m]) => html`<li data-k="${gun}"><div class="st"><span class="st-o"><b class="duz">${m}</b><small>${tarihUzun(gun)}</small></span></div></li>`)}</ul>` : ""}</section>`}
      ${bilgi.length ? html`<section data-k="not">${bilgi.map(([ad, v]) => html`<h2 class="gb">${ad}</h2><p class="df-not">${v}</p>`)}</section>` : ""}
      ${b ? html`<ul class="gl df-bag" data-k="bag">${satir({ k: "bag", git: denemeYolu(b), on: simge("denemeler"), ad: "Denemede göster", alt: [b.e.kind === "BRANS" ? "Branş" : b.e.kind, kisaAdi(b.e)].filter(Boolean).join(" ") })}</ul>` : ""}</div>` };
}
function sil(q) {
  const E = exams().filter(e => e.mistakes.some(m => m.defter === q.id));
  const geri = db.toplu("Soru silindi", tx => { tx.sil("defter", q.id); E.forEach(e => tx.guncelle("exams", e.id, d => { d.mistakes.forEach(m => { if (m.defter === q.id) delete m.defter }); return d })) });
  detay.id = ""; git("#/defter", { yerine: true }); bildir(E.length ? "Soru silindi. Yanlış Fetih'e döndü." : "Soru silindi", { geri });
}
const buguneAl = q => { const g = bugun(); bildir("Bugüne alındı", { geri: db.guncelle("defter", q.id, d => { if (d.done && d.gec) d.gec.next = g; else if (d.done) d.gec = { adim: 0, next: g }; else d.next = g; return d }, { etiket: "Bugüne alındı" }) }) };

/* ================= günün turu ================= */
// {gun, sid, ids, i, cevap:bool, sonuc:{id:{ok,geri,benzer}}, t:{anahtar:çözümKimliği}, benzer:{id:{img,…}|{kitap}}, neden:{id:metin}, bitti, dk, yazi, tek?}
let TUR = null, TEK = null, K = null, Kel = null, cevapAn = 0, eskiGoster = false, kilit = null;
let ekranda = false; // tur şu an görünüyor mu
const turKoy = () => yerel.koy("defter-tur", TUR), koy = R => { if (R.tek) yerel.koy("defter-tek", R); else turKoy() }, tekSil = () => { if (TEK) { TEK = null; yerel.koy("defter-tek", null) } };
/** Dünün turu yalnız yeniden açılışta bırakılır; ekranda duran ya da sayacı süren tur gece yarısını geçince de biter. */
function turVar() { TUR ||= yerel.al("defter-tur"); if (TUR && TUR.gun !== bugun() && !ekranda && !(TUR.sid && O.aktif()?.id === TUR.sid)) { const R = TUR; TUR = null; turKoy(); if (R.cevap) nedenYaz(R) } return TUR }
/** Turun günü: gece 4'e kadar süren tur başladığı güne yazılır (Ajanda'daki kural) */
const turGunu = R => { const g = bugun(); return g === gunEkle(R.gun, 1) && new Date().getHours() < 4 ? R.gun : g };
const yeniTur = ids => ({ gun: bugun(), sid: "", ids, i: 0, cevap: false, sonuc: {}, t: {}, benzer: {}, neden: {}, bitti: false });
function turKur() { const g = bugun(); TUR = yeniTur(oturumSirasi(bekleyenler(defter(), g, sinav()), hakAl(g) || GUNLUK_SINIR).map(q => q.id)); turKoy(); return TUR }
/** Tek soru: çizimin ortasında kapanan uygulama aynı gün aynı kâğıtla açılır */
function tekKur(id) { const S = yerel.al("defter-tek"); TEK = S?.ids?.[0] === id && S.gun === bugun() && !S.sonuc[id] ? S : { ...yeniTur([id]), tek: true }; return TEK }
/** Süreyi oturum motoru tutar. Başka ders sürüyorsa süre ona yazılır, ikinci sayaç açılmaz. */
function sureBaslat(R) {
  if (R.tek || R.sid || R.bitti || !R.ids.length) return; let s = O.aktif();
  if (!s) { const { auto, ...p } = planGetir(planlar(), bugun(), bugun()) || {}, b = p.blocks?.find(x => x.ders === "Defter tekrarı" && !x.done); s = O.basla({ ders: "Defter tekrarı", tur: "defter", sc: "", hedefDk: b && O.blokDk(b) || Math.max(5, R.ids.length * 3), plan: b?.id || "" }) }
  R.sid = s?.tur === "defter" ? s.id : "-"; turKoy();
}
const benimSayac = R => { const s = O.aktif(); return s && s.id === R.sid ? s : null };
/** Açık tur; silinmiş sorular ve başka yerden geri alınmış yanıtlar ayıklanır */
function turAl(tekId) {
  let R; if (tekId) { R = TEK?.ids[0] === tekId ? TEK : tekKur(tekId) } else { tekSil(); R = turVar() || turKur() }
  const var_ = R.ids.filter(al); if (var_.length !== R.ids.length) { const id = R.ids[R.i]; R.ids = var_; R.i = Math.max(0, var_.indexOf(id)) }
  R.ids.forEach((id, i) => { const s = R.sonuc[id]; if (!s) return; const r = (al(id).reviews || []).at(-1); if (r?.date === s.gun && !!r.ok === s.ok) return; delete R.sonuc[id]; if (!R.bitti && i <= R.i) { R.i = i; R.cevap = false } }); // yanıtı geri alınan soruya dönülür
  return R;
}
const benzerBul = q => {
  const konu = q.grup || q.konu; if (!konu) return { kitap: true };
  const L = [...defter().filter(x => x.id !== q.id && x.img && x.img !== q.img && x.sinav === q.sinav && x.ders === q.ders && (x.grup || x.konu) === konu).map(x => ({ img: x.img, soruNo: x.soruNo, kaynak: x.kaynak })), ...exams().filter(e => (e.kind === "AYT") === (q.sinav === "AYT")).flatMap(e => e.mistakes.filter(m => m.img && m.img !== q.img && m.ders === q.ders && (m.grup || m.konu) === konu).map(m => ({ img: m.img, soruNo: m.soruNo, kaynak: kisaAdi(e) })))];
  return L.length ? L[(q.reviews || []).length % L.length] : { kitap: true };
};
const yanMi = () => ekran.g >= 760 && ekran.g > ekran.y, kucukEkran = () => ekran.g < 700 || ekran.y < 500;

function turCiz(tekId) {
  if (tekId && !al(tekId)) return { baslik: "Defter", geri: "#/defter", geriHep: true, ana: bos("Soru bulunamadı.", "Deftere dön", "git", { h: "#/defter" }) };
  const R = turAl(tekId); if (R.bitti) return sonCiz(R);
  if (!R.ids.length) { TUR = null; turKoy(); return { baslik: "Defter", geri: "#/defter", geriHep: true, ana: bos("Bugün tekrar yok.", "Deftere dön", "git", { h: "#/defter" }) } }
  const q = al(R.ids[R.i]), s = R.sonuc[q.id], bz = R.benzer[q.id], yan = yanMi(), dar = kucukEkran(), bekliyor = s || bekleyenler([q], bugun(), sinav()).length > 0, n = R.ids.length;
  const bas = html`<div class="dt-bas"><h1>${R.tek ? (bekliyor ? "Tekrar" : "Yeniden çöz") : html`<span class="num" aria-hidden="true">${R.i + 1} / ${n}</span><span class="gizli">Soru ${R.i + 1}, toplam ${n}</span>`}</h1><p><i class="rk"></i><span>${dersYaz(q)}</span></p></div>`;
  const anahtar = q.id + (bz && !bz.kapali ? "|b" : "");
  return { baslik: "Tekrar", tam: true, geri: R.tek ? adres("defter", q.id) : "#/defter", ana: html`<div class="dt${yan ? " yan" : ""}${s ? " cvp" : ""}" data-k="dt" ${dn(q.ders)}>
    <header class="dt-ust" data-k="ust"><button type="button" class="yuv dolu" data-is="turKapat" aria-label="Kapat">${simge("kapat")}</button>${yan ? "" : bas}${kalemCubugu(K, { dar })}<button type="button" class="yuv dolu" data-is="turMenu" aria-label="Diğer" aria-haspopup="menu">${simge("nokta3")}</button></header>
    <div class="dt-kagit" data-k="kagit-${anahtar}" data-sabit="${anahtar}" tabindex="0" role="group" aria-label="Soru ve çözüm kâğıdı"></div>
    <section class="dt-alt" data-k="alt">${yan ? bas : ""}<div class="dt-ic" data-k="ic-${q.id}-${s ? 1 : 0}">${s ? cevapCiz(R, q, s) : soruAlti(R, q, bz, bekliyor)}</div>
    <div class="dt-dg" data-k="dg">${s ? html`<button type="button" class="d" data-is="cevapGeri">Geri al</button><button type="button" class="d ana" data-is="siradaki">${R.tek || R.i + 1 >= n ? "Bitir" : "Sıradaki"}</button>` : bekliyor ? html`<button type="button" class="d cer" data-is="cevapla" data-v="0">Yine yanlış</button><button type="button" class="d ana" data-is="cevapla" data-v="1">Doğru çözdüm</button>` : html`<button type="button" class="d ana" data-is="turKapat">Bitir</button>`}</div></section></div>` };
}
/** Art arda doğru sayısı */
const dogruSerisi = q => { const r = q.reviews || []; return r.length - 1 - r.findLastIndex(x => !x.ok) };
const soruAlti = (R, q, bz, bekliyor) => bz && !bz.kapali
  ? html`<div class="dt-bz"><p><b>Benzer soru</b>${bz.kitap ? "" : html`<span>${yerYaz(bz)}</span>`}</p><button type="button" class="d" data-is="benzerKapat">Aynı soruya dön</button></div>`
  : bekliyor && benzerZamani(q) ? html`<div class="dt-bz"><p><span>${dogruSerisi(q) > 1 ? `Bu soruyu art arda ${dogruSerisi(q)} kez doğru çözdün.` : "Bu soruyu daha önce doğru çözdün."}</span></p><button type="button" class="d" data-is="benzerAc">Benzerini çöz</button></div>` : "";
function cevapCiz(R, q, s) {
  const g = sonrakiGun(q, sinav(), bugun()), C = cozumler(q).filter(c => !c.foto && c.t !== R.t[q.id]), N = nedenler(q).filter(([gun]) => gun !== s.gun), tekrarKacti = !s.ok && /^[İO]$/.test(q.hk || "");
  return html`<p class="dt-son" role="status"><b>${s.ok ? "Doğru." : "Yanlış."}</b> ${g ? `Sıradaki tekrar ${gunKucuk(g)}.` : s.ok ? (saglamMi(q) ? `${saglamMi(q)}.` : "") : "Sınavdan önce başka tekrar yok."}</p>
    <h2>${konuAdi(q)}</h2>${yerYaz(q) ? html`<p class="i2">${yerYaz(q)}</p>` : ""}${q.cevap ? html`<p class="dt-cvp">Doğru cevap <b>${q.cevap}</b></p>` : ""}${s.ok ? yolCiz(q) : ""}
    ${q.not ? html`<p class="df-not">${q.not}</p>` : ""}${N.length ? html`<p class="i2">${tarihUzun(N[0][0])}: ${N[0][1]}</p>` : ""}
    ${C.length ? html`<button type="button" class="d dt-eski" data-is="eskiCozum" aria-pressed="${String(eskiGoster)}">${eskiGoster ? "Bu çözüme dön" : ["Önceki çözüm", cozumGunu(C[0], C)].filter(Boolean).join(", ")}</button>` : ""}
    ${s.ok ? "" : html`${tekrarKacti ? html`<div class="dt-bz"><p>Yine kaçtı. Kod “Bilmiyordum” olsun mu?</p><button type="button" class="d" data-is="kod" data-id="${q.id}" data-v="K">Olsun</button></div>` : html`<p class="dt-et">Neden kaçtı?</p>${kodlar(q)}`}
    ${q.hk === "K" ? html`<p class="i2">${SONRAKI_ADIM.K.metin}</p>` : html`<label class="et">${/^[YO]$/.test(q.hk || "") ? "Yanlış adım neydi?" : tekrarKacti ? "Neden kaçtı?" : "Tek satır not"}<input class="alan dt-ned" type="text" data-girdi="neden" maxlength="200" enterkeyhint="done" autocomplete="off" value="${R.neden[q.id] ?? q.neden?.[s.gun] ?? ""}" placeholder="İşareti ters aldım"></label>`}${yolCiz(q)}`}`;
}
/** Listede açılan eski çözüm: çizgiler inerse çizgilerden, inmezse PNG'den */
let bakilan = null;
function cozumBagla(kok) {
  const el = kok?.querySelector(".df-foto.cz"); if (bakilan?.el === el) return; bakilan?.k?.kapat(); bakilan = null; if (!el) return;
  const q = al(detay.id), c = q && cozumler(q)[detay.coz]; if (!c) return; const b = bakilan = { el, k: null }, foto = c.foto && c.foto !== "-" ? c.foto : c.foto ? "" : q.img;
  cozumCizgileri(q, c).then(L => { if (bakilan !== b) return; b.k = kalemKur(el, { img: foto, bosMetin: foto ? "" : yerYaz(q) || "Fotoğraf yok.", salt: true, cizgiler: L || [] }); if (!L) b.k.onizle({ png: c.img }) });
}
const IKI_YAZI = "Yazı iki cihazda değişmiş. İkisi de duruyor."; // app.js eşitlemede aynısını söyler
/** Neden satırı, ait olduğu tekrarın tarihiyle deftere yazılır. Öteki cihaz aynı satıra yazdıysa ikisi de kalır (nedenIlk = yazmaya başladığı andaki hal) */
function nedenYaz(R) { const id = R.ids[R.i], m = R.neden[id]; if (m == null || !al(id)) return; const t = m.trim(), g = R.sonuc[id]?.gun || bugun(), ilk = R.nedenIlk?.[id] ?? ""; delete R.neden[id]; if (R.nedenIlk) delete R.nedenIlk[id]; if (t === ilk) return; let son = t; db.guncelle("defter", id, d => { son = metinBirlestir(ilk, t, d.neden?.[g], "text"); d.neden = { ...d.neden }; if (son) d.neden[g] = son; else delete d.neden[g]; return d }, { etiket: "Neden kaçtı" }); if (son !== t) setTimeout(() => bildir(IKI_YAZI, { sure: 5000 }), 60) }

function turBitir(R) {
  R.bitti = true; R.cevap = false; const L = Object.values(R.sonuc), s = benimSayac(R); if (!s) return turKoy(); const dk = O.sayilar(s).gecen;
  if (dk > O.UZUN_DK) { R.sor = true; R.dk = null } else sureYaz(R, dk); turKoy();
}
function sureYaz(R, dk) { const s = benimSayac(R), L = Object.values(R.sonuc); R.sor = false; if (!s) return; const r = O.bitir(s, { dk, soru: L.length, y: L.filter(x => !x.ok).length, b: null }); R.yazi = r.kisa ? "1 dakikadan kısa. Ajandaya yazılmadı." : `Ajandaya yazıldı: ${L.length} soru, ${dk} dk`; R.geri = r.geri; R.dk = dk; R.sayac = r.kisa ? null : s; turKoy(); if (!r.kisa) bildir("Tekrar kaydedildi", { geri: () => sureGeri(R) }) }
/** Kayıt geri alınınca sayaç sürer, tur sonu dakikası yazılı olarak yeniden sorar: süre kaybolmaz */
function sureGeri(R) { if (O.aktif() || !db.geriAl(R.geri)) return false; O.geriKoy(R.sayac); Object.assign(R, { sor: true, duzelt: true, yazi: "", geri: null, sayac: null }); TUR = R; turKoy(); if (!/^#\/defter\/tekrar$/.test(location.hash)) git("#/defter/tekrar"); return true }
function sonCiz(R) {
  // Kayıt ⌘Z ya da "…" ile geri alındıysa sayaç geri gelmiştir: dakika yeniden sorulur, süre ortada kalmaz
  const sy = !R.sor && R.geri && benimSayac(R); if (sy) { Object.assign(R, { sor: true, duzelt: true, dk: O.sayilar(sy).gecen || R.dk, yazi: "", geri: null, sayac: null }); turKoy() }
  const L = R.ids.filter(id => R.sonuc[id]).map(id => [al(id), R.sonuc[id]]), d = L.filter(x => x[1].ok).length, g = bugun(), kalan = bekleyenler(defter(), g, sinav()).length, hak = hakAl(g), dusuk = L.length > 2 && d / L.length <= .7;
  return { baslik: "Tekrar bitti", tam: true, geri: "#/defter", ana: html`<div class="dt-bitti" data-k="bitti"><div class="dt-bk"><h1>${L.length} soru bitti. ${d} doğru.</h1>${dusuk ? html`<p class="i2">Karışık set daha zor gelir. Düşük skor normal.</p>` : ""}${kalan && !hak ? html`<p class="i2">Bugünlük tamam. ${kalan} soru yarına kaldı.</p>` : ""}
    ${R.sor ? html`<div class="kart dt-sor"><p><b>${R.duzelt ? "" : "Sayaç açık kalmış. "}Kaç dakika çalıştın?</b></p>${sayac({ ad: "dk", etiket: "Dakika", deger: R.dk, oneri: O.aktif()?.hedefDk })}</div>` : R.yazi ? html`<p class="i2 num">${R.geri && !db.gecmis().some(g => g.id === R.geri) ? "Süre geri alındı." : R.yazi}</p>` : ""}
    <ul class="gl dt-l">${L.map(([q, s]) => satir({ k: q.id, git: adres("defter", q.id), ders: q.ders || "yok", ad: konuAdi(q), alt: dersYaz(q), son: s.ok ? "Doğru" : "Yanlış", sonAlt: sonrakiGun(q, sinav(), bugun()) ? gunYaz(sonrakiGun(q, sinav(), bugun())) : s.ok ? saglamMi(q) : "" }))}</ul></div>
    <div class="dt-dg">${R.sor ? html`<button type="button" class="d" data-is="sureAtla">Süreyi yazma</button><button type="button" class="d ana" data-is="sureKaydet" ${R.dk ? "" : ham('aria-disabled="true"')}>Süreyi kaydet</button>` : html`${kalan ? html`<button type="button" class="d" data-is="turBasla">${Math.min(kalan, hak || GUNLUK_SINIR)} soru daha</button>` : ""}<button type="button" class="d ana" data-is="turTamam">Bitir</button>`}</div></div>` };
}
/** Kâğıdı kurar; aynı soruda dokunmaz */
function kagitBagla(ana) {
  const el = ana.querySelector(".dt-kagit"); if (el === Kel) return; if (K) { K.kapat(); K = null } Kel = el; eskiGoster = false; if (!el) return; bildirimKapat(); // kâğıdın üstünde bildirim durmaz
  const R = TEK || TUR, q = al(R.ids[R.i]), bz = R.benzer[q.id], b = bz && !bz.kapali, a = q.id + (b ? "|b" : ""), surdur = !!R.t[a], img = b ? bz.img || "" : q.img || ""; R.t[a] ||= Date.now().toString(36); koy(R);
  K = kalemKur(el, { defterId: q.id, img, t: R.t[a], surdur, foto: b ? bz.img || "-" : "", bosMetin: b && bz.kitap ? `Kitabından bu konudan 1 soru çöz: ${konuAdi(q)}` : img ? "" : `Fotoğraf yok. ${yerYaz(q) || "Soruyu kitaptan aç."}`, degisti: yenile });
  const sonraki = al(R.ids[R.i + 1]); if (sonraki?.img) db.foto.url(sonraki.img).catch(() => { });
}
const acikTur = () => TEK || TUR, nedenBirak = () => { const R = acikTur(); if (R?.cevap && R.ids[R.i]) nedenYaz(R) };
/** X ve tek sorunun "Bitir" düğmesi */
function turKapat() {
  const R = acikTur(); nedenBirak(); if (R.tek) { K?.kapat(); const id = R.ids[0]; tekSil(); return git(adres("defter", id), { yerine: true }) }
  if (Object.keys(R.sonuc).length) return turBitir(R);
  const s = benimSayac(R), uzun = s && O.sayilar(s).gecen >= 1; TUR = null; turKoy(); if (s) { O.vazgec(); if (uzun) bildir("Süre yazılmadı", { geri: () => { if (O.aktif()) return false; TUR = R; turKoy(); O.geriKoy(s); git("#/defter/tekrar") } }) } git("#/defter", { yerine: true });
}
const ekranKilidi = async ac => { if (!ac) { kilit?.release?.().catch(() => { }); kilit = null; return } if (kilit || document.hidden || !navigator.wakeLock) return; try { kilit = await navigator.wakeLock.request("screen"); kilit.addEventListener("release", () => { kilit = null }) } catch { kilit = null } };
const tam = () => /^#\/defter\/tekrar/.test(location.hash);
document.addEventListener("visibilitychange", () => { if (document.hidden) nedenBirak(); else if (Kel?.isConnected && tam()) ekranKilidi(true) });

const yapistir = e => { if (document.querySelector("dialog[open]") || !/^#\/defter/.test(location.hash) || tam()) return; const F = fotolar(e.clipboardData?.files); if (F.length) { e.preventDefault(); soruEkle({ dosyalar: F }) } };
const uzerinde = e => { if (!tam() && [...(e.dataTransfer?.types || [])].includes("Files")) e.preventDefault() }, birak = e => { if (e.target.closest?.("dialog") || tam()) return; const F = fotolar(e.dataTransfer?.files); if (F.length) { e.preventDefault(); soruEkle({ dosyalar: F }) } };
let bagli = false;

export default {
  ciz([id, tekId]) { ekranda &&= id === "tekrar"; return id === "tekrar" ? turCiz(tekId) : listeCiz(id) },
  sonra(ana, [id], yan) {
    if (!bagli) { bagli = true; document.addEventListener("paste", yapistir); document.addEventListener("dragover", uzerinde); document.addEventListener("drop", birak) }
    ekranda = id === "tekrar"; kagitBagla(ana); if (ekranda) { const R = acikTur(); if (Kel && R) { ekranKilidi(true); sureBaslat(R); const n = ana.querySelector(".dt-ned"), id = R.ids[R.i]; if (n) alanEsle(n, R.neden[id] ?? al(id)?.neden?.[R.sonuc[id]?.gun] ?? "") } } else { if (TEK || TUR?.cevap) nedenBirak(); tekSil(); yedekleriKurtar(); ekranKilidi(false); resimleriBagla(ana); resimleriBagla(yan) } cozumBagla(id === "tekrar" ? null : yan)
  },
  kapat() { nedenBirak(); ekranda = false; K?.kapat(); K = Kel = null; tekSil(); cozumBagla(null); ekranKilidi(false); bagli = false; document.removeEventListener("paste", yapistir); document.removeEventListener("dragover", uzerinde); document.removeEventListener("drop", birak) },
  geriAl() { const T = ekranda && !TEK && TUR; if (T?.bitti && T.geri && db.gecmis()[0]?.id === T.geri) { bildir(sureGeri(T) ? "Geri alındı: Tekrar" : "Geri alınamadı. Kayıt sonradan değişmiş."); return true } if (!Kel || !K || acikTur()?.cevap) return false; if (!K.geriVar()) return false; K.geriAl(); return true },
  isler: {
    ...kalemIsleri(() => K, menuAc),
    suz(el) { suzgec = suzgec === el.dataset.v ? "" : el.dataset.v; hepsiAcik = false; yerel.koy("defter-ders", suzgec) }, hepsi() { hepsiAcik = true },
    coz(el) { detay.coz = +el.dataset.v }, konuAc() { detay.konu = true },
    kod(el) { const q = al(el.dataset.id); if (q) kodYaz(q, q.hk === el.dataset.v ? "" : el.dataset.v) },
    soruMenu(el) { const q = al(el.dataset.id), g = sonrakiGun(q, sinav(), bugun()); menuAc(el, [{ ad: "Düzenle", simge: "kalem", is: () => soruEkle({ id: q.id }) }, !(g && g <= bugun()) && { ad: "Bugüne al", simge: "ajanda", is: () => buguneAl(q) }, geriOgesi(), "-", { ad: "Sil", simge: "sil", kirmizi: true, is: () => sil(q) }]) },
    turBasla() { turKur(); git("#/defter/tekrar") }, turaDon() { git("#/defter/tekrar") },
    turKapat,
    cevapla(el) {
      const R = acikTur(), id = R.ids[R.i], ok = el.dataset.v === "1", bz = R.benzer[id], b = !!bz && !bz.kapali, g = turGunu(R); if (R.sonuc[id] || Date.now() - cevapAn < 450) return; K?.kaydet(); cevapAn = Date.now();
      const geri = db.guncelle("defter", id, q => { const c = tekrarla(q, ok, g, sinav()); if (b) c.reviews.at(-1).benzer = true; return c }, { etiket: ok ? "Doğru çözdüm" : "Yine yanlış" }); R.sonuc[id] = { ok, geri, gun: g, ...(b ? { benzer: true } : {}) }; R.cevap = true; koy(R);
    },
    cevapGeri() { const R = acikTur(), id = R.ids[R.i], s = R.sonuc[id]; if (Date.now() - cevapAn < 450 || !s) return; cevapAn = Date.now(); if (!db.geriAl(s.geri)) return bildir("Geri alınamadı. Kayıt sonradan değişmiş."); delete R.sonuc[id]; delete R.neden[id]; if (R.nedenIlk) delete R.nedenIlk[id]; R.cevap = false; if (eskiGoster) { eskiGoster = false; K?.onizle(null) } koy(R) },
    siradaki() { const R = acikTur(); if (Date.now() - cevapAn < 450) return; cevapAn = Date.now(); nedenYaz(R); if (R.tek) return turKapat(); do R.i++; while (R.sonuc[R.ids[R.i]]); R.cevap = false; if (R.i >= R.ids.length) turBitir(R); turKoy() },
    async eskiCozum() { eskiGoster = !eskiGoster; const R = acikTur(), q = al(R.ids[R.i]), k = K; if (!eskiGoster) return k?.onizle(null); const c = cozumler(q).filter(x => !x.foto && x.t !== R.t[q.id])[0], L = await cozumCizgileri(q, c); if (k === K && eskiGoster) k.onizle(L ? { cizgiler: L } : { png: c.img }) },
    benzerAc() { const R = acikTur(), q = al(R.ids[R.i]); R.benzer[q.id] = R.benzer[q.id] ? { ...R.benzer[q.id], kapali: false } : benzerBul(q); koy(R) }, benzerKapat() { const R = acikTur(), id = R.ids[R.i]; R.benzer[id] = { ...R.benzer[id], kapali: true }; koy(R) },
    turMenu(el) {
      const R = acikTur(), q = al(R.ids[R.i]), cizer = K?.hazirMi(); menuAc(el, [cizer && { ad: "Sayfa ekle", simge: "arti", is: () => K.sayfaEkle() }, cizer && kucukEkran() && !K.bosMu() && { ad: "Temizle", simge: "sil", is: () => K.temizle() }, { ad: araclar.kalin ? "İnce uç" : "Kalın uç", simge: "kalem", is: () => aracYap({ kalin: !araclar.kalin }) },
        !R.tek && !R.cevap && R.i < R.ids.length - 1 && { ad: "Sona at", simge: "ileri", is: () => { R.ids.push(R.ids.splice(R.i, 1)[0]); turKoy() } }, geriOgesi()]);
    },
    turTamam() { TUR = null; turKoy(); git("#/defter", { yerine: true }) },
    sureKaydet() { const R = TUR; if (R.dk) sureYaz(R, R.dk) }, sureAtla() { const R = TUR; if (benimSayac(R)) O.vazgec(); R.sor = false; R.yazi = "Süre yazılmadı."; turKoy() },
    eksi() { TUR.dk = Math.max(0, (TUR.dk || 0) - 5) || null }, artir() { TUR.dk = Math.min(720, (TUR.dk || 0) + 5) }, oneri(el) { TUR.dk = +el.dataset.v },
  },
  girdi: { neden(v) { const R = acikTur(), id = R.ids[R.i]; if (R.neden[id] == null) (R.nedenIlk ||= {})[id] = al(id)?.neden?.[R.sonuc[id]?.gun] || ""; R.neden[id] = v; koy(R) }, sayi(v) { TUR.dk = Math.min(720, +v.replace(/\D/g, "") || 0) || null } },
};

/* ================= soru ekle, düzenle ================= */
const fotolar = F => [...(F || [])].filter(f => /^image\//.test(f.type) || /\.(heic|heif|jpe?g|png|webp)$/i.test(f.name || ""));
const bosSoru = (once = {}) => ({ img: "", soruNo: "", cevap: "", not: "", sinav: once.sinav || "", ders: once.ders || "", konu: "" });
/** O dersin konuları, çok kaçandan aza; deftere elle yazılanlar sonda */
const konuListesi = sakla((E, C, D, sinav, ders) => [...new Set([...(konuHaritasi(E, C, sinav).find(x => x[0] === ders)?.[1] || []).map(g => g.grup), ...D.filter(q => q.sinav === sinav && q.ders === ders).map(q => q.grup || q.konu)].filter(Boolean))]);
const sonKaynaklar = () => [...new Set([...defter()].filter(q => q.kaynak && !q.from).sort((a, b) => (b.created || "").localeCompare(a.created || "")).map(q => q.kaynak))].slice(0, 3);
const ALANLAR = [["img"], ["soruNo"], ["cevap"], ["not"], ["sinav", "ders", "konu"]]; // birlikte anlamlı alanlar bölünmez
const formaAl = q => ({ img: q.img || "", soruNo: String(q.soruNo || ""), cevap: q.cevap || "", not: q.not || "", sinav: q.sinav || "", ders: q.ders || "", konu: q.grup || q.konu || "" });
const duzenFormu = q => ({ i: 0, ara: "", kaynak: q.kaynak || "", L: [formaAl(q)], ilk: { kaynak: q.kaynak || "", ...formaAl(q) } });
/** Düzenleme formunda dokunulmamış alanlar kaydın son halini alır: taslak açılırken, öteki cihaz yazınca ve kaydederken. ilk = formun gördüğü son kayıt.
 * Not: o da öteki cihaz da yazdıysa ilk.not açılıştaki halde kalır, duzenle() iki yazıyı birleştirir. */
function formBirlestir(d, y) { const x = d.L[0], o = d.ilk || {}; for (const G of ALANLAR) if (G.every(k => x[k] === o[k])) G.forEach(k => { x[k] = y[k] }); if (d.kaynak === o.kaynak) d.kaynak = y.kaynak; d.ilk = { ...y, ...(x.not !== y.not && { not: o.not ?? "" }) } }
const formDegisti = d => d.kaynak !== d.ilk.kaynak || ALANLAR.flat().some(k => d.L[0][k] !== d.ilk[k]);
/** soruEkle() yeni sorular · soruEkle({dosyalar}) hazır fotoğraflarla · soruEkle({id}) düzenleme. Her fotoğraf ayrı bir sorudur. */
export function soruEkle({ id = "", dosyalar = [] } = {}) {
  let Q = id ? al(id) : null, bag = id && bagAl(id), birak = null; if (id && !Q) return; const ad = Q ? "soru-duzenle-" + id : "soru-ekle"; const eklenen = new Set(); let hazirlanan = 0, kayitli = false, s; const cokme = matchMedia("(pointer:coarse)").matches;
  let silindi = false; // silinen sorunun taslağı bir daha açılamaz: saklama önerilmez, yazılanlar açık sayfada durur
  const silinmis = () => { silindi = true; s.def.ad = ""; yerel.koy("taslak-" + ad, null); bildir("Bu soru silinmiş.", { eylem: ["Yeniden kaydet", async () => { if (s.acik && s.def.gecerli(s.d) === true && await duzenle(Q, s.d, { bag }) !== false) { kayitli = true; s.kapat() } }] }) };
  const fotoEkle = async F => {
    F = fotolar(F).slice(0, Q ? 1 : 20); if (!F.length) return; hazirlanan += F.length; s?.ciz(); let olmadi = 0, ilk = -1;
    for (const f of F) {
      let img = ""; try { img = await db.foto.ekle(f) } catch (e) { olmadi++ } hazirlanan--; if (!s.acik) { if (img) db.foto.vazgec(img); continue }
      if (img) { eklenen.add(img); const d = s.d; if (Q) d.L[0].img = img; else if (d.L.length === 1 && !d.L[0].img) { d.L[0].img = img; ilk = 0 } else { d.L.push({ ...bosSoru(d.L.at(-1)), img }); if (ilk < 0) ilk = d.L.length - 1 } if (ilk >= 0) s.d.i = ilk } s.ciz();
    }
    if (olmadi && s.acik) bildir(olmadi === 1 ? "1 fotoğraf açılamadı" : `${olmadi} fotoğraf açılamadı`);
  };
  const et = (ad, ek) => html`<h3 class="et">${[ad, ek].filter(Boolean).join(", ")}</h3>`; // öteki formlarla aynı başlık
  const sec = d => d.L[d.i] || d.L[0], tek = d => d.L.length < 2;
  const alan = (ad, sinif, ic, kamera) => html`<label class="${sinif}">${ic}<input class="gizli" type="file" accept="image/*" ${kamera ? ham('capture="environment"') : Q ? "" : ham("multiple")} data-girdi="foto" aria-label="${ad}"></label>`;
  const fotoCiz = d => { const x = sec(d); return x.img || !tek(d) ? html`<div class="sf-on"><div class="kagit" data-k="on-${x.img}"><img data-foto="${x.img}" alt="${tek(d) ? "Soru" : d.i + 1 + ". soru"} fotoğrafı"></div>
      ${tek(d) ? "" : html`<div class="sf-ser" role="group" aria-label="Fotoğraflar" data-k="ser">${d.L.map((y, i) => html`<button type="button" data-k="f-${y.img}" data-is="fsec" data-i="${i}" aria-pressed="${String(i === d.i)}" aria-label="${[`${i + 1}. fotoğraf`, y.ders, y.konu].filter(Boolean).join(", ")}">${kresim(y)}<b aria-hidden="true">${i + 1}${y.konu ? simge("tik") : ""}</b></button>`)}</div>`}
      <div class="dgr es">${Q ? alan("Fotoğrafı değiştir", "d", "Değiştir") : alan("Fotoğraf ekle", "d", "Ekle")}<button type="button" class="d" data-is="fsil" aria-label="${tek(d) ? "Fotoğrafı" : `${d.i + 1}. fotoğrafı`} kaldır">Kaldır</button></div></div>`
    : html`<div class="sf-bos"><div class="dgr es">${cokme ? alan("Fotoğraf çek", "d", "Fotoğraf çek", true) : ""}${alan("Fotoğraf seç", "d", "Fotoğraf seç")}</div><p>${Q ? "Bu sorunun fotoğrafı yok." : cokme ? "Birden çok fotoğraf seçilebilir. Her biri ayrı soru olur." : "Fotoğrafı buraya sürükle ya da yapıştır."}</p></div>` };
  const konuCiz = (d, x) => {
    const H = konuListesi(exams(), cfg(), defter(), x.sinav, x.ders), a = katla(d.ara || "").trim(), L = (a ? H.filter(k => katla(k).includes(a)) : H).slice(0, a ? 12 : 8); if (!a && x.konu && !L.includes(x.konu)) L.unshift(x.konu); const yeni = (d.ara || "").trim(), tam = a && H.some(k => katla(k) === a);
    return html`${et("Konu", tek(d) ? "" : `${d.i + 1}. fotoğraf`)}${L.length || a ? html`<div class="cips sar" role="group" aria-label="Konu" data-k="konular">${L.map(k => html`<button type="button" class="cip" data-k="${k}" data-is="konu" data-v="${k}" aria-pressed="${String(k === x.konu)}">${k}</button>`)}${a && !tam ? html`<button type="button" class="cip" data-k="_yeni" data-is="konu" data-v="${yeni}">${simge("arti")}“${yeni}” yaz</button>` : ""}</div>` : ""}<input class="alan" data-k="ara" type="search" data-girdi="ara" value="${d.ara || ""}" placeholder="${H.length ? "Konu ara" : "Konuyu yaz"}" aria-label="Konu ara ya da yaz" maxlength="80" autocomplete="off" autocorrect="off" enterkeyhint="search">
      ${!tek(d) && x.konu && d.L.some(y => !y.konu) ? html`<button type="button" class="d" style="margin-top:12px;align-self:flex-start" data-is="hepsine" data-k="hepsine">Konusuz fotoğraflara da yaz</button>` : ""}`;
  };
  const yapistirS = e => { const F = fotolar(e.clipboardData?.files); if (F.length) { e.preventDefault(); fotoEkle(F) } }, surukle = e => { if ([...(e.dataTransfer?.types || [])].includes("Files")) e.preventDefault() }, birakS = e => { const F = fotolar(e.dataTransfer?.files); if (F.length) { e.preventDefault(); fotoEkle(F) } };
  document.addEventListener("paste", yapistirS); document.addEventListener("dragover", surukle); document.addEventListener("drop", birakS);
  s = sayfaAc({
    ad, baslik: d => Q ? "Soruyu düzenle" : tek(d) ? "Soru ekle" : `${d.L.length} soru ekle`,
    durum: Q ? duzenFormu(Q) : { i: 0, ara: "", kaynak: "", L: [bosSoru()] },
    dolu: Q ? formDegisti : d => d.L.some(x => x.img || x.konu || x.soruNo || x.cevap || x.not || x.ders) || !!d.kaynak.trim(),
    ciz: d => {
      const x = sec(d), sc = x.sinav || "TYT", dersler = SABLON[sc].map(y => y[0]); if (x.ders && !dersler.includes(x.ders)) dersler.unshift(x.ders); const K = Q ? [] : sonKaynaklar().filter(k => k !== d.kaynak);
      return html`<div class="sf">${fotoCiz(d)}
        ${et("Ders", tek(d) ? "" : `${d.i + 1}. fotoğraf`)}${bolmeli({ is: "sinav", etiket: "Sınav", secili: sc, secenekler: [["TYT", "TYT"], ["AYT", "AYT"]] })}
        <div class="cips sar" role="group" aria-label="Ders" style="margin-top:12px" data-k="dersler">${dersler.map(v => html`<button type="button" class="cip" data-k="${v}" data-is="ders" data-v="${v}" aria-pressed="${String(v === x.ders)}" ${dn(v)}><i class="rk"></i>${v}</button>`)}</div>
        ${x.ders ? konuCiz(d, x) : ""}
        ${et("Kaynak", tek(d) ? "" : "hepsi için")}${K.length ? html`<div class="cips sar" role="group" aria-label="Son kaynaklar" data-k="kaynaklar">${K.map(v => html`<button type="button" class="cip" data-k="${v}" data-is="kaynak" data-v="${v}">${v}</button>`)}</div>` : ""}<input class="alan" data-k="kaynak" type="text" data-girdi="kaynak" value="${d.kaynak}" placeholder="345 TYT Fizik, sayfa 48" aria-label="Kaynak" maxlength="120" autocomplete="off" enterkeyhint="done">
        ${et("Doğru cevap", "isteğe bağlı")}<div class="sf-ce" role="group" aria-label="Doğru cevap">${["A", "B", "C", "D", "E"].map(v => html`<button type="button" class="cip" data-is="cevap" data-v="${v}" aria-pressed="${String(v === x.cevap)}">${v}</button>`)}</div>
        ${et("Soru no", "isteğe bağlı")}<input class="alan num" data-k="no-${d.i}" type="text" inputmode="numeric" data-girdi="no" value="${x.soruNo}" placeholder="12" aria-label="Soru no" maxlength="6" autocomplete="off" enterkeyhint="done">${et("Not", "isteğe bağlı")}<textarea class="alan" data-k="not-${d.i}" data-girdi="not" rows="2" placeholder="Paydayı eşitlemeyi unuttum" aria-label="Not" maxlength="600">${x.not}</textarea></div>`;
    },
    isler: {
      fsec(el, e, s) { s.d.i = +el.dataset.i; s.d.ara = "" }, fsil(el, e, s) { const d = s.d; if (tek(d)) d.L[0].img = ""; else { d.L.splice(d.i, 1); d.i = Math.min(d.i, d.L.length - 1) } },
      // Ders, konusu daha yazılmamış öteki fotoğraflara da geçer
      sinav(el, e, s) { const v = el.dataset.v, x = sec(s.d), o = x.sinav; s.d.L.forEach(y => { if (y === x || !y.konu) { y.sinav = v; if (!SABLON[v].some(z => z[0] === y.ders)) y.ders = "" } }); if (o && o !== v) x.konu = "" },
      ders(el, e, s) { const v = el.dataset.v, x = sec(s.d); if (x.ders !== v) x.konu = ""; s.d.ara = ""; s.d.L.forEach(y => { if (y === x || !y.konu) { y.ders = v; y.sinav = x.sinav || "TYT" } }) },
      konu(el, e, s) { const x = sec(s.d); x.konu = x.konu === el.dataset.v && !s.d.ara ? "" : el.dataset.v; s.d.ara = "" }, hepsine(el, e, s) { const x = sec(s.d); s.d.L.forEach(y => { if (!y.konu) Object.assign(y, { sinav: x.sinav, ders: x.ders, konu: x.konu }) }) },
      cevap(el, e, s) { const x = sec(s.d); x.cevap = x.cevap === el.dataset.v ? "" : el.dataset.v }, kaynak(el, e, s) { s.d.kaynak = el.dataset.v },
    },
    girdi: { foto(v, el) { const F = [...el.files]; el.value = ""; fotoEkle(F) }, ara(v, el, e, s) { s.d.ara = v }, kaynak(v, el, e, s) { s.d.kaynak = v }, no(v, el, e, s) { sec(s.d).soruNo = v }, not(v, el, e, s) { sec(s.d).not = v } },
    gecerli: d => { if (hazirlanan > 0) return "Fotoğraf hazırlanıyor"; if (tek(d) && !d.L[0].img && !d.kaynak.trim() && !(Q && !d.ilk.img && !d.ilk.kaynak.trim())) return "Fotoğraf ekle ya da kaynağı yaz."; const i = d.L.findIndex(x => !x.ders); return i < 0 || (Q && !d.ilk.ders) ? true : tek(d) ? "Ders seç." : `${i + 1}. fotoğrafın dersini seç.` },
    async kaydet(d) { if (Q && !al(id)) { silinmis(); return false } const o = Q ? await duzenle(Q, d) : yeniKaydet(d); if (o === "yok") { silinmis(); return false } if (o !== false) kayitli = true; return o },
    sonra(el, s) { resimleriBagla(el); const o = document.activeElement, g = el.contains(o) && o.dataset.girdi; if (g) alanEsle(o, { not: sec(s.d).not, no: sec(s.d).soruNo, kaynak: s.d.kaynak }[g]) },
    kapandi() { birak?.(); if (silindi && !kayitli) bildirimKapat(); document.removeEventListener("paste", yapistirS); document.removeEventListener("dragover", surukle); document.removeEventListener("drop", birakS); if (!kayitli && !yerel.al("taslak-" + ad)) eklenen.forEach(i => db.foto.vazgec(i)); else if (kayitli) { const K = new Set(s.d.L.map(x => x.img)); eklenen.forEach(i => K.has(i) || db.foto.vazgec(i)) } },
  });
  // Düzenlenen soru başka cihazda değişirse form onu alır; silinirse sayfa kapanmaz, yazılanlar durur
  if (Q) {
    if (s.taslakti) { formBirlestir(s.d, s.def.durum.ilk); s.ciz() }
    birak = db.dinle("defter/" + id, q => { if (!s.acik || db.durum().hal !== "hazir") return; if (!q) return silinmis(); if (silindi) { silindi = false; bildirimKapat() } s.def.ad = ad; Q = q; bag = bagAl(id) || bag; s.def.durum = duzenFormu(q); formBirlestir(s.d, s.def.durum.ilk); s.ciz() });
  }
  s.d.L.forEach(x => { if (x.img && x.img !== Q?.img) eklenen.add(x.img) }); if (dosyalar.length) fotoEkle(dosyalar); return s;
}
function yeniKaydet(d) {
  const kaynak = d.kaynak.trim(), L = d.L.map(x => defterYeni({ img: x.img, soruNo: x.soruNo.trim(), sinav: x.sinav || "TYT", ders: x.ders, unite: x.konu, konu: x.konu, grup: x.konu, kaynak, not: x.not.trim(), hk: "", ...(x.cevap ? { cevap: x.cevap } : {}) }, bugun())), ad = L.length > 1 ? `${L.length} soru eklendi` : "Soru eklendi";
  const geri = db.toplu(ad, tx => L.forEach(q => tx.yaz("defter", q.id, q))); setTimeout(() => bildir(`${ad}. İlk tekrar yarın.`, { geri }), 0);
}
/** Sorunun denemedeki yeri ve beklenen yanlış: silinip yeniden kaydedilen soru aynı yanlışa bağlanır */
const bagAl = id => { const b = baglar(exams()).get(id); return b && { eid: b.e.id, mi: b.mi, m: b.e.mistakes[b.mi] } };
/** yama odaktaki alana dokunmaz. Öğrencinin değiştirmediği alana öteki cihazın yazısı buradan gelir; yoksa eski yazının üstüne yazıp ötekini silerdi. */
function alanEsle(el, v) { if (v == null) return; const y = String(v).replace(/\r\n?/g, "\n"); if (el.value !== y) el.value = y }
/**
 * Yalnız formda değişen alanlar, kaydın o anki halinin üstüne yazılır. Fotoğraf değişirse eski çözüm eski fotoğrafıyla saklanır.
 * → "yok": soru bu arada silinmiş, hiçbir şey yazılmadı. yeniden: {bag} verilirse silinmiş soru son bilinen haliyle geri yazılır.
 */
async function duzenle(son, d, yeniden = null) {
  const x = d.L[0], once = al(son.id) || son, C = x.img !== d.ilk.img && once.cozum ? cozumler(once).find(c => c.son) : null;
  if (C) try { if (!await db.foto.json(C.cizgi)) { const S = await db.foto.json("czs-" + son.id); if (S) await db.foto.koy(C.cizgi, "application/json", S) } } catch { bildir("Eski çözüm daha inmedi. Bağlantı gelince değiştir."); return false }
  const Q = al(son.id); if (!Q && !yeniden) return "yok"; formBirlestir(d, duzenFormu(Q || son).ilk);
  let ikiNot = ""; const uygula = q => {
    const o = duzenFormu(q).ilk; for (const [k, v] of [...["soruNo", "cevap", "sinav", "ders"].map(k => [k, x[k]]), ["kaynak", d.kaynak]]) if (v !== o[k]) q[k] = v.trim();
    if (x.not !== d.ilk.not) { const n = x.not.trim(); ikiNot = metinBirlestir(d.ilk.not, n, q.not, "not"); if (ikiNot === n) ikiNot = ""; q.not = ikiNot || n }
    if (x.konu !== o.konu) q.unite = q.konu = q.grup = x.konu;
    if (x.img !== o.img) { q.img = x.img; if (C && q.cozum === C.img) { q.eskiCozum = [...(q.eskiCozum || []), { img: C.img, cizgi: C.cizgi, at: C.at, foto: o.img || "-" }]; delete q.cozum; delete q.cozumAt } }
    return q;
  };
  const geri = Q ? db.guncelle("defter", Q.id, uygula, { etiket: "Soru düzenlendi" }) : db.toplu("Soru yeniden kaydedildi", tx => {
    tx.yaz("defter", son.id, uygula(structuredClone(son))); const b = yeniden.bag;
    if (b) tx.guncelle("exams", b.eid, e => { const m = e.mistakes[yanlisYeri(e, b.mi, b.m)]; if (m && !m.defter) m.defter = son.id; return e });
  });
  if (geri) setTimeout(() => ikiNot ? bildir(IKI_YAZI, { eylem: ["Geri al", () => bildir(db.geriAl(geri) ? "Geri alındı: Soru" : "Geri alınamadı. Kayıt sonradan değişmiş.")] }) : bildir("Kaydedildi", { geri }), 0);
}
