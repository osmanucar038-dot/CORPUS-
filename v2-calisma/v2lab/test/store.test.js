import test from "node:test"; import assert from "node:assert/strict";
import "./sahte-supabase.js"; import { storeOlustur, bellekDepo } from "../v2/js/store.js"; import { esitVeri, klon } from "../v2/js/birles.js"; import * as C from "../v2/js/core.js"; import { sahteVeri } from "./_eski.js";
const ms = n => new Promise(r => setTimeout(r, n)); const bekleKi = async (f, n = 4000) => { const t = Date.now(); while (!(await f())) { if (Date.now() - t > n) assert.fail("beklenen olmadı: " + f); await ms(5) } };
const m = (konu, x = {}) => ({ ders: "Fizik", grup: "Optik", konu, tip: "", durum: "Yanlış", adet: 1, calisma: C.CALISMA[0], ...x });
const DOCS = () => [{ coll: "exams", id: "e1", data: { kind: "TYT", name: "Alfa", date: "2026-12-20", scores: [], mistakes: [m("A"), m("B"), m("C")] } }, { coll: "exams", id: "e2", data: { kind: "TYT", name: "Beta", date: "2026-12-21", scores: [], mistakes: [m("Z")] } }, { coll: "meta", id: "config", data: { series: [], topics: {}, fetihStart: "2026-12-01", temaV: 1 } }, { coll: "plan", id: "2026-12-23", data: { date: "2026-12-23", ifthen: "", blocks: [{ id: "a", ders: "Geometri", is: "", done: true }, { id: "b", ders: "Fizik", is: "", done: true }] } }];
const acik = new Set(); const ac = async (sunucu, { depo = bellekDepo(), sb = sunucu.istemci(), gecikme = 1, zamanAsimi = 500, baslat = true } = {}) => { const s = storeOlustur({ sb, depo, gecikme, zamanAsimi }); s.sb = sb; s.depo = depo; s.olaylar = []; s.dinle("olay", o => s.olaylar.push(o.tur)); acik.add(s); if (baslat) s.ilk = await s.baslat(); return s };
const sunucu = (o = {}) => sahteSunucu({ docs: DOCS(), latency: 2, ...o }); const temiz = s => s.durum().bekleyen === 0 && s.durum().bekleyenFoto === 0;
test.afterEach(async () => { for (const s of acik) await s.kapat(); acik.clear() });
const kod = (s, i, k, e = "e1") => s.guncelle("exams", e, x => C.kodVer(x, i, k), { etiket: "Kod" }), testEk = (s, i, id, e = "e1") => s.guncelle("exams", e, x => C.testEkle(x, i, { date: "2026-12-24", id }));

test("açılış: ilk sefer sunucudan, sonra ağsız önbellekten", async () => {
  const S = sunucu(), a = await ac(S); assert.equal(a.ilk, "hazir"); assert.equal(a.hepsi("exams").length, 2); assert.equal(a.al("exams", "e1").id, "e1"); assert.ok(Object.isFrozen(a.al("exams", "e1").mistakes)); await a.kapat();
  const sb = S.istemci(); sb.offline = true; const b = await ac(S, { depo: a.depo, sb }); assert.equal(b.ilk, "hazir"); assert.equal(b.hepsi("exams").length, 2); await bekleKi(() => b.durum().metin === "Çevrimdışı");
  sb.yenilenemez = true; await b.kapat(); const c = await ac(S, { depo: a.depo, sb }); assert.equal(c.ilk, "hazir", "süresi dolmuş oturum çevrimdışı açılışı engellemez");
});
test("hızlı dokunuş: hiçbir yazma kaybolmaz, istekler birleşir", async () => {
  const S = sunucu({ latency: 8 }), a = await ac(S); S.log.length = 0;
  for (let i = 0; i < 30; i++) { testEk(a, i % 3, "t" + i); assert.equal(a.al("exams", "e1").mistakes.flatMap(x => x.testler || []).length, i + 1); if (i % 4 === 0) await ms(3) }
  await bekleKi(() => temiz(a)); assert.equal(S.get("exams", "e1").mistakes.flatMap(x => x.testler).length, 30); assert.ok(S.log.length < 15, "istek: " + S.log.length); assert.deepEqual(a.olaylar, []);
});
test("sürüm denetimi: iki cihaz aynı belgeye canlı bağlantı olmadan yazar", async () => {
  const S = sunucu({ realtime: false }), a = await ac(S), b = await ac(S); await bekleKi(() => a.durum().canli && b.durum().canli); kod(a, 0, "K"); await bekleKi(() => temiz(a)); kod(b, 1, "Z"); testEk(b, 0, "x"); await bekleKi(() => temiz(b));
  const d = S.get("exams", "e1").mistakes; assert.deepEqual([d[0].hk, d[1].hk, d[0].testler.length], ["K", "Z", 1]); assert.ok(b.olaylar.includes("birlesti")); await a.esitle(); assert.equal(a.al("exams", "e1").mistakes[1].hk, "Z");
});
test("eski uygulama belgeyi bütün yazar: canlı gelir, bekleyenle birleşir", async () => {
  const S = sunucu(), a = await ac(S); await bekleKi(() => a.durum().canli); const eski = S.get("exams", "e1"); eski.mistakes[2].hk = "O"; eski.updatedAt = new Date().toISOString(); a.sb.offline = true; kod(a, 0, "K"); S.remote("exams", "e1", eski); a.sb.offline = false; assert.ok(await a.esitle());
  const d = S.get("exams", "e1").mistakes; assert.deepEqual(d.map(x => x.hk), ["K", undefined, "O"]); S.remote("exams", "e9", { ...eski, name: "Yeni" }); await bekleKi(() => a.al("exams", "e9")?.name === "Yeni"); S.sil("exams", "e9"); await bekleKi(() => !a.al("exams", "e9"));
  S.govdesiz = true; S.remote("exams", "e8", eski); await bekleKi(() => a.al("exams", "e8"), 2000);
});
test("yanıtı kaybolan yazma: tekrar etmez, sonraki geri alma da geçer", async () => {
  const S = sunucu(), a = await ac(S); a.sb.dusur = 1; const g = testEk(a, 0, "t1"); await bekleKi(() => S.get("exams", "e1").mistakes[0].testler?.length === 1); await ms(20); a.geriAl(g); await a.esitle(); await bekleKi(() => temiz(a)); assert.equal(S.get("exams", "e1").mistakes[0].testler?.length ?? 0, 0);
  a.sb.dusur = 1; a.yaz("defter", "q1", { konu: "x", reviews: [] }); await ms(30); await a.esitle(); await bekleKi(() => temiz(a)); assert.equal(S.docs.filter(d => d.coll === "defter").length, 1);
  a.sb.dusur = 1; a.sil("defter", "q1"); await ms(30); await a.esitle(); await bekleKi(() => temiz(a)); assert.equal(S.docs.filter(d => d.coll === "defter").length, 0);
});
test("çevrimdışı kuyruk kapanıp açılınca sürer; başka sekmenin kuyruğu da alınır", async () => {
  const S = sunucu(), a = await ac(S); a.sb.offline = true; kod(a, 0, "K"); a.yaz("log", "2026-12-24", { date: "2026-12-24", lines: ["10 geo"], items: [], min: 5 }); a.sil("exams", "e2"); await ms(10); assert.match(a.durum().metin, /^Çevrimdışı · 3 değişiklik bekliyor$/);
  const depo = bellekDepo(a.depo.ic); await a.kapat(); S.remote("exams", "e1", { ...S.get("exams", "e1"), name: "Alfa 2" });
  const sb = S.istemci(); sb.offline = true; const b = await ac(S, { depo, sb }); assert.equal(b.al("exams", "e1").mistakes[0].hk, "K"); assert.equal(b.al("exams", "e2"), undefined); assert.ok(b.al("log", "2026-12-24")); assert.equal(b.gecmis().length, 3);
  assert.ok(b.geriAl(b.gecmis()[2].id), "geri alma yeniden açılışta da çalışır"); kod(b, 1, "Y"); sb.offline = false; await b.esitle(); await bekleKi(() => temiz(b)); const d = S.get("exams", "e1"); assert.deepEqual([d.name, d.mistakes[0].hk, d.mistakes[1].hk], ["Alfa 2", undefined, "Y"]); assert.equal(S.get("exams", "e2"), undefined); await ms(10); assert.equal(depo.ic.kuyruk.size, 0);
  const x = await ac(S, { depo }), y = await ac(S, { depo }); x.sb.offline = y.sb.offline = true; testEk(x, 0, "x"); testEk(y, 0, "y"); await ms(10); await x.kapat(); await y.kapat(); const z = await ac(S, { depo }); await bekleKi(() => temiz(z)); assert.deepEqual(S.get("exams", "e1").mistakes[0].testler.map(t => t.id).sort(), ["x", "y"]);
});
test("oturum düşünce boş yanıt silinme sayılmaz; veri ve kuyruk kalır, girişte gider", async () => {
  const S = sunucu(), a = await ac(S); await bekleKi(() => a.durum().canli); a.sb.offline = true; kod(a, 0, "K"); await ms(5); a.sb.offline = false; a.sb.userId = "u9"; await a.esitle(); assert.equal(a.durum().hal, "erisim-yok"); assert.equal(a.hepsi("exams").length, 2); assert.equal(a.durum().bekleyen, 1);
  a.sb.userId = "u1"; a.sb.oturumDustu(); assert.equal((await a.giris("a@b", "yanlis")).hata, "E-posta ya da şifre yanlış"); assert.ok((await a.giris("a@b", "123456")).tamam); await bekleKi(() => temiz(a)); assert.equal(S.get("exams", "e1").mistakes[0].hk, "K");
  a.sb.oturumDustu(); await ms(5); assert.equal(a.durum().hal, "giris"); kod(a, 1, "Z"); assert.equal(a.durum().bekleyen, 1);
});
test("silme: değişmemişse gider; başka cihaz düzenlediyse silinmez; silinen ama düzenlenen geri gelir", async () => {
  const S = sunucu({ realtime: false }), a = await ac(S), b = await ac(S); await ms(20); const e2 = S.get("exams", "e2"); kod(b, 0, "K", "e2"); await bekleKi(() => temiz(b)); a.sil("exams", "e2"); await bekleKi(() => temiz(a)); assert.equal(a.al("exams", "e2").mistakes[0].hk, "K"); assert.ok(a.olaylar.includes("silme-iptal"));
  a.sil("exams", "e2"); await bekleKi(() => temiz(a)); assert.equal(S.get("exams", "e2"), undefined); kod(b, 0, "Y", "e2"); await bekleKi(() => temiz(b)); assert.equal(S.get("exams", "e2").mistakes[0].hk, "Y");
  // Silinip aynı sürüm numarasıyla yeniden açılan belge ezilmez
  await a.esitle(); S.sil("exams", "e1"); S.remote("exams", "e1", { ...e2, name: "Bambaşka", mistakes: [m("Q")] }); assert.equal(S.satir("exams", "e1").version, 1); a.sb.offline = true; kod(a, 0, "K"); await ms(10); a.sb.offline = false; await a.esitle(); await bekleKi(() => temiz(a)); assert.equal(S.get("exams", "e1").name, "Bambaşka");
});
test("plan taslağı: iki cihaz aynı gün planını aynı anda açar", async () => {
  const S = sunucu({ realtime: false }), a = await ac(S), b = await ac(S), g = "2026-12-24", isaret = (s, id) => s.guncelle("plan", g, p => C.planIsaretle(p, id, true), { taslak: (({ auto, ...p }) => p)(C.planGetir(s.hepsi("plan"), g, g)) });
  a.sb.offline = b.sb.offline = true; const u = isaret(a, "a"); isaret(b, "b"); isaret(a, "b"); a.geriAl(u); isaret(a, "a"); a.sb.offline = b.sb.offline = false; await a.esitle(); await b.esitle(); await bekleKi(() => temiz(a) && temiz(b)); assert.deepEqual(S.get("plan", g).blocks.map(x => x.done), [true, true]);
});
test("geri al: yalnız o adım; birden çok belge birlikte", async () => {
  const S = sunucu(), a = await ac(S), t1 = testEk(a, 0, "t1"); testEk(a, 0, "t2"); kod(a, 1, "K"); assert.ok(a.geriAl(t1)); assert.deepEqual(a.al("exams", "e1").mistakes[0].testler.map(t => t.id), ["t2"]); assert.equal(a.al("exams", "e1").mistakes[1].hk, "K"); assert.equal(a.geriAl(t1), false);
  const { q, e } = C.deftereTasi(klon(a.al("exams", "e1")), 2, "2026-12-24"); let n = 0, boy = 0; const birak = a.dinle("*", K => { n++; boy = K.length }); const g = a.toplu("Deftere taşındı", tx => { tx.yaz("defter", q.id, q); tx.yaz("exams", "e1", e) }); await ms(0); birak(); assert.deepEqual([n, boy], [1, 2]); await bekleKi(() => temiz(a)); assert.equal(S.get("defter", q.id).from, "e1|2"); assert.ok(a.geriAl(g)); await bekleKi(() => temiz(a)); assert.equal(S.get("defter", q.id), undefined); assert.equal(S.get("exams", "e1").mistakes[2].defter, undefined); assert.equal(S.get("exams", "e1").mistakes[1].hk, "K");
  const s = a.sil("exams", "e2"); await bekleKi(() => temiz(a)); assert.ok(a.geriAl(s)); await bekleKi(() => temiz(a)); assert.equal(S.get("exams", "e2").name, "Beta"); assert.equal(a.guncelle("exams", "e1", x => x), null); assert.equal(a.guncelle("exams", "yok", x => x), null);
});
test("form: açıkken gelen değişiklik kaydederken ezilmez", async () => { const S = sunucu(), a = await ac(S); await bekleKi(() => a.durum().canli); const ilk = a.al("exams", "e1"), f = klon(ilk); f.name = "Alfa düzeltildi"; const r = S.get("exams", "e1"); r.mistakes[0].hk = "K"; S.remote("exams", "e1", r); await bekleKi(() => a.al("exams", "e1").mistakes[0].hk); a.yaz("exams", "e1", f, { ilk }); await bekleKi(() => temiz(a)); const d = S.get("exams", "e1"); assert.deepEqual([d.name, d.mistakes[0].hk], ["Alfa düzeltildi", "K"]) });
test("çıkış yerel veriyi siler; bekleyen varsa önce sorar", async () => {
  const S = sunucu(), a = await ac(S); a.sb.offline = true; kod(a, 0, "K"); await ms(5); assert.deepEqual(await a.cikis(), { tamam: false, bekleyen: 1 }); assert.equal(a.hepsi("exams").length, 2); assert.ok((await a.cikis({ zorla: true })).tamam); assert.equal(a.hepsi("exams").length, 0); assert.ok(Object.values(a.depo.ic).every(x => !x.size)); assert.equal(a.durum().hal, "giris");
  a.sb.offline = false; a.sb.oturum = false; const b = await ac(S, { depo: a.depo, sb: a.sb }); assert.equal(b.ilk, "giris"); assert.ok((await b.giris("a@b", "123456")).tamam); assert.equal(b.al("exams", "e1").mistakes[0].hk, undefined);
  await b.kapat(); const sb = S.istemci(); sb.userId = "u2"; const c = await ac(S, { depo: a.depo, sb }); assert.equal(c.ilk, "erisim-yok"); assert.equal(c.hepsi("exams").length, 0, "başka hesap eski veriyi görmez");
});
test("tek belgenin hatası diğerlerini durdurmaz", async () => { const S = sunucu(), a = await ac(S); S.hata = ({ op, yuk }) => op === "update" && yuk.data.name === "Alfa" ? { status: 400, error: { code: "22P02", message: "bozuk" } } : null; kod(a, 0, "K"); kod(a, 0, "Y", "e2"); await bekleKi(() => S.get("exams", "e2").mistakes[0].hk === "Y"); await bekleKi(() => a.durum().metin === "1 değişiklik gönderilemedi"); S.hata = null; await a.esitle(); await bekleKi(() => temiz(a)); assert.equal(S.get("exams", "e1").mistakes[0].hk, "K"); assert.equal(a.durum().metin, "Eşitlendi") });
test("ilk açılışta ağ yoksa bağlanınca gelir", async () => { const S = sunucu(), sb = S.istemci(); sb.offline = true; const a = await ac(S, { sb }); assert.equal(a.ilk, "yukleniyor"); sb.offline = false; await bekleKi(() => a.durum().hal === "hazir", 5000); assert.equal(a.hepsi("exams").length, 2) });
test("yalnız değişen belgeler indirilir; 1200 belgede sayfalama tam", async () => {
  const S = sunucu({ docs: Array.from({ length: 1200 }, (_, i) => ({ coll: "log", id: "g" + i, data: { min: i } })), realtime: false }), a = await ac(S); assert.equal(a.hepsi("log").length, 1200); await a.esitle(); S.remote("log", "g7", { min: 999 }); S.sil("log", "g8"); S.istek = []; await a.esitle(); assert.equal(a.al("log", "g7").min, 999); assert.equal(a.al("log", "g8"), undefined); assert.equal(S.istek.filter(x => x.alan?.includes("data")).length, 2);
});
test("fotoğraf: çevrimdışı sıra, yükleme, önbellek", async () => {
  const S = sunucu({ blobs: [{ id: "b1", mime: "image/png", b64: btoa("resim") }] }), a = await ac(S); assert.equal(Buffer.from((await a.foto.al("b1")).bytes).toString(), "resim"); a.sb.offline = true; assert.ok(await a.foto.al("b1")); await assert.rejects(a.foto.al("b2")); await a.foto.koy("czs-q", "application/json", [{ p: ["ğüş"] }]); assert.equal(a.durum().bekleyenFoto, 1); assert.deepEqual(await a.foto.json("czs-q"), [{ p: ["ğüş"] }]);
  const depo = bellekDepo(a.depo.ic); await a.kapat(); const b = await ac(S, { depo }); await bekleKi(() => S.blobs.length === 2); assert.equal(decodeURIComponent(escape(atob(S.blobs[1].b64))), '[{"p":["ğüş"]}]', "eski kalem ekranı okuyabilir"); await bekleKi(() => temiz(b)); assert.equal(await b.foto.al("yok"), null);
  S.blobs[1].b64 = btoa("[1]"); assert.deepEqual(await b.foto.json("czs-q"), [1], "çizgi kaydı hep taze");
});
test("dayanıklılık: 3 cihaz, kopma, kayıp yanıt, silme ve geri alma; hepsi aynı sonuca varır", async () => {
  for (let tur = +(process.env.BAS || 0), bit = tur + +(process.env.TUR || 12); tur < bit; tur++) {
    let s = 100 + tur * 7; const R = n => (s = s * 48271 % 2147483647) % n; const S = sunucu({ latency: 1, realtime: tur % 3 !== 0 }), L = await Promise.all([ac(S), ac(S), ac(S)]), beklenen = new Set(); let no = 0;
    for (let i = 0; i < 90; i++) {
      const a = L[R(3)], e = a.al("exams", "e1"), k = R(10), n = e.mistakes.length;
      if (k < 5) { const id = "t" + no++; if (testEk(a, R(n), id)) { beklenen.add(id); if (!R(4)) { const g = a.gecmis()[0].id; if (R(2)) await ms(R(6)); if (a.geriAl(g)) beklenen.delete(id) } } }
      else if (k < 7) kod(a, R(n), "KYİOZ"[R(5)]); else if (k === 7) a.guncelle("exams", "e1", x => C.yanlisEkle(x, { ders: "Fizik", grup: "Optik", konu: "Ek" + no++ })); else if (k === 8 && !R(3)) { const d = S.get("exams", "e1"), id = "t" + no++, x = d.mistakes[R(d.mistakes.length)]; x.testler = [...(x.testler || []), { date: "2026-12-24", d: null, y: null, b: null, id }]; x.calisma = C.CALISMA[1]; if (R(2)) d.mistakes.splice(1, 0, m("Eski" + no++)); d.updatedAt = new Date().toISOString(); S.remote("exams", "e1", d); beklenen.add(id) } else if (k === 8) a.sb.offline = !a.sb.offline; else a.sb.dusur = 1;
      if (R(2)) await ms(R(5));
    }
    L.forEach(a => { a.sb.offline = false; a.sb.dusur = 0 }); for (let i = 0; i < 6; i++) for (const a of L) await a.esitle(); await bekleKi(() => L.every(temiz));
    for (const a of L) await a.esitle(); const d = S.get("exams", "e1"), son = d.mistakes.flatMap(x => (x.testler || []).map(t => t.id)); assert.deepEqual({ kayip: [...beklenen].filter(x => !son.includes(x)), fazla: son.filter((x, i) => !beklenen.has(x) || son.indexOf(x) !== i) }, { kayip: [], fazla: [] }, "tur " + tur);
    const ek = d.mistakes.filter(x => x.konu.startsWith("Ek")).map(x => x.konu); assert.equal(new Set(ek).size, ek.length); for (const a of L) assert.ok(esitVeri(a.al("exams", "e1"), { ...d, id: "e1" })); for (const a of L) await a.kapat();
  }
});
test("gerçekçi veriyle açılış ve özet hızı", async () => { const v = sahteVeri(), S = sahteSunucu({ docs: v.docs, blobs: v.blobs, latency: 1 }), a = await ac(S); const t = performance.now(); for (let i = 0; i < 50; i++) { C.konuOzeti(a.hepsi("exams"), a.al("meta", "config"), "TYT"); C.fetihOzeti(a.hepsi("exams"), a.al("meta", "config"), "2026-12-24") } assert.ok(performance.now() - t < 1500); assert.equal(a.hepsi("exams").length, v.docs.filter(d => d.coll === "exams").length) });
