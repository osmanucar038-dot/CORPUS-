// Ayarlar — tek soru: "Bir şeyi nereden değiştiririm?" SAHİBİ: ayarlar mühendisi. CSS: css/ayarlar.css.
// #/ayarlar           sınav günleri, branş serileri, eşitleme, yedek al ve geri yükle (ayarlar-geri.js), eski sürüm, hesap
// #/ayarlar/seriler   branş serileri: sırala, ekle, düzenle (form denemeler.js'te), denemesi yoksa sil
// Yazdığı yerler: meta/v2.sinav ve meta/config.series; geri yüklemede yedekteki her kayıt. E-posta yalnız gösterilir, hiçbir dosyaya yazılmaz.
import { html, ham, satir, liste, bos, simge, dn, bildir, secSor, duyur } from "../ui.js";
import { db, exams, cfg, v2, bugun, git, yenile, yerel, sakla } from "../ortak.js";
import { tarihUzun, gunEkle } from "../core.js";

const SERILER = "#/ayarlar/seriler", GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const iki = n => String(n).padStart(2, "0"), gunMu = g => /^20\d\d-\d\d-\d\d$/.test(g || "") && !isNaN(Date.parse(g + "T12:00:00"));
/** "2026-12-24" → "bugün" | "dün" | "24 Aralık" (başka yılsa yılıyla) */
const gunSoz = g => g === bugun() ? "bugün" : g === gunEkle(bugun(), -1) ? "dün" : tarihUzun(g) + (g.slice(0, 4) === bugun().slice(0, 4) ? "" : " " + g.slice(0, 4));

/* ---------- ekran hali (kayda girmez) ---------- */
let esit = "" /* "" | suruyor | bitti | olmadi */, esitT = 0, cikiliyor = false, duzenle = false, odakla = null, birak = null, sonYol = "", kokKaydir = 0, gunAdim = [];

/* ================= sınav günleri ================= */
const gunDegeri = t => { const g = v2().sinav[t]; return gunMu(g) ? g : "" };
const gunSatiri = t => { const g = gunDegeri(t); return html`<li data-k="${t}"><label class="st ay-gn"><span class="st-o"><b>${t}</b><small>${g ? GUN[new Date(g + "T12:00:00").getDay()] : "Gün seçilmedi"}</small></span><input type="date" class="ay-t num" data-girdi="gun" data-t="${t}" value="${g}" min="2020-01-01" max="2099-12-31" aria-label="${t} günü"></label></li>` };
/** Tek cümle: yanlış görünen gün ya da hiç elle girilmemiş varsayılan */
function gunNotu() {
  const a = gunDegeri("TYT"), b = gunDegeri("AYT");
  if (a && b && b < a) return "AYT günü TYT'den önce görünüyor.";
  if (a && a < bugun()) return "TYT günü geçti. Yeni günü seç.";
  return db.al("meta", "v2")?.sinav ? "" : "Varsayılan günler. ÖSYM takvimiyle karşılaştır.";
}

/* ================= seriler ================= */
/** Ayardaki seriler + ayarda olmayıp denemesi olanlar. n: deneme sayısı */
const seriListesi = sakla((L, c) => {
  const S = (Array.isArray(c.series) ? c.series : []).filter(s => s?.id), N = {}; for (const e of L) if (e.kind === "BRANS") N[e.series || ""] = (N[e.series || ""] || 0) + 1;
  const var_ = new Set(S.map(s => s.id)); return [...S.map((s, i) => ({ s, i, n: N[s.id] || 0 })), ...Object.keys(N).filter(id => id && !var_.has(id)).map(id => ({ s: { id }, i: -1, n: N[id], yok: true }))];
});
const seriAdi = s => s.label || s.id;
const seriAlt = ({ s, yok }) => {
  if (yok) return "Dersi ve soru sayısı yok. Dokun, tamamla."; const P = (s.parts || []).filter(p => p?.ders), t = P.reduce((a, p) => a + (+p.soru || 0), 0) || +s.soru || 0;
  return [s.publisher, P.length > 1 || (P[0] && P[0].ders !== s.label) ? P.map(p => p.ders + (+p.soru ? " " + p.soru : "")).join(", ") : t ? t + " soru" : "Soru sayısı yok"].filter(Boolean).join(" · ");
};
const seriEkrani = () => {
  const L = seriListesi(exams(), cfg()), K = L.filter(x => !x.yok).length, ac = duzenle && K > 0, korunan = L.some(x => x.n && !x.yok);
  const sat = x => { const { s, i, n } = x, ad = seriAdi(s), rk = s.parts?.[0]?.ders || s.label || "";
    if (!ac || x.yok) return satir({ k: s.id, is: "seri", id: s.id, ders: rk || "yok", ad, alt: seriAlt(x), son: n || "", sonAlt: n ? "deneme" : "Deneme yok", ok: true, etiket: `${ad}, ${seriAlt(x)}, ${n ? n + " deneme" : "deneme yok"}` });
    return html`<li data-k="${s.id}"><div class="st ay-dz" ${dn(rk)}><i class="rk"></i><span class="st-o"><b>${ad}</b><small>${n ? n + " deneme" : "Deneme yok"}</small></span><span class="ay-ar">${n ? "" : html`<button type="button" class="d sil kucuk ay-sl" data-is="seri-sil" data-id="${s.id}" aria-label="${ad} serisini sil">Sil</button>`}<button type="button" class="yuv" data-is="yukari" data-id="${s.id}" ${i ? "" : ham("disabled")} aria-label="${ad}, yukarı taşı">${simge("yukari")}</button><button type="button" class="yuv" data-is="asagi" data-id="${s.id}" ${i < K - 1 ? "" : ham("disabled")} aria-label="${ad}, aşağı taşı">${simge("asagi")}</button></span></div></li>` };
  return {
    baslik: "Branş serileri", geri: "#/ayarlar", geriHep: true, arac: K ? html`<button type="button" class="d kucuk" data-is="seri-duzenle" aria-pressed="${String(ac)}">${ac ? "Bitti" : "Düzenle"}</button>` : "",
    ana: L.length ? html`<div>${liste(L.map(sat), "ay-sr")}${ac && korunan ? html`<p class="ay-not">Denemesi olan seri silinmez.</p>` : ""}<p class="ay-ek"><button type="button" class="d" data-is="seri">${simge("arti")}Seri ekle</button></p></div>` : bos("Branş serisi yok.", "Seri ekle", "seri"),
  };
};
/** Seriyi kendi içinde bir sıra kaydırır; kaydın geri kalanına dokunmaz */
function tasi(id, yon) {
  const g = db.guncelle("meta", "config", c => { const S = c.series || [], i = S.findIndex(s => s.id === id), j = i + yon; if (i < 0 || j < 0 || j >= S.length) return; [S[i], S[j]] = [S[j], S[i]] }, { etiket: "Seri sırası" });
  if (!g) return; const S = cfg().series, i = S.findIndex(s => s.id === id), ad = yon < 0 ? "yukari" : "asagi", uc = yon < 0 ? i === 0 : i === S.length - 1; odakla = { id, is: uc ? (yon < 0 ? "asagi" : "yukari") : ad }; duyur(`${seriAdi(S[i])}, ${i + 1}. sırada`);
}

/* ================= eşitleme ================= */
function esitSozu() {
  const d = db.durum(), n = d.bekleyen, f = d.bekleyenFoto, say = [n && `${n} kayıt`, f && `${f} fotoğraf`].filter(Boolean).join(", ");
  if (d.hata === "disk") return "Cihaza kaydedilemiyor. Depolamada yer aç.";
  if (esit === "suruyor") return "Eşitleniyor";
  if (esit === "olmadi") return (d.cevrimici ? "Eşitlenemedi." : "Bağlantı yok.") + (say ? ` ${say} bekliyor.` : " Kayıtlar cihazda.");
  if (say) return d.hata ? `${say} gönderilemedi` : `${say} bekliyor`;
  if (!d.sonEsitleme) return "Henüz eşitlenmedi"; const z = new Date(d.sonEsitleme), g = `${z.getFullYear()}-${iki(z.getMonth() + 1)}-${iki(z.getDate())}`;
  return `Son eşitleme ${gunSoz(g)} ${iki(z.getHours())}.${iki(z.getMinutes())}`;
}
async function esitle() {
  if (esit === "suruyor") return; clearTimeout(esitT); esit = "suruyor"; yenile(); let t = false; try { t = await db.esitle() } catch (e) { console.error(e) }
  esit = t ? "bitti" : "olmadi"; duyur(t ? "Eşitlendi" : esitSozu()); esitT = setTimeout(() => { esit = ""; yenile() }, t ? 4000 : 8000); yenile();
}

const ESIT_SIMGE = doner => `<svg class="si${doner ? " ay-don" : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.500 9A8 8 0 0 0 5.200 7.800M4.500 4.500v4h4M4.500 15a8 8 0 0 0 14.300 1.200M19.500 19.500v-4h-4"/></svg>`;

/* ================= yedek ================= */
/** Bütün kayıtlar. Döküm okunamayan deneme tarihini boş verir ("Aralık sonu"); yedeğe yazıldığı haliyle girer. */
const yedekKayitlari = () => db.dokum().map(x => { const t = x.coll === "exams" && db.hamTarih(x.id); return t ? { ...x, data: { ...x.data, date: t } } : x });
async function yedekle() {
  const D = yedekKayitlari(); if (!D.length) return bildir("Yedeklenecek kayıt yok"); const ad = `corpus-yedek-${bugun()}.json`, tarih = new Date().toISOString();
  const dosya = new File([`{"uygulama":"CORPUS","surum":1,"tarih":${JSON.stringify(tarih)},"fotograflar":"hariç","kayitSayisi":${D.length},"docs":[\n${D.map(x => JSON.stringify(x)).join(",\n")}\n]}\n`], ad, { type: "application/json" });
  const oldu = () => { yerel.koy("yedek", bugun()); yenile() };
  // Ana ekrandan açılan uygulamada indirme bağlantısı güvenilmez: paylaşım sayfasındaki "Dosyalar'a Kaydet" kullanılır
  if (matchMedia("(pointer:coarse)").matches && navigator.canShare?.({ files: [dosya] })) try { await navigator.share({ files: [dosya] }); return oldu() } catch (e) { if (e.name === "AbortError") return }
  const u = URL.createObjectURL(dosya), a = document.createElement("a"); a.href = u; a.download = ad; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); oldu(); bildir(`Yedek indirildi. ${D.length} kayıt.`);
}

/** Dosya seçici dokunuşla aynı anda açılmalı (iOS); okuma ve özet ayarlar-geri.js'te */
function yedekSec() {
  document.getElementById("ay-dosya")?.remove(); const i = Object.assign(document.createElement("input"), { type: "file", id: "ay-dosya", accept: ".json,application/json", hidden: true });
  i.addEventListener("cancel", () => i.remove()); i.addEventListener("change", () => { const f = i.files[0]; i.remove(); if (f) import("./ayarlar-geri.js").then(m => m.yedektenAc(f, yedekSec)).catch(e => { console.error(e); bildir("Açılamadı. Tekrar dene.") }) });
  document.body.append(i); i.click();
}

/* ================= hesap ================= */
/** Supabase oturumunun cihazdaki kaydından okunur, yalnız ekranda gösterilir */
function eposta() { try { const k = Object.keys(localStorage).find(k => /^sb-.+-auth-token$/.test(k)); return JSON.parse(localStorage.getItem(k))?.user?.email || "" } catch { return "" } }
async function cik() {
  if (cikiliyor) return; cikiliyor = true; yenile();
  try {
    let r = await db.cikis(); if (!r.tamam) { cikiliyor = false; yenile(); if (await secSor({ uyari: true, baslik: `${r.bekleyen} kayıt gönderilmedi`, metin: "Çıkarsan bu kayıtlar silinir.", secenekler: [{ id: "cik", ad: "Yine de çık", kirmizi: true }] }) !== "cik") return; r = await db.cikis({ zorla: true }) }
    if (r.tamam) git("#/bugun", { yerine: true });
  } catch (e) { console.error(e); bildir("Çıkılamadı. Tekrar dene.") } finally { cikiliyor = false; yenile() }
}

/* ================= kök ekran ================= */
function kok() {
  const d = db.durum(), n = d.bekleyen + d.bekleyenFoto, S = seriListesi(exams(), cfg()), not = gunNotu(), y = yerel.al("yedek"), e = eposta();
  return {
    baslik: "Ayarlar", geri: "#/bugun", geriHep: true, ana: html`<div class="ay-s"><div class="ay-k">
      <h2 class="gb">Sınav günleri</h2>${liste(["TYT", "AYT"].map(gunSatiri))}${not ? html`<p class="ay-not" data-k="not">${not}</p>` : ""}
      ${liste(satir({ k: "seri", git: SERILER, ad: "Branş serileri", son: S.length || "", etiket: `Branş serileri, ${S.length || "yok"}` }), "ay-sr ay-ay")}</div><div class="ay-k">
      <h2 class="gb">Kayıtlar</h2>${liste(html`${satir({ k: "esit", is: "esitle", ad: "Eşitle", alt: esitSozu(), son: esit === "bitti" ? simge("tik", "ay-ok") : ham(ESIT_SIMGE(esit === "suruyor")) })}${satir({ k: "yedek", is: "yedek", ad: "Yedek indir", alt: `Fotoğraflar hariç${gunMu(y) ? ` · Son yedek ${gunSoz(y)}` : ""}`, son: simge("paylas") })}${satir({ k: "geri", is: "yedekten", ad: "Yedekten geri yükle", alt: "Önce özet gösterilir", ok: true })}${satir({ k: "eski", git: "../app.html", ad: "Eski sürüm", alt: n ? "Bekleyen kayıtlar orada görünmez" : null })}`, "ay-is")}
      <h2 class="gb">Hesap</h2><ul class="gl"><li data-k="cik"><button type="button" class="st ay-ck" data-is="cikis" ${cikiliyor ? ham('aria-disabled="true"') : ""}><span class="st-o"><b>Çıkış yap</b>${e ? html`<small>${e}</small>` : ""}${cikiliyor ? html`<small>${n ? "Kayıtlar gönderiliyor" : "Çıkılıyor"}</small>` : !d.cevrimici ? html`<small>Bağlantı yokken yeniden giremezsin</small>` : ""}</span></button></li></ul></div></div>`,
  };
}

export default {
  ciz(r) { if (r[0] !== "seriler") duzenle = false; else if (!sonYol) kokKaydir = document.getElementById("ana").scrollTop; return r[0] === "seriler" ? seriEkrani() : kok() },
  isler: {
    esitle: () => { esitle() }, yedek: () => { yedekle().catch(e => { console.error(e); bildir("Yedek alınamadı. Tekrar dene.") }) }, yedekten: () => { yedekSec() }, cikis: () => { cik() },
    seri: el => { import("./denemeler.js").then(m => m.seriDuzenle({ id: el.dataset.id || "" }), e => { console.error(e); bildir("Açılamadı. Tekrar dene.") }) },
    "seri-duzenle": () => { duzenle = !duzenle }, yukari: el => tasi(el.dataset.id, -1), asagi: el => tasi(el.dataset.id, 1),
    "seri-sil": el => { const id = el.dataset.id, ad = seriAdi((cfg().series || []).find(s => s.id === id) || { id }); if (exams().some(e => e.kind === "BRANS" && e.series === id)) return bildir("Denemesi olan seri silinmez."); const g = db.guncelle("meta", "config", c => { c.series = (c.series || []).filter(s => s.id !== id) }, { etiket: `${ad} serisi silindi` }); if (g) bildir(`${ad} serisi silindi`, { geri: g }) },
  },
  girdi: {
    // Klavyeyle yazarken yarım tarih (0002-06-19) ve "Sıfırla" kaydı bozmaz; alandan çıkınca kayıtlı gün geri gelir
    gun(g, el) { const t = el.dataset.t; if (!gunMu(g) || g === db.al("meta", "v2")?.sinav?.[t]) return; const no = db.guncelle("meta", "v2", d => ({ ...d, sinav: { ...d.sinav, [t]: g } }), { taslak: {}, etiket: `${t} günü` }); if (!no) return;
      // iOS seçicisi her dokunuşta yazar: "Geri al" bu açılıştaki bütün değişiklikleri birlikte alır
      gunAdim.push(no); const A = [...gunAdim]; bildir(`${t} günü ${gunSoz(g)}`, { geri: () => { gunAdim = []; return A.reverse().map(x => db.geriAl(x)).every(Boolean) } }) },
  },
  sonra(ana, r) {
    birak ||= db.dinle("durum", yenile); for (const el of ana.querySelectorAll(".ay-t")) if (!el._b) { el._b = 1; el.addEventListener("focus", () => { gunAdim = [] }); el.addEventListener("blur", yenile) }
    const yol = r[0] || ""; if (yol !== sonYol) { ana.scrollTop = yol ? 0 : kokKaydir; sonYol = yol }
    if (odakla) { ana.querySelector(`[data-is="${odakla.is}"][data-id="${CSS.escape(odakla.id)}"]`)?.focus({ preventScroll: true }); odakla = null }
  },
  kapat() { birak?.(); birak = null; clearTimeout(esitT); if (esit !== "suruyor") esit = ""; duzenle = false; sonYol = ""; kokKaydir = 0 },
};
