import test from "node:test"; import assert from "node:assert/strict"; import { createRequire } from "node:module"; import * as H from "../v2/js/harita.js"; import * as C from "../v2/js/core.js";
const D = createRequire(import.meta.url)("../../harness/data.js")("/home/user/corpus-"), exams = D.docs.filter(d => d.coll === "exams").map(d => ({ id: d.id, ...d.data })), cfg = D.docs.find(d => d.coll === "meta" && d.id === "config").data;
let t0 = 11; const rnd = () => (t0 = t0 * 16807 % 2147483647) / 2147483647, DERS = ["Matematik", "Matematik", "Matematik", "Türkçe", "Geometri", "Fizik", "Kimya", "Biyoloji", "Tarih", "Coğrafya", "Felsefe", "Din Kültürü"];
const ek = (n, e) => Array.from({ length: n }, (_, i) => { const d = DERS[Math.floor(rnd() * 12)], k = "K" + Math.floor(rnd() * 6); return { id: `e${e}|${i}|0`, ders: d, konu: "TYT|" + d + "|" + k } });
const bak = (L, g) => { const s = new Set(L.map(t => g[t.id].join())); assert.equal(s.size, L.length, "çakışma yok"); assert.equal(H.parcalar(s).length, 1, "tek kara"); return s };
test("harita sayısı eski uygulamanın sayacıyla aynı", () => { const L = H.altigenler(exams, cfg), o = C.fetihOzeti(exams, cfg, "2026-12-24", "hepsi"); assert.equal(L.length, o.t); assert.equal(L.filter(t => t.on).length, o.d); assert.ok(L.every(t => !t.m.defter)) });
test("tek kara, bölgeler bitişik, deneme eklenince kimse oynamaz, ikinci hesap aynı", () => {
  let L = H.altigenler(exams, cfg), a = H.yerlestir(L), y = a.yer; bak(L, a.gorunen); assert.deepEqual(H.yerlestir(L), a); assert.equal(H.yerlestir(L, JSON.parse(JSON.stringify(y))).degisti, false);
  for (let e = 0; e < 14; e++) { L = [...L, ...ek(24, e)]; const b = H.yerlestir(L, y); bak(L, b.gorunen); for (const id in y) assert.deepEqual(b.yer[id], y[id]); for (const d of new Set(L.map(t => t.ders))) assert.equal(H.parcalar(new Set(L.filter(t => t.ders === d).map(t => b.gorunen[t.id].join()))).length, 1, d); y = b.yer }
});
test("Defter'e giden altıgen geri gelince eski yerine döner", () => { const L = H.altigenler(exams, cfg), y = H.yerlestir(L).yer, uc = L.at(-1), b = H.yerlestir(L.slice(0, -1), y); assert.ok(!b.gorunen[uc.id]); assert.deepEqual(H.yerlestir(L, b.yer).gorunen[uc.id], y[uc.id]) });
test("piksel ve göz birbirine döner", () => { for (let q = -9; q < 9; q++) for (let r = -9; r < 9; r++) { const [x, y] = H.gozXY(q, r, 26); assert.deepEqual(H.xyGoz(x + 6, y - 7, 26).map(v => v + 0), [q, r]) } });
test("boş liste", () => assert.deepEqual(H.yerlestir([]).gorunen, {}));
