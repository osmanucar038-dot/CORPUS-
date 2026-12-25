# CORPUS 2: build spec

Precedence: user wishes and project rules, then this file, then `hig.md` (checklist §7), `arastirma.md`, `urun.md`. Save format: `veri.md` and `urun.md` "Compatibility contract".
The foundation in `v2/` runs. Each view is a working skeleton: **replace its content, keep its exports and route.** Hex map placement, session engine, repeat engine and suggestions are finished, tested modules. Do not rewrite them.

## 1. Product in one screen each
| Tab | Question it answers | Base |
|---|---|---|
| Bugün | Şimdi ne yapayım? | odak |
| Denemeler | Netim nereye gidiyor, bu denemede ne kaçtı? | kokpit panes, odak question strip |
| Fetih: Harita / Konular | Hangi toprağı alayım? | sefer hexes / kokpit topic list |
| Ajanda | Bu hafta ne yaptım? | kokpit chart, simple list |
| Defter | Hangi soruyu yeniden çözeyim? | sefer repeat track, kokpit pencil |

Secondary: Oturum (full screen), Ayarlar (row on Bugün), Uzay (Konular `…` opens `../app.html#uzay`; `meta/space` is never written).

**Fixed decisions**
1. Bugün shows no nets, no counters, no charts. `Sınava 177 gün` in the subtitle is the only day count.
2. One landmass. Regions touch, every hex is adjacent, a hex never moves when an exam is added.
3. Exactly five tabs. One `+`, top trailing, everywhere except full-screen views.
4. A result is never prefilled as fact. Suggested numbers are dashed grey buttons and are not saved untouched.
5. One toast slot. The page shrinks, so it covers nothing.
6. One `Başla`. While a session runs, no `Başla` exists: Bugün's card shows the session, other screens show the capsule.
7. Same state language everywhere: **dark tint + outline = open, solid colour + black text = done.** White ring = selected. Sağlam = solid + black ✓.
8. Colour means subject only. Correct/wrong is a word or a mark, not green/red. Red text = `Sil` only.
9. One filled primary per surface: white (`.d.ana`), or lesson colour (`.d.ders`) when it starts or finishes work of that lesson.

**Cut:** target/rank forecast, streaks, "bu hızla…", skins, second dashboards, Hedefe yol, confirm dialogs for undoable things, "Konu otomatik çıkar". No saved data is deleted.

## 2. Routes
| Hash | File | Wide ≥1000 | Narrow |
|---|---|---|---|
| `#/bugun` | bugun.js | esit, 2 panes | right pane under the left (`dar:"alt"`) |
| `#/seans` | seans.js | full screen | full screen |
| `#/denemeler/{tyt\|ayt\|brans}[/<examId>[/<mi>]]` | denemeler.js | list + detail | push (`dar:"it"`) |
| `#/fetih/harita[/<eid\|mi\|k>]` | fetih.js | map + 392 px pane | map + half sheet (`dar:"panel"`) |
| `#/fetih/konular[/<TYT\|Ders\|Grup>]` | konular.js | list + detail | push |
| `#/ajanda[/<YYYY-AA-GG>]` | ajanda.js | esit | under (`alt`) |
| `#/defter[/<id>]`, `#/defter/tekrar` | defter.js | list + detail; `tekrar` full screen | push; full screen |
| `#/ayarlar` | ayarlar.js | single | single, back to Bugün |

Always build links with `adres(...)` (encodes `|`, `/`, Turkish). Each tab remembers route and scroll. Tapping the active tab: root, then top. A new day opens Bugün. In two panes, choosing another row replaces history. Back is `r.geri`.

## 3. View contract (`js/app.js`)
```js
export default {
  ciz(r, ekran) {            // r: route parts after the tab. Pure: read store, return HTML. Called on every change.
    return {
      baslik, alt, arac,     // header: h1, grey line, trailing tools (bolmeli etc.)
      ana: html`…`,          // main pane
      yan: { baslik, alt, arac, ic: html`…` } | null,
      duzen: "liste" | "esit" | "harita",
      dar: "it" | "alt" | "panel",
      secili: bool,          // a detail is open in the route
      geri: "#/…",           // where back/Esc/grabber goes. geriHep:true = back button on wide too
      tam: true,             // full screen: hides tabs, + and capsule
    };
  },
  isler: { ad(el, ev) {} },  // <button data-is="ad" data-id=…>. Redraw follows automatically
  girdi: { ad(deger, el, ev) {} },   // <input data-girdi="ad">
  sonra(ana, r, yan) {},     // after each draw: canvas, observers. Must be idempotent
  kapat() {},                // leaving the view: timers, listeners, wake lock
  vur(s) {},                 // each second while a session runs
  geriAl() {},               // optional ⌘Z handler, return true if used (pencil)
};
```
- `html` escapes everything. `ham` only for constants. Rows need a stable `data-k`. Canvas and pen areas: `data-sabit="key"`, never touched while the key is equal.
- Keep view state in module variables or the route. Heavy sums go through `sakla(f)`; store arrays keep identity until they change.
- Global actions any view can use as `data-is`: `git`(data-h) `git-yerine` `geri` `ekle` `ara` `geri-al` `esitle` `yeniden` `deneme-gir`(data-tur) `gun-yaz`(data-gun) `soru-ekle` `hatirlatma-ekle` `plan-duzenle` `oturum-ac`(data-ders, -dk, -tur, -konu, -sc, -plan, -ref) `oturum-bitir`.
- Cross-view exports (called by the shell): `bugun: planDuzenle, hatirlatmaEkle` · `seans: oturumBitir` · `deneme-giris: denemeGir, konuGir` · `ajanda: gunYaz` · `defter: soruEkle` · `konular: fetihBas` · `kalem: kalemKur`.

## 4. Shared API
- **State** `ortak.js`: `db, exams() log() planlar() defter() seans() cfg() v2() v2Yaz(patch|fn, etiket) veri() bugun() sinavaGun() sakla(f) yerel.al/koy adres() git(h,{yerine}) yenile() ekran{g,y,genis,ustte,dar}`.
- **Write** `db.guncelle(coll,id,fn,{taslak,etiket})`, `db.yaz(coll,id,veri,{etiket})`, `db.sil(coll,id,{etiket})`, `db.toplu(etiket, tx => {tx.al tx.guncelle tx.yaz tx.sil})` → undo id. Always change the latest document inside `fn`. Pass the id to `bildir(text,{geri:id})`.
- **Photos** `await db.foto.ekle(file) → id` (shrinks to 1600 px, works offline), `db.foto.url(id)`, `db.foto.koy(id, mime, blob|buffer|json)` for own ids (`cz-`, `czs-`), `db.foto.json(id)`, `db.foto.vazgec(id)`; in HTML `<img data-foto="id">`.
- **Core** `core.js`: all old rules (nets, topics, fetih counts, plan, defter, agenda, reports). **Agenda text** `ajanda-metin.js`: `ajandaOku gunKur gunMetni gunKaydi ogeOku`.
- **Engines** `oturum.js` (session), `tekrar.js` (repeat: `bekleyenler oturumSirasi tekrarla sonrakiGun adimIzi benzerZamani`), `motor.js` (`konuPuanlari konuOnerileri neden SONRAKI_ADIM gidis dersGidisi dersOynamasi FARK_SOZU testBasarisi kaybinYarisi calisilanGun`), `harita.js` (`altigenler yerlestir gozXY xyGoz parcalar`).
- **UI** `ui.js`: `html simge altigen altigenSira dn planAdi konuAdi blokSuresi aralikYaz bildir sayfaAc secSor menuAc bolmeli cipler satir liste bos sayac katla paylas netGrafik sutunGrafik soruSeridi soruAciklama netCubugu payCubugu`. Read the comment above each.
- **CSS** `app.css`: `.d(.ana|.ders|.kucuk|.sade|.sil|.tam) .dgr(.es) .yuv(.dolu) .seg .cips .cip .gl .st .gb .kart .tb .bos .dev .alan(.uzun|.ara) .et .hata .acilir .anahtar .sy .oner .hx .hxs .rk .iz .kagit .num .t1 .t2 .t3 .fn .c1 .i2 .i3`, colours `var(--c) var(--k) var(--ck)` inside `${dn(ders)}`.
- View rules go to `css/<view>.css` only. No new colour, radius or font size outside the tokens.

## 5. Undo, states, copy
**Undo.** Every write a finger can cause returns an undo id. Toast with `Geri al` (7 s) for: session saved, exam saved or deleted, hex conquered, lesson ticked, any delete, move to Defter, repeat answer. No toast for energy, filter, status, code: the row shows it, ⌘Z and `…` → `Geri al` reverse it. One saved sheet = one step. `secSor` only for: unsaved draft, session conflict, sign-out with unsent records.

| State | Copy |
|---|---|
| First load over 1 s | `Kayıtlar iniyor` |
| Offline (under h1) | `Bağlantı yok. Kayıtlar cihazda.` |
| Save failed | `Kaydedilemedi.` + `Tekrar dene` |
| View crashed | `Bu ekran açılmadı.` + `Tekrar dene` |
| Bugün, no plan | `Plan yok. Bir kez yaz, her gün gelsin.` · `Planı yaz` |
| Bugün, done | `Bugünlük tamam.` |
| Denemeler empty | `Deneme yok.` · `Deneme gir` |
| Fetih empty | `İlk denemeyle harita açılır.` · `Deneme gir` |
| Konular empty | `Konu yok. İlk denemeyle liste dolar.` |
| Ajanda day empty | `Bugün yazılmadı.` · `Günü yaz` (other days: `Yazılmadı.`) |
| Defter empty / none due | `Soru yok.` · `Soru ekle` / `Bugün tekrar yok.` |
| Session under 1 min | `1 dakikadan kısa. Yazılmadı.` |
| Session over 4 h | `Sayaç açık kalmış. Kaç dakika çalıştın?` (minutes empty, plan length as a dashed suggestion) |
| Draft restored | `Taslak geri geldi` · `Baştan başla` |

Writing: short plain Turkish, no emoji, no exclamation, no praise, no "netini artırır". Say the result, then the number. Dates `24 Aralık`, ranges `14–20 Aralık`, nets with two decimals and comma.

## 6. Data traps (old app reads the same rows)
- **No new top-level fields** on `exams`, `log`, `plan`. New data goes into: `mistakes[]` extra keys, `defter` extra keys, `meta/v2`, `seans`.
- Never reorder `mistakes`; address by index and re-check with `yanlisYeri`. Delete one only inside the exam editor.
- `plan.blocks[].ders` must be in `PLAN_DERSLERI`. `durum, hk, tip, calisma, topics.s` only from the core constants (`İ` dotted).
- Editing blocks: keep unknown keys and the `is` text. Plan rows never show `is`, only its duration.
- `cfg.reminders`/`pending`: keep unknown keys. `skin`, `temaV`, `meta/space`: never written.
- Agenda text must survive `gunKur → gunMetni → gunKur`.
- Fetih rules live in core (`fetihAdet`): notebook items out, `Bilmiyorum` out unless a test exists. Counts on screen come from `fetihOzeti`.
- Sayı, Hız, Yüzde, Yaş problems are separate topics. Unfinished lessons are not mentioned the next day.

## 7. Files and owners
| Owner | Files |
|---|---|
| Lead only | `index.html app.css sw.js js/{app,ui,html,yama,simge,ders,grafik,ortak,oturum,tekrar,motor,harita,ara,store,birles,core,ajanda-metin}.js` |
| A Bugün | `js/views/bugun.js css/bugun.css` |
| B Oturum | `js/views/seans.js css/seans.css` |
| C Denemeler | `js/views/denemeler.js css/denemeler.css` |
| D Deneme girişi | `js/views/deneme-giris.js css/deneme-giris.css` |
| E Harita | `js/views/fetih.js css/fetih.css` |
| F Konular | `js/views/konular.js css/konular.css` |
| G Ajanda | `js/views/ajanda.js css/ajanda.css` |
| H Defter + kalem | `js/views/{defter,kalem}.js css/defter.css` |
| I Ayarlar | `js/views/ayarlar.js css/ayarlar.css` |

Need a change in a lead file: do not edit it, return the request with the exact diff. A new file must also enter `LISTE` in `sw.js` and be reported.

## 8. View briefs

### A. bugun.js (odak Bugün, calmer)
Order: card → `Gün` → `Vaktin kalırsa` → `Bekleyenler` → `Enerji` → Ayarlar.
- Card as built: name, `45 dk · Bitiş 17.45`, `Başla`, `Bitti`, `Başka ders`. Branş block: after `Bitti` or session end the toast adds `Denemeyi gir` → `denemeGir({tur:"BRANS"})`.
- Rows: circle ticks, row selects. Done rows stay in place. A `Bilmiyorum` topic is never suggested as a test.
- Suggestions: at most 3, one reason each (`neden`). Tap opens the topic. Long press/right click or `…`: `Yarına bırak` → `v2Yaz({ertele})` with undo. Title turns to `Sıradaki iş` when the day is done.
- Bekleyenler: late reminders (checkbox `done:true`, undo), `Kod bekleyen soru`, `Konusu yok` exams, pending exams. Hidden when empty.
- `planDuzenle({gun})`: sheet, `Bugün | Yarın`, rows with drag handle plus up/down for keyboard, duration chips `30 45 60 90 120 dk`, `Ders ekle` from `PLAN_DERSLERI`, delete with undo, `ifthen` field `Niyet`. Duration is written as `(45 dk)` inside `is` without touching the rest.
- `hatirlatmaEkle()`: text, date chips `Bugün Yarın Hafta sonu`, date field.

### B. seans.js (odak session)
Built: rising fill, digits, pause, dim, finish sheet with undo. Add: wake lock (request on show and on `visibilitychange`), at 0 `5 dk fazladan`, `+10 dk` once time is up (`hedefYap`), long-session sheet, `Vazgeç` in the finish sheet's `…` with undo (`vazgec`/`geriKoy`), notebook session route (`tur:"defter"` opens `#/defter/tekrar`), topic sessions ask `Durum` chips. Fetih session (`ref`): D/Y/B fields, save conquers the hex.
Digits must not jump: tabular, same box for 1, 2, 3 digits. Check at 844×390.

### C. denemeler.js (kokpit panes, odak strips)
- List: last net, one sentence from `gidis` (`FARK_SOZU`), chart, rows with `netCubugu`. Tapping a chart point selects the exam (`grafikBagla` moves the reading; add selection on release).
- Branş: series chips, `seriOzet`, missing numbers line (`eksikNolar`). Series edit in `…`.
- Detail: net, D/Y/B, strips per subject with change against the last three (`dersGidisi`; under `dersOynamasi` say nothing), then at most 4 lines from `urun.md` 2.4, then question squares by subject (same language as the strips: outline = yanlış, faded = boş, number and code; one legend at the top of the page). `aria-label` in words.
- Question (`/<mi>`): photo, topic, `Durum`, `Kod` five reasons with words, next step (`SONRAKI_ADIM`), note, `Fetihte gör`, `Deftere taşı` (`deftereTasi`). `‹ ›` between questions. Wide: replaces the pane with back to the exam.
- `Kodla (18)`: one question at a time, photo + five reasons, `Atla`, undo, 450 ms double-tap guard, closes with `Hepsi kodlu.`
- `…`: Düzenle, Paylaş, Sil (undo). Warnings from `uyarilar` as one grey line on the exam.
- `Karşılaştır` table in `…`, `.tb`, scrolls sideways in its own box.

### D. deneme-giris.js (kokpit entry)
Sheet `boy:"buyuk"`, draft on. Rows: ders, Y, B, net live. Own pad (3×4 + `Full`, `İleri`), `inputmode="none"`, hardware digits work, white ring on the active cell. D is computed and editable. Rules `urun.md` 3.4: auto-advance when no second digit fits, only after a digit. Error beside the row `Yanlış + boş en çok 40.` Then publisher chips, short name, date. `Kaydet` disabled with a reason until valid.
Branş: series chips, next number, gap checkbox `Aradaki 7, 8, 9 Full sayılsın`. Edit mode `{id}` keeps every unknown field and `mistakes`. `{pending:i}` prefills kind, publisher, date and removes the pending row in the same undo step.
After saving: `konuGir({id})`, one row per lost question, chips by his frequency for that ders, search, one tap moves on, `Sonra` always there. Save with `denemeKaydi`, id from `denemeKimligi`. Never write a blank subject as 0 wrong: an untouched row says `Boş bırakıldı` and blocks saving until `Full` or numbers.

### E. fetih.js (sefer map)
- `altigenler` + `yerlestir` give positions; the skeleton draws them. Port camera, pinch, inertia and hit test from `sefer/src/map.js`. **No contour lines, no dots, no grey empty hexes.** Raised conquered hexes are allowed if subtle.
- States: open = 25% fill + 1.5 px outline 75%; conquered = solid; sağlam = solid + black ✓; selected = 3 px white ring. Exam or Genel/Branş filter: others at 30%, nothing moves.
- Region names outside the shore next to their region, `Matematik 18/49`, 13–15 px, never cut, never over a hex; hide the smallest first when they collide. Four social subjects share brown, so their names must always show. Zoomed in (hex ≥ 44 px): topic name on hexes, black on solid, white on open.
- First tap zooms when a hex is under 44 px. Capsule `+ − Sığdır` bottom right, above the tab bar, in reserved space: fit must keep the land clear of it. Double tap zooms. Arrow keys move the selection.
- Panel: topic, exam and question, photo if any, `Test çözdüm` (one tap, undo), `20 dk başlat` (`oturum-ac` with `data-ref="eid|mi"`), D/Y/B optional after, `Bu konudan 3 altıgen daha var` → next hex, `Deftere taşı`, tests list with delete.
- Sağlam: from 7 days after the test, `Başka soruda doğru yaptım 1/2` writes `mistakes[mi].saglam:[{date}]`, once per day; two different days = sağlam. Losing the topic again in a later exam clears the sağlam display, not the data.
- Header `52 / 146 altıgen · Son 7 günde 9`. `…`: `Koç raporu` (`fetihRaporu` + `paylas`), filter.
- One short conquer animation (≤400 ms, off with reduced motion). Redraw only when needed; 500 hexes at 60 fps. Camera survives reload (`yerel`).

### F. konular.js (kokpit topic list)
- As built: loss order, `Kaybın yarısı 9 konuda.`, divider. Hex row: solid conquered, outline open, dashed = outside the map. Add ders chips, status filter, sort in `…`, search field on small screens, `Konu ekle`, `Koç raporu`, `Uzay ve ısı tablosu` (opens the old app).
- Detail: status (radio, `konuYaz`), note, `Çalışılan gün: 3`, test success with `testBasarisi` label (`Veri az` under 10), code split, questions (link to exam question), next step by code. Primary: `20 dk test çöz`, or `Konu çalış` when status is Bilmiyorum/Çalışıyorum.
- Changing to Bilmiyorum removes hexes: toast `Haritadan 4 altıgen çıktı` + undo.

### G. ajanda.js (kokpit chart, short)
- Week chart (`sutunGrafik`, 0-based), `‹ ›` weeks, sentence `22 sa 10 dk, 479 soru.`, exam days marked with a word in the reading, selected day beside or below. Weeks list opens a week. Today left out of averages until it has a total.
- Day: lines grouped by ders, energy, note, sessions of the day (`seans`), `Düzenle`, `Sil` with undo.
- `gunYaz({gun})`: rows by chips from the last 14 days (`Geo`, `Paragraf`…) with question and minute fields, plus a `Metin` segment with the raw lines. Pasting many days works (`ajandaOku`), preview before saving `3 gün okundu`. Between 00.00 and 04.00 it opens yesterday: `Dün | Bugün`. Same line model for both segments.
- Week `…`: `Haftalık özet` (`haftaMetni`, byte-identical) and `Koç raporu` (`urun.md` 2.5) through `paylas`.
- At 320 px day columns are 36 px wide and 260 high. Accepted.

### H. defter.js + kalem.js (sefer track, kokpit pencil)
- List: `Bugün` (max 10), `Sırada`, ders chips, `Bitenler` closed. Track of 7 steps.
- `#/defter/tekrar`: full screen, order from `oturumSirasi(bekleyenler(...))`. Question photo clean, topic, code, note and old solution hidden until answered. Pencil writes at first touch; finger scrolls; `Parmakla çiz` for iPhone. Tools above the paper: kalem, 4 colours, silgi, geri, yinele, `Temizle` (undoable), `Sayfa ekle`.
- Bottom, equal size: `Yine yanlış` (outline) and `Doğru çözdüm` (solid). Then topic, note, old solution, one-line field `Neden kaçtı?`, `Sıradaki`. Saved with `tekrarla`, undo restores the card.
- End: `10 soru bitti. 7 doğru.` · `Karışık set daha zor gelir. Düşük skor normal.` One agenda line through the session engine.
- Benzer: when `benzerZamani(q)`, offer `Benzerini çöz` before the last steps.
- `soruEkle()`: photos (camera, library, paste, drop), several at once; ders, topic chips, source, optional answer letter. Works offline.
- Ink format in `kalem.js` header equals the old app: `cz-` image, `czs-` strokes. Never lose ink: save on stroke end (debounced), `pagehide`, view `kapat`.
- Delete clears `mistakes[].defter` (`defterBagiKaldir`) in the same step.

### I. ayarlar.js
At most 7 rows: Sınav günleri (TYT, AYT date), Branş serileri, Eşitle (last sync), `Yedek indir` (JSON, says `Fotoğraflar hariç`), Eski sürüm, Hesap (e-mail shown, not stored in files), Çıkış yap.

## 9. Test
- `node --test test/*.test.js` (units, 58) · `node test/tarayici.mjs` (store + service worker in Chromium) · `node test/sw.js` (cache list, offline shell) · `node test/kabuk.js [out] [devices]` (flows) · `node test/gez.js [out] [devices] [bos]` (every screen, audit + PNG).
- Own checks: `import { open } from "…/test/h2.js"`; `h.denetle()` must return `[]` on ipad, ipadL, iphone, iphoneL, mini, pro, also with `yazi: 34` and `empty: true`. `h.errors` must be empty. Fixed time 2026-12-24 17.00, `page.clock` moves it.
- Look at the PNGs. A view is done when hig §7 items for it hold and a second person can say its one purpose in a second.
- Needs a real iPad: Pencil palm rejection, `-apple-system-body` scaling, wake lock in the installed app, share sheet, colours in evening light.
