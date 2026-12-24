// Eski uygulamanın gerçek kodunu (kaynak/corpus.html) sahte DOM ile çalıştırır; sayılar bununla karşılaştırılır.
import fs from "node:fs"; import vm from "node:vm"; import { createRequire } from "node:module";
const REPO = process.env.CORPUS_REPO || "/home/user/corpus-", HAR = process.env.CORPUS_HARNESS || "/tmp/claude-0/s/492846521924/scratchpad/harness";
export const BUGUN = "2026-12-24";
export function eski(simdi = BUGUN + "T17:00:00") {
  const src = fs.readFileSync(REPO + "/kaynak/corpus.html", "utf8"); const a = src.lastIndexOf("<script>") + 8, z = src.lastIndexOf("</script>");
  let kod = src.slice(a, z).trim(); if (!kod.endsWith("}")) throw new Error("kaynak beklenen biçimde değil");
  const veriBas = kod.lastIndexOf("/* ---------- data ---------- */"); // ağ başlangıcı çalışmaz
  kod = kod.slice(0, veriBas) + "globalThis.E={S,NET,exNet,exSoru,exMiss,exYB,f2,pct,fd,label,agg,warnings,tytG,aytG,brOf,missingNos,fhStats,fhList,fhN,fhDone,fhUnk,fmLayout,kodList,weekSum,weekText,hm,hmL,wkStart,dayName,daySoru,ajKey,AJD,planOf,dfDue,fhOpen,parseItem,parseAgenda,addDays,DFI,toDefter,dfReview,vKonu,vAjanda,fhReport,todayS};}";
  let P; P = new Proxy(function () { }, { get: (_, k) => k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? function* () { } : k === "then" ? undefined : k === "length" ? 0 : k === "value" || k === "innerHTML" || k === "textContent" ? "" : P, apply: () => P, construct: () => P, set: () => true });
  const D = Date, T0 = new D(simdi).getTime(); class Saat extends D { constructor(...x) { x.length ? super(...x) : super(T0) } static now() { return T0 } }
  const g = { document: P, window: P, navigator: { clipboard: { writeText: t => { g.PANO = t; return Promise.resolve() } } }, localStorage: { getItem: () => null, setItem() { } }, location: { hash: "" }, addEventListener() { }, scrollTo() { }, setTimeout: () => 0, clearTimeout() { }, requestAnimationFrame() { }, structuredClone, ResizeObserver: P, getComputedStyle: P, CSS: P, console, Date: Saat, claude: P, matchMedia: P };
  vm.createContext(g); vm.runInContext(kod, g); g.E.pano = () => g.PANO; return g.E;
}
export function sahteVeri() { return createRequire(import.meta.url)(HAR + "/data.js")(REPO) }
export function yukle(E, docs) {
  const al = c => docs.filter(d => d.coll === c).map(d => ({ ...structuredClone(d.data), id: d.id }));
  E.S.exams = al("exams"); E.S.log = al("log").map(d => ({ ...d, date: d.id })); E.S.plans = al("plan").map(d => ({ ...d, date: d.id })); E.S.defter = al("defter");
  E.S.cfg = { series: [], topicStatus: {}, ...structuredClone(docs.find(d => d.coll === "meta" && d.id === "config")?.data || {}) };
  return E.S;
}
export const duz = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
