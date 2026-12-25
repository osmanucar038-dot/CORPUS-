import test from "node:test"; import assert from "node:assert/strict";
import { eski, sahteVeri, duz, BUGUN } from "./_eski.js"; import { ogeOku, ajandaOku, gunKur, yilSec, gunBasligi, gunMetni, gunKaydi } from "../v2/js/ajanda-metin.js";
const E = eski();
const SATIR = ["45 Ayt Fizik", "64 Tyt Bio + 20dk", "Tyt Kim + 7 (1Y)", "25 Paragraf (17dk 2Y)", "Koçluk + 30dk", "25 Paragtaf", "40 dk 20 soru Tyt Mat", "1.30 saat Ayt Mat", "2,5 saat geometri", "Geometri 1 saat 15 dk", "TYT Deneme (Orijinal) = 87,5 net", "120 soru TYT Deneme (Limit) (92.25 net)", "Ayt deneme (Apotemi)", "Deneme analizi 45 dk", "Ajanda + 10 dk", "Program düzenleme 20dk", "Offday", "Diş randevusu", "Okul gezisi", "Problem tarama (3y 2b)", "Tyt Bio + 2 full", "Tyt Mat + 3 (2y 1b)", "Kitap okuma", "İngilizce 30 dk", "20 Türkçe (5y 10n)", "Coğrafya 40", "35 Tyt Mat (1 saat 4y)", "Sosyal + 1 (Full)", "Koçluk 1 saat (hafta planı)", "maç izledim", "30 Tyt Kim + 15 dakika (2Y)", "Ayt Biyo 25 + 3", "", "2.50 saat ayt mat", "50 geo + 1 saat 10 dk (3y)"];
const GUN = ["7 Saat 30 Dakika", "8,5 saat", "6 saat (rekor)", "3 saat (offday)", "Saat dakika bilinmiyor", "saat dakika", "245 soru 60 dk", "245 Soru, 60", "150 soru", "2.15 saat 5 dk"];
test("satır ayrıştırma eskisiyle aynı", () => { for (const s of [...SATIR, ...GUN]) assert.deepEqual(ogeOku(s), duz(E.parseItem(s)), s) });
test("rastgele satırlar eskisiyle aynı (4000)", () => {
  let s = 5; const R = n => (s = s * 48271 % 2147483647) % n, P = ["45", "7", "2.5", "1,30", "2.15", "Tyt", "Ayt", "Mat", "Geo", "Fizik", "Kim", "Bio", "Paragraf", "Problem", "Sosyal", "Türkçe", "+", "20dk", "15 dk", "1 saat", "30 Dakika", "soru", "(1Y)", "(17dk 2Y)", "(full)", "= 20,5 net", "deneme", "analizi", "koçluk", "tarama", "full", "İ", "ŞIK", "(", ")", "10n", "ajanda", "gezisi"];
  for (let i = 0; i < 4000; i++) { const L = Array.from({ length: 1 + R(6) }, () => P[R(P.length)]).join(" "); const y = ogeOku(L), o = duz(E.parseItem(L)); if (y.tur === "deneme" && y.sure) for (const k of ["sure", "soru", "sonuc", "ad"]) delete y[k], delete o[k]; /* denemenin süresi eskiden okunmazdı */ assert.deepEqual(y, o, L) }
});
const karsi = (metin, y = 2026) => assert.deepEqual(ajandaOku(metin, { bugun: BUGUN }).gunler, duz(E.parseAgenda(metin, y)), metin);
test("gün metni eskisiyle aynı", () => {
  karsi(SATIR.concat(GUN[0]).reduce((a, x) => a + "\n" + x, "20 Aralık Pazar:"));
  for (const b of ["20 Aralık", "20 aralık:", "3 Kasım Salı", "3-4 Kasım:", "3-4-5 Kasım Salı:", "9 EKİM", "20 Aralık Pazar (offday):", "20 Aralık (offday)", "20 Aralık 2026 Pazar:", "1 Kasım  :"]) for (const g of GUN) karsi(`${b}\n45 Ayt Fizik\nKoçluk + 30dk\n${g}`);
  karsi("Aralık 26:\n20 Aralık\n10 geo\nOffday\nHastalık\n\n21 Aralık\r\n5 saat (yeni rekor)\nAralık 26\n15 Tyt Mat");
  karsi("başlıksız satır\n20 Aralık\n10 geo");
});
test("sahte günlük kayıtları aynen üretilir", () => { for (const d of sahteVeri().docs.filter(d => d.coll === "log")) { const { enerji, ...x } = d.data; assert.deepEqual(gunKur(d.id, d.data.lines), x) } });
test("yıl: yılbaşı, açık yıl, 29 Şubat", () => {
  const t = (m, bugun) => ajandaOku(m + "\n10 geo", { bugun }).gunler.map(g => g.date);
  assert.deepEqual(t("31 Aralık", "2027-01-01"), ["2026-12-31"]); assert.deepEqual(t("28 Aralık Pazartesi:", "2027-01-10"), ["2026-12-28"]);
  assert.deepEqual(t("1 Ocak", "2026-12-31"), ["2027-01-01"]); assert.deepEqual(t("1 Ocak", "2027-01-01"), ["2027-01-01"]);
  assert.deepEqual(t("15 Kasım", "2027-06-10"), ["2026-11-15"]); assert.deepEqual(t("3 Mart", "2027-03-04"), ["2027-03-03"]);
  assert.deepEqual(t("20 Aralık", "2026-12-24"), ["2026-12-20"]); assert.deepEqual(t("5 Haziran", "2027-06-20"), ["2027-06-05"]);
  assert.deepEqual(t("31 Aralık 2025 Çarşamba:", "2026-12-24"), ["2025-12-31"]); assert.deepEqual(t("5 Ocak 2027", "2026-06-01"), ["2027-01-05"]);
  assert.deepEqual(t("30 Aralık\n5 geo\n31 Aralık\n6 geo\n1 Ocak\n7 geo\n2 Ocak", "2027-01-02"), ["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
  assert.deepEqual(t("20.12.2026 Pazar:", "2027-05-01"), ["2026-12-20"]); assert.equal(yilSec(2, 29, "2027-03-01"), 2024);
  assert.deepEqual(["15 Şubat", "15 Nisan", "15 Mayıs", "25 Aralık", "2 Ocak"].map(x => t(x, "2026-12-24")[0]), ["2026-02-15", "2026-04-15", "2026-05-15", "2026-12-25", "2026-01-02"]); assert.equal(yilSec(11, 31, "2026-12-01"), null);
});
test("sonuç güvenli: geçersiz tarih, başlıksız satır, tekrar gün, tek gün düzenleme", () => {
  let r = ajandaOku("31 Kasım\n10 geo\n20 Aralık\n5 geo\n20 Aralık\n6 geo", { bugun: BUGUN });
  assert.deepEqual(r.uyarilar.map(u => u.neden), ["gecersiz-tarih", "tekrar-gun"]); assert.equal(r.gunler.length, 1); assert.equal(r.gunler[0].soruCalc, 11);
  assert.equal(ajandaOku("10 geo", { bugun: BUGUN }).uyarilar[0].neden, "baslik-yok");
  r = ajandaOku("45 Ayt Fizik\n7 saat", { bugun: "2027-01-01", tarih: "2026-12-31" }).gunler; assert.equal(r[0].date, "2026-12-31"); assert.equal(r[0].min, 420);
  assert.equal(gunMetni(r[0]), "45 Ayt Fizik\n7 saat"); assert.deepEqual(ajandaOku(gunBasligi("2025-03-04") + "\n1 geo", { bugun: BUGUN }).gunler[0].date, "2025-03-04");
  const k = gunKaydi(r[0], { enerji: 4, min: 1 }); assert.equal(k.enerji, 4); assert.equal(k.min, 420);
});

test("1b · satırlarda geçmeyen not gün düzenlenince kalır; satırdan silinen not gider", async () => { const { gunYap } = await import("../v2/js/views/ajanda-satir.js");
  const k = { date: "2026-10-01", lines: ["20 geo", "1 Saat 0 Dakika"], items: [], min: 60, note: "Offday", off: true };
  assert.equal(gunYap("2026-10-01", ["20 geo", "12 Tyt Mat", "1 Saat 0 Dakika"], k).note, "Offday"); const n = gunYap("2026-10-01", ["20 geo", "Bugün hastaydım"], undefined); assert.equal(gunYap("2026-10-01", ["20 geo"], n).note, "");
});

test("sa kısaltması, deneme süresi ve doğal yazılan branş", async () => { const { satirCevir: c, metniOku, gunSatirlari } = await import("../v2/js/views/ajanda-satir.js"), o = s => ogeOku(c(s)), g = m => metniOku(m, "2026-12-24", "2026-12-24", () => null).gunler[0].gun;
  for (const s of ["Geo 40 soru 1 sa 30 dk", "40 Geo (1 sa 30 dk)", "40 geo 90dk", "40 geo 1 saat 30 dakika"]) { const x = o(s); assert.deepEqual([x.d, x.soru, x.sure + x.dk], ["Geometri", 40, 90], s) }
  const a = g("Geo 40 soru 1 sa 30 dk\nToplam 5 sa"); assert.equal(a.min, 300); assert.equal(a.soruCalc, 40); assert.equal(a.items.length, 1); assert.ok(!a.lines.some(x => /\bsa\b/.test(x)), "eski uygulama saat okur");
  assert.deepEqual([o("Fizik konu 2 sa").soru, o("Fizik konu 2 sa").dk], [0, 120]); assert.equal(o("12 sayfa paragraf").sure + o("12 sayfa paragraf").dk, 0);
  for (const [s, dk] of [["TYT denemesi çözdüm 135dk", 135], ["TYT deneme (135dk)", 135], ["AYT denemesi 3 saat", 180], ["2 saat 15 dk TYT deneme", 135]]) { const x = o(s); assert.deepEqual([x.tur, x.sure, x.dk, x.soru, x.ad, x.sonuc], ["deneme", dk, 0, 0, "", ""], s) }
  assert.equal(gunSatirlari(g("TYT denemesi çözdüm 135dk"))[0].son, "2 sa 15 dk");
  for (const [s, y] of [["2 bio branş 1 kim branş", "Branş (2 Bio + 1 Kim)"], ["3 kim branş", "Branş (3 Kim)"], ["Branş 2 Bio + 1 Kim 45dk", "Branş (45dk 2 Bio + 1 Kim)"]]) { assert.equal(c(s), y); assert.equal(o(s).soru, 0) }
  assert.equal(o("5 bio branş çözdüm").soru, 0); assert.equal(c("5 bio branş çözdüm"), "5 bio branş çözdüm"); assert.equal(o("Tyt Kim + 3 (1Y)").brans, 3);
});
