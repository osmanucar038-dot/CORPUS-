// Denemeler — liste (sol), deneme ayrıntısı ve tek soru (sağ). SAHİBİ: denemeler mühendisi. CSS: css/denemeler.css.
// Yol: #/denemeler/<tyt|ayt|brans>[/<denemeId>[/<yanlışSırası>]]
// Dışa açılan: kodla({id?}) kod sırası (id yoksa bütün bekleyenler) · seriDuzenle({id?}) branş serisi formu.
import { html, ham, dn, simge, satir, bolmeli, cipler, bos, bildir, bildirimKapat, menuAc, geriOgesi, sayfaAc, acikSayfa, netGrafik, sutunGrafik, netCubugu, soruSeridi, altigenSira, konuAdi, katla, paylas, $ } from "../ui.js";
import { db, exams, cfg, v2, adres, bugun, ekran, git, sakla, yerel } from "../ortak.js";
import { SABLON, HATA_KODU, HATA_KODU_ACIKLAMA, KONU_DURUM, genel, net, denemeNet, denemeToplam, denemeYB, denemeEksik, sayi2, tarihUzun, tarihKisa, uyarilar, eksikNolar, karsilastir, kodListesi, kodVer, yanlisYeri, konuAnahtari, konuYaz, deftereTasi, kisaAdi, fetihAdet, fetihOzeti, testSayisi, kimlik, gunEkle } from "../core.js";
import { esit, metinBirlestir } from "../birles.js";
import { gidis, dersGidisi, konuGirili, konuDenemeleri, dersOynamasi, farkSinifi, FARK_SOZU, SONRAKI_ADIM } from "../motor.js";
import { sonrakiGun } from "../tekrar.js";
import { aktif } from "../oturum.js";

const TUR = { tyt: "TYT", ayt: "AYT", brans: "BRANS" }, YOL = { TYT: "tyt", AYT: "ayt", BRANS: "brans" };
const KOD_AD = Object.fromEntries(HATA_KODU);

/* ================= küçük yardımcılar ================= */
const gecerliGun = d => /^\d{4}-(0[1-9]|1[0-2])-\d\d$/.test(d || "");
const kap = e => e.kind === "AYT" ? "AYT" : "TYT", tane = m => +m.adet || 1, kucuk = s => (s || "").toLocaleLowerCase("tr");
const adi = e => kisaAdi(e) || "Adsız deneme", tamAd = e => e.kind === "BRANS" ? [(cfg().series || []).find(s => s.id === e.series)?.label || e.series, adi(e)].filter(Boolean).join(" ") : kucuk(adi(e)).startsWith(kucuk(e.kind)) ? adi(e) : `${e.kind} ${adi(e)}`; // "TYT 4. Deneme" adına ikinci TYT eklenmez
const gun = d => !gecerliGun(d) ? "Tarih yok" : d.slice(0, 4) === bugun().slice(0, 4) ? tarihUzun(d) : tarihKisa(d);
/** Girilmemiş, atlanan numaradan Full sayılmış branş: ortalamaya ve kıyasa girmez */
const sayilmis = e => !!e.full && !gecerliGun(e.date);
const altYazi = (e, ara = " · ") => [db.hamTarih(e.id) || (sayilmis(e) ? "Full sayıldı" : gun(e.date)), e.publisher].filter(Boolean).join(ara);
const say2 = n => sayi2(n).replace("-", "−"); // eksi net, tire değil eksi işaretiyle
const fark = f => (f > 0 ? "+" : f < 0 ? "−" : "") + say2(Math.abs(f));
const sonucVar = e => { if (e.bozuk) return false; const t = denemeToplam(e); return t.d + t.y + t.b > 0 };
const eki = n => ["", "'inde", "'sinde", "'ünde", "'ünde"][n] || "";
/** Dersin sonucu yazılmış mı? Boş hücre 0 net sayılmaz */
const yazili = s => (+s.d || 0) + (+s.y || 0) + (+s.b || 0) > 0;
const soruSay = s => +s.soru || (+s.d || 0) + (+s.y || 0) + (+s.b || 0);
const satirYol = (e, mi) => adres("denemeler", YOL[e.kind] || "tyt", e.id, mi);
/** Okunamayan kayıt ekranı durdurmasın: bozuk tarih tarihsiz sayılır; bir derste 0–999 dışında sayı varsa denemenin sonucu yok sayılır (bozuk: dersler), net uydurulmaz */
const EN_COK = 999, yanlisSayi = v => v != null && v !== "" && !(+v >= 0 && +v <= EN_COK), bozukSkor = s => yanlisSayi(s.d) || yanlisSayi(s.y) || yanlisSayi(s.b);
const temiz = sakla(L => L.map(e => {
  if (e.date && !gecerliGun(e.date)) e = { ...e, date: "" }; if (!e.scores.some(s => bozukSkor(s) || yanlisSayi(s.soru))) return e;
  const B = e.scores.filter(bozukSkor); return { ...e, scores: e.scores.map(s => ({ ...s, ...(bozukSkor(s) ? { d: "", y: "", b: "" } : {}), ...(yanlisSayi(s.soru) ? { soru: "" } : {}) })), ...(B.length ? { bozuk: B.map(s => s.ders || "Ders yok") } : {}) };
}));
const D = () => temiz(exams());
const girilen = L => L.filter(x => sonucVar(x) && !sayilmis(x));
/** Netli denemeler: sonucu yazılmamış kayıt grafiği sıfıra çekmesin */
const sonuclu = sakla(L => L.filter(sonucVar)), gidisAl = sakla((L, tur, g) => gidis(L, tur, g));
/** Denemelerin tek sırası, eskiden yeniye: grafik, liste (ters) ve "önceki" hep bunu kullanır */
const siraAl = sakla((L, tur, sid) => tur === "BRANS" ? L.filter(e => e.kind === "BRANS" && (e.series || "") === sid).sort((a, b) => (a.no || 0) - (b.no || 0) || (a.date || "").localeCompare(b.date || "")) : genel(L, tur));
const listeAl = sakla((L, tur, sid) => siraAl(L, tur, sid).slice().reverse());
/** Ayarda olmayan seriler de görünür: kayıt kaybolmasın */
const seriler = sakla((L, c) => { const S = [...(c.series || [])], var_ = new Set(S.map(s => s.id)); for (const e of L) if (e.kind === "BRANS" && !var_.has(e.series || "")) { var_.add(e.series || ""); S.push({ id: e.series || "", label: e.series || "Serisiz", yok: true }) } return S });
/** Bir denemenin yanlışları, ekrandaki sırayla: ders, sonra soru numarası. [{m,i}] (i kayıttaki sıra, hiç değişmez) */
const sirali = sakla(e => { const ad = m => m.ders || "", d = [...new Set([...e.scores, ...e.mistakes].map(ad))], no = m => +m.soruNo || 1e6; return e.mistakes.map((m, i) => ({ m, i })).sort((a, b) => d.indexOf(ad(a.m)) - d.indexOf(ad(b.m)) || no(a.m) - no(b.m) || a.i - b.i) });
/** Bu denemeden önceki aynı tür denemeler, eskiden yeniye */
const oncekiler = e => { const br = e.kind === "BRANS", L = siraAl(D(), e.kind, br ? e.series || "" : ""); return !br && !e.date ? [] : L.slice(0, L.findIndex(x => x.id === e.id)).filter(x => br ? !sayilmis(x) : x.date) };
const konuK = (e, m) => konuAnahtari(kap(e), m.ders, m.grup), konuD = (e, m) => m.ders && m.grup ? cfg().topics?.[konuK(e, m)]?.s || "" : "";

/* ================= görünüm ================= */
export default {
  ciz([t = "tyt", id, mi]) {
    if (!TUR[t]) t = "tyt"; const tur = TUR[t], br = tur === "BRANS", L0 = D(), S = br ? seriler(L0, cfg()) : [];
    const acik = id && L0.find(x => x.id === id && x.kind === tur), sid = br ? acik ? acik.series || "" : S.some(s => s.id === yerel.al("brans-seri")) ? yerel.al("brans-seri") : (S[0]?.id ?? "") : "";
    const L = listeAl(L0, tur, sid), e = acik || (ekran.genis ? L[0] : null), M = e && acik && mi != null ? e.mistakes[+mi] : null, hy = acikSoru?.yok && acikSoru.eid === id && mi === "-" ? acikSoru : null;
    const arac = html`${bolmeli({ secenekler: [["tyt", "TYT"], ["ayt", "AYT"], ["brans", "Branş"]], secili: t, etiket: "Deneme türü", href: v => adres("denemeler", v) })}${L.length || S.length ? html`<button type="button" class="yuv dolu" data-is="liste-menu" data-t="${t}" data-seri="${sid}" aria-label="Diğer" aria-haspopup="menu">${simge("nokta3")}</button>` : ""}`;
    const kok = { baslik: "Denemeler", arac };
    if (br && !S.length) return { ...kok, ana: bos("Branş serisi yok.", "Seri ekle", "seri-ekle") };
    const cip = br ? html`<div class="dn-cip">${cipler({ is: "seri", secili: sid, etiket: "Seri", L: S.map(s => ({ v: s.id, ad: html`<em>${s.label || s.id}</em>`, ders: s.parts?.[0]?.ders })) })}</div>` : "";
    if (!L.length) return { ...kok, ana: html`${cip}${bos(br ? "Bu seride deneme yok." : "Deneme yok.", "Deneme gir", "deneme-gir", { tur, ...(br ? { seri: sid } : {}) })}`, ...(hy ? { secili: true, geri: adres("denemeler", t), duzen: "liste", dar: "it", yan: silinmisSoru(hy) } : {}) };
    return { ...kok, secili: !!acik || !!hy, geri: M || (hy && acik) ? satirYol(e) : adres("denemeler", t), duzen: "liste", dar: "it",
      ana: html`${cip}${br ? bransUst(L, S.find(s => s.id === sid), e) : genelUst(tur, e)}<h2 class="gb">Tüm denemeler<span class="num">${L.length}</span></h2>
        <ul class="gl dn-l">${L.map(x => satir({ k: x.id, git: satirYol(x), secili: ekran.genis && x === e, ad: adi(x), alt: altYazi(x), ek: sonucVar(x) ? netCubugu(x) : "", son: sonucVar(x) ? say2(denemeNet(x)) : "–", etiket: `${tamAd(x)}, ${altYazi(x, ", ")}, ${sonucVar(x) ? say2(denemeNet(x)) + " net" : "sonuç yok"}` }))}</ul>`,
      yan: hy ? silinmisSoru(hy) : e && (M ? soru(e, +mi, M) : ayrinti(e)) };
  },

  isler: {
    seri(el) { yerel.koy("brans-seri", el.dataset.v); git(adres("denemeler", "brans"), { yerine: true }) },
    "seri-ekle": () => seriDuzenle(),
    /** Branş sütunu: denemeyi seçer */
    sec(el) { const e = D().find(x => x.id === el.dataset.id); if (e) git(satirYol(e), { yerine: ekran.genis }) },
    "liste-menu"(el) {
      const { t, seri: sid } = el.dataset, tur = TUR[t], br = tur === "BRANS", L = girilen(listeAl(D(), tur, sid)), s = br && seriler(D(), cfg()).find(x => x.id === sid), n = bekleyen().filter(x => x.e.kind === tur).length;
      menuAc(el, [
        { ad: "Deneme gir", simge: "arti", is: () => disari("denemeGir", { tur, ...(br ? { seri: sid } : {}) }) },
        L.length > 1 && { ad: "Karşılaştır", simge: "denemeler", is: () => karsilastirAc(tur, sid) },
        n > 0 && { ad: `Kodla (${n})`, simge: "tik", is: () => kodla({ tur }) },
        br && s && !s.yok && { ad: "Seriyi düzenle", simge: "kalem", is: () => seriDuzenle({ id: sid }) }, br && { ad: "Seri ekle", simge: "arti", is: () => seriDuzenle() }, geriOgesi()]);
    },
    "deneme-menu"(el) {
      const e = db.al("exams", el.dataset.id); if (!e) return; const n = kodsuz(e).length, gorunen = kodSirasi(D().find(x => x.id === e.id) || e);
      menuAc(el, [{ ad: "Düzenle", simge: "kalem", is: () => disari("denemeGir", { id: e.id, tur: e.kind }) }, { ad: "Paylaş", simge: "paylas", is: () => paylas(tamAd(e), denemeMetni(e)) },
        n > 0 && !gorunen.n && { ad: `Kodla (${n})`, simge: "tik", is: () => kodla({ id: e.id, hepsi: true }) }, geriOgesi(), "-", { ad: "Sil", simge: "sil", kirmizi: true, is: () => denemeSil(e) }]);
    },
    kodla: el => kodla({ id: el.dataset.id, hepsi: el.dataset.hepsi === "1" }),
    "konu-gir": el => disari("konuGir", { id: el.dataset.id }),
    /** Fazla yazılmış soru: düzenleme sayfası doğrudan Sorular adımında açılır */
    sorular: el => disari("denemeGir", { id: el.dataset.id }).then(s => { if (s?.d && !s.d.adim) { s.d.adim = "sorular"; s.ciz() } }),
    "soru-geri"() { const q = acikSoru, v = bekNot?.q === q ? bekNot.v : null; if (!q?.yok) return; notBirak(); soruGeri(q, v) },
    kod(el) { const [e, mi, m] = bul(el); if (m) kodYaz(e, mi, m, m.hk === el.dataset.v ? "" : el.dataset.v) },
    durum(el) { const [e, , m] = bul(el); if (m) durumYaz(e, m, konuD(e, m) === el.dataset.v ? "" : el.dataset.v) },
    deftere(el) {
      notYaz(); const [e, mi, m] = bul(el); if (!m) return; if (m.defter && db.al("defter", m.defter)) return; // kartı silinmiş eski bağ yeniden kurulabilir
      const r = deftereTasi({ ...e, name: adi(e), date: gecerliGun(e.date) ? e.date : "", mistakes: e.mistakes.map((x, i) => i === mi ? { ...x, defter: "" } : x) }, mi, bugun()); if (!e.date) r.q.kaynak = r.q.kaynak.replace(" ()", ""); if (m.not) r.q.not = m.not;
      const g = db.toplu("Deftere taşındı", tx => { if (!tx.al("defter", r.q.id)) tx.yaz("defter", r.q.id, r.q); tx.guncelle("exams", e.id, x => { const y = yanlisYeri(x, mi, m); if (y >= 0) x.mistakes[y].defter = r.q.id }) }); bildir("Deftere taşındı", { geri: g });
    },
  },
  girdi: {
    not(v) { if (!acikSoru) return; const q = acikSoru, taban = bekNot?.q === q ? bekNot.taban : q.taban; clearTimeout(bekNot?.t); bekNot = { q, v, taban, t: setTimeout(notYaz, 1500) } },
    async foto(_, el) {
      const [, , m] = bul(el), q = acikSoru, f = el.files?.[0]; if (!m || !f) return; let id, oldu = false; try { id = await db.foto.ekle(f) } catch { return bildir("Fotoğraf okunamadı. Başka bir dosya seç.") }
      const g = db.al("exams", q.eid) && db.guncelle("exams", q.eid, x => { const y = q.yok ? -1 : yanlisYeri(x, q.mi, q.m); if (y >= 0) { x.mistakes[y].img = id; oldu = true } }, { etiket: "Fotoğraf eklendi" });
      if (oldu) bildir("Fotoğraf eklendi", { geri: g }); else { db.foto.vazgec(id); bildir("Bu soru silinmiş, fotoğraf eklenmedi.") }
    },
  },

  sonra(ana, [t, id, mi], yan) {
    if (sonTur && sonTur !== t) ana.scrollTop = 0; sonTur = t; // tür değişince liste baştan başlar
    soruAc(id, mi, yan); notEsle(yan);
    if (t === "brans" && id) { const e = db.al("exams", id); if (e && yerel.al("brans-seri") !== (e.series || "")) yerel.koy("brans-seri", e.series || "") }
    // Dar cipler: seçili seri görünür kalsın
    const c = ana.querySelector('.dn-cip [aria-pressed="true"]'), k = c?.parentElement; if (c && k._v !== c.dataset.v) { k._v = c.dataset.v; k.scrollLeft = c.offsetLeft - k.offsetLeft - (k.clientWidth - c.offsetWidth) / 2 }
    dinleyici(true);
  },
  kapat() { notYaz(true); dinleyici(false) },
};

/* ================= liste üstü ================= */
const kisaAdli = sakla(L => L.map(p => p.name?.length > 24 ? { ...p, name: p.name.slice(0, 22).trim() + "…" } : p));
const buyukNet = (n, metin) => html`<div class="dn-son"><p class="dn-say num"><span class="${ekran.genis ? "dn-orta" : "dev"}">${say2(n)}</span><span class="i2">son net</span></p>${metin ? html`<p class="i2 num">${metin}</p>` : ""}</div>`;
function genelUst(tur, e) {
  const G = gidisAl(sonuclu(D()), tur, bugun()); if (G.son == null) return "";
  const s = [G.n >= 3 ? `Son ${Math.min(5, G.n)} ortalama ${say2(G.ort5)}.` : "Eğilim için erken.", ekran.genis && e?.id === G.liste.at(-1).id ? "" : farkSozu(G.fark, tur, G.n)].filter(Boolean).join(" "); // iki bölmede aynı cümle bir kez: yandaki ayrıntı yazar
  return html`${buyukNet(G.son, s)}${G.n > 1 ? html`<div class="dn-g${G.n < 3 ? " az" : ""}">${netGrafik(kisaAdli(G.liste), { ad: tur, secili: e?.id || okunan })}</div>` : ""}`;
}
/** n: bu denemeyle birlikte o türün kaçıncı denemesi. İlk üçe kadar yalnız sayı (arastirma Kural 8) */
const farkSozu = (f, tur, n) => f == null ? "" : !f ? "Öncekiyle aynı." : `Öncekinden ${say2(Math.abs(f))} ${f > 0 ? "fazla" : "az"}.${n < 3 ? "" : ` ${FARK_SOZU[farkSinifi(tur, f)]}.`}`;
function bransUst(L, s, e) {
  const V = L.filter(sonucVar), N = girilen(V), fulls = V.length - N.length; if (!V.length) return ""; const soru = +s?.soru || Math.max(...V.map(x => x.scores.reduce((a, z) => a + soruSay(z), 0))), ort = N.reduce((a, x) => a + denemeNet(x), 0) / N.length, buNo = Math.max(0, ...L.map(x => +x.no || 0).filter(n => n <= EN_COK)), eks = s?.yok ? [] : eksikNolar(D(), s.id, buNo);
  // Sütun sayısı ekrana ve yazı boyuna göre: her sütun parmakla seçilir
  const kok = parseFloat(getComputedStyle(document.documentElement).fontSize) || 17, en = ekran.genis ? Math.min(440, Math.max(340, ekran.g * .34)) - 52 : Math.min(ekran.g - (ekran.g < 700 ? 32 : ekran.g < 1180 ? 48 : 64), 960), n = Math.max(3, Math.floor((en - 38) / Math.max(45, kok * 3))), B = V.slice(0, n).reverse();
  return html`${N.length ? buyukNet(denemeNet(N[0]), `${N.length} deneme, ortalama ${say2(ort)} / ${soru}.${fulls ? ` Ayrıca ${fulls} deneme Full sayıldı.` : ""}`) : html`<p class="i2 num dn-son">${fulls} deneme Full sayıldı.</p>`}${V.length > 1 ? sutunGrafik(B.map(x => ({ id: x.id, ad: String(x.no ?? "–"), alt: say2(denemeNet(x)), deger: sayilmis(x) ? "net, Full sayıldı" : "net", secili: x === e, parca: x.scores.map(z => ({ v: Math.max(0, net(z.d, z.y)), d: z.ders, plan: sayilmis(x) })) })), { iz: [0, soru / 2, soru], birim: v => v.toLocaleString("tr-TR"), is: "sec", etiket: `Son ${B.length} denemenin neti` }) : ""}
    ${eks.length ? html`<p class="i2 num dn-eks">Girilmeyen: ${eks.slice(0, 8).join(", ")}${eks.length > 8 ? ` ve ${eks.length - 8} deneme daha` : ""}</p>` : ""}`;
}

/* ================= deneme ayrıntısı ================= */
/** Konusu yazılmamış yanlış ve boş sayısı */
const konusuz = e => denemeYB(e) - e.mistakes.reduce((a, m) => a + (m.grup || m.konu ? tane(m) : 0), 0);
/** Ekrandaki "Kodla (n)": önce fotoğraflılar; onlar bittiyse ve konular tamamsa kalan bütün kodsuzlar. Fetih başlangıcından eski ve sonucu yazılmamış denemeler "…" içinde kalır. */
function kodSirasi(e) { if (!sonucVar(e)) return { n: 0 }; const n = bekleyen(e.id).length; return n ? { n, hepsi: false } : { n: e.date && e.date >= (cfg().fetihStart || "") && (konusuz(e) <= 0 || e.ignoreMissCheck) ? kodsuz(e).length : 0, hepsi: true } }
function ayrinti(e) {
  const T = denemeToplam(e), var_ = sonucVar(e), { n, hepsi } = kodSirasi(e), O = oncekiler(e), once = O.filter(sonucVar).at(-1), f = once && var_ ? T.net - denemeNet(once) : null;
  const soz = f == null ? "" : e.kind === "BRANS" ? !f ? "Öncekiyle aynı." : `Öncekinden ${say2(Math.abs(f))} ${f > 0 ? "fazla" : "az"}.${Math.abs(f) <= Math.hypot(...e.scores.map(dersOynamasi)) ? " Normal oynama." : ""}` : farkSozu(f, e.kind, O.filter(sonucVar).length + 1);
  const U = uyari(e), eksik = konusuz(e), S = satirlar(e, O, T);
  const kod = n ? html`<button type="button" class="d ana kucuk dn-ko" data-is="kodla" data-id="${e.id}" data-hepsi="${hepsi ? 1 : 0}">Kodla (${n})</button>` : "";
  return { baslik: tamAd(e), alt: altYazi(e), arac: html`${ekran.g >= 700 ? kod : ""}<button type="button" class="yuv dolu${tamAd(e).length > 60 ? " uz" : ""}" data-is="deneme-menu" data-id="${e.id}" aria-label="Diğer" aria-haspopup="menu">${simge("nokta3")}</button>`,
    ic: html`${var_ ? html`<div class="dn-net" data-k="net"><p class="dn-say num"><span class="dev">${say2(T.net)}</span><span class="i2">net</span></p><div><p class="lej dn-lej num"><span><i></i>${T.d} doğru</span><span><i class="y"></i>${T.y} yanlış</span><span><i class="b"></i>${T.b} boş</span></p>${soz ? html`<p class="i2 num">${soz}</p>` : ""}</div></div>${ekran.g < 700 ? kod : ""}${dersler(e, O)}` : bos(e.bozuk ? `Sonuç okunamadı: ${e.bozuk.join(", ")}.` : "Sonuç yazılmamış.", e.bozuk ? "Sonucu düzelt" : "Sonucu yaz", "deneme-gir", { id: e.id, tur: e.kind })}
      ${U ? html`<p class="i2 dn-uy num" data-k="uyari">${U}</p>` : ""}${e.note ? html`<p class="dn-not" data-k="not">${e.note}</p>` : ""}
      ${S.length ? html`<h2 class="gb" data-k="h-one">Bu denemede</h2><ul class="gl" data-k="one">${S}</ul>` : ""}
      ${kacanlar(e, eksik)}` };
}
/** 50 sorudan uzun derste çizgiler ekrana sığmaz: aynı şerit 50 çizgiye oranlanır (sayılar yanında yazar) */
const SERIT = 50, serit = k => { const n = k.soru; if (n <= SERIT) return soruSeridi(k); const d = Math.round(Math.min(n, k.d) / n * SERIT), y = Math.round(Math.min(n, k.d + k.y) / n * SERIT) - d; return soruSeridi({ ders: k.ders, soru: SERIT, d, y, b: SERIT - d - y }) };
function dersler(e, O) {
  // Sıra O'nun sırası (tarih silinince motor yeniden dizmez); sonucu yazılmamış ders ortalamaya girmez
  const F = dersGidisi(O.map(x => ({ ...x, date: "", no: 0, scores: x.scores.filter(yazili) })), e.kind, { ...e, date: "" }), g = i => yazili(e.scores[i]) && F[i].gercek ? F[i].fark : null, varF = e.scores.some((_, i) => g(i) != null);
  return html`<div class="dn-kap" data-k="dersler"><ul class="dn-t num${varF ? " f" : ""}"><li class="dn-b" aria-hidden="true"><span></span><span>D</span><span>Y</span><span>B</span><span>Net</span>${varF ? html`<span>Fark</span>` : ""}</li>${e.scores.map((s, i) => { const k = { ...s, soru: soruSay(s), d: +s.d || 0, y: +s.y || 0, b: +s.b || 0 }, d = g(i), w = yazili(s), n = say2(net(s.d, s.y));
    return html`<li><span class="gizli">${!w ? `${s.ders || "Ders yok"}: sonuç yazılmamış` : `${s.ders || "Ders yok"}: ${k.d} doğru, ${k.y} yanlış, ${k.b} boş, ${n} net${d != null ? `, öncekilerin ortalamasından ${say2(Math.abs(d))} ${d > 0 ? "fazla" : "az"}` : ""}`}</span><b aria-hidden="true">${s.ders || "Ders yok"}</b><span class="dn-se" aria-hidden="true">${w ? serit(k) : ""}</span>${[k.d, k.y, k.b].map(x => html`<span class="a" aria-hidden="true">${w ? x : "–"}</span>`)}<span class="n" aria-hidden="true">${w ? n : "–"}</span>${varF ? html`<span class="fk" aria-hidden="true">${d != null ? fark(d) : ""}</span>` : ""}</li>` })}</ul>${varF ? html`<p class="fn i2 dn-fa">Fark: önceki denemelerin ortalamasına göre.</p>` : ""}</div>`;
}
/** Sayılan denemelerin adı. "Son 4 denemenin" yalnız konu sayfasının saydığı denemeler için yazılır; eski denemede ve branşta hangi denemeler olduğu söylenir. */
function sonSoz(e, ders, L) {
  const br = e.kind === "BRANS", yeni = br ? siraAl(D(), e.kind, e.series || "").filter(x => (x === e || !sayilmis(x)) && konuGirili(x, ders)).slice(-4) : konuDenemeleri(exams(), e.kind, ders, bugun()), ayni = yeni.length === L.length && yeni.every((x, i) => x.id === L[i].id), n = L.length;
  return ayni ? br ? `Bu serinin son ${n} denemesinin` : `Son ${n} denemenin` : `${br ? "Bu seride o" : "O"} güne kadarki son ${n} denemenin`;
}
/** En çok 4 satır: yine çıkan konu, işlem ve okuma payı, bilinen konudan boşlar, aynı yayın */
function satirlar(e, O, T) {
  const S = [], M = new Map(), sonlar = ders => [...O, e].filter(x => konuGirili({ ...x, scores: x.scores.filter(yazili) }, ders)).slice(-4); // Konular sayfasındaki kural: dersin konusu girilmiş son 4 deneme
  for (const m of e.mistakes) if (m.ders && m.grup && konuD(e, m) !== "Çalışmıyorum") { const k = m.ders + "|" + m.grup; M.set(k, { m, n: (M.get(k)?.n || 0) + tane(m) }) }
  const Y = [...M].map(([k, v]) => { const R = sonlar(v.m.ders).map(x => x.mistakes.filter(m => m.ders + "|" + m.grup === k)); return { ...v, k, kac: R.filter(r => r.length).length, son: R.length, soz: sonSoz(e, v.m.ders, sonlar(v.m.ders)), top: R.flat().reduce((a, m) => a + tane(m), 0), test: R.flat().some(m => (m.testler || []).some(z => z.date && (!e.date || z.date < e.date))) } }).filter(x => x.kac >= 3).sort((a, b) => b.kac - a.kac || b.top - a.top || a.k.localeCompare(b.k, "tr")).slice(0, 2);
  for (const y of Y) S.push(satir({ k: "y" + y.k, git: adres("fetih", "konular", konuK(e, y.m)), ders: y.m.ders, ad: `${y.m.grup} yine çıktı`, alt: `${y.soz} ${y.kac}${eki(y.kac)} kaçtı.${y.test ? " Arada test çözüldü." : ""}` }));
  const io = e.mistakes.filter(m => m.hk === "İ" || m.hk === "O").reduce((a, m) => a + tane(m) * (m.durum === "Yanlış" ? 1.25 : 1), 0); if (io && sonucVar(e)) S.push(satir({ k: "io", ad: "İşlem ve okuma hatası olmasa", alt: "Kodlara göre tahmin", son: say2(Math.min(T.net + io, Math.max(T.net, T.d + T.y + T.b))) }));
  const B = e.mistakes.filter(m => m.durum && m.durum !== "Yanlış"), bn = B.reduce((a, m) => a + tane(m), 0), bil = B.filter(m => konuD(e, m) === "Biliyorum").reduce((a, m) => a + tane(m), 0); if (bil >= 3) S.push(satir({ k: "bos", ad: `${bn} boştan ${bil} tanesi bildiğin konudan` }));
  const ay = e.publisher && O.filter(x => sonucVar(x) && kucuk(x.publisher) === kucuk(e.publisher)).at(-1); if (ay && ay !== O.filter(sonucVar).at(-1) && e.kind !== "BRANS" && sonucVar(e)) { const f = T.net - denemeNet(ay); S.push(satir({ k: "yayin", ad: `Aynı yayında ${adi(ay)} denemesine göre`, alt: FARK_SOZU[farkSinifi(e.kind, f)], son: fark(f) })) }
  return S.slice(0, 4);
}
/** Kayıttaki tutarsızlıklar, tek gri satır */
function uyari(e) {
  if (e.bozuk) return "";
  const V = uyarilar([e], cfg()).map(w => w.tur), S = [], N = L => L.map(s => s.ders || "Ders yok").join(", ");
  if (V.includes("dyb") && sonucVar(e)) S.push(`Doğru + yanlış + boş soru sayısını tutmuyor: ${N(e.scores.filter(s => (+s.d || 0) + (+s.y || 0) + (+s.b || 0) !== (+s.soru || 0)))}.`);
  if (V.includes("kayit-net")) S.push(`Eski kayıttaki net farklı: ${e.scores.filter(s => s.kayitNet != null && Math.abs(s.kayitNet - net(s.d, s.y)) > .001).map(s => `${s.ders} ${say2(+s.kayitNet)}`).join(", ")}.`);
  return S.join(" ");
}
/** Konu listesinde D/Y/B tablosundan fazla kaç soru var? Sonuç yazılmamışsa kıyas yok. */
const fazlasi = e => sonucVar(e) && !e.ignoreMissCheck ? denemeEksik(e) - denemeYB(e) : 0;
const kodKisa = m => [tane(m) > 1 && "×" + tane(m), m.hk].filter(Boolean).join(" ");
function kacanlar(e, eksik) {
  const L = sirali(e), top = L.reduce((a, x) => a + tane(x.m), 0); const yb = sonucVar(e) ? denemeYB(e) : 0; if (!L.length && eksik <= 0) return sonucVar(e) ? html`<p class="t3 dn-full">Yanlış yok.</p>` : "";
  const adet = d => L.reduce((a, x) => a + ((x.m.ders || "") === d ? tane(x.m) : 0), 0), Z = d => yb ? e.scores.filter(s => (s.ders || "") === d) : [], topla = (S, k) => S.reduce((a, s) => a + (+s[k] || 0), 0), ybD = d => topla(Z(d), "y") + topla(Z(d), "b");
  // Sayılar yukarıdaki sonuçla aynıdır: listeye yazılmamış yanlış da sayılır
  const G = [...new Set([...e.scores, ...e.mistakes].map(x => x.ders || ""))].filter(d => adet(d) || ybD(d)), say = k => L.filter(x => (x.m.hk || "") === k).reduce((a, x) => a + tane(x.m), 0), K = HATA_KODU.map(([k, ad]) => [k, ad, say(k)]).filter(x => x[2]), yok = say("");
  return html`<h2 class="gb" data-k="h-kac">Kaçan sorular<span class="num">${Math.max(top, yb)}</span></h2>
    ${eksik > 0 ? html`<div class="dn-ek" data-k="eksik"><p class="i2 num">${eksik} sorunun konusu yok.</p>${e.ignoreMissCheck ? "" : html`<button type="button" class="d" data-is="konu-gir" data-id="${e.id}">Konuları gir</button>`}</div>` : ""}
    ${L.length && fazlasi(e) > 0 ? html`<div class="dn-ek" data-k="fazla"><p class="i2 num">Konu listesinde ${fazlasi(e)} soru fazla.</p><button type="button" class="d" data-is="sorular" data-id="${e.id}">Soruları düzelt</button></div>` : ""}
    ${L.length ? html`<div data-k="kareler">${sonucVar(e) ? "" : html`<p class="lej dn-lej"><span><i class="y"></i>Yanlış</span><span><i class="b"></i>Boş</span></p>`}${K.length ? html`<ul class="dn-kl num" aria-label="Nedenler">${K.map(([k, ad, n]) => html`<li><b>${k}</b> ${ad} ${n}</li>`)}${yok ? html`<li>Kodsuz ${yok}</li>` : ""}</ul>` : ""}
    <div class="dn-gr">${G.map(d => { const X = L.filter(x => (x.m.ders || "") === d), n = adet(d), yok = Math.max(0, ybD(d) - n), yn = ybD(d) >= n ? topla(Z(d), "y") : X.filter(x => x.m.durum === "Yanlış").reduce((a, x) => a + tane(x.m), 0), bn = Math.max(n, ybD(d)) - yn; return html`<section ${dn(d)} data-k="g-${d || "yok"}"><h3>${d || "Ders yok"}<span class="i2 num">${[yn && yn + " yanlış", bn && bn + " boş"].filter(Boolean).join(", ")}</span></h3><div class="dn-k num">${X.map(({ m, i }) => html`<a href="${satirYol(e, i)}" class="${[m.durum === "Yanlış" ? "" : "b", m.soruNo ? "" : "ad"].filter(Boolean).join(" ")}" aria-label="${kareAdi(m)}"><b>${m.soruNo || konuAdi(m)}</b>${kodKisa(m) ? html`<small>${kodKisa(m)}</small>` : ""}</a>`)}${yok ? html`<span class="dn-kz i2">${yok} konusuz</span>` : ""}</div></section>` })}</div></div>` : ""}`;
}
const kareAdi = m => [m.soruNo && m.soruNo + ". soru", konuAdi(m), kucuk(m.durum || "Yanlış"), tane(m) > 1 && tane(m) + " soru", m.hk ? KOD_AD[m.hk] || m.hk : "kod yok"].filter(Boolean).join(", ");

/* ================= tek soru ================= */
/** Ders adı → oturumun tanıdığı ad. Geometri, Türkçe ve sosyalin TYT/AYT ayrımı yoktur. */
const oturumDersi = (e, m) => /^(Matematik|Fizik|Kimya|Biyoloji)$/.test(m.ders) ? `${kap(e)} ${m.ders}` : m.ders;
const kodlar = (e, mi, m, is = "kod", acikla = false) => html`<div class="dn-kod${acikla ? " u" : ""}" role="group" aria-label="Neden kaçtı?">${HATA_KODU.map(([k, ad]) => html`<button type="button" data-is="${is}" data-id="${e.id}" data-mi="${mi}" data-v="${k}" aria-pressed="${String(m.hk === k)}"><b aria-hidden="true">${k}</b><span>${ad}${acikla ? html`<small>${HATA_KODU_ACIKLAMA[k]}</small>` : ""}</span></button>`)}</div>`;
function soru(e, mi, m) {
  const L = sirali(e), sira = L.findIndex(x => x.i === mi), o = L[sira - 1], s = L[sira + 1], ok = (x, ad, si) => x ? html`<a class="yuv dolu" href="${satirYol(e, x.i)}" data-is="git-yerine" aria-label="${ad}">${simge(si)}</a>` : html`<button type="button" class="yuv dolu" disabled aria-label="${ad}">${simge(si)}</button>`;
  const d = konuD(e, m), adim = SONRAKI_ADIM[m.hk || (d === "Bilmiyorum" ? "K" : "")] || SONRAKI_ADIM[""], sc = kap(e), tamKonu = m.ders && m.grup, fn = fetihAdet(m, e, cfg()), haritada = fn > 0 && e.date && e.date >= (cfg().fetihStart || ""), kart = m.defter ? db.al("defter", m.defter) : null, kartGun = kart && sonrakiGun(kart, v2().sinav.TYT), deftereAdim = adim.is === "defter";
  const ds = html`data-id="${e.id}" data-mi="${mi}"`;
  // Sonraki adım: koddan gelir. Oturum sürerken başlatma düğmesi yoktur.
  const dugme = deftereAdim ? kart ? "" : html`<button type="button" class="d ders" data-is="deftere" ${ds}>Deftere taşı</button>` : aktif() || !m.ders ? "" : html`<button type="button" class="d ders" data-is="oturum-ac" data-ders="${oturumDersi(e, m)}" data-sc="${sc}" data-konu="${tamKonu ? konuK(e, m) : ""}" data-tur="${adim.tur}" data-dk="${adim.dk}">${simge("oynat")}${adim.dk} dk ${adim.ad.toLocaleLowerCase("tr")}</button>`;
  const metin = deftereAdim && kart ? "Soru defterde. Yardımsız yeniden çöz." : adim.metin;
  const satirS = [
    tamKonu && satir({ k: "konu", git: adres("fetih", "konular", konuK(e, m)), ad: "Konuya git", alt: m.konu && m.konu !== m.grup ? m.konu : "", on: html`<span class="dn-i"><i class="rk"></i></span>` }),
    !tamKonu && m.ders && satir({ k: "konu-gir", is: "konu-gir", id: e.id, ad: "Konuyu gir", on: html`<span class="dn-i">${simge("kalem")}</span>` }),
    haritada && satir({ k: "fetih", git: adres("fetih", "harita", `${e.id}|${mi}|0`), ad: "Haritada gör", alt: testSayisi(m) >= fn ? "Fethedildi" : fn > 1 ? `${testSayisi(m)} / ${fn} fethedildi` : "Açık", on: html`<span class="dn-i">${altigenSira([{ on: testSayisi(m) >= fn }])}</span>` }),
    kart ? satir({ k: "defter", git: adres("defter", m.defter), ad: "Defterde", alt: kartGun ? `Tekrar: ${kartGun <= bugun() ? "bugün" : kartGun === gunEkle(bugun(), 1) ? "yarın" : tarihUzun(kartGun)}` : kart.done ? "Bitti" : "", on: html`<span class="dn-i">${simge("defter")}</span>` }) : !deftereAdim && satir({ k: "deftere", is: "deftere", id: e.id, ad: "Deftere taşı", on: html`<span class="dn-i">${simge("defter")}</span>` }),
  ].filter(Boolean);
  return { baslik: konuAdi(m), alt: html`<span class="dn-so" ${dn(m.ders)}><i class="rk"></i>${[m.ders, m.soruNo && m.soruNo + ". soru", m.durum || "Yanlış", tane(m) > 1 && tane(m) + " soru"].filter(Boolean).join(" · ")}</span>`,
    arac: html`${ekran.genis ? html`<a class="dn-geri" href="${satirYol(e)}" data-is="geri" aria-label="${tamAd(e)}, denemeye dön">${simge("geri")}<span>${tamAd(e)}</span></a>` : ""}<span class="dn-gez${konuAdi(m).length > 60 ? " uz" : ""}">${ok(o, "Önceki soru", "geri")}<span class="num i2" aria-label="${L.length} sorudan ${sira + 1}.">${sira + 1} / ${L.length}</span>${ok(s, "Sonraki soru", "ileri")}</span>`,
    ic: soruIc(m, html`${m.img ? html`<div class="kagit dn-f"><img data-foto="${m.img}" alt="${[m.soruNo && m.soruNo + ". soru", konuAdi(m)].filter(Boolean).join(", ")}"><p>Fotoğraf henüz gelmedi.</p></div>` : html`<label class="d dn-fe">${simge("foto")}Fotoğraf ekle<input type="file" class="gizli-odak" accept="image/*" data-girdi="foto" ${ds}></label>`}
      <div class="dn-kap"><h2 class="gb">Neden kaçtı?</h2>${kodlar(e, mi, m)}
      ${m.hk && HATA_KODU_ACIKLAMA[m.hk] ? html`<p class="i2 dn-ac">${HATA_KODU_ACIKLAMA[m.hk]}</p>` : ""}
      ${m.hk === "K" && d === "Biliyorum" ? html`<div class="dn-ek"><p class="i2">Konu "Biliyorum" görünüyor.</p><button type="button" class="d" data-is="durum" data-v="Eksik var" ${ds}>"Eksik var" yap</button></div>` : ""}
      ${m.hk || dugme ? html`<h2 class="gb">Sonraki adım</h2><div class="dn-ad">${metin ? html`<p>${metin}</p>` : ""}${dugme}</div>` : ""}
      ${tamKonu ? html`<h2 class="gb">Konu durumu</h2><div class="cips sar" role="group" aria-label="${m.grup} durumu">${KONU_DURUM.map(k => html`<button type="button" class="cip" data-is="durum" data-v="${k}" ${ds} aria-pressed="${String(k === d)}">${k}</button>`)}</div>` : ""}
      ${satirS.length ? html`<ul class="gl dn-bag">${satirS.map(x => x)}</ul>` : ""}</div>`, acikSoru && !acikSoru.yok && acikSoru.eid === e.id && acikSoru.mi === mi ? acikSoru : null) };
}
/** Sorunun gövdesi. Not alanı hep aynı yerde duran ayrı bölümdür: üstü değişse de yazı ve imleç kalır. Kimlik açılıştan gelir, sıradan değil. */
const soruIc = (m, ust, q) => html`<div data-k="s${q ? q.no : soruNo_ + 1}" class="dn-s" ${dn(m.ders)}><div data-k="ust">${ust}</div><div data-k="not"><h2 class="gb"><label for="dn-n">Not</label></h2><textarea id="dn-n" class="alan" rows="2" data-girdi="not" placeholder="Bir satır yeter">${q && bekNot?.q === q ? bekNot.v : m.not || ""}</textarea></div></div>`;
/** Açıkken silinen soru: ekran ve yazılan not durur */
function silinmisSoru(q) {
  const { e, m, silindi } = q;
  return { baslik: konuAdi(m), alt: [m.ders, m.soruNo && m.soruNo + ". soru", tamAd(e)].filter(Boolean).join(" · "),
    ic: soruIc(m, html`<div class="dn-ek" role="status"><p>${silindi ? "Bu deneme silinmiş." : "Bu soru silinmiş."}</p><button type="button" class="d ana" data-is="soru-geri">Yeniden kaydet</button></div>`, q) };
}

/* ================= yazmalar ================= */
/** Düğmenin gösterdiği yanlış, en güncel belgeden */
const bul = el => { const e = db.al("exams", el.dataset.id), q = acikSoru; return e && q && !q.yok && q.eid === e.id ? [e, q.mi, e.mistakes[q.mi]] : [e, -1] };
/* Sıra tek başına kimlik değildir: öteki cihaz önceki bir soruyu silerse sıra kayar. Açık soru q = {eid, mi, m, L, e, yok} ile izlenir, her değişiklikte yeni yeri bulunur. */
const ayniSoru = (a, b) => yanlisYeri({ mistakes: [a] }, 0, b) === 0;
function yeri(e, q) {
  const M = e.mistakes; if (q.m.id) return M.findIndex(x => x.id === q.m.id);
  const T = M.flatMap((x, i) => esit(x, q.m) ? [i] : []); if (T.length) return T.includes(q.mi) && T.length > 1 ? q.mi : T[0];
  const y = yanlisYeri(e, q.mi, q.m); if (y >= 0) return y; const m = M[q.mi]; return m && !q.L.some(x => ayniSoru(x, m)) ? q.mi : -1; // yerinde değişmiş (konu, fotoğraf) soru aynı sorudur
}
function tazele(q, e) { q.silindi = !e; const y = e ? yeri(e, q) : -1; q.yok = y < 0; if (e) { q.e = e; q.L = e.mistakes } if (y >= 0) { q.mi = y; q.m = e.mistakes[y] } }
let acikSoru = null, soruNo_ = 0;
const soruAdresi = q => q.yok ? adres("denemeler", YOL[q.e.kind] || "tyt", q.eid, "-") : satirYol(q.e, q.mi);
/** Her çizimden sonra: ekrandaki soruyu izlemeye alır, soru değiştiyse öncekinin notunu yazar */
function soruAc(id, mi, yan) {
  const q = acikSoru; if (q && q.adres === location.hash && q.eid === id) { if (q.kay != null) { yan.scrollTop = q.kay; q.kay = null } return }
  notYaz(true); q?.birak(); acikSoru = null; const e = mi != null && db.al("exams", id), m = e?.mistakes?.[+mi]; if (!m) return;
  const y = acikSoru = { eid: id, mi: +mi, m, L: e.mistakes, e, yok: false, no: ++soruNo_, adres: location.hash, taban: m.not || "" }; y.birak = db.dinle("exams/" + id, x => soruDegisti(y, x));
}
/** Deneme değişti: soru aynı kalır, adresteki sırası yerinde düzelir. Başka sekmedeyken sekmenin sakladığı adres düzelir. */
function soruDegisti(q, e) {
  if (q !== acikSoru || db.durum().hal !== "hazir") return; tazele(q, e); const once = q.adres, burada = once === location.hash, G = yerel.al("gez", {});
  if (q.yok && (!burada || (!e && bekNot?.q !== q))) { q.birak(); acikSoru = null; if (G.denemeler === once) yerel.koy("gez", { ...G, denemeler: e ? satirYol(e) : adres("denemeler", YOL[q.e.kind]) }); return }
  const h = q.adres = soruAdresi(q); if (h === once) return; if (burada) { q.kay = $("#yan").scrollTop; git(h, { yerine: true }) } else if (G.denemeler === once) yerel.koy("gez", { ...G, denemeler: h });
}
/** Silinen soruyu (gerekirse denemesiyle) son bilinen haliyle geri yazar */
function soruGeri(q, v) {
  const s = { ...q.m, id: q.m.id || "m" + kimlik(9) }, not = (v ?? s.not ?? "").trim(); if (not) s.not = not; else delete s.not; q.m = s; const et = { etiket: "Soru yeniden kaydedildi" };
  bildir("Yeniden kaydedildi", { geri: db.al("exams", q.eid) ? db.guncelle("exams", q.eid, x => { x.mistakes.push(s) }, et) : db.yaz("exams", q.eid, { ...structuredClone(q.e), mistakes: q.e.mistakes.map((x, i) => i === q.mi ? s : x) }, et) });
}
/** Kod yazar; soru defterdeyse karttaki kod da aynı kalır. → geri alma kimliği */
const kodYaz = (e, mi, m, k) => db.toplu(k ? KOD_AD[k] + " kodu" : "Kod kaldırıldı", tx => {
  tx.guncelle("exams", e.id, x => { const y = yanlisYeri(x, mi, m); return y < 0 ? x : kodVer(x, y, k) }); const q = m.defter && tx.al("defter", m.defter); if (q && (q.hk || "") === (m.hk || "")) tx.guncelle("defter", m.defter, x => { x.hk = k });
});
function durumYaz(e, m, s) {
  const once = fetihOzeti(D(), cfg(), bugun(), "hepsi").t, g = db.guncelle("meta", "config", c => konuYaz(c, konuK(e, m), { s }, bugun()), { taslak: { series: [], topics: {} }, etiket: `${m.grup}: ${s || "durum yok"}` }), n = once - fetihOzeti(D(), cfg(), bugun(), "hepsi").t;
  if (n > 0) bildir(`Haritadan ${n} altıgen çıktı`, { geri: g });
}
/* Not: yazarken bekler, alandan çıkınca ya da 1,5 sn durunca yazılır */
let bekNot = null, sonTur = "";
const notBirak = () => { clearTimeout(bekNot?.t); bekNot = null };
/** ayril: öğrenci sorudan çıkıyor. Soru silinmişse not başka soruya yazılmaz; ekrandayken bekler, çıkarken geri kaydetme sunulur. */
function notYaz(ayril = false) {
  const n = bekNot, q = n?.q; if (!n) return; const v = n.v.trim(), kayip = () => bildir("Soru silinmiş, not kaydedilmedi.", { eylem: ["Yeniden kaydet", () => soruGeri(q, v)] });
  if (q.yok && ayril !== true) return; notBirak(); const a = n.taban.trim(); if (q.yok) return v === a ? undefined : kayip(); let oldu = false, son = v;
  if (db.al("exams", q.eid)) db.guncelle("exams", q.eid, x => { const y = yanlisYeri(x, q.mi, q.m), m = x.mistakes[y]; if (!m) return; oldu = true; const s = (m.not || "").trim(); son = notBirles(a, v, s); if (son === s) return; if (son) m.not = son; else delete m.not }, { etiket: "Soru notu" });
  if (!oldu) return v === a ? undefined : kayip(); if (son !== v && v !== a) bildir("Yazı iki cihazda değişmiş. İkisi de duruyor.", { sure: 5000 });
  if (q !== acikSoru) return; q.taban = son; const ta = $("#dn-n"); if (ta && son !== v) alanaYaz(ta, son);
}
/** a: alanın gösterdiği not, b: öğrencinin yazdığı, s: kayıttaki şimdiki not */
function notBirles(a, b, s) {
  if (s !== a && b !== a && !(b && (s.includes(b) || b.includes(s)))) {
    // Biri notu yerinde değiştirmiş, öbürü yanına satır eklemişse eski not ikilenmez, yerinde yenilenir
    const yerinde = (x, y) => { const i = a ? `\n${x}\n`.indexOf(`\n${a}\n`) : -1; return i < 0 ? null : (x.slice(0, i) + y + x.slice(i + a.length)).trim() }, z = yerinde(s, b) ?? (s ? yerinde(b, s) : null); if (z != null) return z;
    if (!b) return s; // burada silinen not öteki cihazda uzatılmış: yazı kalır
  }
  return metinBirlestir(a, b, s, "not");
}
/** Öğrencinin bekleyen yazısı yoksa alan, odakta da olsa kayıttaki notu gösterir */
function notEsle(yan) {
  const q = acikSoru, ta = q && $("#dn-n", yan); if (!ta || bekNot?.q === q) return; const n = (q.m.not || "").replace(/\r\n?/g, "\n");
  if (ta.value.trim() !== n.trim()) alanaYaz(ta, n); q.taban = n;
}
/** Alanın yazısını değiştirir; imleç aynı harfin yanında kalır, sondaysa sonda. Yeni yazılan son boşluk silinmez. */
function alanaYaz(ta, y) {
  const e = ta.value; if (document.activeElement === ta && y.endsWith(e.trim())) y += e.slice(e.trimEnd().length); const [i, j] = [ta.selectionStart, ta.selectionEnd]; let o = 0; while (o < e.length && e[o] === y[o]) o++;
  const yer = k => k === e.length ? y.length : k <= o ? k : Math.max(o, y.length - e.length + k); ta.value = y; if (document.activeElement === ta) ta.setSelectionRange(yer(i), yer(j));
}
function denemeSil(e) {
  const g = db.sil("exams", e.id, { etiket: tamAd(e) + " silindi" }), h = satirYol(e); git(adres("denemeler", YOL[e.kind]), { yerine: true });
  bildir(`${tamAd(e)} silindi`, { geri: () => { const ok = db.geriAl(g); if (ok) git(h, { yerine: ekran.genis }); return ok } });
}
/** Deneme girişindeki sayfalar */
const disari = (f, o) => import("./deneme-giris.js").then(m => m[f](o), x => { console.error(x); bildir("Açılamadı. Tekrar dene.") });

/** Paylaşılan metin */
function denemeMetni(e) {
  const T = denemeToplam(e), G = new Map(); for (const m of e.mistakes) { const d = m.ders || "Diğer"; if (!G.has(d)) G.set(d, new Map()); const K = G.get(d); K.set(konuAdi(m), (K.get(konuAdi(m)) || 0) + tane(m)) }
  return [`${tamAd(e)}${gecerliGun(e.date) ? ` (${tarihKisa(e.date)})` : ""}`, ...(sonucVar(e) ? [`${say2(T.net)} net: ${T.d} doğru, ${T.y} yanlış, ${T.b} boş`, "", ...e.scores.map(s => `${s.ders || "Ders yok"}: ${yazili(s) ? say2(net(s.d, s.y)) : "–"} / ${soruSay(s)}`)] : ["Sonuç yazılmamış."]), ...(G.size ? ["", "Kaçan konular:", ...[...G].map(([d, K]) => `${d}: ${[...K].sort((a, b) => b[1] - a[1]).map(([k, n]) => n > 1 ? `${k} (${n})` : k).join(", ")}`)] : [])].join("\n");
}

/* ================= grafikte seçim, klavye ================= */
let okunan = "", basX = null, bagli = false;
/** Dokunma: denemeyi seçer. Sürükleme: yalnız üstteki satırı okutur; iki bölmede bırakınca seçer. */
const gBas = e => { basX = e.target.closest?.(".dn-g .gr-alan") ? e.clientX : null }, gIptal = () => { basX = null };
const gBirak = e => { if (basX == null) return; const g = e.target.closest?.(".dn-g .gr"), surdu = Math.abs(e.clientX - basX) > 10; basX = null; if (g) gSec(g, surdu) };
function gSec(g, yalnizOku) { const x = gidisAl(sonuclu(D()), TUR[location.hash.split("/")[2]] || "TYT", bugun()).liste[+g.querySelector("input").value]; if (!x) return; okunan = x.id; if (!yalnizOku || ekran.genis) git(satirYol(db.al("exams", x.id)), { yerine: ekran.genis }) }
const gDegis = e => { const g = e.target.closest?.(".dn-g .gr"); if (g) gSec(g, true) };
const tus = e => {
  if (e.metaKey || e.ctrlKey || e.altKey || acikSayfa()) return; if (e.key === "Enter" && e.target.closest?.(".dn-g .gr")) return gSec(e.target.closest(".gr"), false); if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.nodeName)) return;
  const a = e.key === "ArrowLeft" ? 0 : e.key === "ArrowRight" ? 1 : -1, b = a >= 0 && document.querySelectorAll(".dn-gez>.yuv")[a]; if (b && !b.disabled) { e.preventDefault(); b.click() }
};
const cikis = e => { if (e.target.id === "dn-n") notYaz() }, gizlen = () => { if (document.hidden) notYaz() };
function dinleyici(ac) { if (ac === bagli) return; bagli = ac; const f = ac ? "addEventListener" : "removeEventListener"; document[f]("pointerdown", gBas); document[f]("pointerup", gBirak); document[f]("pointercancel", gIptal); document[f]("change", gDegis); document[f]("keydown", tus); document[f]("focusout", cikis); document[f]("visibilitychange", gizlen); window[f]("pagehide", notYaz) }

/* ================= kodlama: soru soru ================= */
const bekleyenAl = sakla((L, c) => kodListesi(L, c)), kodsuz = e => sirali(e).filter(x => !x.m.hk);
/** Kod bekleyen fotoğraflı sorular, ekrandaki sırayla */
const bekleyen = id => { const B = bekleyenAl(D(), cfg()); return id ? sirali(D().find(e => e.id === id)).filter(x => !x.m.hk && B.some(b => b.k === `${id}|${x.i}`)).map(x => ({ e: D().find(e => e.id === id), ...x })) : B };
/** kodla({id?, tur?, hepsi?}): hepsi fotoğrafsızları da sorar */
export function kodla({ id = "", tur = "", hepsi = false } = {}) {
  const e0 = id && D().find(x => x.id === id), L = (hepsi && e0 ? kodsuz(e0).map(x => ({ e: e0, ...x })) : bekleyen(id).filter(x => !tur || x.e.kind === tur)).map(x => ({ eid: x.e.id, mi: x.i, m: x.m, L: x.e.mistakes, e: x.e })); if (!L.length) return bildir("Hepsi kodlu.");
  bildirimKapat(); // önceki işin "Geri al"ı kodun "Geri al"ıyla yan yana durmaz; "…" menüsünde kalır
  let son = -1e9; const al = x => { const e = db.al("exams", x.eid); return [e, x.yok ? undefined : e?.mistakes[x.mi]] };
  // sira: bekleyenlerin yeri, başı ekrandaki soru. atla: sona bırakılanlar. gec: geri alınacak adımlar
  const bitti = (d, s) => { const e = id && db.al("exams", id), kalan = !hepsi && e ? kodsuz(e).length : 0; s.kapat(); bildir(kalan ? "Fotoğraflılar kodlu." : "Hepsi kodlu.", { geri: () => { const g = d.gec.at(-1); if (!g || !db.geriAl(g.g)) return false; queueMicrotask(() => bildir("Son kod geri alındı")) }, ...(kalan ? { eylem: ["Kalanı kodla", () => kodla({ id, hepsi: true })] } : {}) }) };
  const birak = [...new Set(L.map(x => x.eid))].map(eid => db.dinle("exams/" + eid, e => degisti(eid, e)));
  const s = sayfaAc({ boy: "buyuk dn-sk", taslak: false, durum: { sira: L.map((_, i) => i), atla: [], gec: [] },
    baslik: d => d.sira.length ? (n => `Kodla ${n - d.sira.length - d.atla.length + 1} / ${n}`)(L.filter(x => !x.yok).length) : "Kodla",
    ciz(d) {
      const geri = html`<button type="button" class="d" data-is="geri" ${d.gec.length ? "" : ham("disabled")}>Geri al</button>`;
      if (!d.sira.length) return html`<div class="dn-kb"><p class="t2 num">${d.atla.length} soru atladın.</p><div class="dgr"><button type="button" class="d ana" data-is="don">Atladıklarına dön</button>${geri}</div></div>`;
      const x = L[d.sira[0]], [e, m0] = al(x), m = m0 || x.m; if (!e) return html`<div class="dn-kb"><p>Bu deneme silinmiş.</p></div>`;
      return html`<div class="dn-kd${m.img ? "" : " y"}" data-k="k-${d.sira[0]}"><div class="dn-kf">${m.img ? html`<div class="kagit dn-f"><img data-foto="${m.img}" alt="${[m.soruNo && m.soruNo + ". soru", konuAdi(m)].filter(Boolean).join(", ")}"><p>Fotoğraf henüz gelmedi.</p></div>` : ""}</div>
        <div class="dn-kn"><div><h3 class="t3">${konuAdi(m)}</h3><p class="i2 num dn-so" ${dn(m.ders)}><i class="rk"></i>${[id ? "" : tamAd(e), m.ders, m.soruNo && m.soruNo + ". soru", m.durum || "Yanlış"].filter(Boolean).join(" · ")}</p></div>${kodlar(e, x.mi, m, "kod", true)}<div class="dgr es">${geri}<button type="button" class="d" data-is="atla">Atla</button></div></div></div>`;
    },
    isler: {
      kod(el, _, s) { if (performance.now() - son < 450) return; const x = L[s.d.sira[0]], [e, m] = al(x); if (!m) return; son = performance.now(); const g = kodYaz(e, x.mi, m, el.dataset.v); s.d.gec.push({ g, n: s.d.sira.shift() }); if (!s.d.sira.length && !s.d.atla.length) bitti(s.d, s) },
      atla(_, __, s) { if (performance.now() - son < 450) return; son = performance.now(); const n = s.d.sira.shift(); s.d.atla.push(n); s.d.gec.push({ n, atla: true }) },
      don(_, __, s) { s.d.sira = s.d.atla; s.d.atla = []; s.d.gec = s.d.gec.filter(x => !x.atla) },
      geri(_, __, s) { const x = s.d.gec.pop(); if (!x) return; if (x.atla) s.d.atla = s.d.atla.filter(n => n !== x.n); else db.geriAl(x.g); s.d.sira.unshift(x.n); son = -1e9 },
    },
    sonra(el, s) { if (el._tus) return; el._tus = true; el.addEventListener("keydown", e => { if (e.metaKey || e.ctrlKey) return; const k = HATA_KODU[+e.key - 1]?.[0] || HATA_KODU.find(([k]) => k === e.key.toLocaleUpperCase("tr"))?.[0], b = k && $(`.dn-kod [data-v="${k}"]`, el); if (b) { e.preventDefault(); b.click() } }) },
    kapandi: () => birak.forEach(f => f()),
  });
  /** Öteki cihaz denemeyi değiştirdi: soruların yeni yeri bulunur, silinen soru sıradan düşer */
  function degisti(eid, e) {
    if (!s.acik || db.durum().hal !== "hazir") return; const d = s.d, simdi = L[d.sira[0]]; for (const x of L) if (x.eid === eid && !x.yok) tazele(x, e);
    const var_ = n => !L[n].yok; d.sira = d.sira.filter(var_); d.atla = d.atla.filter(var_); d.gec = d.gec.filter(g => var_(g.n));
    if (simdi?.yok) { son = performance.now(); if (d.sira.length || d.atla.length) bildir(d.sira.length ? "Soru silinmiş, sıradaki açıldı." : "Soru silinmiş."); else { s.kapat(); return bildir("Soru silinmiş.") } } s.ciz();
  }
}

/* ================= karşılaştırma tablosu ================= */
function karsilastirAc(tur, sid) {
  const br = tur === "BRANS", L = girilen(listeAl(D(), tur, sid)).reverse(), R = karsilastir(L, tur).map(r => { // sonucu yazılmamış ders 0 net sayılmaz
    if (r.toplam) return r; const netler = r.netler.map((x, i) => L[i].scores.some(s => s.ders === r.ders && yazili(s)) ? x : null), V = netler.filter(x => x != null), ort = V.reduce((a, x) => a + x, 0) / (V.length || 1); return { ...r, netler, ort, basari: r.soru ? ort / r.soru : null } }), Y = L.slice().reverse(), n = L.length, sonda = ekran.g < 700, oran = n >= 3, yuz = r => r.basari == null || r.basari < 0 || r.netler.filter(x => x != null).length < 3 ? "–" : `%${Math.round(r.basari * 100)}`, bas = html`<th scope="col">Ortalama</th>${oran ? html`<th scope="col">Başarı</th>` : ""}`; // 3 denemeden azda yüzde yok
  sayfaAc({ boy: "buyuk", baslik: "Karşılaştır", taslak: false, durum: {}, ciz: () => html`<p class="i2 dn-kt">En yeni solda.</p><div class="dn-tk" tabindex="0" role="region" aria-label="Net tablosu, yana kayar"><table class="tb"><thead><tr><th scope="col">Ders</th>${sonda ? "" : bas}${Y.map(e => html`<th scope="col"><b>${br ? (e.no ?? "–") : adi(e)}</b><br>${gecerliGun(e.date) ? tarihUzun(e.date) : "–"}</th>`)}${sonda ? bas : ""}</tr></thead>
    <tbody>${R.filter(r => r.netler.some(x => x != null)).map(r => { const o = html`<td class="o">${say2(r.ort)}</td>${oran ? html`<td class="o">${yuz(r)}</td>` : ""}`; return html`<tr class="${r.toplam ? "tp" : ""}"><th scope="row" ${dn(r.toplam ? "yok" : r.ders)}>${r.toplam ? "" : ham('<i class="rk"></i>')}${r.toplam ? "Toplam" : r.ders || "Ders yok"}</th>${sonda ? "" : o}${Y.map((_, i) => { const x = r.netler[n - 1 - i]; return html`<td>${x == null ? "–" : say2(x)}</td>` })}${sonda ? o : ""}</tr>` })}</tbody></table></div>` });
}

/* ================= branş serisi ================= */
const DERS_ADI = SABLON.TYT.map(x => x[0]);
/** seriDuzenle({id?}): ad, yayın, dersler, atlanan numaralar. Tanınmayan alanlar korunur. */
export function seriDuzenle({ id = "" } = {}) {
  const s0 = (cfg().series || []).find(s => s.id === id), bosP = () => ({ ders: "", soru: "" }), form = () => ({ label: s0.label || "", publisher: s0.publisher || "", parts: (s0.parts || []).map(p => ({ ...p, ders: p.ders || "", _ad: p.ders || "" })), fillGaps: !!s0.fillGaps });
  /** Formda değişen alanları serinin son haline işler. taban: formun açıldığı hal. Dersler tek tek: öteki cihazın eklediği ders kalır. */
  const isle = (s, d) => {
    const t = d.taban, deg = k => !t || d[k] !== t[k]; for (const k of ["label", "publisher"]) if (deg(k)) s[k] = d[k].trim(); if (deg("fillGaps")) s.fillGaps = d.fillGaps;
    const P = s.parts ||= [], B = t?.parts || [], R = d.parts.map(({ _ad, ...p }) => ({ p: { ...p, soru: +p.soru }, b: B.find(x => x._ad === _ad), kayit: P.find(x => (x.ders || "") === (_ad ?? p.ders)) })), cikan = B.filter(b => !R.some(r => r.b === b)).map(b => P.find(x => (x.ders || "") === b._ad)); let oldu = cikan.some(Boolean);
    for (const { p, b, kayit } of R) { const y = {}; if (!b || p.ders !== b.ders) y.ders = p.ders; if (!b || p.soru !== +b.soru) y.soru = p.soru; if (!Object.keys(y).length) continue; oldu = true; if (kayit) Object.assign(kayit, y); else P.push(p) }
    if (oldu) { s.parts = P.filter((p, i) => (!cikan.includes(p) || R.some(r => r.kayit === p)) && P.findIndex(x => x.ders === p.ders) === i); s.soru = s.parts.reduce((a, p) => a + (+p.soru || 0), 0) } return s;
  };
  const yaz = d => {
    const nid = id || (katla(d.label).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "seri") + "-" + kimlik(3), ad = d.label.trim();
    const g = db.guncelle("meta", "config", c => { const S = c.series ||= [], s = S.find(s => s.id === nid); if (s) isle(s, d); else S.push(isle(s0 ? structuredClone(s0) : { id: nid, label: "", publisher: "", soru: 0, parts: [], fillGaps: false }, d)) }, { taslak: { series: [], topics: {} }, etiket: `${ad} serisi` });
    yerel.koy("brans-seri", nid); if (location.hash.startsWith("#/denemeler")) git(adres("denemeler", "brans"), { yerine: true }); if (g) bildir(`${ad} serisi kaydedildi`, { geri: g });
  };
  const s = sayfaAc({ ad: "seri-" + (id || "yeni"), baslik: id ? "Seriyi düzenle" : "Seri ekle", durum: s0 ? { ...form(), taban: form() } : { label: "", publisher: "", parts: [bosP()], fillGaps: false },
    gecerli: d => !d.label.trim() ? "Ad yaz" : !d.parts.length || d.parts.some(p => !p.ders) ? "Ders seç" : d.parts.some(p => !(+p.soru > 0)) ? "Soru sayısını yaz" : new Set(d.parts.map(p => p.ders)).size < d.parts.length ? "Aynı ders iki kez yazılmış" : true,
    ciz: d => html`<label class="et">Ad<input class="alan" data-girdi="alan" data-ad="label" value="${d.label}" placeholder="Fizik" enterkeyhint="next"></label><label class="et">Yayın<input class="alan" data-girdi="alan" data-ad="publisher" value="${d.publisher}" enterkeyhint="done"></label>
      <fieldset class="dn-pr"><legend class="sh i2">Dersler ve soru sayısı</legend>${d.parts.map((p, i) => html`<div class="dn-p" data-k="p${i}"><select class="acilir" data-girdi="ders" data-i="${i}" aria-label="${i + 1}. ders"><option value="">Ders seç</option>${[...new Set([...DERS_ADI, p.ders].filter(Boolean))].map(x => html`<option ${x === p.ders ? ham("selected") : ""}>${x}</option>`)}</select><input class="alan num" inputmode="numeric" pattern="[0-9]*" maxlength="3" data-girdi="soru" data-i="${i}" value="${p.soru}" placeholder="–" aria-label="${p.ders || i + 1 + ". ders"} soru sayısı" enterkeyhint="done">${d.parts.length > 1 ? html`<button type="button" class="yuv" data-is="p-sil" data-i="${i}" aria-label="${p.ders || i + 1 + ". ders"} satırını kaldır">${simge("eksi")}</button>` : html`<i></i>`}</div>`)}</fieldset><button type="button" class="d" data-is="p-ekle">Ders ekle</button>
      <label class="dn-an"><span>Atlanan numaralar Full sayılsın</span><input type="checkbox" class="anahtar" data-girdi="bosluk" ${d.fillGaps ? ham("checked") : ""}></label>`,
    girdi: { alan: (v, el, _, s) => { s.d[el.dataset.ad] = v }, ders: (v, el, _, s) => { s.d.parts[+el.dataset.i].ders = v }, soru: (v, el, _, s) => { const x = v.replace(/\D/g, ""); if (x !== v) el.value = x; s.d.parts[+el.dataset.i].soru = x }, bosluk: (v, _, __, s) => { s.d.fillGaps = v } },
    isler: { "p-ekle": (_, __, s) => { s.d.parts.push(bosP()) }, "p-sil": (el, _, s) => { s.d.parts.splice(+el.dataset.i, 1) } },
    kaydet(d) { if (s0 && !(cfg().series || []).some(x => x.id === id)) { bildir("Bu seri silinmiş.", { eylem: ["Yeniden kaydet", () => { if (s.acik) { yaz(s.d); s.kapat() } }] }); return false } yaz(d) },
  });
}
