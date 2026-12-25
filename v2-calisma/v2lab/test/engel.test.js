// 24 Aralık denetiminde bulunan engeller ve sık karşılaşılan öbür hatalar. Her test bulunan bir hatanın tekrarıdır.
import test from "node:test"; import assert from "node:assert/strict";
import "./sahte-supabase.js"; import { storeOlustur, bellekDepo } from "../v2/js/store.js"; import { birlestir, klon } from "../v2/js/birles.js"; import * as C from "../v2/js/core.js"; import { gunaEkle, gunCikar } from "../v2/js/ajanda-metin.js"; import { tekrarla, sonrakiGun } from "../v2/js/tekrar.js"; import * as M from "../v2/js/motor.js";
const ms = n => new Promise(r => setTimeout(r, n)), bekleKi = async (f, n = 4000) => { const t = Date.now(); while (!(await f())) { if (Date.now() - t > n) assert.fail("beklenen olmadı: " + f); await ms(5) } };
const ex = (id, x = {}) => ({ coll: "exams", id, data: { kind: "TYT", name: "Alfa", date: "2026-12-20", scores: [], mistakes: [{ id: "m1", ders: "Fizik", grup: "Optik", konu: "Ayna", durum: "Yanlış", adet: 1 }], ...x } });
const DOCS = () => [ex("e1"), ex("e2", { name: "Beta" }), { coll: "meta", id: "v2", data: { sinav: { TYT: "2027-06-19" }, sayac: null } }];
const acik = new Set(), sunucu = (o = {}) => sahteSunucu({ docs: DOCS(), latency: 2, ...o }), temiz = s => s.durum().bekleyen === 0;
const ac = async (S, { depo, sb = S.istemci(), ...o } = {}) => { const s = storeOlustur({ sb, ...(depo === null ? {} : { depo: depo || bellekDepo() }), gecikme: 1, zamanAsimi: 500, ...o }); s.sb = sb; s.olay = []; s.dinle("olay", x => s.olay.push(x)); acik.add(s); s.ilk = await s.baslat(); return s };
const yerelDepo = () => { const m = new Map(); globalThis.localStorage = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; return m };
test.afterEach(async () => { for (const s of acik) await s.kapat(); acik.clear(); delete globalThis.localStorage });

test("1 · satırsız günde oturum: eski öğeler, toplam ve not kalır", () => {
  const k = { date: "2026-12-24", items: [{ raw: "40 Mat 50dk", d: "Mat", soru: 40, dk: 50 }], soruTop: 210, min: 300, note: "iyi", enerji: 4 }, y = gunaEkle(klon(k), "2026-12-24", "20 Fizik 30dk", { dk: 30, soru: 20, id: "s1" });
  assert.deepEqual([y.min, y.soruTop, y.note, y.enerji], [330, 230, "iyi", 4]); assert.ok(y.items.some(i => i.raw === "40 Mat 50dk")); const g = gunCikar(y, "s1"); assert.deepEqual([g.min, g.soruTop, g.items.some(i => i.raw === "40 Mat 50dk")], [300, 210, true]);
});
test("2 · aynı notu iki cihaz değiştirince iki yazı da kalır, eskisi üstte", async () => {
  const S = sunucu({ realtime: false }), a = await ac(S), b = await ac(S); a.sb.offline = true; a.guncelle("exams", "e1", e => ({ ...e, note: "eski yazı" })); await ms(15); b.guncelle("exams", "e1", e => ({ ...e, note: "başka" })); await bekleKi(() => temiz(b));
  await ms(5); a.guncelle("exams", "e1", e => ({ ...e, note: "en yeni yazı" })); a.sb.offline = false; await a.esitle(); await bekleKi(() => temiz(a));
  assert.equal(S.get("exams", "e1").note, "başka\nen yeni yazı"); assert.match(a.olay.find(o => o.tur === "metin-kaybi")?.metin || "", /başka/);
});
test("3 · IndexedDB yokken yazılan kaybolmaz ve durum gerçeği söyler", async () => {
  const L = yerelDepo(), S = sunucu(), a = await ac(S, { depo: null }); assert.equal(a.durum().hata, "disk"); a.sb.offline = true; a.guncelle("exams", "e1", e => ({ ...e, note: "bir" })); a.guncelle("exams", "e2", e => ({ ...e, note: "iki" })); await ms(10);
  assert.equal(JSON.parse(L.get("corpus2-acil")).L.length, 2); await a.kapat(); acik.delete(a);
  const b = await ac(S, { depo: null }); await bekleKi(() => temiz(b)); assert.deepEqual([S.get("exams", "e1").note, S.get("exams", "e2").note], ["bir", "iki"]); await bekleKi(() => !L.has("corpus2-acil"));
});
test("4 · iki cihazda iki ayrı oturum: biri sürer, öbürü yarım listesinde bekler", () => {
  const A = { id: "a", bas: 1e12, duraklar: [], ders: "Fizik" }, B = { id: "b", bas: 1e12 + 18e5, duraklar: [], ders: "Kimya" }, t = { sayac: null, sinav: {} }; const r = birlestir("meta", "v2", t, { ...t, sayac: A }, { ...t, sayac: B });
  assert.equal(r.sayac.id, "b"); assert.deepEqual(r.yarim.map(x => x.id), ["a"]); assert.equal(r.yarim[0].duraklar.at(-1)[0], B.bas, "süresi öbürü başlarken durur"); assert.equal(birlestir("meta", "v2", t, { ...t, sayac: B }, { ...t, sayac: A }).sayac.id, "b", "yön önemsiz");
  const s = birlestir("meta", "v2", { sayac: A }, { sayac: null }, { sayac: { ...A, not: "x" } }); assert.equal(s.sayac, null); assert.equal(s.yarim[0].id, "a");
});
test("5 · iki cihaz aynı güne oturum ekler: toplamlar toplanır, aynı oturum bir kez sayılır", () => {
  const g = "2026-12-24", t = { date: g, lines: ["143 Soru, 60 dk", "1 Saat 0 Dakika"], min: 60, soruTop: 143 }; const x = gunaEkle(klon(t), g, "20 Fizik 30dk", { dk: 30, soru: 20, id: "s1" }), y = gunaEkle(klon(t), g, "25 Kimya 40dk", { dk: 40, soru: 25, id: "s2" });
  for (const yon of [[x, y], [y, x]]) { const r = birlestir("log", g, t, ...yon); assert.equal(r.min, 130); assert.equal(r.lines.filter(l => /Fizik|Kimya/.test(l)).length, 2); assert.ok(r.lines.some(l => /^2 Saat 10 Dakika/.test(l))); assert.deepEqual(Object.keys(r.oturum).sort(), ["s1", "s2"]) }
  const r = birlestir("log", g, t, klon(x), klon(x)); assert.equal(r.min, 90); assert.equal(birlestir("log", g, x, birlestir("log", g, t, x, y), y).min >= 90, true);
  const e = birlestir("log", g, { date: g, lines: ["0 Saat 50 Dakika"], min: 50 }, { date: g, lines: ["1 Saat 10 Dakika"], min: 70 }, { date: g, lines: ["1 Saat 0 Dakika"], min: 60 }); assert.equal(e.min, 70, "yalnız sayı düzeltildiyse toplanmaz");
});
test("6 · başka hesapla giriş gönderilmemiş kaydı sormadan silmez", async () => {
  const depo = bellekDepo(), S = sunucu(), a = await ac(S, { depo }); a.sb.offline = true; a.guncelle("exams", "e1", e => ({ ...e, note: "bekleyen" })); await ms(10); await a.kapat(); acik.delete(a);
  const S2 = sahteSunucu({ docs: [ex("k9", { name: "Öbür" })], sahip: "u2", latency: 2 }), sb = S2.istemci(); sb.userId = "u2"; sb.oturum = false; const b = await ac(S2, { depo: bellekDepo(depo.ic), sb }); assert.equal(b.ilk, "giris"); assert.equal(b.durum().bekleyen, 1);
  const r = await b.giris("b@b", "123456"); assert.deepEqual([r.tamam, r.baska, r.bekleyen], [false, true, 1]); assert.equal(b.durum().hal, "giris"); assert.equal(b.hepsi("exams").length, 0, "eski hesabın verisi gösterilmez"); assert.equal(depo.ic.kuyruk.size, 1, "kuyruk duruyor");
  assert.ok((await b.giris("b@b", "123456", { zorla: true })).tamam); await bekleKi(() => b.durum().hal === "hazir"); assert.deepEqual(b.hepsi("exams").map(e => e.name), ["Öbür"]); assert.equal(depo.ic.kuyruk.size, 0);
  assert.equal(S2.get("exams", "e1"), undefined, "eski kayıt yeni hesaba gitmez");
});
test("10 · bağlantı dönünce kendiliğinden yeniden bakar", async () => { const S = sunucu({ realtime: false }), a = await ac(S); a.sb.offline = true; assert.equal(await a.esitle(), false); assert.equal(a.durum().cevrimici, false); S.remote("exams", "e1", { ...S.get("exams", "e1"), note: "uzaktan" }); a.sb.offline = false; await bekleKi(() => a.durum().cevrimici && a.al("exams", "e1").note === "uzaktan", 6000) });
test("12 · aynı boş yuvayı iki cihaz doldurur: tek yanlış kalır", () => {
  const e = { id: "e", kind: "TYT", scores: [], mistakes: [] }, m = { id: "m-fizik-y-1", ders: "Fizik", grup: "Optik", konu: "Ayna", durum: "Yanlış", adet: 1 }; const r = birlestir("exams", "e", e, { ...e, mistakes: [{ ...m, hk: "K" }] }, { ...e, mistakes: [{ ...m, soruNo: 7 }] }); assert.equal(r.mistakes.length, 1); assert.deepEqual([r.mistakes[0].hk, r.mistakes[0].soruNo], ["K", 7]);
});
test("14 · defter tekrarı sınav gününe, sonrasına ya da geçmişe konmaz", () => {
  const S = "2027-06-19", k = (box, x = {}) => ({ id: "q", box, next: null, reviews: [], done: false, ...x });
  for (const b of ["2027-04-28", "2027-05-20", "2027-05-28", "2027-05-30", "2027-06-03", "2027-06-09", "2027-06-12", "2027-06-17", "2027-06-18"]) for (let box = 0; box < 4; box++) for (const ok of [true, false]) for (const q of [k(box), k(4, { done: true, gec: { adim: 0, next: b } }), k(4, { done: true, gec: { adim: 1, next: b } })]) { const g = sonrakiGun(tekrarla(klon(q), ok, b, S), S); assert.ok(g === null || (g > b && g < S), `${b} kutu ${box} ${ok} → ${g}`) }
  const r = tekrarla(k(1), true, "2027-06-03", S); assert.deepEqual([r.done, sonrakiGun(r, S)], [true, null]); assert.equal(sonrakiGun(tekrarla(k(0), true, "2026-12-24", S), S) > "2026-12-24", true); assert.equal(sonrakiGun(k(4, { done: true, reviews: [{ date: "2027-06-02", ok: true }] }), S), null);
});
test("15 · hepsi doğru bir sonuç tek başına belirgin değişim sayılmaz", () => {
  const e = (id, date, d, y) => ({ id, kind: "TYT", date, scores: [{ ders: "Fizik", soru: 7, d, y, b: 0 }], mistakes: [] }), L = [e("a", "2026-11-01", 6, 1), e("b", "2026-11-10", 5, 2), e("c", "2026-11-20", 6, 1), e("d", "2026-12-01", 7, 0)], r = M.dersGidisi(L, "TYT", L[3])[0]; assert.ok(!Object.values(r).includes(true), JSON.stringify(r));
});
test("16, 18 · süreli test oturumu testtir, karışık set değildir; açık altıgen bulunur", () => {
  const E = [{ id: "e1", ...ex("e1").data }], P = s => M.konuPuanlari({ exams: E, cfg: { fetihStart: "2026-12-01" }, seans: s ? [{ date: "2026-12-23", list: [{ id: "s", konu: "TYT|Fizik|Optik", soru: 12, ...s }] }] : [] }, "2026-12-24").find(t => t.grup === "Optik");
  assert.equal(P().sonTest || "", ""); assert.equal(P({ tur: "soru" }).sonTest, "2026-12-23"); assert.equal(P({ tur: "karisik" }).sonTest || "", ""); assert.equal(M.SONRAKI_ADIM.Y.tur, "karisik");
  const k = { sc: "TYT", ders: "Fizik", grup: "Optik" }; assert.equal(M.acikAltigen(E, { fetihStart: "2026-12-01" }, k), "e1|0"); const d = klon(E); d[0].mistakes[0].testler = [{ date: "2026-12-22" }]; assert.equal(M.acikAltigen(d, { fetihStart: "2026-12-01" }, k), "");
});
test("19 · gerekçe yalnız kayıttaki sayıyı söyler", () => { for (const t of [{ kacis: 3, deneme: 4, adet: 4, sonGun: 23, sonTestGun: 23, sonTest: "x" }, { adet: 4, sonTestGun: 23, sonTest: "x" }, { adet: 4, sonTest: "", durum: "Biliyorum" }, { adet: 4, sonTest: "x", sonTestGun: 2 }]) assert.doesNotMatch(M.neden(t) || "", /bakmadın|Biliyorsun|undefined|NaN/); assert.equal(M.neden({ adet: 4, sonTest: "", durum: "Biliyorum" }), "4 kayıp, test kaydı yok") });
test("29 · geri alınan silme belgeyi kendi damgasıyla getirir", async () => { const S = sunucu(), a = await ac(S), d = { ...S.get("exams", "e1"), updatedAt: "2026-01-01T00:00:00.000Z", updatedBy: "excel" }; S.remote("exams", "e1", d); await bekleKi(() => a.al("exams", "e1").updatedBy === "excel"); const g = a.sil("exams", "e1"); await bekleKi(() => temiz(a)); assert.ok(a.geriAl(g)); await bekleKi(() => temiz(a)); assert.deepEqual([S.get("exams", "e1").updatedAt, S.get("exams", "e1").updatedBy], [d.updatedAt, "excel"]) });
test("30 · yavaş girişte ekran kilitlenmez", async () => { const S = sunucu({ session: true }), sb = S.istemci(); sb.oturum = false; const a = await ac(S, { sb }); sb.auth.signInWithPassword = () => new Promise(() => { }); assert.deepEqual(await a.giris("a@b", "123456", { sure: 30 }), { tamam: false, hata: "Bağlantı yavaş. Tekrar dene." }) });
test("31 · adsız ve tarihsiz denemede 'undefined' yazmaz", () => {
  const e = { id: "x", kind: "TYT", scores: [], mistakes: [{ ders: "Fizik", grup: "Optik", konu: "Ayna", durum: "Yanlış" }] }, { q } = C.deftereTasi(klon(e), 0, "2026-12-24"); assert.equal(q.kaynak, "TYT"); assert.doesNotMatch(C.fetihRaporu([{ ...e, date: "2026-12-20" }], { fetihStart: "2026-12-01" }, "2026-12-24") + JSON.stringify(q), /undefined|NaN|\(\)/); assert.equal(C.kisaAdi({ kind: "BRANS", no: 4 }), "4. Deneme");
});

/* ---------- 25 Aralık denetimi ---------- */
test("32 · ajandada '+ dk' yalnız konu ve video dakikasıdır", async () => {
  const g = "2026-12-24"; const { ogeOku, kayitSatirlari } = await import("../v2/js/ajanda-metin.js");
  const o = ogeOku("Tyt Fizik (30dk)"); assert.deepEqual([o.d, o.sure, o.dk, o.soru], [ogeOku("20 Tyt Fizik (30dk)").d, 30, 0, 0]);
  const y = gunaEkle(null, g, "Tyt Fizik (30dk)", { dk: 30, soru: 0, konu: false, id: "s1" }), v = gunaEkle(null, g, "Tyt Fizik + 30dk", { dk: 30, soru: 0, konu: true, id: "s2" }); assert.deepEqual([y.min, y.videoTop || y.dkCalc || 0, v.min, v.videoTop || v.dkCalc || 0], [30, 0, 30, 30]); assert.ok(kayitSatirlari(y).includes("Tyt Fizik (30dk)"));
});
test("33 · satır metni olmayan öge iki kez sayılmaz; metin olarak yazılı dakika toplanır", () => {
  const g = "2026-12-24", k = { date: g, lines: ["40 Tyt Fizik (50dk)"], items: [{ d: gunaEkle(null, g, "40 Tyt Fizik (50dk)", { dk: 50, soru: 40, id: "x" }).items[0].d, s: "TYT", soru: 40, sure: 50 }], soruTop: 40, min: 50 }, y = gunaEkle(klon(k), g, "22 Tyt Kim (30dk)", { dk: 30, soru: 22, id: "s1" });
  assert.deepEqual([y.soruTop, y.min, y.items.length], [62, 80, 2]); const m = gunaEkle({ date: g, lines: ["1 Saat 56 Dakika"], items: [], min: "116" }, g, "20 Tyt Fizik (30dk)", { dk: 30, soru: 20, id: "s1" }); assert.equal(m.min, 146); assert.ok(m.lines.includes("2 Saat 26 Dakika"), JSON.stringify(m.lines));
});
test("34 · adım izi yalnız geçilen adımları doldurur, sınav gününe tekrar yazılmaz", async () => {
  const { adimIzi } = await import("../v2/js/tekrar.js"), S = "2027-06-19", iz = q => adimIzi(q).dolu.map(Number).join("");
  assert.equal(iz({ box: 2, done: false }), "1100000"); assert.equal(iz({ box: 4, done: true, gec: { adim: 1, next: "2027-02-01" } }), "1111100"); assert.equal(iz({ box: 4, done: true, gec: { adim: 3, next: null } }), "1111111"); assert.equal(iz(tekrarla({ id: "q", box: 1, next: "2027-06-17", reviews: [], done: false }, true, "2027-06-17", S)).at(-1), "1"); assert.equal(iz({}), "0000000");
  assert.equal(sonrakiGun({ box: 3, next: "2027-07-03", done: false }, S), null); assert.equal(sonrakiGun({ box: 3, next: "2027-06-18", done: false }, S), "2027-06-18");
});
test("35 · adet kutusuna yazılan soru numarası haritayı büyütmez", () => {
  const m = { ders: "Fizik", grup: "Optik", konu: "Ayna", durum: "Yanlış" }, e = { id: "x", kind: "TYT", date: "2026-12-20", scores: [{ ders: "Fizik", soru: 7 }] }, n = (adet, x = e) => C.fetihAdet({ ...m, adet }, x, { fetihStart: "2026-12-01" }); assert.deepEqual([n(1000), n(3), n(undefined), n(1000, { ...e, scores: [] }), n("2")], [7, 3, 1, 40, 2]);
});
test("36 · yalnız o güne eklenen iş sonraki güne taşınmaz", () => {
  const P = [{ date: "2026-12-22", blocks: [{ id: "a", ders: "Fizik" }], ifthen: "x" }, { date: "2026-12-23", blocks: [{ id: "t", ders: "Kimya", tek: true }] }], r = C.planGetir(P, "2026-12-24", "2026-12-24"); assert.deepEqual(r.blocks.map(b => b.id), ["a"]);
  P[1].blocks.push({ id: "b", ders: "Mat", done: true }); assert.deepEqual(C.planGetir(P, "2026-12-24", "2026-12-24").blocks.map(b => [b.id, b.done]), [["b", false]]);
});
test("37 · okunamayan tarih başka bir alan düzeltilince silinmez", async () => {
  const S = sunucu(); S.remote("exams", "e9", { kind: "TYT", name: "Eski", date: "Aralık sonu", scores: [], mistakes: [] }); const a = await ac(S); assert.equal(a.al("exams", "e9").date, ""); assert.equal(a.hamTarih("e9"), "Aralık sonu"); assert.equal(a.hamTarih("e1"), "");
  a.guncelle("exams", "e9", e => ({ ...e, note: "n" })); await bekleKi(() => temiz(a)); assert.deepEqual([S.get("exams", "e9").date, S.get("exams", "e9").note], ["Aralık sonu", "n"]); a.guncelle("exams", "e9", e => ({ ...e, date: "2026-12-20" })); await bekleKi(() => temiz(a)); assert.equal(S.get("exams", "e9").date, "2026-12-20");
});
test("38 · boş (null) ögeler ve listeler hiçbir hesabı düşürmez", async () => {
  const S = sunucu(); S.remote("exams", "e9", { kind: "TYT", name: "B", date: "2026-12-20", scores: [null, { ders: "Fizik", soru: 7, d: 6, y: 1, b: 0 }], mistakes: [null, { ders: "Fizik", grup: "Optik", konu: "Ayna", durum: "Yanlış" }] }); S.remote("log", "2026-12-23", { lines: null, items: [null, { raw: null, soru: 5 }], min: "90" }); S.remote("seans", "2026-12-23", { list: [null, { id: "s", ders: "Fizik", soru: 10, dk: 10 }] }); S.remote("plan", "2026-12-23", { blocks: [null, { id: "a", ders: "Fizik" }] });
  const a = await ac(S); assert.deepEqual([a.al("exams", "e9").mistakes.length, a.al("exams", "e9").scores.length, a.al("log", "2026-12-23").min, a.al("seans", "2026-12-23").list.length, a.al("plan", "2026-12-23").blocks.length], [1, 1, 90, 1, 1]);
  a.guncelle("exams", "e9", e => ({ ...e, note: "n" })); await bekleKi(() => temiz(a)); assert.equal(S.get("exams", "e9").mistakes.filter(Boolean).length, 1); assert.doesNotThrow(() => birlestir("exams", "e", { mistakes: [null] }, { mistakes: [null, { ders: "Fizik" }] }, { mistakes: [{ ders: "Kimya" }, null] }));
});
test("39 · sayı yazılmayan test oturumu testtir; girilmeden Full sayılan deneme paydaya girmez", () => {
  const E = [{ id: "e1", ...ex("e1").data }], P = (L, x) => M.konuPuanlari({ exams: L, cfg: { fetihStart: "2026-12-01" }, seans: x ? [{ date: "2026-12-23", list: [{ id: "s", konu: "TYT|Fizik|Optik", ...x }] }] : [] }, "2026-12-24").find(t => t.grup === "Optik");
  assert.equal(P(E, { tur: "soru", soru: null }).sonTest, "2026-12-23"); assert.equal(P(E, { tur: "konu", soru: null }).sonTest || "", ""); const f = { id: "f", kind: "TYT", full: true, date: "", scores: [{ ders: "Fizik", soru: 7, d: 7, y: 0, b: 0 }], mistakes: [] }; assert.deepEqual(P([...E, f]), P(E));
});
test("40 · iki yazı: biri ötekini içeriyorsa yinelenmez, geri almada karışmaz", () => {
  const b = (a, m, t, o) => birlestir("exams", "e", { note: a }, { note: m }, { note: t }, o).note; assert.equal(b("a", "a b", "a b c", { kayip: [] }), "a b c"); assert.equal(b("a", "x", "y", { kayip: [], benimYeni: true }), "y\nx"); assert.equal(b("a", "x", "y", { benimYeni: false }), "y"); assert.equal(b("a", "", "y", { kayip: [], benimYeni: true }), "y") /* sildi × yazdı → yazı kalır */; assert.equal(b("a\nb", "a", "a\nb\nc", { kayip: [] }), "a\nc"); assert.equal(b("a", "", "a", { kayip: [] }), "");
});
test("41 · konusu yazılmamış yanlış raporda 'undefined' olmaz", () => { assert.doesNotMatch(C.fetihRaporu([{ id: "x", kind: "TYT", date: "2026-12-20", scores: [], mistakes: [{ durum: "Yanlış" }, { ders: "Fizik", durum: "Yanlış" }] }], { fetihStart: "2026-12-01" }, "2026-12-24"), /undefined|null/) });
/* ---------- 25 Aralık turu ---------- */
test("42 · depo açılamazken yazılan, uygulama yeniden açılınca aynı satıra işlenir", async () => {
  yerelDepo(); const S = sunucu(); S.remote("log", "2026-12-22", { lines: ["39 Tyt Mat", "20 Geo", "5 Saat 0 Dakika"], items: [], min: 300 }); S.remote("exams", "e3", { kind: "TYT", name: "C", date: "2026-12-20", scores: [], mistakes: [{ ders: "Fizik", grup: "Optik", konu: "Ayna", durum: "Yanlış" }, { ders: "Fizik", grup: "İtme", konu: "İtme", durum: "Boş" }] });
  const a = await ac(S, { depo: null }); a.sb.offline = true; a.guncelle("exams", "e3", e => { e.mistakes[1].not = "depo notu"; return e }); a.guncelle("log", "2026-12-22", g => ({ ...g, lines: ["88 Tyt Mat", "20 Geo", "5 Saat 0 Dakika"] })); await ms(15); await a.kapat();
  const sb = S.istemci(); sb.offline = true; const b = storeOlustur({ sb, gecikme: 1, zamanAsimi: 500 }); b.sb = sb; b.olay = []; b.dinle("olay", x => b.olay.push(x)); acik.add(b); localStorage.setItem(sb.auth.storageKey || "x", ""); const p = b.baslat(); await ms(30); sb.offline = false; await p; await bekleKi(async () => b.durum().hal === "hazir" && (await b.esitle(), temiz(b)), 8000);
  assert.deepEqual(S.get("exams", "e3").mistakes.map(m => m.not || ""), ["", "depo notu"]); assert.deepEqual(S.get("log", "2026-12-22").lines, ["88 Tyt Mat", "20 Geo", "5 Saat 0 Dakika"]); assert.ok(!b.olay.some(o => o.tur === "geri-geldi"));
});
test("43 · önbellekte satırı olmayan bekleyen değişiklik tabanını korur; belge silinmişse yine geri gelir", async () => {
  const S = sunucu(), s = S.satir("exams", "e1"), d = () => { const x = bellekDepo(), veri = { ...s.data, note: "benim" }; x.ic.kuyruk.set("eski|exams/e1", { k: "exams/e1", coll: "exams", id: "e1", taban: s.data, tv: s.version, tt: s.updated_at, ilk: null, giden: null, sira: 1, n: 1, zaman: Date.now(), hata: null, veri }); return x };
  const a = await ac(S, { depo: d() }); await bekleKi(() => temiz(a)); assert.deepEqual([S.get("exams", "e1").note, S.get("exams", "e1").mistakes.length], ["benim", 1]); await a.kapat();
  S.sil("exams", "e1"); const b = await ac(S, { depo: d() }); await bekleKi(() => temiz(b)); assert.equal(S.get("exams", "e1").note, "benim");
});
test("44 · yanlış yazılmış yıl grafiği dondurmaz; eksende en çok 24 ad", async () => {
  const { netGrafik } = await import("../v2/js/grafik.js"), g = (...D) => String(netGrafik(D.map((date, i) => ({ id: "x" + i, date, name: "", net: 50 + i, ort: null })), { ad: "TYT" })), n = h => (h.match(/class="o"/g) || []).length;
  for (const y of ["0026", "0202", "1000", "1500", "1900"]) { const t = Date.now(), h = g(y + "-12-24", "2026-12-20"); assert.ok(Date.now() - t < 200, y); assert.ok(n(h) <= 12, y + " " + n(h)) }
  assert.deepEqual(g("2026-10-05", "2027-02-10").match(/class="o" style="[^"]*">([^<]+)/g).map(x => x.split(">")[1]), ["Kasım", "Aralık", "Ocak", "Şubat"]); assert.equal(n(g("2026-12-01", "2026-12-20")), 0);
});
test("45 · iç listelerdeki boş ögeler ve eksik ders hiçbir ekranı düşürmez", async () => {
  const S = sunucu(); S.remote("exams", "e9", { kind: "TYT", name: "B", date: "2026-12-20", scores: [{ ders: "Fizik", soru: 7, d: 6, y: 1, b: 0 }], mistakes: [{ ders: "Fizik", grup: "Optik", konu: "Ayna", durum: "Yanlış", testler: [null], saglam: [null] }, { ders: null, grup: "X", durum: "Yanlış" }, { durum: "Boş", testler: "yok" }] }); S.remote("meta", "config", { series: [null, { id: "s", label: "S", parts: [null, { ders: "Fizik", soru: 7 }] }], topics: {}, fetihStart: "2026-12-01" });
  const a = await ac(S), e = a.al("exams", "e9"), c = a.al("meta", "config"); assert.deepEqual([e.mistakes[0].testler, e.mistakes[0].saglam, e.mistakes[2].testler, c.series.length, c.series[0].parts.length], [[], [], [], 1, 1]);
  for (const sc of ["TYT", "AYT"]) { C.konuOzeti([e], c, sc); C.konuHaritasi([e], c, sc) } M.konuPuanlari({ exams: [e], cfg: c }, "2026-12-24"); C.fetihOzeti([e], c, "2026-12-24"); C.denemeTaslak("BRANS", { cfg: c, seriId: "s", bugun: "2026-12-24" });
});
test("46 · adında | olan konu haritada bir kez çıkar", () => {
  const E = [{ id: "a", kind: "TYT", date: "2026-12-20", scores: [], mistakes: [{ ders: "Matematik", grup: "Türev | İntegral", durum: "Yanlış", adet: 1 }] }], L = C.konuHaritasi(E, { topics: { "TYT|Matematik|Türev | İntegral": { s: "Çalışıyorum" }, "TYT|Fizik|Optik | Mercekler": { s: "Biliyorum" } } }, "TYT").flatMap(x => x[1]); assert.deepEqual(L.map(g => g.grup).sort(), ["Optik | Mercekler", "Türev | İntegral"]);
});
test("47 · öneri, konu sayfasıyla aynı kaybı sayar: konusu girilmiş ders, denemenin geri kalanı boş diye atlanmaz", () => {
  const s = (f, t) => [{ ders: "Fizik", soru: 7, d: 7 - f, y: f, b: 0 }, { ders: "Türkçe", soru: 40, d: 40 - t, y: t, b: 0 }], o = n => [{ ders: "Fizik", grup: "Optik", konu: "Optik", durum: "Yanlış", adet: n }];
  const E = [{ id: "a", kind: "TYT", date: "2026-12-10", scores: s(3, 7), mistakes: o(3) }, { id: "b", kind: "TYT", date: "2026-12-20", scores: s(2, 0), mistakes: o(2) }], P = M.konuPuanlari({ exams: E, cfg: {} }, "2026-12-24"), t = P.find(x => x.grup === "Optik"), g = C.konuOzeti(E, {}, "TYT").find(x => x.grup === "Optik");
  assert.equal(t.adet, g.tot); assert.deepEqual(t.cikan, [2, 2]); assert.equal(M.neden(t), "Son 2 denemenin 2'sinde kaçtı"); assert.ok(t.kayip > 2 && t.kayip < 3.2, String(t.kayip));
});
test("48 · sınav öne alınınca tekrar sınavdan önceye çekilir, tarih az kayınca yerinde kalır", async () => {
  const { bekleyenler, sonrakiGun: s } = await import("../v2/js/tekrar.js"), q = { id: "q", done: true, box: 4, gec: { adim: 1, next: "2027-01-20" }, reviews: [{ date: "2026-12-21", ok: true }] }, a = { id: "a", done: false, box: 3, next: "2027-01-12", reviews: [{ date: "2026-12-22", ok: true }] };
  assert.equal(s(q, "2027-01-10"), "2026-12-31"); assert.equal(s(a, "2027-01-10"), "2026-12-31"); assert.equal(s(q, "2027-01-25"), "2027-01-20"); assert.equal(s(q, "2027-06-19"), "2027-01-20"); assert.equal(q.gec.next, "2027-01-20");
  assert.deepEqual(bekleyenler([q, a], "2027-01-15", "2027-01-10"), []); assert.equal(s({ ...a, reviews: [{ date: "2027-01-05", ok: true }] }, "2027-01-10"), null);
});
test("49 · iki cihaz aynı soruyu çevrimdışı deftere taşıyınca tek kart olur, tekrar edilmiş kart başa dönmez", async () => {
  const S = sunucu(), a = await ac(S), b = await ac(S), tasi = s => s.toplu("deftere", tx => { const r = C.deftereTasi(tx.al("exams", "e1"), 0, "2026-12-24"); if (!tx.al("defter", r.q.id)) tx.yaz("defter", r.q.id, r.q); tx.guncelle("exams", "e1", () => r.e) });
  a.sb.offline = b.sb.offline = true; tasi(a); const id = a.hepsi("defter")[0].id; a.guncelle("defter", id, q => tekrarla(q, true, "2026-12-25", "2027-06-19")); tasi(b); a.sb.offline = false; await a.esitle(); await bekleKi(() => temiz(a)); b.sb.offline = false; await bekleKi(async () => (await b.esitle(), temiz(b)));
  assert.equal(S.docs.filter(d => d.coll === "defter").length, 1); const k = S.get("defter", id); assert.deepEqual([k.box, k.next, k.reviews.length], [1, "2026-12-28", 1]); assert.equal(S.get("exams", "e1").mistakes[0].defter, id);
  const M2 = [{ ders: "Fizik", grup: "Optik", konu: "Ayna", durum: "Yanlış" }, { ders: "Fizik", grup: "Optik", konu: "Ayna", durum: "Yanlış" }], e = { id: "z", kind: "TYT", mistakes: M2, scores: [] }; assert.notEqual(C.kartKimligi(e, 0), C.kartKimligi(e, 1));
});
test("50 · aynı günün iki 'Neden kaçtı?' satırı da kalır; okunamayan tarih geri yüklenir ve geri alınır", async () => {
  const k = x => ({ id: "q", box: 0, neden: x }), y = birlestir("defter", "q", k({}), k({ "2026-12-24": "işaret" }), k({ "2026-12-24": "birim" }), { kayip: [] }); assert.equal(y.neden["2026-12-24"], "birim · işaret");
  const S = sunucu(); S.remote("exams", "e9", { kind: "TYT", name: "Eski", date: "", scores: [], mistakes: [] }); const a = await ac(S), g = a.guncelle("exams", "e9", e => ({ ...e, date: "Aralık sonu" })); assert.ok(g); assert.equal(a.hamTarih("e9"), "Aralık sonu"); assert.ok(a.geriAl(g)); assert.equal(a.hamTarih("e9"), "");
});
