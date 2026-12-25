import test from "node:test"; import assert from "node:assert/strict"; import { sahteVeri, eski, BUGUN } from "./_eski.js";
import * as M from "../v2/js/motor.js"; import * as T from "../v2/js/tekrar.js"; import * as C from "../v2/js/core.js";
globalThis.window = { supabase: { createClient: () => ({ auth: {}, from() { } }) } }; globalThis.requestAnimationFrame = f => f(); globalThis.localStorage = { getItem: () => null, setItem() { }, removeItem() { } };
const O = await import("../v2/js/oturum.js");
const D = sahteVeri().docs, al = c => D.filter(d => d.coll === c).map(d => ({ ...d.data, id: d.id })), cfg = D.find(d => d.id === "config").data;
const V = { exams: al("exams"), cfg, defter: al("defter"), log: al("log"), seans: [], v2: {} };
test("konu kayıpları toplamı = ağırlıklı ortalama (soru − net)", () => {
  const P = M.konuPuanlari(V, BUGUN), Q = Object.fromEntries(C.SABLON.TYT);
  for (const d of ["Matematik", "Fizik", "Türkçe"]) { let a = 0, b = 0; V.exams.filter(e => e.kind !== "AYT").forEach(e => { const s = e.scores.find(x => x.ders === d); if (!s) return; const w = 2 ** (-(e.date ? M.gunFarki(e.date, BUGUN) : 90) / 45); a += w * (s.soru - C.net(s.d, s.y)); b += w * s.soru }); assert.ok(Math.abs(P.filter(t => t.sc === "TYT" && t.ders === d).reduce((x, t) => x + t.kayip, 0) - a / b * Q[d]) < 1e-6, d) }
});
test("öneriler ayrı dersten, enerji düşükken konu yok, ertelenen gelmez", () => {
  const P = M.konuPuanlari(V, BUGUN), a = M.konuOnerileri(P, BUGUN); assert.ok(a.test && a.konu && a.test.ders !== a.konu.ders); assert.equal(M.konuOnerileri(P, BUGUN, { enerji: 2 }).konu, null);
  assert.notEqual(M.konuOnerileri(P, BUGUN, { ertele: { [a.konu.k]: "2026-12-25" } }).konu.k, a.konu.k); assert.ok(M.neden(a.test));
});
test("fark sınıfları", () => { assert.deepEqual([7.9, 8, 12, 12.1].map(f => M.farkSinifi("TYT", -f)), ["küçük", "orta", "orta", "büyük"]); assert.ok(Math.abs(M.dersOynamasi({ d: 28, y: 12, soru: 40 }) - 6.6) < .1); assert.ok(Math.abs(M.dersOynamasi({ d: 8, y: 4, soru: 14 }) - 4.1) < .1); assert.equal(M.kaybinYarisi([5, 3, 1, 1]), 1) });
test("tekrar takvimi araştırmadaki örnekle aynı", () => {
  let q = C.defterYeni({}, "2026-12-24"); const S = "2027-06-19", g = []; for (let i = 0; i < 9 && T.sonrakiGun(q, S); i++) { const n = T.sonrakiGun(q, S); g.push(n); q = T.tekrarla(q, true, n, S); if (i === 3) assert.deepEqual([q.done, q.next, q.box], [true, null, 4]) }
  assert.deepEqual(g, ["2026-12-25", "2026-12-28", "2027-01-04", "2027-01-25", "2027-02-24", "2027-04-10", "2027-05-29"]); assert.equal(T.adimIzi(q).adim, 7);
  const y = T.tekrarla({ ...q, gec: { adim: 1, next: "2027-04-10" } }, false, "2027-04-10", S); assert.deepEqual([y.done, y.box, y.next, y.gec], [false, 0, "2027-04-11", undefined]);
});
test("karışık sıra: aynı konu art arda gelmez, en çok 10", () => { const L = Array.from({ length: 14 }, (_, i) => ({ id: "q" + i, ders: "Matematik", grup: "K" + (i % 3), reviews: [] })), s = T.oturumSirasi(L); assert.equal(s.length, 10); for (let i = 1; i < 10; i++) assert.notEqual(s[i].grup, s[i - 1].grup) });
test("oturum satırları eski ayrıştırıcıda aynı okunur, toplam birikir", () => {
  const E = eski(); const oku = l => E.parseItem(l);
  let r = oku(O.ajandaSatiri({ ders: "AYT Fizik", sc: "AYT", tur: "soru" }, { dk: 50, soru: 45, y: 3, b: 2 })); assert.deepEqual([r.s, r.d, r.soru, r.sure, r.sonuc], ["AYT", "Fizik", 45, 50, "3Y 2B"]);
  r = oku(O.ajandaSatiri({ ders: "TYT Matematik", sc: "TYT", tur: "konu" }, { dk: 40 })); assert.deepEqual([r.tur, r.d, r.dk], ["konu", "Matematik", 40]);
  r = oku(O.ajandaSatiri({ ders: "Branş (2 Bio + 1 Kim)", tur: "brans" }, { dk: 45, soru: 38, y: 6 })); assert.deepEqual([r.soru, r.sure, r.sonuc], [38, 45, "2 bio + 1 kim 6Y"]);
  let g = O.gunaEkle(undefined, BUGUN, "45 Ayt Fizik (50dk)", { dk: 50, soru: 45 }); g = O.gunaEkle({ ...g, enerji: 4 }, BUGUN, "Geo + 40dk", { dk: 40, konu: true }); assert.deepEqual([g.min, g.soruCalc, g.enerji, g.lines.at(-1)], [90, 45, 4, "1 Saat 30 Dakika"]);
  const e = E.parseAgenda("24 Aralık:\n" + g.lines.join("\n"), 2026)[0]; assert.deepEqual([e.min, e.soruCalc, e.dkCalc], [g.min, g.soruCalc, g.dkCalc]);
  g = O.gunaEkle({ lines: ["10 Geo", "143 soru, 50 dk", "7 Saat 30 Dakika (rekor)"], min: 450 }, BUGUN, "20 Geo (30dk)", { dk: 30, soru: 20 }); assert.deepEqual([g.soruTop, g.videoTop, g.min, g.note], [163, 50, 480, "Yeni rekor"]);
});
test("süre saatten: duraklatma, fazla, son dakika", () => { const s = { bas: 0, hedefDk: 30, duraklar: [[6e5, 12e5]] }; assert.equal(O.sayilar(s, 24e5).gecen, 30); assert.equal(O.sayilar(s, 24e5 + 3e5).fazla, 5); assert.equal(O.sayilar(s, 24e5 - 3e4).son1, true); assert.equal(O.sayilar({ ...s, duraklar: [[6e5, null]] }, 9e9).gecen, 10); assert.equal(O.metinDk("1.5 sa"), 90) });
