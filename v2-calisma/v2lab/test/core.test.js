import test from "node:test"; import assert from "node:assert/strict";
import { eski, sahteVeri, yukle, duz, BUGUN } from "./_eski.js"; import * as C from "../v2/js/core.js";
const E = eski(); const { docs } = sahteVeri();
// Sahte veriye uç durumlar: testli bilinmeyen konu, defterdeki, adet>1, tarihsiz, kayitNet, tutmayan toplam, yinelenen konu
let s = 11; const R = n => (s = s * 48271 % 2147483647) % n;
const uclar = docs => { const D = structuredClone(docs); for (const d of D.filter(d => d.coll === "exams")) { d.data.mistakes.forEach(m => { if (!R(9)) m.defter = "q" + R(99); if (!R(7)) m.adet = 1 + R(4); if (!R(25)) m.adet = ""; if (!R(12)) m.testler = [{ date: "2026-12-" + (10 + R(15)), d: null, y: null, b: null }, { date: "2026-12-24", d: 9, y: 1, b: 0 }]; if (!R(15)) delete m.calisma }); if (!R(8)) d.data.scores[0].kayitNet = 3.5; if (!R(8)) d.data.scores[0].d++; if (!R(12)) d.data.ignoreMissCheck = true; if (!R(10)) delete d.data.no } return D };
const setler = [docs, uclar(docs), uclar(docs), uclar(docs).slice(0, 9), []];
const say = g => ({ ders: g.ders, grup: g.grup, gY: g.gY, gB: g.gB, bY: g.bY, bB: g.bB, u: g.u, tot: g.tot, done: g.done, sc: g.sc, t: g.t, rows: g.rows.map(r => r.e.id + "|" + r.i) });
setler.forEach((D, n) => test(`eski uygulamayla aynı sayılar · veri ${n}`, () => {
  const S = yukle(E, D), X = duz(S.exams), cfg = duz(S.cfg), log = duz(S.log), plans = duz(S.plans), defter = duz(S.defter);
  for (const e of X) { const o = S.exams.find(x => x.id === e.id); assert.equal(C.denemeNet(e), E.exNet(o)); assert.equal(C.denemeSoru(e), E.exSoru(o)); assert.equal(C.denemeEksik(e), E.exMiss(o)); assert.equal(C.denemeYB(e), E.exYB(o)); assert.equal(C.etiket(e, cfg), E.label(o)); assert.equal(C.sayi2(C.denemeNet(e)), E.f2(E.exNet(o))) }
  assert.deepEqual(C.uyarilar(X, cfg).map(w => ({ id: w.id, t: w.metin })), duz(E.warnings()));
  for (const k of ["TYT", "AYT"]) { assert.deepEqual(duz(C.konuOzeti(X, cfg, k).map(say)), duz([...E.agg(k)].map(say))); assert.deepEqual(C.genel(X, k).map(e => e.id), duz((k === "TYT" ? E.tytG() : E.aytG()).map(e => e.id))) }
  for (const z of cfg.series) { assert.deepEqual(C.bransi(X, z.id).map(e => e.id), duz(E.brOf(z.id).map(e => e.id))); assert.deepEqual(C.eksikNolar(X, z.id, 15), duz(E.missingNos(z.id, 15))) }
  for (const src of ["hepsi", "genel", "brans"]) {
    S.fh.src = src; const o = E.fhList(), y = C.fetihListesi(X, cfg, src); assert.deepEqual(y.map(e => e.id), duz(o.map(e => e.id))); assert.deepEqual(C.fetihSay(y, cfg), duz(E.fhStats(o)));
    const L = E.fmLayout(o), B = C.fetihYerlesimi(C.fetihBolgeleri(y, cfg)); const eskiR = L.regs.filter(r => r.N); // eski kod 0 yanlışlı derse de boş hücre açar
    if (L.regs.every(r => r.N)) assert.deepEqual(B.map(b => ({ d: b.ders, h: b.hucreler })), duz(eskiR.map(r => ({ d: r.ders, h: r.cells }))));
    assert.deepEqual(B.map(b => [b.ders, b.karolar.map(z => [z.e.id, z.mi, z.k, z.on])]), duz(eskiR.map(r => [r.ders, r.tiles.map(z => [z.e.id, z.mi, z.k, z.on])])));
    E.fhReport(); assert.equal(C.fetihRaporu(X, cfg, BUGUN, src), E.pano());
  }
  S.fh.src = "hepsi"; assert.equal(C.fetihOzeti(X, cfg, BUGUN).kalan, E.fhOpen());
  assert.deepEqual(C.kodListesi(X, cfg).map(x => x.k), duz(E.kodList().map(x => x.k)));
  for (const d of log) { assert.equal(C.haftaBasi(d.date), E.wkStart(d.date)); assert.equal(C.gunAdi(d.date), E.dayName(d.date)); assert.equal(C.gunSoru(d), E.daySoru(d)); const w = C.haftaBasi(d.date), a = C.haftaOzeti(log, w); assert.deepEqual(a, duz(E.weekSum(w))); assert.equal(C.haftaMetni(a), E.weekText(E.weekSum(w))); d.items.forEach(i => assert.equal(C.ajandaDersi(i), E.ajKey(i))) }
  assert.deepEqual(C.defterBekleyen(defter, BUGUN).map(q => q.id), duz(E.dfDue().map(q => q.id)));
  for (const g of ["2026-12-20", "2026-12-22", "2026-12-24", "2026-12-25", "2027-01-01"]) assert.deepEqual(C.planGetir(plans, g, BUGUN), duz(E.planOf(g)));
}));
test("ajanda özeti eski ekrandaki sayılar", () => {
  const S = yukle(E, docs), log = duz(S.log), m = { innerHTML: "" }; try { E.vAjanda(m) } catch { } const o = C.ajandaOzeti(log, BUGUN);
  assert.ok(m.innerHTML.includes(`<h1>Son 7 gün ${C.sure(o.son7.dk)}, ${o.son7.soru} soru</h1>`)); assert.ok(m.innerHTML.includes(`<b>${C.sure(o.gunlukDk)}</b><span>çalışılan günlerde`)); assert.ok(m.innerHTML.includes(`<b>${C.binlik(o.soru)}</b><span>günde ort. ${o.gunlukSoru}`)); assert.ok(m.innerHTML.includes(`<b>${C.sure(o.rekor.min)}</b>`)); assert.ok(m.innerHTML.includes(`<b>${o.bos}</b><span>offday`));
});
test("Fetih kuralları", () => {
  const e = { id: "x", kind: "TYT", date: "2026-12-20", scores: [], mistakes: [] }, cfg = { fetihStart: "2026-12-01", topics: { "TYT|Fizik|Optik": { s: "Bilmiyorum" }, "TYT|Kimya|Mol": { s: "Biliyorum" } } }, m = x => ({ ders: "Fizik", grup: "Isı", durum: "Yanlış", adet: 1, ...x }), n = x => C.fetihAdet(m(x), e, cfg);
  assert.equal(n({}), 1); assert.equal(n({ adet: 3 }), 3); assert.equal(n({ defter: "q" }), 0); assert.equal(n({ grup: "Optik" }), 0); assert.equal(n({ grup: "Optik", testler: [{}] }), 1); assert.equal(n({ tip: "BİLİNMEYEN KONU" }), 0); assert.equal(n({ ders: "Kimya", grup: "Mol", tip: "BİLİNMEYEN KONU" }), 1);
  // Her bölge bitişik, hücreler tekrarsız (büyük harita dahil)
  const buyuk = C.fetihYerlesimi(Array.from({ length: 10 }, (_, i) => ({ ders: "d" + i, t: [3, 40, 1, 90, 7, 25, 2, 60, 11, 120][i], karolar: [] }))), hep = new Set();
  for (const b of buyuk) { const B = new Set(b.hucreler.map(String)), g = [b.hucreler[0]], v = new Set([String(g[0])]); for (const [q, r] of g) for (const [a, c] of C.ALTIGEN_YON) { const k = String([q + a, r + c]); if (B.has(k) && !v.has(k)) { v.add(k); g.push([q + a, r + c]) } } assert.equal(v.size, b.t); b.hucreler.forEach(h => { assert.ok(!hep.has(String(h))); hep.add(String(h)) }) }
});
test("değişiklik işlevleri girdiyi bozmaz, eski kurallarla yazar", async () => {
  const S = yukle(E, docs); let yazilan = {}; S.db = { doc: p => ({ set: async d => { yazilan[p] = duz(d) } }) };
  const ex = S.exams.find(e => e.mistakes.some(m => !m.defter)), mi = ex.mistakes.findIndex(m => !m.defter), e = duz(ex), kopya = JSON.stringify(e);
  const id = await E.toDefter(ex.id, mi), t = C.deftereTasi(e, mi, BUGUN); assert.equal(JSON.stringify(e), kopya); const at = x => { const { id, updatedAt, defter, ...k } = x; return k };
  assert.deepEqual(at(t.q), at(yazilan["defter/" + id])); assert.equal(t.e.mistakes[mi].defter, t.q.id); assert.equal(C.deftereTasi(t.e, mi, BUGUN), null); assert.equal(C.defterBagiKaldir([t.e], t.q.id)[0].mistakes[mi].defter, undefined);
  for (const ok of [true, false]) for (const q of duz(S.defter)) { yazilan = {}; await E.dfReview(q.id, ok); const { updatedAt, ...o } = yazilan["defter/" + q.id], { updatedAt: _, ...y } = C.defterTekrar(q, ok, BUGUN); assert.deepEqual(y, o) }
  let x = { id: "a", mistakes: [{ ders: "Fizik", adet: 2 }], scores: [] }; x = C.testEkle(x, 0, { date: BUGUN }); assert.equal(x.mistakes[0].calisma, undefined); x = C.testEkle(x, 0, { date: BUGUN, d: 9 }); assert.equal(x.mistakes[0].calisma, C.CALISMA[2]); assert.equal(C.testSil(x, 0, 0).mistakes[0].testler.length, 1);
  assert.equal(C.kodVer(C.kodVer(x, 0, "İ"), 0, "").mistakes[0].hk, undefined);
});
test("deneme formu, konu durumu, öneri", () => {
  const S = yukle(E, docs), X = duz(S.exams), cfg = duz(S.cfg); let t = C.denemeTaslak("TYT", { bugun: BUGUN }); t.name = "Limit İ"; t.scores[0].y = 5; t.mistakes.push({ ders: "Fizik", grup: "", konu: "Optik" }, { ders: "Fizik", grup: "", konu: "" });
  let k = C.denemeKaydi(t); assert.deepEqual(k.scores[0], { ders: "Türkçe", soru: 40, d: 35, y: 5, b: 0 }); assert.equal(k.mistakes.length, 1); assert.equal(k.mistakes[0].grup, "Optik"); assert.match(k.id, /^tyt-limit-.*2026-12-24$/); assert.equal("no" in k, false);
  t = C.denemeTaslak("BRANS", { exams: X, cfg, seriId: "bio", bugun: BUGUN }); assert.equal(t.no, 13); k = C.denemeKaydi(t); assert.equal(k.id, "br-bio-13"); assert.equal(k.scores[0].d, 12);
  assert.deepEqual(C.denemeKaydi({ ...C.fullDeneme(cfg.series[1], 4), mistakes: [] }).full, true);
  let c = C.konuYaz(cfg, "TYT|Fizik|Yeni", { s: "Bilmiyorum" }, BUGUN); assert.deepEqual(c.topics["TYT|Fizik|Yeni"], { s: "Bilmiyorum", u: BUGUN }); assert.ok(C.konuHaritasi(X, c, "TYT").find(x => x[0] === "Fizik")[1].some(g => g.grup === "Yeni" && g.tot === 0)); assert.equal(C.konuYaz(c, "TYT|Fizik|Yeni", { s: "" }, BUGUN).topics["TYT|Fizik|Yeni"], undefined);
  const o = C.oneriler({ exams: X, cfg, log: duz(S.log), planlar: duz(S.plans), defter: duz(S.defter) }, BUGUN); assert.equal(o[0].ders, "Branş (2 Bio + 1 Kim)"); assert.ok(o[0].blokId);
  assert.equal(C.oneriler({ exams: X, cfg, log: [], planlar: [], defter: [] }, BUGUN)[0].ders, "Geometri");
  const e = { id: "z", mistakes: [{ ders: "a", konu: "1" }, { ders: "b", konu: "2" }] }; assert.equal(C.yanlisYeri({ ...e, mistakes: [{ ders: "yeni", konu: "0" }, ...e.mistakes] }, 0, e.mistakes[0]), 1); assert.equal(C.yanlisYeri(e, 1, { ders: "yok" }), -1);
  assert.equal(C.gunEkle("2026-12-31", 1), "2027-01-01"); assert.deepEqual(C.isSuresi("Benzerlik s. 40–60 (1.5 sa)"), ["Benzerlik s. 40–60", "1.5 sa"]);
  const T = C.karsilastir(C.genel(X, "TYT"), "TYT").at(-1); assert.equal(T.soru, 120); assert.equal(T.netler.length, 5);
});
