export const meta = {
  name: 'corpus-v2-yapim',
  description: 'CORPUS 2 ekranlarını paralel yazar, birleştirir, dener ve temiz olana kadar düzeltir',
  phases: [{ title: 'Yaz' }, { title: 'Birleştir' }, { title: 'Dene' }, { title: 'Düzelt' }],
}
const O = args.OUT, H = args.H
const CTX = `You are building CORPUS 2, a from-scratch personal YKS study app (home-screen web app, iPad first, then iPhone) for one Turkish student. "Make a perfect program from scratch; add or remove anything you like" is the user's request, and Apple's HIG is the design guide the user named. Work folder: ${O}. READ FIRST: ${O}/SPEC.md (binding), ${O}/hig.md (at least sections 0, 2-6 and the acceptance checklist), relevant parts of ${O}/arastirma.md and ${O}/veri.md. Main app: ${O}/v2. Harness: ${O}/test/h2.js. Prototypes for reference: ${O}/{odak,kokpit,sefer} with shots/.
HARD RULES: plain HTML/CSS/JS ES modules, no build, no external requests, no new libraries. Never touch /home/user/corpus- (read is fine) and never contact the live site or the real Supabase. Only fake data. UI copy Turkish, short, plain, sentence case. Records are messy: missing testler, soruNo, img, hk, date, adet, empty grup and 80-character names are normal. Every write goes through store.js with an undo label. Never prefill or save invented numbers. Fetih stays one joined landmass, regions touching; never text covering hexes. Plan rows never show the topic. The machine is shared: one browser at a time per agent, always close it, keep each script under about a minute, clean up nothing you did not create. Run independent tests at the same time instead of one after another.
`
const must = (x, w) => { if (!x || (Array.isArray(x) && x.some(y => !y || ('r' in y && !y.r)))) throw new Error('YARIM KALDI: ' + w + ' (sonuç yok, büyük olasılıkla kullanım limiti)'); return x }
const OWN = [
 ['bugun', 'A', 'js/views/bugun.js css/bugun.css'],
 ['seans', 'B', 'js/views/seans.js css/seans.css'],
 ['denemeler', 'C', 'js/views/denemeler.js css/denemeler.css'],
 ['deneme-giris', 'D', 'js/views/deneme-giris.js css/deneme-giris.css'],
 ['fetih', 'E', 'js/views/fetih.js css/fetih.css'],
 ['konular', 'F', 'js/views/konular.js css/konular.css'],
 ['ajanda', 'G', 'js/views/ajanda.js css/ajanda.css'],
 ['defter', 'H', 'js/views/defter.js js/views/kalem.js css/defter.css'],
 ['ayarlar', 'I', 'js/views/ayarlar.js css/ayarlar.css'],
]
const own = k => (OWN.find(o => o[0] === k) || [])[2]
const copy = (k, r) => `${O}/is/${k}-${r}`
const HOW = (k, r) => `WORKING COPY: other engineers edit in parallel, so copy ${O}/v2 to ${copy(k, r)} (mkdir -p), work and test there with open({kok:"${copy(k, r)}"}), and when it is clean copy ONLY your own files (${own(k)}, plus any new file you created in js/views or css with your screen's name as prefix) back into ${O}/v2. Never copy anything else back.`
const DONE = { type: 'object', required: ['summary', 'sharedRequests', 'notDone'], properties: {
  summary: { type: 'string' }, newFiles: { type: 'array', items: { type: 'string' } },
  sharedRequests: { type: 'array', description: 'changes needed in lead-only shared files', items: { type: 'object', required: ['file', 'why', 'change'], properties: { file: { type: 'string' }, why: { type: 'string' }, change: { type: 'string', description: 'exact code to add or replace' } } } },
  notDone: { type: 'array', items: { type: 'string' } } } }
const ISS = { type: 'object', required: ['issues', 'verdict'], properties: { verdict: { type: 'string' }, issues: { type: 'array', items: { type: 'object', required: ['title', 'severity', 'owner', 'steps', 'seen', 'expected'], properties: {
  title: { type: 'string' }, severity: { type: 'string', enum: ['engel', 'önemli', 'cila'] }, owner: { type: 'string', enum: [...OWN.map(o => o[0]), 'ortak'] },
  steps: { type: 'string' }, seen: { type: 'string' }, expected: { type: 'string' }, hint: { type: 'string' } } } } } }

phase('Yaz')
const built = must(await parallel(OWN.map(([k, b, f]) => () => agent(`${CTX}
YOU OWN: ${f} (brief ${b} in SPEC.md §8; build ALL of it, no placeholders left).
${HOW(k, 1)}
${k === 'ayarlar' ? '' : `CONTINUE, DO NOT START OVER: an earlier engineer with the same brief was cut off by a usage limit. Their draft of your files is already in ${copy(k, 1)} (do not overwrite it with v2; test scripts may be in ${O}/is/${k}-t or ${O}/is/${k}-1-test). Diff it against ${O}/v2, read it critically, keep what is good, finish what is missing. If they changed shared files in that copy, those changes must become sharedRequests. As soon as the screen runs without errors, copy your own files back to ${O}/v2 once, then keep polishing and copy again at the end, so an interruption loses nothing.`}
Quality bar: it must feel like a first-party Apple app: precise spacing, calm type, instant response, sensible empty/offline/error states, brief purposeful motion with reduced-motion support, full VoiceOver names. Drive every flow yourself with real taps in Playwright on ipad, ipadL, iphone (also mini and iphoneL for layout), with normal data, empty data and deliberately messy data; look at your screenshots and improve them at least twice. Verify saved documents with git()/the fake database so the OLD app can still read them (${H}/h.js opens the old app). denetle() must return [] and errors must be empty. Save final screenshots to ${O}/cekim/${k}-<device>-<state>.png.
If you need a change in a shared file, do not edit it: test with it in your own copy, and return it in sharedRequests with exact code.`, { label: 'yaz:' + k, phase: 'Yaz', schema: DONE }).then(r => ({ k, r })))), 'yazım')

const integrate = (list, r) => agent(`${CTX}
You are the lead. Ekran sahipleri have copied their own files into ${O}/v2. Now: (1) apply their shared-file requests in ${O}/v2 thoughtfully (merge overlapping ones into one clean solution, reject those that harm consistency, and if you reject one adapt the view so it still works); (2) add all new files to LISTE in sw.js; (3) run everything: node --test test/*.test.js, node test/kabuk.js, node test/gez.js, node test/sw.js, node test/tarayici.mjs from ${O}; update tests where the old expectation was a placeholder, never to hide a bug; (4) walk through all screens on ipad, ipadL, iphone and fix inconsistencies between screens (spacing, titles, button order, row styles, toasts, sheets) so the app reads as one hand's work. (5) grep for leftover placeholders ("yapılacak", TODO, console.log). Reports: ${JSON.stringify(list)}
Return: what was applied, rejected, test results with numbers, and remaining problems.`, { label: 'birleştir:' + r, phase: 'Birleştir' })
let last = must(await integrate(built, 1), 'birleştirme')

const TEST = [
 ['öğrenci günü', 'Live one full day and one full week as the student with real taps: morning start, sessions with pause, app killed and reopened mid-session, finishing with and without numbers, plan editing for tomorrow, writing the day as text, entering a full TYT with 34 losses and then the topics, coding reasons, conquering hexes, notebook review with the pencil, undo after each. Count taps for daily loops and flag anything confusing, slow or wordy.'],
 ['apple rehberi', 'Audit against every item of the acceptance checklist in hig.md on ipad, ipadL, iphone, iphoneL, mini, minik, pro, each screen and each sheet, with normal and large text. Judge visual craft with a very demanding eye: hierarchy, alignment, rhythm, truncation, contrast (compute it), motion, consistency between screens. Look at the real screenshots.'],
 ['eski kayıtlar', `Data safety. With the fake database, edit everything in the new app, then open the same database in the OLD app (${H}/h.js, pass data) and check it shows and edits it correctly; and the reverse. Compare nets, topic totals, Fetih counts, notebook due lists and weekly text between both. Check no field is lost, no field renamed, nothing deleted silently. Use messy, partial and very old-looking records, 300 exams, 400 log days. Check meta/v2 handling and that deleting and undoing restore byte-equal documents.`],
 ['bağlantı', 'Offline and two devices: start offline, edit everywhere offline, kill, reopen, reconnect; slow and flaky network; two devices editing the same exam, plan, day, notebook question and map at once; realtime events while a form is open; midnight passing; login, wrong password, sign out with unsent changes; service worker update from an old version; storage unavailable (IndexedDB throws). No typed data may ever be lost.'],
 ['dayanıklılık', 'Try to break it: empty first use, one exam, only branş, no dates, unknown subjects, huge numbers, very long names, emoji and HTML in every text field (XSS), rapid double taps, back button and deep links to missing ids, rotation and split view during a session or a sheet, keyboard open on iphone, back-to-back undo of 20 steps, 400 hexes performance (measure frame time while panning), memory growth after 200 navigations, startup time.'],
 ['bilim ve sayılar', 'Check every number and sentence the app shows against arastirma.md and the formulas in SPEC.md: averages, noise labels, topic ranking and reasons, percentages with little data, repeat intervals near the exam date, Sağlam rule, guess card if present, weekly totals. Recompute independently from the raw fake data. Flag misleading, judgemental or unexplained wording, wrong Turkish suffixes, and every sentence that is not needed.'],
]
let round = 1, clean = false, all = []
while (round <= 3 && !clean) {
  const rep = must(await parallel(TEST.map(([k, p]) => () => agent(`${CTX}
You are an independent tester, round ${round}. Do NOT edit ${O}/v2. Put scripts in ${O}/is/test-${round}/. FOCUS (${k}): ${p}
${round > 1 ? `Spend most effort on proving the fixes really hold and that nothing regressed; report new polish only when it is clearly visible in daily use. Earlier issues that were said to be fixed (re-check those in your focus first): ${JSON.stringify(all.map(i => i.title))}` : ''}
Report only what you reproduced yourself, with exact steps. severity: engel = data loss, crash or a flow that cannot be finished; önemli = wrong, confusing or clearly below a first-party app; cila = small polish. owner = the screen file owner (files: ${OWN.map(o => o[0] + ': ' + o[2]).join('; ')}; ortak = shared files). At most 20, most important first. verdict: would you ship it, and why.`, { label: `dene${round}:` + k, phase: 'Dene', schema: ISS }))), 'deneme turu ' + round)
  const iss = rep.flatMap(r => r.issues)
  const hard = iss.filter(i => i.severity !== 'cila')
  log(`${round}. tur: ${iss.filter(i => i.severity === 'engel').length} engel, ${iss.filter(i => i.severity === 'önemli').length} önemli, ${iss.filter(i => i.severity === 'cila').length} cila`)
  if (!hard.length || (round === 3)) { last = { verdicts: rep.map(r => r.verdict), open: iss, last }; if (!hard.length) { clean = true; break } }
  if (round === 1) iss.push({ title: 'Yedek geri yüklenemiyor', severity: 'önemli', owner: 'ayarlar', steps: 'Ayarlar > Yedek indir', seen: 'JSON yedek indiriliyor ama geri yükleme yok', expected: 'Yedekten geri yükle: dosya seçilir, önce özet gösterilir (kaç deneme, gün, defter sorusu; kaçı yeni, kaçı farklı), hiçbir kayıt sessizce silinmez ya da ezilmez: eksik kayıtlar eklenir, farklı olanlar için seçim sorulur, tek adımda geri alınır, bozuk dosyada açık ileti çıkar. Fotoğrafların yedekte olmadığı yazar.', hint: 'store.toplu ve db.dokum kullan' })
  all.push(...iss)
  const keys = [...new Set(iss.map(i => i.owner))].filter(k => k !== 'ortak')
  const shared = iss.filter(i => i.owner === 'ortak')
  const fixed = must(await parallel(keys.map(k => () => agent(`${CTX}
You own ${own(k)}. Testers reported these issues in your screen. ${HOW(k, 'd' + round)}
For each: reproduce, find the root cause, fix it properly (no patches that hide it), and check it did not break neighbours. If a report is wrong, say why. Polish items count too. Work through engel issues first, then önemli, then cila, and copy your own files back to v2 as soon as the engel fixes are clean and again at the end, so an interruption loses nothing. Shared-file changes go into sharedRequests.${round > 1 ? ` COMMON RULES for this round, so all screens solve the same root causes the same way: (1) never address an exam question by position alone across time: keep a copy of the expected question when a form, note, session or coding step opens, and resolve it inside the write transaction with core.js yanlisYeri(e, mi, expected); if it returns -1, write nothing to another question, keep what he typed and say so in one short sentence. (2) A form writes only the fields he changed since it opened, on top of the current record. (3) A record deleted on the other device while a form is open: keep the sheet open and offer 'Yeniden kaydet', never say 'Kaydedildi'. (4) Undo of a saved session gives the timer or the filled finish sheet back, never lost minutes. (5) A planned full exam lasts 165 min (TYT) or 180 min (AYT).` : ''}${round > 2 ? ` (6) FREE TEXT edited on two devices while a form or note field is open (question note, topic note, exam note, notebook note, niyet, reminders): keep the text as it was when the field was opened (acilista). Inside the write transaction use the shared helper already added to js/birles.js: metinBirlestir(acilista, benim, simdiki, alan), where alan is the field name (n, note, not, text, title, ifthen). It keeps both texts when both sides changed, so neither device loses writing. When it returns something other than what he typed, tell him once with the same toast text app.js uses: Yazı iki cihazda değişmiş. İkisi de duruyor. For autosaving notes, move acilista forward to the saved value after each own save, so his own text is never doubled. If the field is unfocused, or focused but unchanged by him, show the other device's text. Undo must restore the exact previous text. Test with two linked devices, both online, both orders, plus autosave. (7) An exam without a written result shows –, never 0,00. (8) This is the last fix round: prefer small, safe, well-tested changes over redesign.` : ''} Issues: ${JSON.stringify(iss.filter(i => i.owner === k))}`, { label: `düzelt${round}:` + k, phase: 'Düzelt', schema: DONE }).then(r => ({ k, r })))), 'düzeltme turu ' + round)
  last = must(await agent(`${CTX}
You are the lead. Screen owners just copied fixes into ${O}/v2. (1) Fix these issues in shared files yourself: ${JSON.stringify(shared)} (2) Apply or adapt the owners' shared requests: ${JSON.stringify(fixed.filter(Boolean))} (3) Run every test in ${O}/test (node --test test/*.test.js, kabuk.js, gez.js, sw.js, tarayici.mjs), add regression tests for engel issues, and check all screens on ipad, ipadL, iphone visually for consistency. Return results with numbers and anything left open.`, { label: 'birleştir:düzeltme ' + round, phase: 'Düzelt' }), 'düzeltme birleştirme ' + round)
  round++
}
// Son kontrol: 3. tur düzeltmeleri gerçekten tuttu mu
let kontrol = null
if (!clean) {
  const agir = all.filter(i => i.severity !== 'cila').slice(-40)
  const PAY = [['kayıt ve iki cihaz', 'data safety: text edited on two devices, deleted records, backup and restore, storage unavailable, undo, session minutes, agenda text parsing, two-digit years'], ['ekran ve akış', 'every main flow once on ipad, ipadL and iphone with real touches: plan, session, exam entry, Kodla, Fetih, agenda, notebook with pen and eraser, search, double taps, 34 px text']]
  kontrol = must(await parallel(PAY.map(([k, p]) => () => agent(`${CTX}
You are the final checker (${k}). Do NOT edit ${O}/v2. Put scripts in ${O}/is/test-son/. The last fix round is merged. Prove, by reproducing the original steps, that these reported issues are fixed: ${JSON.stringify(agir.map(i => ({ title: i.title, steps: i.steps, expected: i.expected, owner: i.owner })))}. Your share: ${p}. Skip issues outside your share. Then look for regressions caused by the last fixes. Report only what you reproduced yourself and what still fails. severity: engel = data loss, crash or a flow that cannot be finished; önemli = wrong or confusing; cila = small polish. verdict: would you ship it, and why.`, { label: 'son kontrol:' + k, phase: 'Dene', schema: ISS }))), 'son kontrol')
  const kalan = kontrol.flatMap(r => r.issues)
  if (kalan.some(i => i.severity !== 'cila')) last = must(await agent(`${CTX}
You are the lead. The final check found these: ${JSON.stringify(kalan)}. Reproduce and fix every engel and önemli with small, safe changes in ${O}/v2; fix a cila only when trivial. Add a regression test per engel. Then run every test in ${O}/test and check all screens on ipad, ipadL, iphone. Return results with numbers and anything left open.`, { label: 'birleştir:son', phase: 'Düzelt' }), 'son birleştirme')
}
return { clean, rounds: round, last, kontrol, testerIssues: all.length }