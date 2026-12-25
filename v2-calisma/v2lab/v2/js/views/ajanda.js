// Ajanda — "Bu hafta ne yaptım?" Hafta grafiği, seçili gün, haftalar. Yol: #/ajanda/<YYYY-AA-GG>. CSS: css/ajanda.css. Saf satır işleri: ajanda-satir.js.
// SAHİBİ: ajanda mühendisi. Dışa açılan: gunYaz({gun}).
import { html, ham, simge, dn, satir, liste, bos, bolmeli, bildir, paylas, sayfaAc, menuAc, geriOgesi, tumuSatiri, aralikYaz, azHareket } from "../ui.js";
import { db, log, bugun, exams, planlar, seans, veri, adres, ekran, git, sakla, yerel, calismaGunu } from "../ortak.js";
import { haftaBasi, gunEkle, gunAdi, haftaOzeti, haftaMetni, haftalar, sure, tarihUzun, binlik, gunSoru, denemeGunleri, denemeNet, sayi2, planGetir, enerjiVer, ENERJI } from "../core.js";
import { toplamSureMi } from "../ajanda-metin.js";
import { ajandaSatiri } from "../oturum.js";
import * as S from "./ajanda-satir.js";

const GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"], gunUzun = g => GUN[new Date(g + "T12:00:00").getDay()];
const gunMu = g => /^20\d\d-\d\d-\d\d$/.test(g || "") && gunEkle(g, 0) === g;
const yilli = g => g.slice(0, 4) === bugun().slice(0, 4) ? tarihUzun(g) : `${tarihUzun(g)} ${g.slice(0, 4)}`;
/** 45 → "45 dk", 90 → "1 sa 30 dk"; süre satır sonunda bölünmez */
const dkYaz = m => sure(m).replace(/^0 sa ?(?=\d)/, "").replace(/ /g, "\u00a0"), sesli = t => t.replace(/\ssa\b/g, " saat").replace(/\sdk\b/g, " dakika");
const kayitOf = g => db.al("log", g);
/* Bozuk tarihli, sayısı metin olan kayıtlar da okunur. Toplam süre yazılmamışsa satırlardaki dakikalar sayılır (satirdan:true); kayda yazılmaz. */
const suresi = g => { if (g.min != null) return { min: +g.min || 0 }; const dk = S.yaziliMi(g) ? S.satirDk(g) : 0; return dk ? { min: dk, satirdan: true } : { min: null } };
const temiz = sakla(L => L.filter(g => gunMu(g.date)).map(g => ({ ...g, ...suresi(g), items: g.items.map(i => ({ ...i, raw: S.ogeYazisi(i), soru: +i.soru || 0, brans: +i.brans || 0, dk: +i.dk || 0, sure: +i.sure || 0 })).filter(i => i.raw) })));
const harita = sakla(L => new Map(L.map(g => [g.date, g]))), haftaListe = sakla(L => haftalar(L).reverse());
const denemeler = sakla((E, L) => { const M = new Map(); for (const e of E) if (e.kind !== "BRANS" && gunMu(e.date)) M.set(e.date, [...(M.get(e.date) || []), e]); const T = new Map(); for (const g of denemeGunleri(E, L)) { const k = [...new Set([...(M.get(g) || []).map(e => e.kind), ...(M.has(g) ? [] : (harita(L).get(g)?.items || []).filter(i => i.tur === "deneme").map(i => i.s))])]; T.set(g, { E: M.get(g) || [], ad: k.join(" ") || "TYT" }) } return T });
/** "Süre yazılmadı" · "Derslerde 1 sa 30 dk" · "7 sa" */
const bosGun = k => !!k.off && !k.min && !k.items?.length && !+gunSoru(k); // iş yazılmışsa gün boş değildir; kayıttaki işaret kalır
const sureSozu = k => bosGun(k) ? "Boş gün" : k.min == null ? "Süre yazılmadı" : (k.satirdan ? "Derslerde " : "") + dkYaz(k.min);
const gunler = () => temiz(log()), denemeAdi = d => d.ad.split(" ").join(" ve ") + " denemesi";

/** Adreste gün yoksa açılan gün. Gece 04.00'e kadar Bugün hangi günü gösteriyorsa o. */
const acilis = calismaGunu;
const yolu = g => g === acilis() ? "#/ajanda" : adres("ajanda", g);

/* ================= hafta grafiği ================= */
const KUME = [["Matematik", "mat"], ["Geometri", "geo"], ["Fizik", "fiz"], ["Kimya", "kim"], ["Biyoloji", "biy"], ["Türkçe", "tur"], ["Sosyal", "sos"], ["Branş", "yok"], ["Deneme", "yok"], ["Diğer", "yok"]];
/** Branş kümesinin rengi: içindeki derslerin paylarına göre. Ders yazılmamışsa gri */
const bransBoya = K => S.payRengi(K.flatMap(k => (k?.items || []).filter(i => S.kume(i) === "Branş").flatMap(S.bransPay)));
/** Günün soruları renk renk; "143 soru" satırı varsa toplam ona uyar */
function dagit(k) {
  const T = Object.fromEntries(KUME.map(([a]) => [a, 0])); if (!k) return T; let t = 0; for (const i of k.items) { const v = i.soru + i.brans; T[S.kume(i)] = (T[S.kume(i)] || 0) + v; t += v }
  const top = +gunSoru(k) || 0; if (top > t) T["Diğer"] += top - t; else if (top < t) for (const a in T) T[a] *= top / t; return T;
}
const SORU_ADIM = [20, 50, 100, 150, 200, 250, 300, 400, 500, 750, 1000, 2000, 5000], SAAT_ADIM = [1, 2, 3, 4, 5, 6, 8, 10, 12].map(x => x * 60);
/** Eksenin yarısı. Alışılmış yüksek gün de hesaba girer: haftalar arasında geçince çubuklar aynı ölçekte kalır. */
const olcek = sakla((L, tur) => { const V = L.map(g => tur === "soru" ? +gunSoru(g) || 0 : g.min || 0).filter(Boolean).sort((a, b) => a - b); return V.length ? V[Math.floor((V.length - 1) * .9)] : 0 });
const eksenYarisi = (enCok, tur) => { const A = tur === "soru" ? SORU_ADIM : SAAT_ADIM; return A.find(a => a * 2 >= enCok) || Math.ceil(enCok / 2) };

function grafik(ws, gun, tur) {
  const H = harita(gunler()), D = denemeler(exams(), gunler()), G = Array.from({ length: 7 }, (_, i) => gunEkle(ws, i)), deger = k => !k ? 0 : tur === "soru" ? +gunSoru(k) || 0 : k.min || 0;
  const yari = eksenYarisi(Math.max(olcek(gunler(), tur), ...G.map(g => deger(H.get(g)))), tur), ust = yari * 2, birim = v => tur === "soru" ? binlik(v) : v / 60 + " sa";
  return html`<div class="aj-g" data-k="grafik" role="group" aria-label="${aralikYaz(ws, gunEkle(ws, 6))}, günlere göre ${tur === "soru" ? "soru" : "süre"}"><div class="aj-iz" aria-hidden="true">${[ust, yari, 0].map(v => html`<i style="top:${(1 - v / ust) * 100}%"><span class="num">${v ? birim(v) : "0"}</span></i>`)}</div>
    <div class="aj-s">${G.map(g => {
      const k = H.get(g), T = dagit(k), ileri = g > bugun() && !S.yaziliMi(k), d = D.get(g), P = tur === "soru" ? KUME.map(([a, r]) => [a, r, T[a]]).filter(x => x[2] > 0) : [["", "yok", deger(k)]].filter(x => x[2] > 0);
      const oku = S.yaziliMi(k) ? [`${binlik(+gunSoru(k) || 0)} soru`, sesli(sureSozu(k)).replace(/^[BSD]/, x => x.toLowerCase())].join(", ") : ileri ? "daha gelmedi" : "yazılmadı";
      return html`<button type="button" data-k="${g}" data-is="gun" data-id="${g}" class="${g === bugun() ? "bugun" : ""}" aria-pressed="${String(g === gun)}" ${ileri ? "disabled" : ""} aria-label="${gunUzun(g)} ${tarihUzun(g)}, ${oku}${d ? ", " + denemeAdi(d) : ""}"><span class="aj-c">${P.map(([a, r, v]) => html`<i data-k="${a || "t"}" ${dn(r)} style="height:${(v / ust * 100).toFixed(2)}%;${a === "Branş" ? bransBoya([k]) : ""}"></i>`)}</span><span class="aj-a"><b>${gunAdi(g)}</b><span class="num">${+g.slice(8)}</span><small>${d ? d.ad : ""}</small></span></button>`;
    })}</div></div>`;
}
/** Renklerin adı ve haftalık sayısı */
function aciklama(ws) { const H = harita(gunler()), T = {}, G = Array.from({ length: 7 }, (_, i) => H.get(gunEkle(ws, i))); for (const k of G) { const t = dagit(k); for (const a in t) T[a] = (T[a] || 0) + t[a] } const L = KUME.filter(([a]) => Math.round(T[a]) > 0).sort((a, b) => T[b[0]] - T[a[0]]); return L.length ? html`<ul class="aj-l" data-k="aciklama" aria-label="Haftanın soruları">${L.map(([a, r]) => html`<li data-k="${a}" ${dn(r)}><i class="rk" style="${a === "Branş" ? bransBoya(G) : ""}"></i>${a} <b class="num">${binlik(Math.round(T[a]))}</b></li>`)}</ul>` : "" }

/* ================= sayılar ================= */
function cumle(ws) {
  const H = haftaOzeti(gunler(), ws), G = gunler().filter(g => g.date >= ws && g.date <= H.we && g.min && !g.off), O = haftaOzeti(gunler(), gunEkle(ws, -7)), bitti = H.we < bugun();
  // Süresi hiç yazılmamış gün (bugün dahil) ortalamaya girmez
  const ort = G.length > 1 ? `${G.length < 7 ? `Çalışılan ${G.length} günde` : "Günde"} ortalama ${dkYaz(Math.round(G.reduce((a, g) => a + g.min, 0) / G.length))}.` : "", f = H.mi - O.mi;
  // Eksik yazılmış haftayla kıyas yapılmaz: fark çalışmadan değil, yazılmayan günden gelirdi
  const yeter = w => S.yaziliGun(gunler(), w).sureli >= S.KIYAS_GUN, fark = bitti && O.mi && H.mi && yeter(ws) && yeter(O.ws) && Math.abs(f) >= 10 ? ` Önceki haftadan ${dkYaz(Math.abs(f))} ${f > 0 ? "fazla" : "az"}.` : "";
  const ana = !H.mi && !H.so ? (gunler().some(g => g.date >= ws && g.date <= H.we && S.yaziliMi(g)) ? "Çalışma yazılmadı." : bitti ? "Bu hafta yazılmadı." : "Bu hafta henüz yazılmadı.") : [H.mi ? dkYaz(H.mi) : "", H.so ? binlik(H.so) + " soru" : ""].filter(Boolean).join(", ") + ".";
  return html`<div class="aj-z" data-k="cumle"><p class="t3 num">${ana}</p>${ort || fark ? html`<p class="i2 sh num">${ort}${fark}</p>` : ""}</div>`;
}
const okuma = (gun, k) => { const d = denemeler(exams(), gunler()).get(gun), s = +(k ? gunSoru(k) : 0) || 0; return [gunUzun(gun), S.yaziliMi(k) ? sureSozu(k) : "", s ? binlik(s) + " soru" : "", d ? denemeAdi(d) : ""].filter(Boolean).map(x => x.replace(/ /g, "\u00a0")).join("\u00a0· ") };

/* ================= gün ================= */
const isSatiri = x => satir({ k: x.k, ders: x.ders, on: x.boya ? html`<i class="rk" data-d="yok" style="${x.boya}"></i>` : x.ders ? undefined : ham('<i class="rk" data-d="yok"></i>'), ad: x.ad, alt: x.alt, son: x.son || undefined });
function gunIci(gun) {
  const k = harita(gunler()).get(gun), yazili = S.yaziliMi(k), D = (denemeler(exams(), gunler()).get(gun)?.E || []), { L, artan: A } = S.oturumEkle(yazili ? S.gunSatirlari(k) : [], seans().find(x => x.date === gun || x.id === gun)?.list || [], o => ajandaSatiri(o, { dk: +o.dk, soru: +o.soru || 0 })), en = +k?.enerji || 0, not = String(k?.note || "").split(" · ").filter(x => !(k?.off && /^offday$/i.test(x))).join(" · "), // "Boş gün" başlıkta yazıyor
    icte = x => yazili && x.satirsiz, artan = A.filter(x => !icte(x)); L.push(...A.filter(icte)); // Deneme gibi yalnız süre yazan oturum günün işidir
  const E = D.map(e => satir({ k: "e" + e.id, git: adres("denemeler", e.kind.toLowerCase(), e.id), ad: `${e.kind} ${e.name || "Adsız"}`, alt: e.publisher || "", ...(S.sonucVar(e) ? { son: sayi2(denemeNet(e)).replace("-", "−"), sonAlt: "net" } : { son: "–", etiket: `${e.kind} ${e.name || "Adsız"}, sonuç yazılmadı` }) }));
  return html`${yazili || D.length ? "" : bos(gun === bugun() ? "Bugün yazılmadı." : "Yazılmadı.", "Günü yaz", "gun-yaz", { gun })}
    ${E.length || L.length ? liste([...E, ...L.map(isSatiri)], "aj-gun") : yazili && !not && !bosGun(k) && !artan.length ? html`<p class="aj-n" data-k="yok">Ders yazılmadı.</p>` : ""}
    ${not ? html`<p class="aj-n" data-k="not">${not}</p>` : ""}
    ${!yazili && D.length ? html`<button type="button" class="d aj-yz" data-k="yz" data-is="gun-yaz" data-gun="${gun}">Günü yaz</button>` : ""}
    ${artan.length ? html`<h3 class="gb" data-k="ot-b">Oturumlar</h3><ul class="gl" data-k="ot">${artan.map(isSatiri)}</ul>` : ""}
    ${yazili || en || gun <= bugun() ? html`<h3 class="gb" data-k="en-b">Enerji<span>${en ? ENERJI[en] : "1 düşük, 5 iyi"}</span></h3><div class="enerji" data-k="en" role="group" aria-label="Enerji">${[1, 2, 3, 4, 5].map(i => html`<button type="button" class="num" data-is="enerji" data-id="${gun}" data-v="${i}" aria-pressed="${String(en === i)}" aria-label="${i}, ${ENERJI[i]}">${i}</button>`)}</div>` : ""}
    ${yazili ? html`<button type="button" class="d sil tam aj-sil" data-k="sil" data-is="gun-sil" data-id="${gun}">Günü sil</button>` : ""}`;
}
const duzenle = (gun, k) => S.yaziliMi(k) ? html`<button type="button" class="d" data-is="gun-yaz" data-gun="${gun}">Düzenle</button>` : "";

/* ================= ekran ================= */
let hepsi = false; const mod = () => yerel.al("ajanda-grafik", "soru");
const ilkHafta = () => haftaListe(gunler()).at(-1)?.ws || haftaBasi(bugun()), sonHafta = () => { const a = haftaBasi(bugun()), b = haftaListe(gunler())[0]?.ws || a; return b > a ? b : a };
/** Haftaya geçince: yazılmış son gün, yoksa ilk gün */
const haftaGunu = ws => { const L = gunler().filter(g => g.date >= ws && g.date <= gunEkle(ws, 6)).map(g => g.date); return ws === haftaBasi(acilis()) ? acilis() : ws === haftaBasi(bugun()) ? bugun() : L.at(-1) || ws };
const gez = (gun, ws) => { const geri = ws > ilkHafta(), ileri = ws < sonHafta(); return html`<div class="aj-gez" data-k="gez"><button type="button" data-is="hafta" data-id="-7" aria-label="Önceki hafta" ${geri ? "" : "disabled"}>${simge("geri")}</button><span class="num">${aralikYaz(ws, gunEkle(ws, 6))}</span><button type="button" data-is="hafta" data-id="7" aria-label="Sonraki hafta" ${ileri ? "" : "disabled"}>${simge("ileri")}</button></div><button type="button" class="yuv dolu" data-k="menu" data-is="menu" data-id="${ws}" aria-label="Diğer" aria-haspopup="menu">${simge("nokta3")}</button>` };
let simdiki = "", sonHaftaBasi = "", basaDon = false;

export default {
  ciz([g]) {
    const gun = simdiki = gunMu(g) ? g : acilis(), ws = haftaBasi(gun), k = harita(gunler()).get(gun), tur = mod(), W = haftaListe(gunler()), bosAjanda = !gunler().some(S.yaziliMi) && !g;
    if (bosAjanda) return { baslik: "Ajanda", alt: "", ana: bos("Bugün yazılmadı.", "Günü yaz", "gun-yaz"), yan: null };
    const say = 6, A = hepsi ? W : W.slice(0, say), genis = ekran.genis; if (sonHaftaBasi && ws !== sonHaftaBasi) basaDon = true; sonHaftaBasi = ws;
    const hafta = html`${cumle(ws)}${bolmeli({ is: "tur", secili: tur, etiket: "Grafik", secenekler: [["soru", "Soru"], ["sure", "Süre"]], sinif: "aj-seg" })}${grafik(ws, gun, tur)}${tur === "soru" ? aciklama(ws) : ""}`;
    const haftaL = W.length > 1 ? html`<h2 class="gb" data-k="ha-b">Haftalar</h2><ul class="gl aj-ha" data-k="ha">${A.map(w => satir({ k: w.ws, git: adres("ajanda", haftaGunu(w.ws)), ad: aralikYaz(w.ws, w.we) + (w.ws.slice(0, 4) === bugun().slice(0, 4) || w.we.slice(0, 4) === bugun().slice(0, 4) ? "" : " " + w.ws.slice(0, 4)), alt: binlik(w.so) + " soru", son: w.mi ? dkYaz(w.mi) : "–", secili: w.ws === ws }))}${W.length > say ? tumuSatiri({ is: "hepsi", n: W.length, acik: hepsi }) : ""}</ul>` : "";
    return {
      baslik: "Ajanda", arac: gez(gun, ws), secili: !!g, geri: "#/ajanda", duzen: "esit", dar: "alt",
      ana: html`${hafta}${genis ? "" : html`<section class="aj-alt" data-k="gun"><div class="aj-gb"><div><h2>${yilli(gun)}</h2><p class="i2 num">${okuma(gun, k)}</p></div>${duzenle(gun, k)}</div>${gunIci(gun)}</section>`}${haftaL}`,
      yan: genis ? { baslik: yilli(gun), alt: okuma(gun, k), arac: duzenle(gun, k), ic: gunIci(gun) } : null,
    };
  },
  kapat() { sonHaftaBasi = ""; basaDon = false },
  isler: {
    gun(el) { git(adres("ajanda", el.dataset.id), { yerine: true }) },
    hafta(el) { kaydir(+el.dataset.id) },
    tur(el) { yerel.koy("ajanda-grafik", el.dataset.v) },
    hepsi() { hepsi = !hepsi },
    menu(el) {
      const ws = el.dataset.id, n = S.yaziliGun(gunler(), ws).sureli; // özetin ortalaması hep 7'ye bölünür; eksik haftada kaç gün olduğu görünsün
      menuAc(el, [{ ad: "Haftalık özet" + (n && n < 7 ? `, ${n} gün yazılı` : ""), simge: "paylas", is: () => paylas("Haftalık özet", haftaMetni(haftaOzeti(gunler(), ws))) }, { ad: "Koç raporu", simge: "paylas", is: () => paylas("Koç raporu", S.kocRaporu({ ...veri(), log: gunler() }, ws, bugun())) },
        geriOgesi()]);
    },
    enerji(el, ev) { const gun = el.dataset.id, v = +el.dataset.v, kaldir = +kayitOf(gun)?.enerji === v; if (kaldir && ev.timeStamp - enAn < 400) return; enAn = ev.timeStamp; enerjiYaz(gun, kaldir ? null : v) } /* çift dokunuş seçileni silmez */,
    "gun-sil"(el) { const gun = el.dataset.id, g = db.sil("log", gun, { etiket: `${tarihUzun(gun)} silindi` }); if (g) bildir(`${tarihUzun(gun)} silindi`, { geri: g }) },
  },
  sonra(ana) {
    // Listeden başka hafta seçilince grafik görünür olsun
    if (basaDon) { basaDon = false; if (ana.scrollTop > 40) ana.scrollTo({ top: 0, behavior: azHareket() ? "auto" : "smooth" }) }
    if (ana._aj) return; ana._aj = true; let x0 = null, y0 = 0; // kabuk #ana'yı bütün ekranlarda ortak kullanır; grafik yoksa bu dinleyiciler bir şey yapmaz
    ana.addEventListener("pointerdown", e => { x0 = e.target.closest?.(".aj-g") ? e.clientX : null; y0 = e.clientY });
    ana.addEventListener("pointerup", e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) { const yut = z => { z.stopPropagation(); z.preventDefault() }; addEventListener("click", yut, { capture: true, once: true }); setTimeout(() => removeEventListener("click", yut, true), 60); kaydir(dx > 0 ? -7 : 7) } });
    ana.addEventListener("pointercancel", () => { x0 = null });
    ana.addEventListener("keydown", e => { const b = e.target.closest?.(".aj-s button"); if (!b || !/^Arrow(Left|Right)$/.test(e.key)) return; const y = e.key === "ArrowLeft" ? b.previousElementSibling : b.nextElementSibling; if (y && !y.disabled) { e.preventDefault(); y.focus(); y.click() } });
  },
};
/** Haftalar arasında geçer; aynı gün adında kalır, bugünden ileri gitmez */
function kaydir(n) {
  const ws = gunEkle(haftaBasi(simdiki), n); if (ws < ilkHafta() || ws > sonHafta()) return; const g = gunEkle(simdiki, n);
  git(yolu(ws === haftaBasi(bugun()) && g > bugun() ? bugun() : g), { yerine: true });
}
let enAn = -1e9;
/** v null ise yalnız enerji kalkar; belge ancak içinde başka hiçbir veri yoksa silinir */
function enerjiYaz(gun, v) {
  const etiket = "Enerji"; if (v != null) return db.yaz("log", gun, enerjiVer(kayitOf(gun), gun, v), { etiket });
  if (S.yalnizEnerji(kayitOf(gun))) return db.sil("log", gun, { etiket }); db.guncelle("log", gun, k => { const { enerji, ...y } = k; return y }, { etiket });
}

/* ================= günü yaz =================
   d = {gun, mod:"dersler"|"metin", R:[{k, t, a|null, yeni?}], top:{sa,dk,ek,ham,yeni?}, metin, ilk:{gun: açılırkenki kayıt|null}, diger:{gun:[satır]}, no, adim}
   Doğruluk kaynağı: mod "dersler" iken R + top, "metin" iken metin. İkisi de aynı satırlara iner. */
const sira = (d, L, yeni = false) => L.map(t => ({ k: "r" + d.no++, t, a: S.satirCoz(t), ...(yeni ? { yeni } : {}) }));
const dolu = r => r.a ? !(r.yeni && S.alanBos(r.a)) : !!r.t.trim();
function kur(d, satirlar, tasinan = []) { d.R = sira(d, satirlar.filter(s => !toplamSureMi(s))); d.top = S.toplamCoz(satirlar.filter(toplamSureMi).at(-1)); izle(d); d.R.push(...tasinan); topIzle(d); d.metin = metneCevir(d) }
/* Toplam süre satırların toplamıysa öyle kalır: satır eklenince, dakikası değişince o da değişir. Elle yazılmış başka bir toplama dokunulmaz, yalnız önerilir. */
/** Satırlardaki dakikalar + satırı olmayan oturumların (Deneme) dakikası */
const satirToplami = (d, g) => S.satirDk(g) + Object.values(d.ilk[d.gun]?.oturum || {}).reduce((a, o) => a + (o && !o.satir ? +o.dk || 0 : 0), 0);
const dersGunu = d => S.gunYap(d.gun, derslerdenSatir(d), null);
function izle(d) { const t = S.toplamDk(d.top); d.izle = !!t && t === satirToplami(d, dersGunu(d)) }
function topIzle(d) { if (!d.izle) return; const v = satirToplami(d, dersGunu(d)); if (v !== (S.toplamDk(d.top) || 0)) topKoy(d, v) }
function topKoy(d, v) { const E = S.toplamCoz(asil(d, d.gun).filter(toplamSureMi).at(-1)); d.top = S.toplamDk(E) === v ? E : { ...d.top, sa: v ? String(Math.floor(v / 60)) : "", dk: v ? String(v % 60) : "", ham: "" } }
/** Satırlar yazılı toplamı geçiyorsa önerilecek dakika, yoksa 0 */
const toplamOneri = (d, g, top) => { const v = satirToplami(d, g); return S.satirDk(g) && v > (top || 0) ? v : 0 }, onerDugme = v => v ? html`<button type="button" class="oner" data-is="toplam-oner" data-v="${v}">${dkYaz(v)} yaz</button>` : "";
const derslerdenSatir = d => { const t = S.toplamYaz(d.top); return [...d.R.filter(dolu).map(r => r.t.trim()), ...(t ? [t] : [])] };
const metneCevir = d => derslerdenSatir(d).join("\n");
/** Kaydedilecek satırlar. Metinde: gün başlığı düşer, serbest yazılmış yeni satır tanınan biçime çevrilir */
const satirlarOf = d => { if (d.mod !== "metin") return S.yenileriCevir(derslerdenSatir(d), asil(d, d.gun)); const o = oku(d); return o.cok ? S.satirlaraBol(d.metin) : o.gunler[0]?.gun.lines || [] };
const asil = (d, gun) => S.kayitSatirlari(d.ilk[gun]);
function ilkAl(d, gun) { if (!(gun in d.ilk)) d.ilk[gun] = kayitOf(gun) || null; return d.ilk[gun] }
// Bir çizimde birkaç kez sorulur; metin değişmedikçe bir kez okunur
const okuS = sakla((metin, gun, b, ilk) => S.metniOku(metin, gun, b, g => g in ilk ? ilk[g] : kayitOf(g))), oku = d => okuS(d.metin, d.gun, bugun(), d.ilk, log());
/** Metinden derslere: kayıtta olmayan satırlar "yeni" sayılır, tarih değişirse onlar taşınır */
function derslereGec(d) { const L = satirlarOf(d), E = [...asil(d, d.gun)]; const R = L.filter(s => !toplamSureMi(s)).map(t => { const i = E.indexOf(t); if (i >= 0) E.splice(i, 1); return sira(d, [t], i < 0)[0] }); d.R = R; const t = L.filter(toplamSureMi).at(-1); if (t !== S.toplamYaz(d.top)) d.top = { ...S.toplamCoz(t), yeni: true }; d.mod = "dersler"; izle(d) }
/** Başka güne geçer: bu sayfada eklenen satırlar gelir, o günün kendi satırları orada kalır. T: o günün yarım kalmış taslağı, varsa üstüne eklenir. */
function gunDegis(d, gun, T = null) {
  if (d.mod === "metin" && oku(d).cok) { d.gun = gun; ilkAl(d, gun); return }
  const metinde = d.mod === "metin"; if (metinde) derslereGec(d);
  const tasi = d.R.filter(r => r.yeni && dolu(r)), kalan = d.R.filter(r => !r.yeni).map(r => r.t.trim()).filter(Boolean), top = d.top, eskiTop = asil(d, d.gun).filter(toplamSureMi).at(-1) || "", E = asil(d, d.gun).filter(s => !toplamSureMi(s));
  if (S.ayniMi(kalan, E)) delete d.diger[d.gun]; else d.diger[d.gun] = [...kalan, ...(eskiTop ? [eskiTop] : [])];
  if (T) { if (T.mod === "metin") derslereGec(T); d.ilk = { ...T.ilk, ...d.ilk, [gun]: T.ilk[gun] ?? null }; d.diger = { ...T.diger, ...d.diger }; d.gun = gun; d.R = [...T.R.map(r => ({ ...r, k: "r" + d.no++ })), ...tasi]; d.top = T.top; izle(d); topIzle(d) }
  else { d.gun = gun; ilkAl(d, gun); kur(d, d.diger[gun] || asil(d, gun), tasi) }
  delete d.diger[gun]; if (top.yeni && S.toplamDk(top) != null && S.toplamDk(d.top) == null) { d.top = top; izle(d) }
  d.metin = metneCevir(d); if (metinde) d.mod = "metin";
}
const degisti = d => !!Object.keys(d.diger).length || !S.ayniMi(satirlarOf(d), asil(d, d.gun));

/* Taslak hep yazıldığı günün anahtarında durur (gun-yaz-<gün>); gün değişince anahtar da değişir. */
const ON = "gun-yaz-", KAYIT = "corpus2-", yeniDurum = gun => { const d = { gun, mod: "dersler", R: [], top: S.toplamCoz(""), metin: "", ilk: {}, diger: {}, no: 1, adim: 1 }; ilkAl(d, gun); kur(d, asil(d, gun)); if (yerel.al("ajanda-yaz") === "metin") d.mod = "metin"; return d };
/** Bu cihazda yarım kalmış günler, yeniden eskiye: [{ad, T}]. Sonradan aynen yazılmış olan sayılmaz. */
function taslaklar() {
  const L = []; let A = []; try { A = Object.keys(localStorage).filter(k => k.startsWith(KAYIT + "taslak-" + ON)) } catch { }
  for (const a of A) try { const ad = a.slice((KAYIT + "taslak-").length), T = yerel.al("taslak-" + ad); if (gunMu(T.gun) && degisti(T) && (Object.keys(T.diger).length || !S.ayniMi(satirlarOf(T), S.kayitSatirlari(kayitOf(T.gun))))) L.push({ ad, T }) } catch { }
  return L.sort((a, b) => b.T.gun.localeCompare(a.T.gun));
}
const cokMu = d => d.mod === "metin" && oku(d).cok;
/** Yarım kalan taslağı bu sayfada açar; açık olanın taslağı yerinde kalır */
function taslakAc(s, B) { s.def.ad = B.ad; s.d = B.T; s.d.adim = 1; s.def.durum = yeniDurum(B.T.gun); bildir("Taslak geri geldi", { eylem: ["Baştan başla", () => { s.d = structuredClone(s.def.durum); s.ciz() }] }) }
/** Gün seçilince: o günün yarım kalan taslağı varsa o gelir */
function gunSec(s, gun) {
  const d = s.d; if (gun === d.gun || !gunMu(gun)) return; const B = taslaklar().find(x => x.T.gun === gun && x.ad !== s.def.ad);
  if (B && !degisti(d)) return taslakAc(s, B);
  if (cokMu(d) || (B && cokMu(B.T))) return gunDegis(d, gun); // çok günlü metin birleşmez; öteki taslak kendi yerinde durur
  gunDegis(d, gun, B?.T); for (const ad of [s.def.ad, B?.ad]) if (ad) yerel.koy("taslak-" + ad, null); s.def.ad = ON + gun; s.def.durum = yeniDurum(gun);
}

/** Kaydedilecek günler: [{gun, veri, ilk}] */
function kayitlar(d, zorla = false) {
  if (d.mod === "metin") { const o = oku(d); if (o.cok) return o.gunler.filter(x => !x.ayni).map(({ gun: g }) => { const { date } = g, e = date in d.ilk ? d.ilk[date] : null, y = S.gunYap(date, g.lines, kayitOf(date)); if (g.off) y.off = true; return { gun: date, veri: y, ilk: e } }) }
  const bir = (gun, L) => { const e = d.ilk[gun]; return { gun, veri: S.gunYap(gun, L, e), ilk: e || S.bosKayit(gun) } };
  return [...(!zorla && S.ayniMi(satirlarOf(d), asil(d, d.gun)) ? [] : [bir(d.gun, satirlarOf(d))]), ...Object.entries(d.diger).map(([g, L]) => bir(g, L))];
}
const COK = 24 * 60;
function gecerli(d) {
  if (d.mod === "metin") { const o = oku(d), u = o.uyarilar.find(x => x.neden === "gecersiz-tarih"); if (u) return `“${u.satir.replace(/\s*:$/, "")}” diye bir gün yok. Satırı düzelt.`; const f = o.gunler.find(x => x.gun.min > COK); if (f) return `${tarihUzun(f.gun.date)}: toplam süre 24 saati geçiyor.`; const g = o.gunler.find(x => x.gun.date > bugun() && !x.eski); if (g) return `${yilli(g.gun.date)} daha gelmedi.` }
  else if ((S.toplamDk(d.top) || 0) > COK) return "Toplam süre en çok 24 saat.";
  if (!satirlarOf(d).length && !Object.keys(d.diger).length) return asil(d, d.gun).length ? "Satır yok. Günü silmek için geri dön." : d.mod === "metin" ? "Satırları yaz ya da yapıştır." : "Bir ders ya da toplam süre yaz.";
  return kayitlar(d).length > 0;
}

let odakla = "", cipHepsi = false;
/** Ders düğmeleri: o gün Bitti denip henüz yazılmamış dersler önde */
const cipler = d => S.bitenlerOnde(S.cipListesi(gunler(), bugun()), planGetir(planlar(), d.gun, bugun())?.blocks, asil(d, d.gun), ders => ajandaSatiri({ ders, tur: ders === "Defter tekrarı" ? "defter" : ders === "Deneme analizi" ? "analiz" : "soru" }, { dk: 1 }));
const alan = (r, ad, birim, etiket) => html`<label class="aj-f"><input class="num" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="next" maxlength="${ad === "soru" ? 4 : ad === "dk" ? 3 : 2}" data-girdi="alan" data-k="${r.k + ad}" data-id="${r.k}" data-ad="${ad}" value="${r.a[ad]}" aria-label="${r.a.ad} ${etiket || birim}"><span aria-hidden="true">${birim}</span></label>`;
const silD = r => html`<button type="button" class="yuv" data-is="satir-sil" data-id="${r.k}" aria-label="${r.a?.ad || r.t || "Satır"}, satırı sil">${simge("kapat")}</button>`;
function satirCiz(r) {
  if (!r.a) return html`<li class="aj-r" data-k="${r.k}"><input class="aj-ham" type="text" autocomplete="off" enterkeyhint="done" data-girdi="ham" data-id="${r.k}" value="${r.t}" aria-label="Satır">${silD(r)}</li>`;
  const a = r.a, br = a.tip === "brans", ek = S.sozle(a.par) || (a.tip === "soru" && a.yer === "arti" && +a.soru ? "video süresi" : "");
  return html`<li class="aj-r" data-k="${r.k}" ${dn(S.KAYNAK[a.ders] || a.ders || S.bransDersi(r.t) || "yok")}><i class="rk" style="${S.payRengi(S.bransPay({ raw: r.t }))}"></i><div class="aj-o"><span class="aj-ad"><b>${a.ad}${br ? " branş" : ""}</b>${ek ? html`<small>${ek}</small>` : ""}</span><span class="aj-fs">${a.tip === "soru" || (br && a.soru) ? alan(r, "soru", "soru") : ""}${br ? alan(r, "brans", a.soru ? "branş" : "soru", "branş sorusu") : ""}${br && a.yanlis != null ? alan(r, "yanlis", "yanlış") : ""}${br ? "" : alan(r, "dk", "dk", "dakika")}</span></div>${silD(r)}</li>`;
}
function derslerCiz(d) {
  const { C, on } = cipler(d), ilk = Math.max(6, Math.min(8, C.filter(c => c.n).length), on + 3), G = dersGunu(d), so = +gunSoru(G) || 0;
  return html`<div data-k="dersler"><div class="cips sar aj-cip" role="group" aria-label="Ders ekle">${(cipHepsi ? C : C.slice(0, ilk)).map(c => html`<button type="button" class="cip" data-k="c${c.k}" data-is="cip" data-id="${c.k}" aria-label="${c.etiket} ekle" ${dn(S.KAYNAK[c.ders] || c.ders || S.bransDersi(`Branş (${c.par || ""})`) || "yok")}><i class="rk" style="${c.par ? S.payRengi(S.bransPay({ raw: `Branş (${c.par})` })) : ""}"></i>${c.etiket}</button>`)}<button type="button" class="cip" data-k="c-bos" data-is="bos-gun">Boş gün</button><button type="button" class="cip" data-k="c-daha" data-is="cip-hepsi" aria-expanded="${String(cipHepsi)}">${cipHepsi ? "Daha az" : "Diğer"}${simge(cipHepsi ? "yukari" : "asagi")}</button></div>
    ${d.R.length ? html`<ul class="gl aj-rl" data-k="satirlar">${d.R.map(satirCiz)}</ul>` : ""}
    <div class="aj-top" data-k="toplam"><span class="aj-top-e"><b>Toplam süre</b>${so ? html`<small class="num">${binlik(so)} soru</small>` : ""}</span><span class="aj-fs">${[["sa", "sa", "saat"], ["dk", "dk", "dakika"]].map(([ad, b, e]) => html`<label class="aj-f"><input class="num" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="${ad === "sa" ? "next" : "done"}" maxlength="${ad === "sa" ? 2 : 3}" data-girdi="toplam" data-ad="${ad}" value="${d.top[ad]}" aria-label="Toplam ${e}"><span aria-hidden="true">${b}</span></label>`)}</span>${onerDugme(toplamOneri(d, G, S.toplamDk(d.top)))}</div></div>`;
}
function metinCiz(d) {
  const o = oku(d), n = o.gunler.length, g = o.gunler[0]?.gun, L = S.satirlaraBol(d.metin), say = Math.max(5, L.length + 1), tek = L.length && !o.cok ? g : null, O = tek ? S.gunSatirlari(tek) : [];
  const ozet = !L.length ? "Her satır bir iş. Birden çok gün için üstüne gününü yaz: 20 Aralık" : o.cok ? (n ? `${n} gün okundu.` : "") : g ? [`${g.items.length} iş`, `${binlik(+gunSoru(g) || 0)} soru`, bosGun(g) ? "boş gün" : g.min != null ? dkYaz(g.min) : S.satirDk(g) ? `derslerde ${dkYaz(S.satirDk(g))}` : "toplam süre yok"].join(", ") : "";
  return html`<div data-k="metin"><div class="aj-oz"><p class="aj-ozet num">${ozet}</p>${tek ? onerDugme(toplamOneri(d, tek, tek.min)) : ""}</div><textarea class="alan uzun" data-girdi="metin" rows="${Math.min(say, 60)}" autocomplete="off" autocapitalize="sentences" spellcheck="false" aria-label="Günün satırları" placeholder="${"45 Ayt Fizik\n25 Paragraf (17dk 2Y)\nTyt Kim + 7 (1Y)\nKoçluk + 30dk\n7 Saat 30 Dakika"}">${d.metin}</textarea>${O.length || tek?.note ? html`<h3 class="gb" data-k="ok-b">Böyle kaydedilir</h3>${O.length ? liste(O.map(isSatiri), "aj-gun") : ""}${tek.note ? html`<p class="aj-n">${tek.note}</p>` : ""}` : ""}</div>`;
}
const sureYaz = g => { const { min } = suresi(g); return min == null ? "" : dkYaz(min) };
function onizleme(d) {
  const o = oku(d), Y = o.gunler.filter(x => !x.ayni), ay = o.gunler.length - Y.length, tek = o.uyarilar.filter(u => u.neden === "tekrar-gun"), sat = g => [bosGun(g) ? "Boş gün" : "", g.items.length ? `${g.items.length} iş` : "", +gunSoru(g) ? `${binlik(+gunSoru(g))} soru` : "", g.note].filter(Boolean).join(", ");
  return html`<div data-k="onizleme"><ul class="gl">${Y.map(({ gun: g, eski }) => satir({ k: g.date, ad: `${yilli(g.date)} ${gunUzun(g.date)}`, alt: sat(g), ek: eski ? html`<small class="aj-us">Üstüne yazılır. Eski kayıt: ${sureYaz(eski) || "süre yok"}, ${binlik(+gunSoru(eski) || 0)} soru</small>` : "", son: sureYaz(g) || "–" }))}</ul>${ay ? html`<p class="bos-s">${ay} gün zaten aynı.</p>` : ""}${tek.length ? html`<p class="bos-s">${tek.map(u => u.satir.replace(/\s*:$/, "")).join(", ")} birden çok kez geçiyor. Satırlar birleşti.</p>` : ""}</div>`;
}
const iki = cokMu;

/** Sayfa açıkken (ya da taslak beklerken) kaydı başka cihazda silinmiş gün: sessizce geri gelmez, önce söylenir */
const silinmisMi = x => S.yaziliMi(x.ilk) && !S.yaziliMi(kayitOf(x.gun));
const silinmis = s => bildir("Bu günün kaydı silinmiş.", { eylem: ["Yeniden kaydet", () => { if (!s.acik || typeof gecerli(s.d) === "string") return; yazdir(s.d, true); s.kapat() }] });
function yazdir(d, zorla = false) {
  const K = kayitlar(d, zorla); if (!K.length) return; const ad = K.length === 1 ? `${tarihUzun(K[0].gun)} kaydedildi` : `${K.length} gün kaydedildi`;
  const g = db.toplu(ad, tx => K.forEach(x => { const s = kayitOf(x.gun), yeniden = silinmisMi(x); tx.yaz("log", x.gun, yeniden && s?.enerji != null ? { ...x.veri, enerji: s.enerji } : x.veri, x.ilk && !yeniden ? { ilk: x.ilk } : {}) })), son = K.map(x => x.gun).sort().at(-1);
  if (location.hash.startsWith("#/ajanda")) git(yolu(son), { yerine: true }); setTimeout(() => bildir(ad, { geri: g }), 0);
}

/** Günü yaz ya da düzenle. gun verilmezse bugün; gece 00.00–04.00 arası dün. */
export function gunYaz({ gun = "" } = {}) {
  const gece = new Date().getHours() < 4, secili = gunMu(gun) ? gun : gece ? gunEkle(bugun(), -1) : bugun(), duzen = gunMu(gun) && S.yaziliMi(kayitOf(gun));
  const durum = yeniDurum(secili); let yarim = duzen ? [] : taslaklar();
  const yarimCiz = s => { const L = yarim.filter(x => x.ad !== s.def.ad && x.T.gun !== s.d.gun).slice(0, 3); return L.map(({ ad, T }) => html`<div class="aj-yr" data-k="y${ad}"><span>${T.gun === bugun() ? "Bugünden yarım kalan var" : T.gun === gunEkle(bugun(), -1) ? "Dünden yarım kalan var" : `${yilli(T.gun)} yarım kaldı`}</span><button type="button" class="d kucuk" data-is="yarim" data-id="${ad}">Devam et</button></div>`) };
  cipHepsi = false; odakla = "";
  const bul = (d, el) => d.R.find(r => r.k === el.dataset.id), rakam = (el, v) => { const t = v.replace(/\D/g, ""); if (t !== v) el.value = t; return t };
  const birak = db.dinle("log/" + secili, k => { if (s.acik && !k && db.durum().hal === "hazir" && s.d.gun === secili && S.yaziliMi(s.d.ilk[secili])) silinmis(s) });
  const s = sayfaAc({
    ad: ON + secili, durum, kapandi: () => birak(), dolu: degisti, gecerli,
    baslik: d => d.adim === 2 ? `${oku(d).gunler.length} gün okundu` : duzen ? yilli(d.gun) : "Günü yaz",
    kaydetAdi: d => d.adim === 1 && iki(d) ? "İleri" : "Kaydet", geri: d => d.adim === 2, geriGit: d => { d.adim = 1 },
    ciz: (d, s) => d.adim === 2 ? onizleme(d) : html`<div class="aj-y">${bolmeli({ is: "mod", secili: d.mod, etiket: "Yazma biçimi", secenekler: [["dersler", "Dersler"], ["metin", "Metin"]], sinif: "tam" })}${duzen ? "" : html`<div class="aj-t2" data-k="tarih"><div class="seg" role="group" aria-label="Gün">${[[gunEkle(bugun(), -1), "Dün"], [bugun(), "Bugün"]].map(([v, ad]) => html`<button type="button" data-is="gun-sec" data-v="${v}" aria-pressed="${String(d.gun === v)}">${ad}</button>`)}</div><input class="alan aj-d" type="date" data-girdi="tarih" value="${d.gun}" max="${bugun()}" aria-label="Tarih"></div>${yarimCiz(s)}`}${d.mod === "metin" ? metinCiz(d) : derslerCiz(d)}</div>`,
    isler: {
      mod(el, e, s) { const d = s.d, v = el.dataset.v; if (v === d.mod) return; if (v === "metin") { d.metin = metneCevir(d); d.mod = v } else { if (oku(d).cok) return bildir("Metinde birden çok gün var. Dersler tek gün içindir."); derslereGec(d) } yerel.koy("ajanda-yaz", v) },
      "gun-sec"(el, e, s) { gunSec(s, el.dataset.v); yarim = taslaklar() },
      yarim(el, e, s) { yarim = taslaklar(); const B = yarim.find(x => x.ad === el.dataset.id); if (B) taslakAc(s, B) },
      cip(el, e, s) { const d = s.d, c = cipler(d).C.find(x => x.k === el.dataset.id); if (!c) return; const v = d.R.find(r => r.a && r.yeni && S.alanBos(r.a) && r.a.ad === c.ad && r.a.tip === c.tip && (r.a.par || "") === (c.par || "")); let r = v; if (!r) { const a = S.yeniAlan(c); r = { k: "r" + d.no++, t: S.satirYaz(a), a, yeni: true }; d.R.push(r) } odakla = r.k },
      "bos-gun"(el, e, s) { const d = s.d; if (!d.R.some(r => /offday/i.test(r.t))) d.R.push({ k: "r" + d.no++, t: "Offday", a: null, yeni: true }) },
      "cip-hepsi"() { cipHepsi = !cipHepsi },
      "satir-sil"(el, e, s) { const d = s.d, i = d.R.findIndex(r => r.k === el.dataset.id); if (i < 0) return; const [r] = d.R.splice(i, 1); topIzle(d); if (dolu(r)) setTimeout(() => bildir(`${r.a?.ad || "Satır"} silindi`, { geri: () => { s.d.R.splice(Math.min(i, s.d.R.length), 0, r); topIzle(s.d) } }), 0) },
      "toplam-oner"(el, e, s) { const v = +el.dataset.v, d = s.d; if (d.mod === "metin") { const L = S.satirlaraBol(d.metin), top = x => toplamSureMi(S.satirCevir(x)), e = L.filter(top).at(-1); d.metin = [...L.filter(x => !top(x)), S.toplamYaz({ ...S.toplamCoz(e), sa: Math.floor(v / 60), dk: v % 60, ham: "" })].join("\n"); return } topKoy(d, v); d.top = { ...d.top, yeni: true }; izle(d) },
    },
    girdi: {
      alan(v, el, e, s) { const r = bul(s.d, el); if (!r?.a) return; r.a = S.alanYaz(r.a, el.dataset.ad, rakam(el, v)); r.t = S.satirYaz(r.a); topIzle(s.d) },
      ham(v, el, e, s) { const r = bul(s.d, el); if (r) { r.t = v; topIzle(s.d) } },
      toplam(v, el, e, s) { s.d.top = { ...s.d.top, [el.dataset.ad]: rakam(el, v), ham: "", yeni: true }; s.d.izle = false },
      tarih(v, el, e, s) { gunSec(s, v); yarim = taslaklar() }, // metin alanı: sonra() içinde
    },
    kaydet(d, s) {
      if (d.adim === 1 && iki(d)) { d.adim = 2; return false }
      if (kayitlar(d).some(silinmisMi)) { silinmis(s); return false } return yazdir(d);
    },
    sonra(el, s) {
      if (!el._aj) {
        el._aj = true;
        el.addEventListener("keydown", e => { if (e.key !== "Enter" || e.target.nodeName !== "INPUT" || e.isComposing) return; e.preventDefault(); const A = [...el.querySelectorAll(".aj-r input,.aj-top input")], y = A[A.indexOf(e.target) + 1]; if (e.metaKey || e.ctrlKey) return; if (y) { y.focus(); y.select?.() } else e.target.blur() });
        el.addEventListener("keydown", e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); el.querySelector('[data-is="_kaydet"]')?.click() } });
        // Uzun yapıştırmada tarayıcı satır satır "input" yollayabilir: metin hemen alınır, sayfa hepsi bitince bir kez çizilir
        let bekle = 0; el.addEventListener("input", e => { if (e.target.dataset?.girdi !== "metin") return; s.d.metin = e.target.value; bekle ||= setTimeout(() => { bekle = 0; s.ciz() }, 0) });
        // Çok satırlı metin nereye yapıştırılırsa Metin yüzüne geçer
        el.addEventListener("paste", e => { const t = e.clipboardData?.getData("text") || "", d = s.d; if (d.mod !== "dersler" || d.adim !== 1 || S.satirlaraBol(t).length < 2) return; e.preventDefault(); const once = metneCevir(d); d.metin = (once ? once + "\n" : "") + t; d.mod = "metin"; document.activeElement?.blur(); s.ciz() });
      }
      // Metin alanı içeriği kadar uzar; kayan tek yer sayfanın gövdesidir
      const ta = el.querySelector("textarea[data-girdi=metin]"); if (ta) { const g = el.querySelector(".sy-ic"), y = g.scrollTop; ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px"; g.scrollTop = y }
      if (odakla) { const x = el.querySelector(`[data-id="${odakla}"][data-girdi]`); odakla = ""; if (x) { x.focus({ preventScroll: true }); x.closest("li").scrollIntoView({ block: "nearest" }) } }
    },
  });
  return s;
}
