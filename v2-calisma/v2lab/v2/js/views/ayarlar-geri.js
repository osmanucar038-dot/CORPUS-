// Ayarlar › Yedekten geri yükle: dosyayı okur, eldekiyle karşılaştırır, özeti gösterir, tek adımda yazar. SAHİBİ: ayarlar mühendisi. CSS: css/ayarlar.css.
// Kural: eldeki hiçbir kayıt silinmez. Yedekte olup elde olmayan eklenir, farklı olan ancak seçilirse değişir. Tek "Geri al" hepsini geri alır.
// meta/config ve meta/v2 bütün olarak değil parça parça (konu durumu, seri, hatırlatma, sınav günü) karşılaştırılır; yarısı eski bir ayar yenisini ezmez.
// Hiç yazılmaz: süren oturum (sayac), erteleme, eski görünüm (skin, temaV), eldeki Uzay düzeni.
import { html, liste, bolmeli, simge, bildir, secSor, sayfaAc } from "../ui.js";
import { db, cfg, bugun } from "../ortak.js";
import { esit, esitVeri, klon } from "../birles.js";
import { gunOku } from "../store.js";
import { tarihUzun, sayi2, sure, denemeNet, gunSoru, seri } from "../core.js";

/* ================= okuma ================= */
const nesne = x => x !== null && typeof x === "object" && !Array.isArray(x), gunMu = g => /^20\d\d-\d\d-\d\d$/.test(g || "") && !isNaN(Date.parse(g + "T12:00:00")), metinMi = x => x == null || typeof x === "string";
/** Alan yoksa olur (kayıtlar dağınıktır); varsa nesnelerden oluşan liste olmalı, yoksa ekranlar çizilemez */
const nesneListesi = (d, ...K) => K.every(k => d[k] == null || (Array.isArray(d[k]) && d[k].every(nesne)));
const SAGLAM = {
  exams: d => nesneListesi(d, "scores", "mistakes") && metinMi(d.date) && metinMi(d.name) && metinMi(d.series) && (d.mistakes || []).every(m => m.testler == null || (Array.isArray(m.testler) && m.testler.every(nesne))),
  log: (d, id) => gunMu(id) && nesneListesi(d, "items") && (d.lines == null || (Array.isArray(d.lines) && d.lines.every(x => typeof x === "string"))),
  plan: (d, id) => gunMu(id) && nesneListesi(d, "blocks"), seans: (d, id) => gunMu(id) && nesneListesi(d, "list"), defter: d => nesneListesi(d, "reviews") && metinMi(d.next) && metinMi(d.created), meta: () => true,
};
class DosyaHatasi extends Error { }
/** Dosya metni → {tarih, D:[{coll,id,data}], atla}. Uymuyorsa kısa Türkçe ileti atar. */
export function yedekOku(metin) {
  let J; try { J = JSON.parse(metin) } catch { throw new DosyaHatasi("Dosya bozuk ya da yarım inmiş.") }
  if (!nesne(J) || !Array.isArray(J.docs) || (J.uygulama != null && J.uygulama !== "CORPUS")) throw new DosyaHatasi("Bu dosya CORPUS yedeği değil.");
  if (J.surum > 1) throw new DosyaHatasi("Yedek daha yeni bir sürümden. Uygulamayı kapatıp aç, yeniden dene.");
  const M = new Map(); for (const x of J.docs) if (nesne(x) && Object.hasOwn(SAGLAM, x.coll) && typeof x.id === "string" && x.id && nesne(x.data) && SAGLAM[x.coll](x.data, x.id)) M.set(x.coll + "/" + x.id, { coll: x.coll, id: x.id, data: x.data });
  if (!M.size) throw new DosyaHatasi(J.docs.length ? "Dosyadaki kayıtlar okunamadı." : "Yedekte kayıt yok.");
  return { tarih: isNaN(Date.parse(J.tarih)) ? null : new Date(J.tarih), D: [...M.values()], atla: Math.max(J.docs.length, +J.kayitSayisi || 0) - M.size };
}

/* ================= karşılaştırma ================= */
const TUR = [["exams", "Deneme"], ["log", "Ajanda günü"], ["defter", "Defter sorusu"], ["plan", "Plan"], ["seans", "Oturum günü"], ["konu", "Konu durumu"], ["ayar", "Seri ve ayar"]], HEP = new Set(["exams", "log", "defter"]);
/** Depodaki okuma tamamlamalarıyla aynı hal: boş liste ile olmayan liste fark sayılmaz */
const sade = (c, id, d) => { const y = {}; for (const k in d) { const v = d[k]; if (v != null && !(typeof v === "object" && !Object.keys(v).length)) y[k] = v } return c === "log" || c === "plan" ? { ...y, date: id } : c === "exams" || c === "defter" ? { ...y, id } : y };
/** Denemenin günü; gün olarak okunamıyorsa yazıldığı hali ("Aralık sonu"), hiç yoksa "" */
const denemeGunu = d => gunOku(d.date) || String(d.date ?? "").trim();
/** Eldeki deneme, yazıyla girilmiş tarihiyle: görünümde o tarih boştur */
const eldeki = (c, id) => { const e = db.al(c, id), t = e && c === "exams" && db.hamTarih(id); return t ? { ...e, date: t } : e };
/** Eski yedekler yazılı tarihi boş taşır. Depo onu zaten korur, bu yüzden boş hali fark sayılmaz. */
const ayniMi = (c, id, y, e) => { if (c !== "exams") return esitVeri(sade(c, id, y), sade(c, id, e)); const b = denemeGunu(e), a = denemeGunu(y) || (gunOku(b) ? "" : b); return esitVeri(sade(c, id, { ...y, date: a }), sade(c, id, { ...e, date: b })) };
const bosMu = v => v == null || v === "" || (typeof v === "object" && !Object.keys(v).length);
const PARCA = {
  topics: (v, e) => nesne(v) ? Object.keys(v).map(k => ({ tur: "konu", oz: k, ad: k.split("|").filter(Boolean).join(" · "), y: nesne(v[k]) ? v[k] : null, e: e?.[k] })) : [],
  series: (v, e) => Array.isArray(v) ? v.map(s => ({ tur: "ayar", oz: s?.id, ad: `${s?.label || s?.id} serisi`, y: nesne(s) && typeof s.id === "string" && s.id && nesneListesi(s, "parts") ? s : null, e: (e || []).find(x => x?.id === s?.id) })) : [],
  reminders: (v, e) => Array.isArray(v) ? v.map(h => ({ tur: "ayar", oz: h?.at + "|" + h?.text, ad: `Hatırlatma: ${h?.text}`, y: nesne(h) && typeof h.text === "string" && metinMi(h.at) ? h : null, e: (e || []).find(x => x?.at === h?.at && x?.text === h?.text) })) : [],
  pending: (v, e) => Array.isArray(v) ? v.map(h => ({ tur: "ayar", oz: h?.added + "|" + h?.text, ad: `Bekleyen deneme: ${h?.text}`, y: nesne(h) && typeof h.text === "string" ? h : null, e: (e || []).find(x => x?.added === h?.added && x?.text === h?.text) })) : [],
  sinav: (v, e) => nesne(v) ? ["TYT", "AYT"].filter(k => v[k]).map(k => ({ tur: "ayar", oz: k, ad: `${k} günü`, y: gunMu(v[k]) ? v[k] : null, e: e?.[k] })) : [],
};
const AYAR_ADI = { fetihStart: "Fetih başlangıcı", odak: "Öne alınan konular" }, ATLA = new Set(["updatedAt", "updatedBy", "skin", "temaV", "sayac", "ertele", "harita"]);
/** Yedekteki her kayıt için {k, tur, ad, y: yedekteki, e: eldeki, hal:"yeni"|"ayni"|"farkli", …nereye yazılacağı} */
export function karsilastir({ D, atla }) {
  const B = new Map(), ek = { uzay: "", harita: null }, koy = (k, u) => { if (u.y == null) return void atla++; B.set(k, { k, ...u, hal: bosMu(u.e) ? "yeni" : u.ayni ?? esit(u.y, u.e) ? "ayni" : "farkli" }) };
  for (const { coll, id, data } of D) {
    const e = eldeki(coll, id);
    if (coll !== "meta") { koy(coll + "/" + id, { tur: coll, coll, id, y: data, e, ayni: !!e && ayniMi(coll, id, data, e) }); continue }
    if (id === "space") { if (e) ek.uzay = esitVeri(sade("meta", id, data), sade("meta", id, e)) ? "" : "farkli"; else koy("meta/space", { tur: "ayar", coll, id, ad: "Uzay düzeni", y: data }); continue }
    if (id !== "config" && id !== "v2") { koy("meta/" + id, { tur: "ayar", coll, id, ad: `Ayar: ${id}`, y: data, e, ayni: !!e && esitVeri(data, e) }); continue }
    if (id === "v2" && nesne(data.harita) && bosMu(e?.harita)) ek.harita = data.harita;
    for (const [a, v] of Object.entries(data)) {
      if (ATLA.has(a) || bosMu(v)) continue;
      if (Object.hasOwn(PARCA, a)) for (const u of PARCA[a](v, e?.[a])) koy(`${id}/${a}/${u.oz}`, { ...u, id, alan: a, ayni: a === "topics" && !!u.e && esit([u.y?.s || "", u.y?.n || ""], [u.e.s || "", u.e.n || ""]) || esit(u.y, u.e) });
      else koy(`${id}/${a}`, { tur: "ayar", id, alan: a, ad: AYAR_ADI[a] || `Diğer ayar: ${a}`, y: v, e: e?.[a] });
    }
  }
  const sira = u => TUR.findIndex(x => x[0] === u.tur), gun = u => (u.tur === "exams" ? gunOku(u.y.date) : u.y.date) || u.y.created || (gunMu(u.id) ? u.id : ""), L = [...B.values()].sort((a, b) => sira(a) - sira(b) || (gun(b) > gun(a) ? 1 : gun(b) < gun(a) ? -1 : 0));
  return { L, yeni: L.filter(u => u.hal === "yeni"), farkli: L.filter(u => u.hal === "farkli"), atla, ...ek };
}

/* ================= yazma ================= */
const DAMGASIZ = d => { const { updatedAt, updatedBy, ...x } = klon(d); return x };
/** Seçilen kayıtları tek adımda yazar → geri alma kimliği | null */
export function yedekYaz(S, harita) {
  return db.toplu("Yedek geri yüklendi", tx => {
    for (const u of S) if (u.coll) tx.yaz(u.coll, u.id, u.coll === "log" || u.coll === "plan" ? { ...DAMGASIZ(u.y), date: u.id } : u.coll === "exams" || u.coll === "defter" ? { ...DAMGASIZ(u.y), id: u.id } : DAMGASIZ(u.y));
    for (const id of ["config", "v2"]) {
      const P = S.filter(u => !u.coll && u.id === id), yer = id === "v2" && harita && S.some(u => u.coll === "exams"); if (!P.length && !yer) continue;
      tx.guncelle("meta", id, c => {
        for (const { alan, oz, y, e } of P) {
          if (alan === "topics" || alan === "sinav") c[alan] = { ...c[alan], [oz]: klon(y) };
          else if (Object.hasOwn(PARCA, alan)) { const L = c[alan] ||= [], i = e == null ? -1 : L.findIndex(x => esit(x, e)); if (i < 0) L.push(klon(y)); else L[i] = klon(y) } // sıra değişmez: eski sürüm hatırlatmayı sırasıyla bulur
          else c[alan] = klon(y);
        }
        if (yer && bosMu(c.harita)) c.harita = klon(harita); // altıgenler eski yerine gelsin
        return c;
      }, { taslak: {} });
    }
  });
}

/* ================= ekran ================= */
const iki = n => String(n).padStart(2, "0"), gunYaz = g => gunMu(g) ? tarihUzun(g) + (g.slice(0, 4) === bugun().slice(0, 4) ? "" : " " + g.slice(0, 4)) : "";
const anYaz = t => { const z = new Date(t); return isNaN(z) ? "" : `${gunYaz(`${z.getFullYear()}-${iki(z.getMonth() + 1)}-${iki(z.getDate())}`)} ${iki(z.getHours())}.${iki(z.getMinutes())}`.replaceAll(" ", "\u00a0") };
const say = (L, f) => (L || []).filter(f).length, varsa = (n, s) => `${n || 0} ${s}`;
const denemeAdi = (e, c) => e.kind === "BRANS" ? [seri(c, e.series)?.label || e.series || "Branş", e.name || (e.no ? e.no + ". Deneme" : "")].filter(Boolean).join(" ") : [e.kind, e.name || "Adsız deneme"].filter(Boolean).join(" ");
const AD = {
  exams: (u, c) => denemeAdi(u.y, c), log: u => gunYaz(u.id), plan: u => `${gunYaz(u.id)} planı`, seans: u => `${gunYaz(u.id)} oturumları`,
  defter: ({ y }) => [[y.sinav, y.ders].filter(Boolean).join(" "), y.konu || y.grup || y.unite, y.soruNo && y.soruNo + ". soru"].filter(Boolean).join(", ") || "Konusu yok",
};
const dkYaz = m => m < 60 ? `${m} dk` : sure(m);
const birimAdi = (u, c) => u.ad || AD[u.tur](u, c);
/** Kaydı anlatan kısa sözler, en önemlisi önde. Farklı kayıtta yalnız ayrılanlar gösterilir. */
const OZET = {
  exams: e => [gunYaz(gunOku(e.date)) || denemeGunu(e) || "Tarih yok", (e.scores || []).length ? sayi2(denemeNet({ scores: e.scores })) + " net" : "Net yok", varsa((e.mistakes || []).length, "yanlış ve boş"), varsa(say(e.mistakes, m => m.hk), "kodlu"), varsa(say(e.mistakes, m => (m.testler || []).length), "test"), varsa(say(e.mistakes, m => m.defter), "defterde"), e.name || "Adsız", e.note ? "Notlu" : "Not yok"],
  log: g => [varsa(gunSoru(g), "soru"), g.min ? dkYaz(g.min) : "Süre yok", varsa((g.lines || []).length, "satır"), g.enerji ? `Enerji ${g.enerji}` : "Enerji yok", g.note ? "Notlu" : "Not yok"],
  defter: q => [varsa((q.reviews || []).length, "tekrar"), q.done ? "Bitti" : q.next ? `Sıradaki ${gunYaz(q.next)}` : "Sırası yok", q.konu || q.grup || "Konusu yok", q.hk ? "Kodlu" : "Kod yok", q.cozum ? "Çözümlü" : "Çözüm yok", q.not ? "Notlu" : "Not yok"],
  plan: p => [varsa((p.blocks || []).length, "ders"), varsa(say(p.blocks, b => b.done), "bitti"), (p.blocks || []).map(b => b.ders).filter(Boolean).join(", "), p.ifthen || "Niyet yok"],
  seans: s => [varsa((s.list || []).length, "oturum"), dkYaz((s.list || []).reduce((a, x) => a + (+x.dk || 0), 0))],
  konu: t => [t.s || "Durum yok", t.n || "Not yok"],
  ayar: (v, u) => u.alan === "sinav" ? [gunYaz(v)] : u.alan === "series" ? [varsa((v.parts || []).reduce((a, p) => a + (+p.soru || 0), 0) || +v.soru, "soru"), v.label || v.id, v.publisher || "Yayın yok", v.fillGaps ? "Aradakiler Full" : "Aradakiler boş"] : u.alan === "reminders" ? [v.at ? anYaz(v.at) : "", v.done ? "Bitti" : "Bekliyor"] : Array.isArray(v) ? [varsa(v.length, "kayıt")] : gunMu(v) ? [gunYaz(v)] : typeof v === "object" ? [] : [String(v)],
};
const ozet = (u, v) => OZET[u.tur](v, u), damga = v => typeof v === "object" && v.updatedAt ? anYaz(v.updatedAt) : "";
function farkSozu(u) { const a = ozet(u, u.e), b = ozet(u, u.y), I = a.map((x, i) => i).filter(i => a[i] !== b[i]).slice(0, 3), yaz = (L, v) => [I.map(i => L[i]).filter(Boolean).join(", ") || "İçeriği farklı", damga(v)].filter(Boolean).join(" · "); return [yaz(a, u.e), yaz(b, u.y)] }

const ILK = 5, kutu = ac => html`<i class="ay-ku${ac ? " on" : ""}">${ac ? simge("tik") : ""}</i>`;
const dahaSatiri = (L, d, ad) => L.length > ILK ? html`<li data-k="hepsi"><button type="button" class="st st-h" data-is="ac" data-v="${ad}"><span class="st-o"><b>${d.acik[ad] ? "Daha az göster" : "Tümünü göster"}</b></span>${d.acik[ad] ? "" : html`<span class="st-s num"><small>${L.length}</small></span>`}</button></li>` : "";

function ozetAc(Y, dosya) {
  let A = karsilastir(Y); const isVar = A.yeni.length + A.farkli.length > 0, secilen = d => [...A.yeni.filter(u => !d.cik[u.k]), ...A.farkli.filter(u => d.al[u.k])];
  const yeniSatir = (d, c) => u => { const ad = birimAdi(u, c), ac = !d.cik[u.k], alt = ozet(u, u.y).filter(Boolean).slice(0, 2).join(" · "); return html`<li data-k="y:${u.k}"><button type="button" class="st" role="checkbox" aria-checked="${String(ac)}" data-is="ekle-sec" data-id="${u.k}" aria-label="${ad}, ${alt}">${kutu(ac)}<span class="st-o"><b>${ad}</b><small>${alt}</small></span></button></li>` };
  const secim = (k, v, ad) => bolmeli({ is: "farkli-sec", secenekler: [["e:" + k, "Eldeki"], ["y:" + k, "Yedekteki"]], secili: v && v + ":" + k, etiket: ad, sinif: "ay-se" });
  const farkSatir = (d, c) => u => { const ad = birimAdi(u, c), [e, y] = farkSozu(u); return html`<li data-k="f:${u.k}"><div class="st ay-fr"><span class="st-o"><b>${ad}</b><small>Eldeki: ${e}</small><small>Yedekteki: ${y}</small></span>${secim(u.k, d.al[u.k] ? "y" : "e", `${ad}: hangisi kalsın`)}</div></li>` };
  sayfaAc({
    ad: "yedek-geri", taslak: false, baslik: "Yedek", durum: { cik: {}, al: {}, acik: {} }, dolu: () => false,
    ciz: d => {
      const c = cfg(), nA = A.farkli.filter(u => d.al[u.k]).length, nE = A.yeni.filter(u => !d.cik[u.k]).length;
      return html`<p class="i2" data-k="ust">${Y.tarih ? `${anYaz(Y.tarih)} yedeği` : dosya}</p>
        <ul class="gl ay-oz" data-k="oz">${TUR.map(([t, ad]) => { const L = A.L.filter(u => u.tur === t), y = L.filter(u => u.hal === "yeni").length, f = L.filter(u => u.hal === "farkli").length; return L.length || HEP.has(t) ? html`<li data-k="${t}"><div class="st"><span class="st-o"><b>${ad}</b><small>${!L.length ? "Yedekte yok" : y || f ? [y && `${y} yeni`, f && `${f} farklı`].filter(Boolean).join(" · ") : "Hepsi zaten var"}</small></span><span class="st-s num"><b>${L.length}</b></span></div></li>` : "" })}</ul>
        <p class="ay-not" data-k="not">${isVar ? "Yeni kayıtlar eklenir. Eldeki hiçbir kayıt silinmez." : "Yedekteki her kayıt zaten var."} Fotoğraflar yedekte yok.${A.uzay ? " Uzay düzeni farklı, eldeki kalır." : ""}${A.atla ? ` ${A.atla} kayıt okunamadı, atlanır.` : ""}</p>
        ${A.farkli.length ? html`<h2 class="gb" data-k="fb">Farklı kayıtlar <span class="num">${A.farkli.length}</span></h2><p class="ay-not ay-us" data-k="fn">Seçmezsen eldeki kalır.</p><ul class="gl" data-k="fl">${A.farkli.length > 1 ? html`<li data-k="hep"><div class="st ay-fr ay-fh"><span class="st-o"><b>Hepsi</b></span>${secim("", nA === 0 ? "e" : nA === A.farkli.length ? "y" : "", "Farklı kayıtların hepsi: hangisi kalsın")}</div></li>` : ""}${(d.acik.f ? A.farkli : A.farkli.slice(0, ILK)).map(farkSatir(d, c))}${dahaSatiri(A.farkli, d, "f")}</ul>` : ""}
        ${A.yeni.length ? html`<h2 class="gb" data-k="yb">Yeni kayıtlar <span class="num">${A.yeni.length}</span></h2><ul class="gl" data-k="yl">${A.yeni.length > 1 ? html`<li data-k="hep"><button type="button" class="st" role="checkbox" aria-checked="${nE === A.yeni.length ? "true" : nE ? "mixed" : "false"}" data-is="ekle-hepsi" aria-label="Yeni kayıtların hepsi">${nE && nE < A.yeni.length ? html`<i class="ay-ku on">${simge("eksi")}</i>` : kutu(!!nE)}<span class="st-o"><b>Hepsi</b></span><span class="st-s num"><small>${nE} / ${A.yeni.length}</small></span></button></li>` : ""}${(d.acik.y ? A.yeni : A.yeni.slice(0, ILK)).map(yeniSatir(d, c))}${dahaSatiri(A.yeni, d, "y")}</ul>` : ""}`;
    },
    isler: {
      ac: (el, _, s) => { s.d.acik[el.dataset.v] = !s.d.acik[el.dataset.v] },
      "ekle-sec": (el, _, s) => { const k = el.dataset.id; if (s.d.cik[k]) delete s.d.cik[k]; else s.d.cik[k] = 1 },
      "ekle-hepsi": (el, _, s) => { s.d.cik = Object.keys(s.d.cik).length ? {} : Object.fromEntries(A.yeni.map(u => [u.k, 1])) },
      "farkli-sec": (el, _, s) => { const v = el.dataset.v, al = v[0] === "y", k = v.slice(2); if (!k) s.d.al = al ? Object.fromEntries(A.farkli.map(u => [u.k, 1])) : {}; else if (al) s.d.al[k] = 1; else delete s.d.al[k] },
    },
    ...(isVar ? {
      kaydetAdi: "Yükle", gecerli: d => secilen(d).length ? true : "Eklenecek ya da değişecek kayıt seçilmedi.",
      kaydet: (d, s) => {
        // Sayfa açıkken başka cihazdan kayıt gelmiş olabilir: görülmeyen bir hal ezilmez
        const S = secilen(d), N = karsilastir(Y), H = new Map(N.L.map(u => [u.k, u]));
        if (S.some(u => { const n = H.get(u.k); return !n || n.hal !== u.hal || (n.hal === "farkli" && !esit(n.e, u.e)) })) { A = N; const V = new Set(A.L.map(u => u.k + u.hal)); for (const k in d.al) if (!V.has(k + "farkli")) delete d.al[k]; for (const k in d.cik) if (!V.has(k + "yeni")) delete d.cik[k]; s.ciz(); bildir("Kayıtlar değişti. Özete yeniden bak."); return false }
        let g; try { g = yedekYaz(S, A.harita) } catch (e) { console.error(e); bildir("Geri yüklenemedi. Eldeki kayıtlar aynı."); return false }
        if (g) bildir(`Yedekten ${S.length} kayıt yüklendi`, { geri: g }); else bildir("Hiçbir kayıt değişmedi");
      },
    } : {}),
  });
}

/** Seçilen dosyayı okur ve özeti açar. sec: "Başka dosya seç" deyince seçiciyi yeniden açar. */
export async function yedektenAc(dosya, sec) {
  let Y; try {
    if (dosya.size > 200e6) throw new DosyaHatasi("Bu dosya CORPUS yedeği değil."); let m; try { m = await dosya.text() } catch { throw new DosyaHatasi("Dosya okunamadı. Önce Dosyalar'da aç, sonra yeniden dene.") }
    Y = yedekOku(m); ozetAc(Y, dosya.name);
  } catch (e) {
    if (!(e instanceof DosyaHatasi)) console.error(e);
    if (await secSor({ uyari: true, baslik: "Yedek açılmadı", metin: `${e instanceof DosyaHatasi ? e.message : "Dosya okunamadı."} Kayıtların aynı kaldı.`, secenekler: [{ id: "yeni", ad: "Başka dosya seç" }] })) sec();
  }
}
