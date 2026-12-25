import test from "node:test"; import assert from "node:assert/strict";
import { birlestir, esit, esitVeri, klon } from "../v2/js/birles.js"; import { gunKur } from "../v2/js/ajanda-metin.js";
const m = (konu, x = {}) => ({ ders: "Fizik", grup: "Optik", konu, tip: "", durum: "Yanlış", adet: 1, ...x }), ex = (mistakes, x = {}) => ({ id: "e", kind: "TYT", name: "Alfa", scores: [{ ders: "Fizik", soru: 7, d: 5, y: 2, b: 0 }, { ders: "Kimya", soru: 7, d: 7, y: 0, b: 0 }], mistakes, ...x });
const B = (b, x, y, o) => birlestir("exams", "e", b, x, y, o), T = i => ({ date: "2026-12-24", d: null, y: null, b: null, id: i });
test("esit: anahtar sırası ve undefined önemsiz", () => { assert.ok(esit({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 3, c: 2 }, a: 1, z: undefined })); assert.ok(!esit({ a: 1 }, { a: 1, b: null })); assert.ok(!esit([1], { 0: 1 })); assert.ok(esitVeri({ a: 1, updatedAt: "x" }, { a: 1 })) });
test("aynı yanlışın farklı alanları birleşir", () => { const b = ex([m("A"), m("B")]), r = B(b, ex([m("A", { hk: "K" }), m("B")]), ex([m("A", { calisma: "Konu Öğrenildi" }), m("B", { hk: "Z" })])); assert.equal(r.mistakes[0].hk, "K"); assert.equal(r.mistakes[0].calisma, "Konu Öğrenildi"); assert.equal(r.mistakes[1].hk, "Z") });
test("testler: iki cihazın testi de kalır, geri alınan gider", () => {
  const b = ex([m("A", { testler: [T("1")] })]), r = B(b, ex([m("A", { testler: [T("1"), T("2")] })]), ex([m("A", { testler: [T("1"), T("3")] })])); assert.deepEqual(r.mistakes[0].testler.map(t => t.id), ["1", "3", "2"]);
  assert.deepEqual(B(b, ex([m("A", { testler: [] })]), ex([m("A", { testler: [T("1"), T("3")] })])).mistakes[0].testler.map(t => t.id), ["3"]);
  const { id, ...ids } = T(); assert.equal(B(ex([m("A")]), ex([m("A", { testler: [ids] })]), ex([m("A", { testler: [ids] })])).mistakes[0].testler.length, 1, "aynı belge aynı kalır");
});
test("eski düzenleyici satır silip ekler: kod doğru yanlışta kalır", () => {
  const b = ex([m("A"), m("B"), m("C"), m("D")]), r = B(b, ex([m("A"), m("B"), m("C", { hk: "O" }), m("D")]), ex([m("B"), m("C"), m("D"), m("E")]));
  assert.deepEqual(r.mistakes.map(x => x.konu + (x.hk || "")), ["B", "CO", "D", "E"]);
  assert.deepEqual(B(b, ex([m("A"), m("C"), m("D"), m("F")]), ex([m("A"), m("B"), m("C"), m("D"), m("E")])).mistakes.map(x => x.konu), ["A", "C", "D", "E", "F"]);
});
test("sildi × düzenledi → düzenleme kalır; dokunulmayan silinir", () => { const b = ex([m("A"), m("B")]); assert.deepEqual(B(b, ex([m("B")]), ex([m("A", { hk: "K" }), m("B")])).mistakes.map(x => x.konu), ["A", "B"]); assert.deepEqual(B(b, ex([m("A", { hk: "K" })]), ex([m("B")])).mistakes.map(x => x.konu), ["A"]) });
test("aynı konulu tekrar eden yanlışlar soru numarasıyla ayrılır", () => { const L = [1, 2, 3, 4].map(n => m("Mercek", { soruNo: n, img: "b" + n })), x = klon(L), y = klon(L).slice(1); x[2].hk = "Y"; const r = B(ex(L), ex(x), ex(y)); assert.deepEqual(r.mistakes.map(q => q.soruNo + (q.hk || "")), ["2", "3Y", "4"]) });
test("skor satırı bölünmez; yeni olan kazanır", () => { const b = ex([]), x = klon(b), y = klon(b); Object.assign(x.scores[0], { d: 6, y: 1 }); Object.assign(y.scores[0], { y: 0, b: 2 }); y.scores[1].d = 6; assert.deepEqual(B(b, x, y).scores, [{ ders: "Fizik", soru: 7, d: 6, y: 1, b: 0 }, y.scores[1]]); assert.deepEqual(B(b, x, y, { benimYeni: false }).scores[0], y.scores[0]) });
test("plan: farklı tikler, sıra, ekleme", () => {
  const p = (...L) => ({ date: "2026-12-24", blocks: L.map(([id, done]) => ({ id, ders: id, is: "", done })), ifthen: "" }), P = (b, x, y) => birlestir("plan", "2026-12-24", b, x, y).blocks.map(q => q.id + (q.done ? "+" : "")).join(" ");
  const b = p(["a", false], ["b", false], ["c", false]); assert.equal(P(b, p(["a", true], ["b", false], ["c", false]), p(["a", false], ["b", true], ["c", false])), "a+ b+ c"); assert.equal(P(b, p(["c", false], ["a", false], ["b", false]), p(["a", true], ["b", false], ["c", false], ["d", false])), "c a+ b d");
  assert.equal(P(b, p(["a", false], ["b", false]), p(["a", false], ["b", false], ["c", true])), "a b c+", "bitirilen ders silinmez");
});
test("defter: tekrarlar birleşir, kutu-tarih bölünmez", () => { const q = { id: "q", box: 0, next: "2026-12-24", done: false, reviews: [], not: "" }, r = birlestir("defter", "q", q, { ...q, box: 1, next: "2026-12-27", reviews: [{ date: "2026-12-24", ok: true }] }, { ...q, next: "2026-12-26", reviews: [{ date: "2026-12-25", ok: false }], not: "dikkat" }, { benimYeni: false }); assert.equal(r.reviews.length, 2); assert.deepEqual([r.box, r.next, r.not], [0, "2026-12-26", "dikkat"]) });
test("config: farklı konular, bekleyenler, bilinmeyen alan", () => {
  const c = { series: [{ id: "a", label: "A" }], topics: { x: { s: "Biliyorum", u: "1" } }, pending: [{ text: "p", added: "1" }], skin: "apple", temaV: 1, gelecekAlan: { z: 1 } }, x = klon(c), y = klon(c); x.topics.k = { s: "Bilmiyorum", u: "2" }; x.pending.push({ text: "x", added: "2" }); delete y.topics.x; y.topics.m = { n: "not", u: "3" }; y.pending = [{ text: "y", added: "2" }]; y.skin = "hud"; y.series.push({ id: "b", label: "B" });
  const r = birlestir("meta", "config", c, x, y); assert.deepEqual(Object.keys(r.topics).sort(), ["k", "m"]); assert.deepEqual(r.pending.map(p => p.text), ["y", "x"]); assert.deepEqual([r.skin, r.temaV, r.gelecekAlan.z, r.series.length], ["hud", 1, 1, 2]);
});
test("ajanda: iki cihazın satırları birleşir, gün yeniden hesaplanır", () => {
  const G = (L, x) => ({ ...gunKur("2026-12-24", L), ...x }), b = G(["45 Ayt Fizik", "7 saat"]), r = birlestir("log", "2026-12-24", b, G(["45 Ayt Fizik", "20 Geo", "8 saat"]), G(["45 Ayt Fizik", "30 Tyt Kim", "9 saat"], { enerji: 4 }));
  assert.deepEqual(r.lines, ["45 Ayt Fizik", "30 Tyt Kim", "20 Geo", "10 Saat 0 Dakika"]); assert.deepEqual([r.soruCalc, r.min, r.enerji, r.items.length], [95, 600, 4, 3]); // 7 + 1 + 2 saat
  const z = birlestir("log", "2026-12-24", G(["45 Ayt Fizik"]), G(["50 Ayt Fizik"]), G(["55 Ayt Fizik", "10 Geo"]), { benimYeni: false }); assert.deepEqual(z.lines, ["55 Ayt Fizik", "10 Geo"]);
  assert.equal(birlestir("log", "2026-12-24", b, { ...b, enerji: 2 }, G(["1 Geo"])).enerji, 2);
});
test("özellik: rastgele düzenlemede hiçbir ekleme kaybolmaz, tek taraf değişince birebir o taraf", () => {
  let s = 3; const R = n => (s = s * 48271 % 2147483647) % n; let no = 0;
  const boz = e => { const c = klon(e); for (let i = 0; i < 1 + R(4); i++) { const k = R(5), j = R(c.mistakes.length || 1), x = c.mistakes[j]; if (k === 0 || !x) c.mistakes.push(m("Yeni" + no++)); else if (k === 1) x.hk = "KYİOZ"[R(5)]; else if (k === 2) (x.testler ||= []).push(T("t" + no++)); else if (k === 3) c.mistakes.splice(j, 1); else c.scores[R(2)].y = R(9) } return c };
  for (let i = 0; i < 1500; i++) {
    const b = ex(Array.from({ length: R(12) }, (_, k) => m("K" + R(5), R(2) ? { soruNo: k + 1 } : {}))), x = boz(b), y = boz(b); assert.ok(esit(B(b, x, b), x)); assert.ok(esit(B(b, b, y), y)); assert.ok(esit(B(b, x, x), x));
    const r = B(b, x, y), tid = e => e.mistakes.flatMap(q => (q.testler || []).map(t => t.id)), yeni = e => e.mistakes.filter(q => q.konu.startsWith("Yeni")).map(q => q.konu);
    for (const t of [...tid(x), ...tid(y)]) assert.equal(tid(r).filter(q => q === t).length, 1, "test " + t); for (const t of [...yeni(x), ...yeni(y)]) assert.equal(yeni(r).filter(q => q === t).length, 1);
    assert.ok(esit(B(x, x, r), r)); 
  }
});
