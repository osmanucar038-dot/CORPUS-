// Bugün — "Şimdi ne yapayım?" Tek ders, tek Başla, altında gün. Net, sayaç, grafik YOK.
// SAHİBİ: bugun mühendisi. Dışa açılanlar: planDuzenle({gun}), hatirlatmaEkle(). CSS: css/bugun.css.
import { html, ham, simge, dn, satir, liste, bildir, bildirimKapat, sayfaAc, acikSayfa, menuAc, planAdi, duyur, azHareket, geriOgesi, bolmeli, katla } from "../ui.js";
import { db, bugun, exams, cfg, log, planlar, defter, v2, v2Yaz, sakla, adres, yenile, yerel, git, calismaGunu } from "../ortak.js";
import { planGetir, tarihUzun, kodListesi, enerjiVer, denemeYB, etiket, gunEkle, kimlik, ENERJI, PLAN_DERSLERI } from "../core.js";
import * as O from "../oturum.js";
import { konuPuanlari, konuOnerileri, neden, acikAltigen } from "../motor.js";
import { bekleyenler, GUNLUK_SINIR } from "../tekrar.js";
import { metinBirlestir } from "../birles.js";

/* ================= küçük yardımcılar ================= */
const GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"], iki = n => String(n).padStart(2, "0");
const saatYaz = d => `${iki(d.getHours())}.${iki(d.getMinutes())}`, haftaGunu = g => GUN[new Date(g + "T12:00:00").getDay()];
/** 90 → "1 sa 30 dk"; sesli okuma için "1 saat 30 dakika" */
const sureKisa = dk => dk ? [dk >= 60 && `${Math.floor(dk / 60)} sa`, dk % 60 && `${dk % 60} dk`].filter(Boolean).join(" ") : "";
const sureSes = dk => dk ? [dk >= 60 && `${Math.floor(dk / 60)} saat`, dk % 60 && `${dk % 60} dakika`].filter(Boolean).join(" ") : "";
const adYaz = d => { const [a, b] = planAdi(d); return html`${a}${b ? html`<small>${b}</small>` : ""}` };
const ikon = ad => html`<span class="ik">${simge(ad)}</span>`;
const kisaAd = d => planAdi(d)[0] || "Ders", kisalt = (t, n = 40) => t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t;
/** Kart adı en uzun kelimesine göre küçülür, kelime ortadan bölünmez. Boşluksuz çok uzun ad 16 harfte sayılır. */
const adBoyu = t => Math.min(16, Math.max(6, ...String(t).split(/[\s/-]+/).map(x => x.length)));
// Yalnız süre yazan son parantez: "Benzerlik (1 sa)", "(45dk)". "(Optik 45 dk)" süre sayılıp silinmez, sonuna eklenir.
const SURE = /^(.*?)\s*\(\s*(\d+(?:[.,]\d+)?\s*sa(?:\s*\d+\s*dk)?|\d+\s*dk)\s*\)\s*$/;
const blokDk = b => O.blokDk(b) || O.metinDk(SURE.exec(b?.is || "")?.[2]);
const sureYaz = (is, dk) => { const t = String(is || ""), x = SURE.exec(t), on = x ? x[1] : t; return dk ? (on ? on + " " : "") + `(${dk} dk)` : on };
/** Blok kimlikleri. Eski kayıtta kimlik yoksa ya da yinelenmişse dersten ve sıradan türer: "d-geometri-1". Rastgele olsaydı iki cihaz aynı dersi iki ayrı satır yapardı. */
const kimlikler = B => { const var_ = new Set(B.map(b => b.id).filter(Boolean)), g = new Set(); return B.map(b => { if (b.id && !g.has(b.id)) { g.add(b.id); return b.id } const a = "d-" + katla(b.ders).replace(/ı/g, "i").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-"; let n = 1; while (var_.has(a + n)) n++; var_.add(a + n); return a + n }) };
/** Tam deneme kendi süresince sürer. Türü sürede ya da iş metninde yazmıyorsa "" kalır ve başlarken sorulur. */
const DENEME_DK = { TYT: 165, AYT: 180 }, denemeMi = b => b.ders === "Deneme";
const denemeTuru = (b, dk) => /ayt/i.exec(b.is || "") ? "AYT" : /tyt/i.exec(b.is || "") ? "TYT" : Object.keys(DENEME_DK).find(t => DENEME_DK[t] === dk) || "";
/** Bloğun hedef dakikası; 0: türü sorulacak deneme */
const hedef = ({ b, dk }) => dk || (denemeMi(b) ? DENEME_DK[denemeTuru(b, dk)] || 0 : O.VARSAYILAN_DK);
/** Kimlik yalnız değişen bloğa yazılır: bütün bloklara yazılsaydı öbür cihazın başka derse attığı tik birleştirmede ezilebilirdi. */
const kimlikle = (p, k, fn) => { const i = kimlikler(p.blocks).indexOf(k); if (i >= 0) { p.blocks[i].id = k; fn?.(p.blocks[i]) } return p };

/* ================= gün sınırı: Ajanda'daki gibi 04.00 =================
   Gece yarısından sonra dünün açık dersi varsa ya da dünün planına bu gece dokunulduysa ekran dünde kalır. "Dün | Bugün" ile değişir. */
const GECE = 4;
const dun = () => gunEkle(bugun(), -1);
/** Son plan sonraki günlere taşınır (core planGetir). `tek` bloklar yalnız kendi günündedir. */
const planOku = g => planGetir(planlar(), g, g);
const geceMi = () => new Date().getHours() < GECE && !!planOku(dun())?.blocks?.length;
const gunu = calismaGunu;
const ertesi = () => gunEkle(gunu(), 1);
/** Gece "Dün" açıkken ertesi gün takvimde bugündür */
const ertesiAd = () => ertesi() === bugun() ? ["Bugünü", "Bugüne"] : ["Yarını", "Yarına"], kaldi = () => ertesiAd()[1].toLocaleLowerCase("tr") + " kaldı";

/* ================= plan ================= */
const plan = () => planOku(gunu());
const bloklar = p => { const B = p?.blocks || [], K = kimlikler(B); return B.map((b, i) => ({ b, k: K[i], dk: blokDk(b) })) };
const sec = k => yerel.koy("bugun-sec", k ? { gun: gunu(), k } : null), secili = () => { const s = yerel.al("bugun-sec"); return s?.gun === gunu() ? s.k : null };
const sirada = L => { const A = L.filter(x => !x.b.done), s = secili(); return A.find(x => x.k === s) || A[0] || null };
const planTaslagi = gun => { const { auto, ...t } = planOku(gun) || { date: gun, blocks: [], ifthen: "" }; return t };
const planaYaz = (gun, fn, etiket_) => db.guncelle("plan", gun, fn, { taslak: planTaslagi(gun), etiket: etiket_ });
const oturumTuru = d => /^(Branş|Sosyal branş)/.test(d) ? "brans" : d === "Defter tekrarı" ? "defter" : d === "Deneme analizi" ? "analiz" : "soru";
const denemeAc = o => import("./deneme-giris.js").then(m => m.denemeGir(o), () => bildir("Açılamadı. Tekrar dene."));

// Çift dokunuş: karttaki "Bitti" kartı değiştirir, ikinci dokunuş yeni kartın düğmesine düşer. 450 ms boyunca kart ve aynı satır susar; başka satır tiklenebilir.
let tikAn = -1e9, tikK = null, tikKart = false; const yeniTik = () => performance.now() - tikAn < 450, sicak = el => tikKart && yeniTik() && !!el?.closest(".simdi");
function tikle(k, el) {
  if (sicak(el) || (k === tikK && yeniTik())) return;
  const x = bloklar(plan()).find(y => y.k === k); if (!x) return; const bitti = !x.b.done, ad = kisaAd(x.b.ders), metin = `${ad} ${bitti ? "bitti" : "geri açıldı"}`; tikAn = performance.now(); tikK = k; tikKart = !!el?.closest(".simdi");
  const geri = planaYaz(gunu(), p => kimlikle(p, k, b => { b.done = bitti }), metin);
  if (secili() === k) sec(null);
  const gir = !bitti ? null : oturumTuru(x.b.ders) === "brans" ? () => import("./seans.js").then(m => m.bransGir(x.b.ders)) : x.b.ders === "Deneme" ? () => denemeAc({ tur: denemeTuru(x.b, x.dk) || "TYT" }) : null; bildir(metin, { geri, eylem: gir && ["Denemeyi gir", gir] });
}
/** Oturum plan tikini kimlikle ve kayıtlı günde bulur: günün planı henüz kayıtlı değilse ya da kimliği eksikse önce o yazılır. */
function basla(x, tur = denemeMi(x.b) ? denemeTuru(x.b, x.dk) : "") {
  const g = gunu(), kayit = planlar().find(p => p.date === g), y = kayit ? kimlikler(kayit.blocks).indexOf(x.k) : -1;
  if (!O.aktif()) { if (kayit?.blocks[y]?.id !== x.k) db.toplu("", tx => tx.guncelle("plan", g, p => kimlikle(p, x.k), { taslak: planTaslagi(g) }), { gecmissiz: true }); O.basla({ ders: x.b.ders, hedefDk: hedef(x) || DENEME_DK[tur], tur: oturumTuru(x.b.ders), plan: x.k, gun: g, ...(tur ? { sc: tur } : {}) }) }
  git("#/seans");
}
/** Süresi ve türü yazılmamış denemede önce tür seçilir: süre uydurulmaz */
const baslat = (x, el) => hedef(x) ? basla(x) : menuAc(el, Object.entries(DENEME_DK).map(([t, dk]) => ({ ad: `${t}, ${sureKisa(dk)}`, simge: "oynat", is: () => { const y = bloklar(plan()).find(z => z.k === x.k); if (y) basla(y, t) } })));
function bloguSil(k) { const x = bloklar(plan()).find(y => y.k === k); if (!x) return; const m = `${kisaAd(x.b.ders)} çıkarıldı`; bildir(m, { geri: planaYaz(gunu(), p => { const K = kimlikler(p.blocks); return { ...p, blocks: p.blocks.filter((_, i) => K[i] !== k) } }, m) }) }

/* ---------- kart ---------- */
/** Süren oturum; eksik alan ekranı bozmaz */
const suren = () => { const s = O.aktif(); return s && { ...s, ders: s.ders || "", hedefDk: +s.hedefDk || O.VARSAYILAN_DK } };
function kart(L) {
  const s = suren();
  if (s) {
    // Unutulan ve tam dolan oturum: sözler oturum ekranıyla aynı
    const n = O.sayilar(s), dur = O.duruyor(s), unut = n.gecen > O.UZUN_DK && n.gecen > s.hedefDk, bas = new Date(s.bas), basGun = remGun({ at: s.bas });
    const soz = unut ? "Sayaç açık kalmış." : dur ? "Durdu" : !n.bitti ? `${sureKisa(n.kalan)} kaldı` : n.fazla ? `${sureKisa(n.fazla)} fazladan` : "Süre doldu";
    const ek = unut ? ` Başlangıç ${basGun === bugun() ? "" : tarihUzun(basGun) + " "}${saatYaz(bas)}` : dur || n.bitti ? "" : ` · Bitiş ${saatYaz(n.bitis)}`;
    return html`<section class="simdi" data-k="simdi" ${dn(s.ders)} aria-label="Süren oturum"><h2 style="--u:${adBoyu(s.konu ? s.konu.split("|")[2] || s.ders : kisaAd(s.ders))}">${s.konu ? html`${s.konu.split("|")[2] || s.ders}<small>${s.ders}</small>` : adYaz(s.ders || "Oturum")}</h2><div class="orta">${unut ? "" : html`<div class="akis" aria-hidden="true"><i style="--p:${n.oran.toFixed(3)}"></i></div>`}
      <p class="bilgi num"><b>${soz}</b>${ek}</p></div>
      <div class="dgr">${unut ? html`<button type="button" class="d ders" data-is="oturum-bitir">Süreyi yaz</button><button type="button" class="d" data-is="git" data-h="#/seans">Oturuma dön</button>` : html`<button type="button" class="d ders" data-is="git" data-h="#/seans">Oturuma dön</button><button type="button" class="d" data-is="oturum-bitir">Bitir</button>`}</div></section>`;
  }
  if (!L.length) return html`<section class="simdi sade" data-k="simdi" aria-label="Şimdi"><h2>Plan yok.</h2><p class="bilgi i2">Bir kez yaz, her gün gelsin.</p><div class="dgr"><button type="button" class="d ana" data-is="plan-duzenle">Planı yaz</button>${geriOgesi() ? nokta("gun-menu", "Diğer") : ""}</div></section>`;
  const x = sirada(L);
  if (!x) return html`<section class="simdi sade" data-k="simdi" aria-label="Şimdi"><h2>Bugünlük tamam.</h2><div class="dgr"><button type="button" class="d" data-is="plan-duzenle" data-gun="${ertesi()}">${ertesiAd()[0]} planla</button></div></section>`;
  const dk = hedef(x);
  return html`<section class="simdi" data-k="simdi" ${dn(x.b.ders)} aria-label="Şimdi"><h2 style="--u:${adBoyu(kisaAd(x.b.ders))}">${adYaz(x.b.ders || "Ders")}</h2><p class="bilgi num">${dk ? html`<b>${sureKisa(dk)}</b> · Bitiş ${saatYaz(new Date(Date.now() + dk * 6e4))}` : Object.entries(DENEME_DK).map(([t, n], i) => html`${i ? " · " : ""}<b>${t}</b> ${sureKisa(n)}`)}</p>
    <div class="dgr"><button type="button" class="d ders" data-is="oturum-ac" data-id="${x.k}" ${dk ? "" : ham('aria-haspopup="menu"')}>${simge("oynat")}Başla</button><button type="button" class="d" data-is="tikle" data-id="${x.k}">Bitti</button>${L.filter(y => !y.b.done).length > 1 ? html`<button type="button" class="d" data-is="baska">Başka ders</button>` : ""}</div></section>`;
}

const nokta = (is, ad) => html`<button type="button" class="yuv" data-is="${is}" aria-label="${ad}" aria-haspopup="menu">${simge("nokta3")}</button>`;

/* ---------- gün ---------- */
function satirBlok({ b, k, dk }, secMi, surer) {
  const [ad, ek] = planAdi(b.ders || "Ders"), ic = html`<span class="ad">${ad}${ek ? html` <em>${ek}</em>` : ""}</span>${dk ? html`<span class="sr num">${sureKisa(dk)}</span>` : ""}`, ses = [b.ders || "Ders", sureSes(dk)].filter(Boolean).join(", ");
  return html`<li class="bl${b.done ? " bitti" : ""}${secMi ? " secili" : ""}" data-k="bl:${k}" ${dn(b.ders)}><button type="button" class="kut" role="checkbox" data-is="tikle" data-id="${k}" aria-checked="${String(!!b.done)}" aria-label="${ses}"><i>${b.done ? simge("tik") : ""}</i></button>${b.done || surer ? secMi && surer ? html`<a class="gov" href="#/seans" aria-label="${ses}, sürüyor">${ic}</a>` : html`<div class="gov" aria-hidden="true">${ic}</div>` : html`<button type="button" class="gov" data-is="sec" data-id="${k}" aria-pressed="${String(secMi)}" aria-label="${ses}, şimdi yap">${ic}</button>`}</li>`;
}
const gun = (L, p) => { if (!L.length) return ""; const s = O.aktif(), x = s ? L.find(y => s.plan && y.k === s.plan && (!s.gun || s.gun === gunu())) : sirada(L); return html`<h2 class="gb" data-k="gun-b">Gün<div class="dgr"><button type="button" class="d" data-is="plan-duzenle">Düzenle</button>${nokta("gun-menu", "Gün seçenekleri")}</div></h2><ul class="gun-s" role="list" data-k="gun">${L.map(y => satirBlok(y, y === x, !!s))}</ul>${p.ifthen ? html`<p class="niyet" data-k="niyet">${p.ifthen}</p>` : ""}` };

/* ================= öneriler ================= */
const puan = sakla((e, c, d, l, s, v, g) => konuPuanlari({ exams: e, cfg: c, defter: d, log: l, seans: s, v2: v }, g)), v2Sabit = sakla(d => v2());
let enAn = -1e9; const enerji = () => +log().find(g => g.date === gunu())?.enerji || 0;
// Bozuk tarih ("24.12.2026") hesaba "tarihsiz" girer
const gecerliGun = d => /^\d{4}-(0[1-9]|1[0-2])-\d\d$/.test(d || ""), temiz = sakla(L => L.map(e => !e.date || gecerliGun(e.date) ? e : { ...e, date: "" }));
/** En çok üç iş: {k, ad, alt, sure, tur, git, ders?, bas?}. Sınav günlerinde ve son sınavdan sonra iş önerilmez; TYT bitince yalnız AYT konusu önerilir. */
function oneriler(L) {
  const v = v2Sabit(db.al("meta", "v2")), g = bugun(), { TYT, AYT } = v.sinav; if ([g, gunu()].some(x => x === TYT || x === AYT) || (g > TYT && g > AYT)) return [];
  const P = puan(temiz(exams()), cfg(), defter(), log(), db.hepsi("seans"), v, g), o = konuOnerileri(g > TYT ? P.filter(t => t.sc !== "TYT") : P, gunu(), { ertele: v.ertele }); // enerji verilmez: liste kendiliğinden kısalmaz
  // Test önerisi konu sayfasındaki "20 dk test çöz" ile aynı işi yapar: açık altıgen varsa onu fetheder
  const ref = o.test ? acikAltigen(temiz(exams()), cfg(), o.test) : "";
  const R = [[o.test, 20, "test", ref ? "fetih" : "soru"], [o.konu, 40, "konu", "konu"]].filter(x => x[0]).map(([t, dk, tur, ot]) => ({ k: t.k, ad: t.grup, alt: `${t.sc} ${t.ders} · ${neden(t)}`, dk, sure: dk + " dk", tur, ders: t.ders, git: adres("fetih", "konular", t.k), bas: { ders: `${t.sc} ${t.ders}`, sc: t.sc, konu: t.k, tur: ot, hedefDk: dk, ...(ot === "fetih" ? { ref } : {}) } }));
  const hak = Math.max(0, GUNLUK_SINIR - defter().filter(q => q.reviews?.some(r => r.date === g)).length); // günlük sınır Defter'dekiyle aynı sayılır
  const n = !hak || L.some(x => x.b.ders === "Defter tekrarı") || v.ertele.tekrar > gunu() ? 0 : bekleyenler(defter(), g, v.sinav.TYT).length; // plandaysa ikinci kez önerilmez
  if (n) R.push({ k: "tekrar", ad: `${Math.min(n, hak)} soru tekrar`, alt: n > hak ? `${n - hak} soru yarına kalır` : "Karışık set", tur: "defter", git: "#/defter" });
  return R;
}
const oneriSatiri = o => satir({ k: "on:" + o.k, git: o.git, ders: o.ders, on: o.ders ? undefined : ikon("defter"), ad: o.ad, alt: o.alt, son: o.sure ?? "", sonAlt: o.sure ? o.tur : "" });
/** Düşük enerjide kısa liste yalnız istenince: aynı işlerden 20 dakikayı geçmeyenler (arastirma Kural 12) */
const KISA = 20, kisaOlur = S => enerji() > 0 && enerji() <= 2 && S.some(o => o.dk > KISA) && S.some(o => !(o.dk > KISA)), kisaMi = S => kisaOlur(S) && yerel.al("bugun-kisa") === gunu();
/** Yarına bırakılan konu bugün çıkmaz, yarın kendiliğinden döner. Günü geçen kayıtlar bu arada silinir. */
const ertele = o => { const m = `${o.ad} ${kaldi()}`; bildir(m, { geri: v2Yaz(d => ({ ertele: { ...Object.fromEntries(Object.entries(d.ertele || {}).filter(([, g]) => g > gunu())), [o.k]: ertesi() } }), m) }) };

/* ================= bekleyenler ================= */
const yanlisSay = m => +m.adet || 1;
/** Konusu yazılmamış yanlış ve boşlar: [{e, n}] yeniden eskiye */
const konusuz = sakla((E, bas) => E.filter(e => !e.full && !e.ignoreMissCheck && (e.date || "") >= (bas || "0") && (e.mistakes.length || e.kind !== "BRANS")).map(e => ({ e, n: Math.max(0, denemeYB(e) - e.mistakes.reduce((a, m) => a + yanlisSay(m), 0)) + e.mistakes.filter(m => !m.grup && !m.konu).reduce((a, m) => a + yanlisSay(m), 0) })).filter(x => x.n).sort((a, b) => (b.e.date || "").localeCompare(a.e.date || "")));
const kodsuz = sakla((E, c) => kodListesi(E, c));
const denemeAdi = e => etiket(gecerliGun(e.date) ? e : { ...e, date: "" }, cfg()).replace(/ \([^()]*\)$/, ""), denemeYolu = e => adres("denemeler", e.kind === "BRANS" ? "brans" : e.kind.toLowerCase(), e.id);

const remGun = r => { const d = new Date(r?.at || NaN); return isNaN(d) ? "" : `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}` };
const gunSozu = g => g === bugun() ? "Bugün" : g === gunEkle(bugun(), 1) ? "Yarın" : g === dun() ? "Dün" : tarihUzun(g);
/** Cümle ortasında: "bugün", "dün"; ay adı büyük kalır */
const gunKucuk = g => { const x = gunSozu(g); return /^\d/.test(x) ? x : x.toLocaleLowerCase("tr") };
const remSozu = r => { const g = remGun(r); return g ? gunSozu(g) + (r.saatsiz ? "" : " " + saatYaz(new Date(r.at))) : "" };
const remler = () => (cfg().reminders || []).map((r, i) => ({ r, i })).filter(x => x.r && !x.r.done && x.r.text).sort((a, b) => (a.r.at || "").localeCompare(b.r.at || ""));
/** Günü geldi mi? Gece dün sürerken bugünün 09.00 hatırlatması sabahı bekler, saati geçen beklemez. */
const geldi = r => { const g = remGun(r); return !g || g <= gunu() || Date.parse(r.at) <= Date.now() };
/** Listeler eski uygulamada sırayla değişir: yazarken aynı kayıt yeniden bulunur. */
const ayniKayit = (A, i, r) => { const es = x => x && x.text === r.text && x.at === r.at && x.added === r.added; return es(A[i]) ? i : A.findIndex(es) };
const BOS_CFG = { series: [], topicStatus: {}, topics: {}, pending: [], reminders: [] };
/** Değiştirir ve neyin değiştiğini adıyla söyler. Kayıt bu arada öteki cihazda silindiyse yazmaz. */
const cfgListe = (ad, i, r, soz, fn) => { const metin = `${kisalt(r.text)} ${soz}`, geri = db.guncelle("meta", "config", c => { const A = c[ad] || [], y = ayniKayit(A, i, r); if (y < 0) return c; fn(A, y); c[ad] = A; return c }, { etiket: metin }); geri ? bildir(metin, { geri }) : bildir("Bu kayıt artık yok") };
const remBitir = ({ r, i }) => cfgListe("reminders", i, r, "bitti", (A, y) => { A[y] = { ...A[y], done: true } });
const remSil = ({ r, i }) => cfgListe("reminders", i, r, "silindi", (A, y) => { A.splice(y, 1) });
const remErtele = ({ r, i }) => cfgListe("reminders", i, r, kaldi(), (A, y) => { const d = new Date(r.at || NaN); A[y] = { ...A[y], at: damga(ertesi(), isNaN(d) ? "09:00" : `${iki(d.getHours())}:${iki(d.getMinutes())}`) } });
const penSil = (p, i) => cfgListe("pending", i, p, "listeden çıktı", (A, y) => { A.splice(y, 1) });
// Çift dokunuş: biten hatırlatma listeden çıkınca alttaki satırlar parmağın altına kayar. 450 ms boyunca ekranda hiçbir dokunuş sayılmaz.
let hatAn = -1e9; document.addEventListener("click", e => { if (performance.now() - hatAn < 450 && document.body.dataset.sekme === "bugun" && e.target.closest?.("#govde")) { e.preventDefault(); e.stopPropagation() } }, true);
/** "2026-12-25","09:00" → "2026-12-25T09:00:00+03:00": eski uygulama ilk on harfi gün diye okur */
function damga(g, saat) { const f = -new Date(`${g}T${saat}:00`).getTimezoneOffset(), m = Math.abs(f); return `${g}T${saat}:00${f < 0 ? "-" : "+"}${iki(m / 60 | 0)}:${iki(m % 60)}` }

function bekleyenSatirlari() {
  const R = remler().filter(x => geldi(x.r)), K = kodsuz(exams(), cfg()), T = konusuz(exams(), cfg().fetihStart), P = cfg().pending || [], Y = O.yarimlar();
  const enYeni = (L, e, n) => L.some(x => x.e !== e) ? `En yenisi ${n} soru · ${denemeAdi(e)}` : denemeAdi(e);
  return [
    // İki cihazda ayrı ayrı süren oturumdan geride kalan: yazılana ya da silinene kadar sorulur
    ...Y.map(s => satir({ k: "yarim:" + s.id, is: "yarim", id: s.id, on: ikon("saat"), ad: `${sureKisa(O.sayilar(s).gecen)} ${s.konu ? s.konu.split("|")[2] || s.ders : s.ders || "oturum"} yazılsın mı?`, alt: `Başlangıç ${gunKucuk(remGun({ at: s.bas }))} ${saatYaz(new Date(s.bas))}`, ok: true })),
    ...R.map(({ r, i }) => html`<li data-k="hat:${i}:${r.at || ""}"><button type="button" class="st" role="checkbox" aria-checked="false" data-is="hat-bitir" data-id="${i}"><i class="dr"></i><span class="st-o"><b>${r.text}</b>${remSozu(r) ? html`<small class="num">${remSozu(r)}</small>` : ""}</span></button></li>`),
    ...(K.length ? [satir({ k: "kod", is: "kodla", id: K[0].e.id, ok: true, on: ikon("foto"), ad: "Kod bekleyen soru", alt: enYeni(K, K[0].e, K.filter(x => x.e === K[0].e).length), son: K.length })] : []),
    ...(T.length ? [satir({ k: "konusuz", is: "konusuz", id: T[0].e.id, on: ikon("kalem"), ad: "Konusu yok", alt: enYeni(T, T[0].e, T[0].n), son: T.reduce((a, x) => a + x.n, 0), ok: true })] : []),
    ...P.map((p, i) => p?.text ? satir({ k: `pen:${i}:${p.text}`, is: "bekleyen", id: i, on: ikon("denemeler"), ad: p.text, alt: "Sonucu girilmedi", ok: true }) : "").filter(Boolean),
  ];
}

const yarimYaz = id => import("./seans.js").then(m => m.oturumBitir({ yarim: id }), () => bildir("Açılamadı. Tekrar dene."));

/* ================= menüler: basılı tut, sağ tık ya da "…" ================= */
function satirMenusu(li) {
  const [tur, ...x] = li.dataset.k.split(":"), k = x.join(":"), bosta = !O.aktif();
  if (tur === "bl") { const L = bloklar(plan()), y = L.find(z => z.k === k); return y && [bosta && !y.b.done && { ad: "Başla", simge: "oynat", is: () => baslat(y, li.lastElementChild) }, { ad: y.b.done ? "Geri aç" : "Bitti", simge: y.b.done ? "gerial" : "tik", is: () => tikle(k) }, { ad: "Planı düzenle", simge: "kalem", is: () => planDuzenle() }, "-", { ad: "Günden sil", simge: "sil", kirmizi: true, is: () => bloguSil(k) }] }
  if (tur === "on") { const o = oneriler(bloklar(plan())).find(z => z.k === k); return o && [bosta && o.bas && { ad: "Başla", simge: "oynat", is: () => { if (O.basla(o.bas)) git("#/seans") } }, { ad: o.bas ? "Konuyu aç" : "Defteri aç", simge: o.bas ? "fetih" : "defter", is: () => git(o.git) }, { ad: ertesiAd()[1] + " bırak", simge: "saat", is: () => ertele(o) }] }
  if (tur === "yarim") { const s = O.yarimlar().find(z => z.id === k); return s && [{ ad: "Yaz", simge: "kalem", is: () => yarimYaz(k) }, "-", { ad: "Sil", simge: "sil", kirmizi: true, is: () => { const g = O.vazgec(s, "Oturum silindi"); bildir("Oturum silindi", { geri: g }) } }] }
  if (tur === "hat") { const r = remler().find(z => z.i === +x[0]); return r && [{ ad: "Bitti", simge: "tik", is: () => remBitir(r) }, { ad: ertesiAd()[1] + " bırak", simge: "saat", is: () => remErtele(r) }, "-", { ad: "Sil", simge: "sil", kirmizi: true, is: () => remSil(r) }] }
  if (tur === "pen") { const i = +x[0], p = (cfg().pending || [])[i]; return p && [{ ad: "Sonucu gir", simge: "denemeler", is: () => denemeAc({ pending: i }) }, "-", { ad: "Listeden sil", simge: "sil", kirmizi: true, is: () => penSil(p, i) }] }
  return null;
}
const TUTULUR = '#govde li:is([data-k^="bl:"],[data-k^="on:"],[data-k^="hat:"],[data-k^="pen:"],[data-k^="yarim:"])';
let bas = null, acildi = -1e9; // {li,x,y,t,id}
const menuyuAc = li => { const M = satirMenusu(li); if (!M) return; acildi = performance.now(); menuAc(li.firstElementChild.matches(".kut") ? li.lastElementChild : li.firstElementChild, M) };
const birak = () => { if (bas) { clearTimeout(bas.t); bas.li.classList.remove("tutuluyor"); bas = null } };
document.addEventListener("pointerdown", e => { birak(); const li = e.button === 0 && e.isPrimary && document.body.dataset.sekme === "bugun" && !acikSayfa() && e.target.closest?.(TUTULUR); if (!li || !li.querySelector("a,button")) return; bas = { li, x: e.clientX, y: e.clientY, t: setTimeout(() => { const o = bas; if (!o) return; birak(); menuyuAc(o.li); const yut = z => { z.preventDefault(); z.stopPropagation() }; document.addEventListener("click", yut, { capture: true, once: true }); const bitir = () => setTimeout(() => document.removeEventListener("click", yut, true), 60); document.addEventListener("pointerup", bitir, { once: true }); document.addEventListener("pointercancel", bitir, { once: true }) }, 480) }; li.classList.add("tutuluyor") });
document.addEventListener("pointermove", e => { if (bas && Math.hypot(e.clientX - bas.x, e.clientY - bas.y) > 8) birak() }, { passive: true });
for (const t of ["pointerup", "pointercancel"]) document.addEventListener(t, birak); document.addEventListener("scroll", birak, { capture: true, passive: true });
document.addEventListener("contextmenu", e => { const li = document.body.dataset.sekme === "bugun" && !acikSayfa() && e.target.closest?.(TUTULUR); if (!li) return; e.preventDefault(); if (performance.now() - acildi > 700) { birak(); menuyuAc(li) } });

/* ================= ekran ================= */
const kacGun = (g, h) => Math.round((Date.parse(h + "T12:00:00Z") - Date.parse(g + "T12:00:00Z")) / 864e5);
/** Sınava kalan gün. TYT geçtiyse AYT'ye bakılır. */
function sinavSozu(g) {
  const { TYT, AYT } = v2().sinav, n = kacGun(g, TYT), m = kacGun(g, AYT); if (n > 0) return ` · Sınava ${n} gün`; if (n === 0) return " · Sınav bugün";
  return m === 0 ? " · AYT bugün" : m === 1 ? " · AYT yarın" : m > 1 ? ` · AYT'ye ${m} gün` : "";
}
/** Alttaki satıra dokununca değişen kart ekranın dışında kalmasın */
const kartaKay = () => { const a = document.getElementById("ana"); if (a?.scrollTop > 60) a.scrollTo({ top: 0, behavior: azHareket() ? "auto" : "smooth" }) };
let dkT = 0;
export default {
  ciz() {
    const p = plan(), L = bloklar(p), S = oneriler(L), W = bekleyenSatirlari(), en = enerji(), g = gunu(), kisa = kisaMi(S), acik = L.some(x => !x.b.done);
    return {
      baslik: "Bugün", alt: `${tarihUzun(g)} ${haftaGunu(g)}${sinavSozu(g)}`, duzen: "esit", dar: "alt",
      arac: geceMi() ? bolmeli({ is: "gece-gun", secenekler: [[dun(), "Dün"], [bugun(), "Bugün"]], secili: g, etiket: "Gün", sinif: "gece" }) : null,
      ana: html`${kart(L)}${gun(L, p)}`,
      yan: { ic: html`${S.length ? html`<h2 class="gb" data-k="on-b">${kisa ? "Kısa işler" : acik ? "Vaktin kalırsa" : "Sıradaki iş"}${nokta("oneri-menu", "Öneri seçenekleri")}</h2>${liste((kisa ? S.filter(o => !(o.dk > KISA)) : S).map(oneriSatiri), "on-l")}` : ""}
        ${W.length ? html`<h2 class="gb" data-k="be-b">Bekleyenler${W.length && (cfg().pending || []).length ? nokta("bekleyen-menu", "Bekleyen seçenekleri") : ""}</h2>${liste(W, "be-l")}` : ""}
        <h2 class="gb" data-k="en-b">Enerji<span>${en ? ENERJI[en] : "1 düşük, 5 iyi"}</span></h2><div class="enerji" data-k="en" role="group" aria-label="Enerji">${[1, 2, 3, 4, 5].map(i => html`<button type="button" class="num" data-is="enerji" data-v="${i}" aria-pressed="${String(en === i)}" aria-label="${i}, ${ENERJI[i]}">${i}</button>`)}</div>${kisaOlur(S) ? html`<button type="button" class="d sade tam" data-k="kisa" data-is="kisa">${kisa ? "Hepsini göster" : "Kısa işleri göster"}</button>` : ""}
        <ul class="gl ay" data-k="ay">${satir({ k: "ayar", git: "#/ayarlar", on: ikon("ayar"), ad: "Ayarlar" })}</ul>` },
    };
  },
  // "Bitiş 17.45" ve günü gelen hatırlatma dakika başında tazelenir
  sonra() { clearTimeout(dkT); dkT = setTimeout(yenile, 60050 - Date.now() % 60000) }, kapat() { clearTimeout(dkT); birak() },
  isler: {
    tikle(el) { tikle(el.dataset.id, el) },
    "oturum-ac"(el) { if (sicak(el)) return; const x = bloklar(plan()).find(y => y.k === el.dataset.id); if (x) baslat(x, el) },
    "plan-duzenle"(el) { if (!sicak(el)) planDuzenle({ ...el.dataset }) },
    "gece-gun"(el) { yerel.koy("bugun-gece", { gece: bugun(), gun: el.dataset.v }) },
    kisa(el) { const a = kisaMi(oneriler(bloklar(plan()))); yerel.koy("bugun-kisa", a ? null : gunu()); duyur(a ? "Hepsi gösteriliyor" : "Kısa işler gösteriliyor"); requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector("#govde .on-l")?.previousElementSibling?.scrollIntoView({ block: "nearest", behavior: azHareket() ? "auto" : "smooth" }))) },
    "gun-menu"(el) { menuAc(el, [{ ad: ertesiAd()[0] + " planla", simge: "ajanda", is: () => planDuzenle({ gun: ertesi() }) }, { ad: "Hatırlatma ekle", simge: "saat", is: () => hatirlatmaEkle() }, geriOgesi()]) }, sec(el) { sec(el.dataset.id); kartaKay() },
    baska(el) { if (sicak(el)) return; const L = bloklar(plan()), A = L.filter(x => !x.b.done), i = A.indexOf(sirada(L)), y = A[(i + 1) % A.length]; sec(y.k); duyur(y.b.ders) },
    "hat-bitir"(el) { const r = remler().find(x => x.i === +el.dataset.id); if (r) { hatAn = performance.now(); remBitir(r) } },
    // Soru soru kodlama ekranı; yoksa denemenin kendisi açılır
    kodla(el) { const e = exams().find(x => x.id === el.dataset.id); import("./denemeler.js").then(m => m.kodla ? m.kodla({}) : e && git(denemeYolu(e)), () => bildir("Açılamadı. Tekrar dene.")) },
    yarim(el) { yarimYaz(el.dataset.id) },
    bekleyen(el) { denemeAc({ pending: +el.dataset.id }) }, konusuz(el) { import("./deneme-giris.js").then(m => m.konuGir({ id: el.dataset.id }), () => bildir("Açılamadı. Tekrar dene.")) },
    enerji(el, ev) { const v = +el.dataset.v, y = enerji() === v ? undefined : v; if (y == null && ev.timeStamp - enAn < 400) return; enAn = ev.timeStamp; // çift dokunuş seçileni silmez
      db.yaz("log", gunu(), enerjiVer(db.al("log", gunu()), gunu(), y), { etiket: "Enerji" }) },
    "oneri-menu"(el) { const S = oneriler(bloklar(plan())), var_ = Object.values(v2().ertele || {}).some(g => g > gunu()); menuAc(el, [...S.map(o => ({ ad: `${o.ad}: ${ertesiAd()[1].toLocaleLowerCase("tr")} bırak`, simge: "saat", is: () => ertele(o) })), var_ && "-", var_ && { ad: "Bırakılanları geri getir", simge: "gerial", is: () => bildir("Öneriler geri geldi", { geri: v2Yaz({ ertele: {} }, "Öneriler geri geldi") }) }, geriOgesi()]) },
    "bekleyen-menu"(el) { menuAc(el, [{ ad: "Hatırlatma ekle", simge: "saat", is: () => hatirlatmaEkle() }, geriOgesi(), "-", ...(cfg().pending || []).map((p, i) => p?.text && { ad: `${p.text}: listeden sil`, simge: "sil", kirmizi: true, is: () => penSil(p, i) }).filter(Boolean).slice(0, 4)]) },
  },
};

/* ================= plan düzenleme ================= */
const SURELER = [30, 45, 60, 90, 120];
let odakla = null; // yeniden çizimden sonra odağın döneceği düğme
const satirlar = p => ({ L: bloklar(p).map(({ b, k, dk }) => ({ k, ders: b.ders || "Ders", dk: dk || null, tek: !!b.tek, bitti: !!b.done, b })), niyet: p?.ifthen || "" }), gunTaslagi = g => satirlar(planOku(g));
/** A'nın sırası korunur, B'de olup A'da olmayanlar B'deki komşusunun yanına girer */
const sirala = (A, B) => { const S = [...A]; B.forEach((k, i) => { if (!S.includes(k)) S.splice(B.slice(i + 1).some(x => S.includes(x)) ? S.indexOf(B[i - 1]) + 1 : S.length, 0, k) }); return S };
/** Tek birleşme kuralı: `ilk`ten beri burada değişen (`benim`) son plana (`son`) işlenir. Taslak açılırken ve kaydederken aynı kural geçerlidir;
    öteki cihazda eklenen ders, atılan tik ve yazılan niyet kalır, orada silinen ders geri gelmez.
    Niyet iki yanda da değiştiyse ikisi de kalır. `kayitli` false: o günün kendi kaydı yoktur, `son` önceki günden taşınmıştır ve asıl metin orada durur; burada yazılan yeter. */
function planBirlestir(ilk, benim, son, kayitli = true) {
  const [E, M, S] = [ilk, benim, son].map(p => new Map(p.L.map(x => [x.k, x]))), degisen = (x, k) => ["dk", "tek"].filter(a => !E.has(k) || x[a] !== E.get(k)[a]);
  const mk = [...M.keys()].filter(k => !E.has(k) || S.has(k) || degisen(M.get(k), k).length), sk = [...S.keys()].filter(k => M.has(k) || !E.has(k));
  const tasindi = [...E.keys()].filter(k => M.has(k)).join() !== [...M.keys()].filter(k => E.has(k)).join();
  return { L: (tasindi ? sirala(mk, sk) : sirala(sk, mk)).map(k => { const m = M.get(k), x = { ...(S.get(k) || m) }; if (m) for (const a of degisen(m, k)) x[a] = m[a]; return x }), niyet: kayitli || benim.niyet === ilk.niyet ? metinBirlestir(ilk.niyet, benim.niyet, son.niyet, "ifthen") : benim.niyet };
}
/** Taslağın başlangıç hali. Eski taslakta yoktur: planda duran satırlardan kurulur. */
const taslakIlk = (t, g) => t.ilk?.[g] || { L: t.p[g].L.filter(x => x.b).map(x => ({ ...x, dk: blokDk(x.b) || null, tek: !!x.b.tek })), niyet: t.p[g].niyet };
const tasi = (L, i, j) => { if (i < 0 || j < 0 || j >= L.length || i === j) return false; L.splice(j, 0, L.splice(i, 1)[0]); return true };

export function planDuzenle({ gun: g0 } = {}) {
  const B = gunu(), Y = gunEkle(B, 1), AD = B === bugun() ? ["Bugün", "Yarın"] : ["Dün", "Bugün"], ilk = { [B]: gunTaslagi(B), [Y]: gunTaslagi(Y) }, metni = p => JSON.stringify([B, Y].map(g => p[g])); let kapandi = false;
  // Yarım kalan taslak bugünkü planın üstüne birleşir; plan bu arada öteki cihazda değişmiş olabilir
  const ad = "plan-" + B, eski = yerel.al("taslak-" + ad);
  if (eski) { const p = {}; for (const g of [B, Y]) p[g] = eski.p?.[g]?.L ? planBirlestir(taslakIlk(eski, g), eski.p[g], ilk[g], planlar().some(x => x.date === g)) : ilk[g]; yerel.koy("taslak-" + ad, metni(p) === metni(ilk) ? null : { ...eski, ilk, p }) }
  // Dün yazılıp kaydedilmemiş plan: bugünün bölümü, yoksa bugüne taşınacak dünkü bölüm geri alınabilir
  const D = gunEkle(B, -1), dunAd = "plan-" + D, dunT = yerel.al("taslak-" + dunAd), dunG = [B, D].find(g => dunT?.p?.[g]?.L && JSON.stringify(taslakIlk(dunT, g)) !== JSON.stringify(dunT.p[g]));
  const dunEkle = son => planBirlestir(taslakIlk(dunT, dunG), dunT.p[dunG], son); let yarim = !!dunG && JSON.stringify(dunEkle(ilk[B])) !== JSON.stringify(ilk[B]); if (dunT && !yarim) yerel.koy("taslak-" + dunAd, null);
  const bas_ = g0 === Y ? Y : B, G = d => d.p[d.gun], tut = (s, k, yon) => { const L = G(s.d).L, i = L.findIndex(x => x.k === k); if (tasi(L, i, i + yon)) duyur(`${L[i + yon].ders}, ${i + yon + 1} / ${L.length}`) };
  const durum = { gun: bas_, ilk, p: structuredClone(ilk), acik: null, ekle: !ilk[bas_].L.length };
  // Öteki cihazda yazılan niyet, burada dokunulmadıysa sayfa açıkken de alana gelir
  const dinleme = db.dinle("plan", () => { if (!s.acik || s.el.querySelector(".suruk")) return; let deg = false; for (const g of [B, Y]) { const y = planOku(g)?.ifthen || ""; if (y !== ilk[g].niyet && s.d.p[g].niyet === ilk[g].niyet) { for (const o of [ilk, durum.p, s.d.ilk, s.d.p]) if (o?.[g]) o[g].niyet = y; deg = true } }
    if (!deg) return; s.ciz(); const t = s.el.querySelector('[data-girdi="niyet"]'); if (t && t.value !== G(s.d).niyet) t.value = G(s.d).niyet /* odaktaki alana çizim dokunmaz */ });
  const s = sayfaAc({
    ad, baslik: "Planı düzenle", durum,
    dolu: d => metni(d.p) !== metni(ilk),
    ciz: d => { const { L, niyet } = G(d), top = L.reduce((a, x) => a + (x.dk || 0), 0), gAd = AD[d.gun === B ? 0 : 1].toLocaleLowerCase("tr");
      // Son plan sonraki günlere taşınır; sonraki bir günün kendi planı varsa taşınmaz
      const surer = L.some(x => !x.tek) && !planlar().some(p => p.date > d.gun && p.blocks?.length) && (d.gun === Y || JSON.stringify(d.p[Y]) === JSON.stringify(ilk[Y])); return html`<div class="seg tam pd-seg" role="group" aria-label="Gün" data-k="seg">${[[B, AD[0]], [Y, AD[1]]].map(([g, ad]) => html`<button type="button" data-is="gun" data-v="${g}" aria-pressed="${String(d.gun === g)}">${ad}</button>`)}</div>${yarim && d.gun === B ? html`<div class="aj-yr pd-yr" data-k="yarim"><span>Dünden yarım kalan var</span><button type="button" class="d kucuk" data-is="yarim">Devam et</button></div>` : ""}
      ${L.length ? html`<ul class="gl pd" role="list" data-k="pd-${d.gun}">${L.map((x, i) => duzenSatiri(x, i, L.length, d.acik === x.k, gAd))}</ul><p class="pd-t num" data-k="top">${[top && `Toplam ${sureKisa(top)}${surer ? "." : ""}`, surer && "Sonraki günlere de gelir."].filter(Boolean).join(" ")}</p>` : html`<p class="pd-t" data-k="bos">${d.gun === Y && AD[1] === "Yarın" ? "Yarın boş." : "Plan boş."}</p>`}
      ${d.ekle ? html`<div class="pd-e" data-k="ekle"><p class="et" id="pd-et">Ders seç</p><div class="pd-l" role="group" aria-labelledby="pd-et">${PLAN_DERSLERI.map(x => { const [a, b] = planAdi(x); return html`<button type="button" class="cip" data-is="dersekle" data-v="${x}" aria-label="${x} ekle" ${dn(x)}><i class="rk"></i><b>${a}${b ? html`<small>${b}</small>` : ""}</b></button>` })}</div></div>` : html`<button type="button" class="d tam" data-k="ekle-d" data-is="ekle-ac">${simge("arti")}Ders ekle</button>`}
      <label class="et pd-n" data-k="niyet-${d.gun}">Niyet<textarea class="alan" rows="2" data-girdi="niyet" placeholder="Kahvaltıdan sonra masaya otururum" maxlength="200" enterkeyhint="done">${niyet}</textarea></label>` },
    isler: {
      gun: (el, e, s) => { s.d.gun = el.dataset.v; s.d.acik = null; s.d.ekle = !G(s.d).L.length }, ac: (el, e, s) => { s.d.acik = s.d.acik === el.dataset.id ? null : el.dataset.id },
      yarim: (el, e, s) => { s.d.p[B] = dunEkle(s.d.p[B]); s.d.gun = B; s.d.acik = null; s.d.ekle = false; yarim = false; yerel.koy("taslak-" + dunAd, null) },
      "ekle-ac": (el, e, s) => { s.d.ekle = true; s.d.acik = null; odakla = ".pd-e .cip" }, dersekle: (el, e, s) => { const k = kimlik(7); G(s.d).L.push({ k, ders: el.dataset.v, dk: null, tek: el.dataset.v === "Deneme", bitti: false, b: null }); s.d.acik = k; odakla = `.pd li[data-k="${k}"] .pd-g` },
      sure: (el, e, s) => { const x = G(s.d).L.find(z => z.k === el.dataset.id), v = +el.dataset.v; x.dk = x.dk === v ? null : v },
      tek: (el, e, s) => { const x = G(s.d).L.find(z => z.k === el.dataset.id); x.tek = !x.tek },
      yukari: (el, e, s) => { tut(s, el.dataset.id, -1); odakla = `.pd li[data-k="${el.dataset.id}"] [data-is=yukari]` }, asagi: (el, e, s) => { tut(s, el.dataset.id, 1); odakla = `.pd li[data-k="${el.dataset.id}"] [data-is=asagi]` }, tut() { },
      cikar: (el, e, s) => { const g = s.d.gun, L = G(s.d).L, i = L.findIndex(x => x.k === el.dataset.id), [x] = L.splice(i, 1); s.d.acik = null; bildir(`${kisaAd(x.ders)} silindi`, { geri: () => { if (!s.acik) return false; const M = s.d.p[g].L; M.splice(Math.min(i, M.length), 0, x); s.d.gun = g; s.ciz() } }) },
    },
    girdi: { niyet: (v, el, e, s) => { G(s.d).niyet = v }, sure: (v, el, e, s) => { const x = G(s.d).L.find(z => z.k === el.dataset.id), n = +String(v).replace(/\D/g, ""); x.dk = n ? Math.min(n, 600) : null } },
    sonra: (el, s) => { if (!el._suruk) { el._suruk = true; surukle(el, s, G) } if (odakla) { const o = el.querySelector(odakla); odakla = null; o?.focus({ preventScroll: true }); (o?.closest("li,.pd-e") || o)?.scrollIntoView({ block: "nearest", behavior: azHareket() ? "auto" : "smooth" }) } },
    kaydet: d => { if (metni(d.p) === metni(ilk)) return; const { geri, iki } = planKaydet(ilk, d.p); kapandi = true; bildir("Plan kaydedildi" + (iki ? ". Yazı iki cihazda değişmiş. İkisi de duruyor." : ""), { geri }) },
    kapandi: () => { dinleme(); if (!kapandi) bildirimKapat() },
  });
  return s;
}
function duzenSatiri(x, i, n, acik, gAd) {
  const [ad, ek] = planAdi(x.ders), H = x.ders === "Deneme" ? Object.entries(DENEME_DK) : SURELER.map(v => ["", v]), ozel = x.dk && !H.some(h => h[1] === x.dk), tek = "Yalnız " + gAd;
  return html`<li data-k="${x.k}" ${dn(x.ders)} class="${acik ? "acik" : ""}"><div class="pd-u"><button type="button" class="pd-g" data-is="ac" data-id="${x.k}" aria-expanded="${String(acik)}"><i class="rk"></i><span class="pd-w"><span class="st-o"><b>${ad}</b>${ek || x.tek || x.bitti ? html`<small>${[ek, x.tek && tek, x.bitti && "Bitti"].filter(Boolean).join(" · ")}</small>` : ""}</span><span class="pd-s num">${sureKisa(x.dk) || "Süre yok"}</span></span></button><button type="button" class="yuv pd-tut" data-is="tut" data-id="${x.k}" aria-label="${ad}, ${i + 1}. sırada. Ok tuşlarıyla taşı">${simge("tut")}</button></div>
    ${acik ? html`<div class="pd-a"><div class="pd-c" role="group" aria-label="Süre, dakika">${H.map(([t, v]) => html`<button type="button" class="cip num" data-is="sure" data-id="${x.k}" data-v="${v}" aria-pressed="${String(x.dk === v)}" aria-label="${t ? t + ", " : ""}${v} dakika">${t ? t + " " : ""}${v}</button>`)}</div><button type="button" class="cip pd-tek" data-is="tek" data-id="${x.k}" aria-pressed="${String(!!x.tek)}">${tek}</button><div class="pd-d"><label class="pd-o"><input class="alan num" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" data-girdi="sure" data-id="${x.k}" value="${ozel ? x.dk : ""}" placeholder="Başka" aria-label="Başka süre, dakika" enterkeyhint="done"><span class="i2">dk</span></label><span class="dgr"><button type="button" class="d" data-is="yukari" data-id="${x.k}" ${i ? "" : ham('aria-disabled="true"')} aria-label="Yukarı taşı">${simge("yukari")}</button><button type="button" class="d" data-is="asagi" data-id="${x.k}" ${i < n - 1 ? "" : ham('aria-disabled="true"')} aria-label="Aşağı taşı">${simge("asagi")}</button></span><button type="button" class="d sil" data-is="cikar" data-id="${x.k}" aria-label="${x.ders} dersini sil">Sil</button></div></div>` : ""}</li>`;
}
/** Tutamaktan sürükleme (parmak, fare, kalem) ve ok tuşları. Sırayı yalnız bırakınca değiştirir. */
function surukle(el, s, G) {
  let z = null; const ic = () => el.querySelector(".sy-ic");
  const hesap = () => { const kay = ic().scrollTop - z.kay0, ham_ = z.y - z.tut - z.R[z.i].top + kay, y = Math.max(z.R[0].top - z.R[z.i].top, Math.min(z.R.at(-1).bottom - z.R[z.i].bottom, ham_)); z.li.style.translate = `0 ${y}px`; const orta = z.R[z.i].top + y + z.R[z.i].height / 2; let j = z.i; const yar = z.R[z.i].height / 2; z.R.forEach((r, n) => { const m = r.top + r.height / 2; if (n < z.i && orta - yar < m) j = Math.min(j, n); if (n > z.i && orta + yar > m) j = Math.max(j, n) }); z.j = j; z.L.forEach((l, n) => { if (n !== z.i) l.style.translate = `0 ${n > z.i && n <= j ? -z.R[z.i].height : n < z.i && n >= j ? z.R[z.i].height : 0}px` }) };
  const kaydir = () => { if (!z?.basladi) return; const r = ic().getBoundingClientRect(), h = z.y < r.top + 56 ? -7 : z.y > r.bottom - 56 ? 7 : 0; if (h) { ic().scrollTop += h; hesap() } z.f = requestAnimationFrame(kaydir) };
  const baslat = () => { if (s.d.acik) { s.d.acik = null; s.ciz() } const ul = z.li.parentNode; z.L = [...ul.children]; z.i = z.L.indexOf(z.li); z.R = z.L.map(l => l.getBoundingClientRect()); z.kay0 = ic().scrollTop; z.basladi = true; ul.classList.add("suruk"); z.li.classList.add("tutulan"); z.f = requestAnimationFrame(kaydir) };
  const bitir = kaydet => { if (!z) return; const o = z; z = null; if (!o.basladi) return; cancelAnimationFrame(o.f); o.li.parentNode?.classList.remove("suruk"); o.li.classList.remove("tutulan"); o.L.forEach(l => { l.style.translate = "" }); if (kaydet && tasi(G(s.d).L, o.i, o.j)) duyur(`${G(s.d).L[o.j].ders}, ${o.j + 1} / ${o.L.length}`); s.ciz() };
  el.addEventListener("pointerdown", e => { const t = e.target.closest(".pd-tut"); if (!t || e.button || !e.isPrimary) return; const li = t.closest("li"); z = { li, id: e.pointerId, y0: e.clientY, y: e.clientY, tut: e.clientY - li.getBoundingClientRect().top }; t.setPointerCapture(e.pointerId) });
  el.addEventListener("pointermove", e => { if (!z || e.pointerId !== z.id) return; z.y = e.clientY; if (!z.basladi) { if (Math.abs(z.y - z.y0) < 4) return; baslat() } hesap() });
  el.addEventListener("pointerup", e => { if (z?.id === e.pointerId) bitir(true) }); el.addEventListener("pointercancel", e => { if (z?.id === e.pointerId) bitir(false) });
  el.addEventListener("keydown", e => { const t = e.target.closest?.(".pd-tut"); if (!t || !/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault(); const L = G(s.d).L, i = L.findIndex(x => x.k === t.dataset.id), j = i + (e.key === "ArrowUp" ? -1 : 1); if (tasi(L, i, j)) { duyur(`${L[j].ders}, ${j + 1} / ${L.length}`); odakla = `.pd li[data-k="${t.dataset.id}"] .pd-tut`; s.ciz() } });
}
/** Son belgeye yalnız burada değişen işlenir. Kimlik ve süre yazısı yalnız değişen bloğa yazılır. → {geri, iki: niyet öteki cihazda da değişmiş, ikisi birlikte yazıldı} */
function planKaydet(ilk, yeni) {
  let iki_ = false; const geri = db.toplu("Plan kaydedildi", tx => { for (const g of Object.keys(yeni)) {
    if (JSON.stringify(ilk[g]) === JSON.stringify(yeni[g])) continue;
    const n = yeni[g].niyet, benim = { ...yeni[g], niyet: n === ilk[g].niyet ? n : n.replace(/\s+/g, " ").trim() }, kayitli = tx.al("plan", g) !== undefined;
    tx.guncelle("plan", g, p => {
      const son = planBirlestir(ilk[g], benim, satirlar(p), kayitli); if (n !== ilk[g].niyet && son.niyet !== benim.niyet) iki_ = true;
      const blocks = son.L.map(x => { const b = { ...(x.b || { id: x.k, ders: x.ders, is: "", done: false }) }; if (x.dk !== (blokDk(b) || null)) { b.is = sureYaz(b.is, x.dk); b.id = x.k } if (x.tek !== !!b.tek) { if (x.tek) b.tek = true; else delete b.tek; b.id = x.k } return b });
      return { ...p, blocks, ifthen: son.niyet };
    }, { taslak: planTaslagi(g) });
  } });
  return { geri, iki: iki_ };
}

/* ================= hatırlatma ================= */
export function hatirlatmaEkle() {
  const g = bugun(), hs = gunEkle(g, (6 - new Date(g + "T12:00:00").getDay() + 7) % 7), Y = gunEkle(g, 1), H = [[g, "Bugün"], [Y, "Yarın"], ...(hs > Y && haftaGunu(g) !== "Pazar" ? [[hs, "Hafta sonu"]] : [])];
  return sayfaAc({
    ad: "hatirlatma", baslik: "Hatırlatma", durum: { metin: "", gun: "", saat: "" }, dolu: d => !!d.metin.trim(),
    gecerli: d => !d.metin.trim() ? "Hatırlatmayı yaz" : !d.gun ? "Gün seç" : d.gun < bugun() ? "Geçmiş gün olmaz" : true,
    ciz: d => { const S = remler().filter(x => !geldi(x.r)); return html`<label class="et">Ne<input class="alan" type="text" data-girdi="metin" value="${d.metin}" placeholder="Kitapları iade et" maxlength="200" enterkeyhint="done"></label>
      <p class="et" id="ht-g">Gün</p><div class="cips sar ht-c" role="group" aria-labelledby="ht-g">${H.map(([v, ad]) => html`<button type="button" class="cip" data-is="gun" data-v="${v}" aria-pressed="${String(d.gun === v)}">${ad}</button>`)}</div>
      <div class="ht-i"><label class="et">Tarih<input class="alan" type="date" data-girdi="gun" min="${bugun()}" value="${d.gun}"></label><label class="et">Saat<input class="alan" type="time" data-girdi="saat" value="${d.saat}"></label></div>
      ${S.length ? html`<h3 class="gb" data-k="ht-s">Gelecek</h3><ul class="gl" data-k="ht-l">${S.map(({ r, i }) => html`<li data-k="${i}:${r.at}"><div class="st"><span class="st-o"><b>${r.text}</b><small class="num">${remSozu(r)}</small></span><button type="button" class="d sil" data-is="sil" data-id="${i}" aria-label="${r.text} hatırlatmasını sil">Sil</button></div></li>`)}</ul>` : ""}` },
    isler: { gun: (el, e, s) => { s.d.gun = s.d.gun === el.dataset.v ? "" : el.dataset.v }, sil: el => { const r = remler().find(x => x.i === +el.dataset.id); if (r) remSil(r) } },
    girdi: { metin: (v, el, e, s) => { s.d.metin = v }, gun: (v, el, e, s) => { s.d.gun = v }, saat: (v, el, e, s) => { s.d.saat = v } },
    // Eski uygulama tarih ve saati birlikte ister. Saat seçilmediyse 09.00 yazılır ve saatsiz işaretlenir; burada saat gösterilmez.
    kaydet: d => { const r = { id: "r" + kimlik(9), text: d.metin.trim(), at: damga(d.gun, d.saat || "09:00"), ...(d.saat ? {} : { saatsiz: true }) }; bildir(`Hatırlatma eklendi: ${gunKucuk(d.gun)}`, { geri: db.guncelle("meta", "config", c => ({ ...c, reminders: [...(c.reminders || []), r] }), { taslak: BOS_CFG, etiket: "Hatırlatma eklendi" }) }) },
  });
}
