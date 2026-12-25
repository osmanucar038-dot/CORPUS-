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
test("2 · aynı alanı iki cihaz değiştirince yenisi gerçekten yazılır, eski yazı bildirilir", async () => {
  const S = sunucu({ realtime: false }), a = await ac(S), b = await ac(S); a.sb.offline = true; a.guncelle("exams", "e1", e => ({ ...e, note: "eski yazı" })); await ms(15); b.guncelle("exams", "e1", e => ({ ...e, note: "başka" })); await bekleKi(() => temiz(b));
  await ms(5); a.guncelle("exams", "e1", e => ({ ...e, note: "en yeni yazı" })); a.sb.offline = false; await a.esitle(); await bekleKi(() => temiz(a));
  assert.equal(S.get("exams", "e1").note, "en yeni yazı"); assert.match(a.olay.find(o => o.tur === "metin-kaybi")?.metin || "", /başka/);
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
