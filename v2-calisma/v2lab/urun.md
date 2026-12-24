> **ÖNCE `arastirma.md` DOSYASINI OKU.** Bu plan araştırma bitmeden yazıldı. İkisi çelişirse `arastirma.md` geçerlidir
> (düzey hesabı, net oynama eşikleri, hedef dili, tekrar basamakları, Fetih'te "Sağlam", tahmin kartı, yapılmayacaklar listesi).
> Kullanıcı ekleme ve çıkarmada tam yetki verdi: değeri düşük özellikleri SPEC'te cesurca çıkar, ama kayıtlı veriyi asla silme.

# CORPUS v2: product plan

One student, iPad first, YKS June 2027. Everything he records today must still open in both versions.
UI copy is Turkish and final. Constants marked **[koç]** are coaching judgement, not measured values; keep them in one `SABIT` object.
The 2.1 ranking (without `ihmal`, `odak`), the three slots, and level, slope and target path from 2.2 were run on the fake data (`motor-deneme.mjs`); timer lines through the real parser (`parser-deneme.js`), both in this folder.

## 0. Product in five decisions

1. **Five tabs, no "Daha".** `Bugün · Fetih · Defter · Analiz · Ajanda`. First three are for doing, last two for looking back. Analiz has segments `Denemeler | Konular | Uzay`. Settings is a gear on Bugün. `+` is always reachable.
2. **One action, one entry.** Finishing a timed lesson ticks the plan, writes the agenda line and total, conquers the hex. Saving a branş writes the exam and its agenda line. Today these are typed twice.
3. **Every wrong answer has one next step.** Coded → Fetih test, or Defter repeat, or "learn the topic first". Learning a topic (status leaves "Bilmiyorum") opens its hexes.
4. **Three suggestions, each with a number and a Start button.** Replaces the 15 hard-coded sentences in `suggest()`, whose reasons go stale.
5. **The plan leads.** Suggestions never outrank an open plan row. Unfinished rows are never mentioned the next day.

---

## 1. Inventory: what survives and where

Verdicts: KEEP (same ability), MERGE, SIMPLIFY, DEMOTE (still there, deeper), DROP.

### Bugün
| Today | Verdict | In v2 |
|---|---|---|
| Date, "n ders kaldı" | KEEP | Header, plus `Sınava 177 gün` |
| Şimdi card, Bitti, Başka öner, undo | KEEP | Adds `Başla` (timer). "Başka öner" cycles open rows, then suggestions |
| Plan list, tick/untick, Bitenler, colour strip | KEEP | Row = lesson name + duration only. `is` text shows only in the plan editor |
| Routine carry-over (`planOf`) | KEEP exactly | No plan for a day ≥ today → last non-empty earlier plan, all `done:false`. Written only on first change |
| Eğer–o zaman card (`ifthen`) | KEEP | One quiet line under the plan |
| Plan today / tomorrow editor | SIMPLIFY | Drag to reorder, swipe to delete (old app cannot delete a row), duration chips, undo |
| Energy 1–5 | KEEP | One row on Bugün and in Günü kapat |
| Son TYT, Son AYT, Fetih numbers | KEEP | "Durum" card, opens Analiz / Fetih |
| Code banner and auto-open once per new exam | KEEP | Reuse key `corpus-kodseen`. Never interrupts a running timer or open sheet |
| Reminders (`cfg.reminders {text,at,done}`) | KEEP | İş kutusu. Tamamlandı + undo, late state, done list. Keep unknown keys: another chat session creates these and reads `done` |
| Pending exams (`cfg.pending {text,added}`) | KEEP | İş kutusu. Add, `Şimdi ekle`, remove + undo. Always reachable from `+` (old card vanishes when empty) |
| Analiz: loss split by status, unknown topics, known-but-missed | MERGE | Analiz › Konular top |
| Defter / Fetih / hata türü cards | MERGE | Defter and Fetih tabs; hata türü in Analiz › Konular |
| "Kontrol edilmesi gerekenler" | DEMOTE | One row on the exam itself and a count in Analiz › Denemeler. Same three checks, honours `ignoreMissCheck`, `kayitNet` |
| Top-10 topic bars, net charts, series cards | MERGE | Analiz |

### Exams
| Today | Verdict | In v2 |
|---|---|---|
| TYT / AYT / Branş entry with D/Y/B | SIMPLIFY | Own number pad, Y and B only, D computed (still editable). Section 3.4 |
| Blank handling: Y,B blank = 0, D blank = soru−Y−B | KEEP | Same rule |
| Publisher, short name, date, note | KEEP | Publisher and name chips from past exams |
| Edit subjects / question counts, add/remove rows | DEMOTE | "Dersleri düzenle" in the entry sheet |
| Branş: next number, `br-<seri>-NN` id, fill gaps as Full (`full:true`, date "") | KEEP exactly | Checkbox text: `Aradaki 7, 8, 9 Full sayılsın` |
| Series create/edit: label, publisher, parts, `fillGaps` | KEEP | Analiz › Denemeler › Branş › gear, and Ayarlar |
| Mistake list: ders, grup, konu, tip, durum, adet, hk, calisma | SIMPLIFY | One row per lost question, topic chosen from chips. `konu`, `tip`, `adet`, `calisma` under "Ayrıntı" |
| Photo and `soruNo` on a mistake | KEEP | Also allow attaching a photo in app (`img` = blob id) |
| Comparison table: per subject, last change, average, success % | KEEP | Analiz › Denemeler. iPhone: one subject per row, last 3 exams, sideways scroll |
| Exam list with D/Y/B/net/unknown | MERGE | Exam list rows; detail = Deneme özeti (2.4) |
| Branş page: average, count, last, lost, table, topics | KEEP | Same page, series chips |
| Delete exam | KEEP | Undo instead of "Emin misin?" |

### Topics
| Today | Verdict | In v2 |
|---|---|---|
| Status per topic (5 values), note, add topic | KEEP | Topic page and list. Keys `TYT\|Fizik\|Optik` → `{s,n,u}`. Default for a new topic: "Bilmiyorum" |
| Topics with a status but no loss | KEEP | Listed, "kayıp yok" |
| Loss summary with 5 filters | SIMPLIFY | Scope, ders, hata kodu visible. Hata tipi, çalışma, genel/branş in a filter sheet |
| AYT unknown/wrong/blank table | MERGE | Same columns on topic rows |
| Per-mistake `calisma` | DEMOTE | Mistake detail. Fetih still sets "Soru Çözümü Yapıldı" when tests ≥ adet |
| Per-mistake hk change anywhere | KEEP | Mistake detail everywhere |

### Fetih
| Today | Verdict | In v2 |
|---|---|---|
| Hex map, one region per subject, adjacent, pan/zoom/fit/names | KEEP | The hero screen. Old hexes must not move when an exam is added: place tiles in date order across subjects |
| List by exam with rings, topics left | KEEP | Harita / Liste |
| Genel / Branş / Hepsi filter | KEEP | |
| Tile: D/Y/B optional, code, undo, Deftere taşı | SIMPLIFY | `Test çözüldü` first. Adds `Testi başlat` |
| Coach report text | KEEP same text | Share or copy |
| Rules `fhN`, `fhUnk`, `fetihStart` | KEEP exactly | Notebook items out. "Bilmiyorum" out unless a test already exists. No status + `BİLİNMEYEN KONU` = unknown. One test = one hex |

### Coding
KEEP the flow: photo, five reasons with explanation, skip, return to skipped, undo of the last codes (`corpus-kodgec`, 40 items, checks the value still matches), 450 ms double-tap guard, newest exam first, only mistakes with a photo and no code since `fetihStart`.
SIMPLIFY the layout: all five reasons visible without scrolling. Landscape: photo left, reasons right. Portrait: photo takes what is left.
New: `Fotoğrafsızları da kodla` for mistakes without a photo.

### Defter
| Today | Verdict | In v2 |
|---|---|---|
| Boxes 1/3/7/21 days, `box`, `next`, `reviews`, `done` | KEEP exactly | Correct: box+1, next = [1,3,7,21][box] days; box 4 → done, `next:null`. Wrong: box 0, tomorrow |
| Add by photo (multiple), add without photo, edit, delete | KEEP | |
| "Konu otomatik çıkar" | DROP the promise | `sample` returns null on the live site, so it never fills. Use topic chips |
| Pencil solving: 4 colours, 2 widths, eraser, scroll, undo, clear, palm rejection, extra page | KEEP | Same blobs: `cozum` = png id, strokes in `czs-<id>` |
| Card shows old solution over the question | FIX | In review the question is clean; `Önceki çözüm` reveals it. Seeing the answer defeats the repeat |
| From exam: `toDefter`, `from`, `mistakes[].defter` | KEEP | Deleting the card clears `mistakes[].defter`, so the hex returns. Find it by id, not index |
| Subject filter, all questions | KEEP | |

### Ajanda
| Today | Verdict | In v2 |
|---|---|---|
| Paste text, many days, same grammar | KEEP | Port `parseItem`/`parseAgenda` unchanged. Only the year rule changes (below) |
| Write/edit one day as lines, live preview | KEEP | "Metin" view in Günü kapat; chips build the same lines |
| Weekly summary text | KEEP byte for byte | `weekText` unchanged |
| 7-day headline, totals, record, empty days | KEEP | Today is left out of averages until it has a total |
| Daily chart with exam dots and energy; per-subject totals; subject × week table | KEEP | Table under "Ayrıntı" on iPhone |
| Off days, notes | KEEP | |

### Other
| Today | Verdict | In v2 |
|---|---|---|
| Uzay: Yıldız, notes, own links, dragged positions, subject focus | DEMOTE | Analiz › Uzay. Uses `meta/space` as is |
| Uzay: Isı table | KEEP | Analiz › Konular › Isı |
| Uzay: Blueprint | MERGE | Exam links appear in the star's side panel. If a saved link points at an exam (`e:`) or series (`s:`) node, draw that node. `pos["TYT"]`/`pos["AYT"]` stay untouched |
| Skins | DROP in v2 | One look. Never write `skin` or `temaV` |
| Sign-in, owner check, live sync | KEEP | |
| Home widget (`widget_today`) | KEEP | It reads `plan.blocks[].ders` and `done`; do not change them |

### Compatibility contract (read before writing any save)
Always load the latest document, change only your fields, write everything back.

| Old app action | What it throws away |
|---|---|
| Edit an exam | Every top-level field except kind, series, publisher, name, date, note, no, ignoreMissCheck, scores, mistakes. Extra score fields too. Extra fields inside `mistakes[]` survive |
| Save an agenda day | Everything except `enerji` |
| Edit a plan | Everything except date, ifthen and block `id,ders,is,done` |
| Carry a plan to a new day | Copies all extra block fields, so a per-day value in a block would leak to tomorrow |
| Save config, space, defter | Nothing |

So: **no new fields on exams (top level), log or plan.** Also closed lists, because the old `<select>` silently falls back to its first option:
- Plan `ders` must be one of the 20 `PDERS` names. Any other name becomes "Geometri" on the next old-app edit.
- `topics[].s`, `calisma`, `tip`, `durum`, `hk` only with the existing spellings (`İ` is the dotted capital).
- Mistakes are addressed by index (`from`, `corpus-kodgec`). Never reorder them; delete only through the exam editor.

**Year rule.** Header without a year: take today's year; if that date is more than 1 day ahead, use last year. (The old rule would file "28 Aralık", pasted in January 2027, under December 2027.) Header with a year: use it.

---

## 2. New features

### New storage (complete list)
| Where | Fields | Old app |
|---|---|---|
| `docs(meta, v2)` new row | `{hedef:{TYT,AYT}, sinav:"2027-06-19", ertele:{"<konu key>":"YYYY-MM-DD"}, odak:["<konu key>"], sayac:{…}\|null, updatedAt}` | Never reads or writes it |
| `docs(seans, YYYY-MM-DD)` new rows | `{date, list:[{id, bas, dk, tur, sc, ders, konu, soru, d, y, b, plan, ref}]}` | Same |
| `defter.<id>.cevap` optional | `"A".."E"` | Ignores and preserves |

`tur`: `soru | konu | fetih | defter | brans | analiz`. `konu` = topic key or "". `plan` = block id. `ref` = `examId|index`.
`seans` holds only what the agenda cannot (which topic, when). **All totals come from `log`,** so nothing is counted twice. No table or policy change is needed.

### 2.1 Net potential per topic (the engine)
For each scope (TYT = genel + branş, AYT) and topic key:

```
yaş   = days since exam date;  no date → 90
w     = 0.5 ^ (yaş / 45)                                      [koç]
kayıp = adet × (Yanlış ? 1.25 : 1)                            exact net cost
q     = questions of that ders in that exam (scores.soru; missing → standard count)
Q     = questions of that ders in a full TYT / AYT

P  = Σ(w·kayıp) / Σ(w·q) × Q           → "deneme başına kayıp", shown to the user
Ph = Σ(w·kayıp·kalan·kod) / (Σ(w·q) + Q) × Q     → used for ranking only
```
Σ(w·q) runs over **every** exam containing the ders, also those without a loss. That is what makes it frequency, and puts a 12-question branş and a 6-question TYT part on one scale. `+Q` acts as one perfect exam, so a single bad exam does not dominate.

- `kalan` (already worked on): with tests = `1 − min(1, test/adet) × 0.8 × başarı`; başarı = mean of `max(0,(d−y/4)/(d+y+b))`, or 0.6 if no result was typed. No test but `calisma` moved on: 0.5. Else 1. **[koç]**
- `kod`: K 1, Y 1, İ 0.5, O 0.3, Z 0.3; no code: 1, or 0.5 if tip is DİKKAT HATASI. Studying a topic does not cure misreading. **[koç]**

| Durum | r recoverable | h hours | Slot |
|---|---|---|---|
| Biliyorum | 0.6 | 1.5 | Test çöz |
| Eksik var | 0.7 | 3 | Test çöz |
| (yok) | 0.6 | 2 | Test çöz |
| Çalışıyorum | 0.8 | 4 | Konu |
| Bilmiyorum | 0.5 | 8 | Konu |
| Çalışmıyorum | excluded from ranking | | |

(all **[koç]**; no status but more than half `BİLİNMEYEN KONU` counts as Bilmiyorum)

```
ara   = days since last worked: <2 → 0.2 · 2–6 → 0.7 · 7–20 → 1 · ≥21 → 1.15 · never → 1.1
last worked = latest of testler[].date, seans.date (same konu), defter.reviews[].date (same sinav+ders+grup)
ihmal = days since the ders last appears in log: ≥10 → 1.3 · ≥5 → 1.15 · else 1
odak  = in meta/v2.odak ? 1.5 : 1
puanW = TYT 1 · AYT 2.2          rough weight of one net in the SAY score, never shown

kazanç = Ph × r                                     net per exam
puan   = kazanç × puanW / h × ara × ihmal × odak    ranking
```

**Three slots**
1. **Test çöz**: best `puan` among Biliyorum / Eksik var / no status.
2. **Konu çalış**: best among Bilmiyorum / Çalışıyorum.
3. **Tekrar**: due notebook cards; none due → the subject region closest to completion in Fetih.

Diversity: slot 1 uses another ders than slot 2, and the other scope if it has a topic with kazanç ≥ 0.15. Without this AYT fills everything.
Energy ≤ 2 today: hide slot 2, title `Enerjin düşük. Kısa iş:`.

Row copy: title `Çözünürlük` · line `AYT Kimya · deneme başına 1,4 net` · one reason, first that applies:
`Son 4 denemenin 3'ünde çıktı` → `23 gündür bakmadın` → `Biliyorsun ama kaçırıyorsun` → `Hiç test çözmedin`
Buttons `Başla` · `Bugün değil` (sets `ertele` to tomorrow; third time for the same topic: 7 days; undo). Tapping the text opens the topic.

Edge cases: exam whose listed mistakes cover less than half of Y+B is skipped, not read as zero loss. Future-dated exams skipped. Fewer than 2 exams in a scope: `Tahmin zayıf: 1 deneme var`. No exam: `İlk denemeni ekle, öneriler gelsin.` Unknown ders ("Problemler", "Sosyal"): use its own `scores.soru`, else 30. Problem types are never added together.
Check: per ders, Σ`P` over all topics (Çalışmıyorum included) = weighted mean of (soru − net) when the mistake lists are complete. Passed on the fake data; keep it as a unit test.

### 2.2 Net level, trend, target
```
seviye   = .5·son + .3·önceki + .2·ondan önceki     (renormalise if fewer)
eğim     = median of pairwise slopes, last 6 dated exams, net/week      needs ≥4 exams over ≥21 days
oynama   = max(2, 1.48 × median |fark from that line|)
gereken  = (hedef − seviye) / weeks left
```
| Case | Copy |
|---|---|
| Level | `Seviyen 91,2` · `Son 3 deneme, yenisi ağır basar` |
| Slope | `Haftada +1,5 net` / `Haftada −0,8 net` / `Yatay` (abs < 0.2) |
| Last exam within `oynama` of the line | `Normal oynama. Tek denemeye takılma.` |
| Outside | `Beklenenin 7 net altında.` + link to özet |
| Too few | `Eğilim için 4 deneme gerek.` |
| Target | `Hedef 95 · 3,8 net kaldı · haftada 0,2 net gerek` |
| slope ≥ gereken / below | `Hızın yetiyor.` / `Hız yetmiyor. Hedefe yolu aç.` |
| Reached | `Hedefi geçtin. Yeni hedef koy.` |

**Hedefe yol** (best new analysis screen): topics of the scope by `kazanç`, added until they cover the gap. `3,8 net var. Bu 6 konu karşılar.` Not enough: `Kayıtlı konular 10,2 net ediyor. Kalanı yeni konu ve hız.` Each row starts a timer.
No line is drawn to June and no score or rank is predicted.
Exam date default 19 June 2027 (TYT; AYT 20 June). Press reports agree, but ÖSYM's own calendar was not checked: editable in Ayarlar.

### 2.3 Study timer
Start from: plan row, suggestion, hex, topic, notebook, `+`. State in `meta/v2.sayac` and localStorage: `{id, bas, duraklar:[[from,to]], hedefDk, tur, sc, ders, konu, plan, ref}`. Elapsed time comes from the clock, never from ticks, so it survives lock and reload and shows on both devices. iOS may suspend the page: **do not promise an alarm.** Ask for a screen wake lock where available.
A thin bar stays above the tabs: `AYT Matematik 24:10` · pause · `Bitir`.

**Bitir sheet:** minutes (editable) · `Soru çözdüm` / `Konu çalıştım` · soru, Y, B on the number pad, all optional · `Kaydet`.

Lines it writes (each tested in the old parser):
| Work | Line |
|---|---|
| Questions | `45 Ayt Fizik (50dk 3Y 2B)`, no comma inside |
| Topic / video | `Ayt Fizik + 50dk`. `+dk` counts as video minutes in the weekly text, so only for this |
| Branş | `Tyt Kim + 7 (1Y)`, never a duration in the brackets (parser repeats it) |
| Notebook | `10 Defter (25dk)` |
| Analysis | `Deneme analizi + 60dk` |
| Total, always last | `0 Saat 50 Dakika`. "50 Dakika" alone is not read as a total |

Block → text: Geometri `Geo`, Problem `Problem`, Türkçe / Paragraf `Paragraf`, Dil bilgisi `Türkçe`, Sosyal branş `Sosyal`, Coğrafya `Coğrafya`, others `Tyt Mat`, `Ayt Kim`… Tarih, Felsefe, Din write `Sosyal`, otherwise the parser files them as "diğer".

Save order: `log` (old total + dk, replace the total line; if a `143 soru, 50 dk` line exists, raise its numbers; run `parseAgenda`; keep `enerji`), `seans`, plan tick, `testler` if it was a hex. One undo reverses all four.

| Edge | Behaviour |
|---|---|
| Under 1 min | `1 dakikadan kısa. Yazılmadı.` |
| Over 4 h | `Sayaç açık kalmış. Kaç dakika çalıştın?` prefilled with planned minutes |
| Crosses midnight | Whole session goes to the start day |
| Second start | `Geometri sürüyor. Bitirip geçilsin mi?` |
| Topic session on Bilmiyorum / Çalışıyorum | `Konu nasıl?` Çalışıyorum · Eksik var · Biliyorum. If hexes open: `4 altıgen açıldı` |

### 2.4 Deneme özeti (opens after saving, and from the list)
Show only cards that apply, at most 5:
1. **Net**: value, change from last, change from `seviye` before this exam, oynama sentence. If ≥2 exams share the publisher: `Aynı yayında +2,5`.
2. **Ders**: largest rise and fall against the mean of the previous 3 exams of that kind; hide under 1 net. `Fizik +2,3 · Türkçe −4,0`
3. **Kayıp nereden**: net lost by group, each loss counted once in this order: `İşlem ve okuma` (hk İ,O) · `Süre` (Z) · `Bilmediğin` (K or Bilmiyorum) · `Bildiğin` (status Biliyorum) · `Diğer`. Line: `İşlem ve okuma hatası olmasa 93,5`.
4. **Yine çıkan**: topics lost here and in ≥2 of the previous 4 of that kind. If a test exists dated before this exam: `Test çözdün, yine kaçtı. Konuya dön.`
5. **Boşlar**: ≥3 blanks on Biliyorum topics: `11 boşun 6'sı bildiğin konudan.`
Buttons: `Kodla (18)` · `Fetihte gör` · `Düzenle`. Mistakes missing: `9 sorunun konusu yok` → topic entry.

### 2.5 Week review and coach report
Card on Bugün from Sunday 18:00 to Tuesday, dismissible: `Haftan hazır`. Also in Ajanda for any week.
Shows hours, questions, plan done/total, tests, notebook success, exams, top 3 topics now, code split, change from last week. Asks one thing: `Gelecek haftanın odağı` (up to 3 topics, prefilled from the engine → `odak`).
Plan % uses only days with a stored plan document. `Plan: 28/35 ders (5 gün)`.

Two buttons: `Haftalık özet` (existing text, unchanged) and `Koç raporu`:
```
Haftalık rapor (14-20 Aralık)
Süre: 47 sa 20 dk (-2 sa 20 dk)
Soru: 977 (-120)
Plan: 28/35 ders
Deneme: TYT Epsilon 88,50 · AYT Beta 18,50
Fetih: bu hafta 22 test, toplam 49/138
Defter: 12 tekrar, 9 doğru
En çok kaybettiren (deneme başına net):
- AYT Türev 3,1
Hata: Bilmiyordum 12 · Yanlış yöntem 8 · İşlem 5 · Okuma 3 · Süre 2
Odak: Türev, Optik
```
Empty lines are omitted. Share sheet, else clipboard, else a text box.

### 2.6 Smaller additions
- **Topic page**: loss per exam strip, mistakes with photos, codes, tests, last worked, status, note, `Testi başlat`. With ≥2 exams on each side of the first test: `Testten önce 1,2 · sonra 0,5`, no claim of cause.
- **Notebook daily limit** 10, oldest `next` first: `Bugün 10. Kalan 14 bekleyebilir.` `next` is not changed. `Devam et` shows more.
- **Notebook answer** (`cevap`): five letters in review grade themselves. Without it, two buttons as today.
- **Energy**: after ≥14 rated days with ≥5 low (1–2) and ≥5 high (4–5): `İyi günlerde 7 sa, düşük günlerde 5 sa.` Otherwise nothing.
- **Yedek indir**: all `docs` as JSON; photos excluded and said so.
- **Eski sürüm** link in Ayarlar.

---

## 3. Daily loops in taps

### 3.1 Morning: 1 tap (energy +1)
Open → Bugün shows the first lesson, already carried over → `Başla`. Nothing to decide.
Order on Bugün: Şimdi · plan · (sayaç bar) · öneriler · İş kutusu · Durum · enerji. While rows are open, suggestions are three single lines titled `Vaktin kalırsa`; when the plan is done they become the main card. Landscape iPad: Şimdi and plan left, the rest right.
İş kutusu order: late reminders, codes waiting, due notebook, missing topics, pending exams. Empty box is not drawn.

### 3.2 Finishing a lesson
- No timer: `Bitti` = **1 tap**. Bar for 7 s: `Geometri bitti` · `Soru ekle` · `Geri al`.
- With timer: `Bitir` → digits → `Kaydet` = **2 taps + digits**. Next lesson appears with `Başla`.
- Branş block: `Bitir` opens branş entry with next numbers ready. Saving writes the exams **and** their agenda lines (`Ajandaya da yaz`, on; skipped if the same line exists).

### 3.3 Evening: 3 taps if the timer was used
From 20:00, or when the plan is done: `Günü kapat`. One screen: today's lines, total, energy, tomorrow's plan (same routine). Open → energy → `Kaydet`.
Without the timer: chips of his most frequent lines of the last 14 days → digits; or type / paste text. Total: hours and minutes on the pad.
Between 00:00 and 04:00 the sheet opens on yesterday: `Dün için` / `Bugün için`.
An exam dated today and not in the lines offers `120 soru Tyt Deneme (Epsilon)`.

### 3.4 Full TYT result: about 25 taps + short name
`+` → `TYT` → for each of 10 subjects Y then B → `Kaydet`.
- Focus moves alone when no second digit can fit (`digit×10 > what is left`), else `İleri`. 0 always moves on.
- `Full` = 0 and 0, next subject. Going back keeps values.
- Live: net per ders and total. Y+B > soru: cell turns red, `En çok 40`.
- Name last, with publisher chips; date = today. From pending text "Limit TYT 21 Aralık": kind, publisher and date are prefilled, and the pending row leaves after saving (undo).
- Draft is kept on the device until saved.

Then `Konuları gir` or `Sonra`: one row per lost question is ready (Y as Yanlış, B as Boş). Topic chips by his own frequency for that ders, search, new. **One tap per question, moves on alone.** Long press adds photo, code, note. Leaving halfway is fine; İş kutusu shows the rest. Rows without a topic are not written, so the old app's check shows the same gap.

### 3.5 Coding: 1 tap per question
Opens itself after new photos. Reason → next question. `Geri al` and `Atla` always visible.
On `Bilmiyordum` for a topic marked Biliyorum: `Durumu "Eksik var" yap` in the undo bar.

### 3.6 Notebook: 1 tap + 1 per question
`Tekrara başla` → one full-screen clean question. Pencil writes on it directly, no mode switch. `Doğru çözdüm` / `Yine yanlış` → next. Undo restores the whole card. Ink is saved with the answer if there was no solution; else `Eskisinin yerine koy`. End: `10 soru bitti. 7 doğru.` Session time goes to the agenda as one line.

### 3.7 Hex: 2 taps
Hex → `Test çözüldü` → `Fethedildi`, undo for 7 s and later from the tile. `Sonuç ekle` is optional. If more hexes of the topic are open: `Bu konudan 3 altıgen daha var`.

### Undo
Delete exam, day, card, plan row; tick; code; status; conquer; move to notebook; reminder; pending; session; postpone. All: 7 s bar, restores the previous document. "Emin misin?" stays only for `Temizle` in the pen (a stroke-level undo also covers it) and sign out.

### Shared copy
| State | Text |
|---|---|
| Loading | `Yükleniyor` |
| Offline | `Bağlantı yok. Kayıtlar cihazda bekliyor.` |
| Save failed | `Kaydedilemedi. Tekrar dene.` |
| Plan empty | `Plan yok. Bir kez yaz, her gün gelsin.` |
| Plan done | `Bugünlük tamam.` |
| Fetih empty | `İlk denemeyle harita açılır.` |
| Notebook empty / none due | `İlk sorunu ekle.` / `Bugün tekrar yok.` |

---

## 4. Leave out
- Score, rank or June projection. One wrong number costs more than it helps.
- Streaks, badges, points. Fetih is the game, and rest days are legitimate.
- Nagging about unfinished lessons, red backlog counts.
- Topic names under plan rows.
- Rolling problem types into one "Problemler".
- Ready-made "topics asked in YKS by year" tables. His topic names are free text and would mismatch silently.
- Photo recognition and AI chat. It needs a key and an outside service; the current photo-to-Claude route still works.
- Push notifications and a promised timer alarm. No server side for it.
- Skins, light theme, custom dashboards.
- Pomodoro settings. One timer, planned minutes from the row.
- Social features, many users, English.
- Automatic plan writing. The engine suggests; he decides.
- A topic rename/merge tool. It would rewrite many exams at once; do it later with a backup.

## 5. Build order
1. **Must match the old app:** save layer with the contract above, Bugün + plan, Günü kapat + parser, exam entry, coding, Fetih, Defter + pen, Analiz lists, reminders, pending, weekly text.
2. **What makes it better:** timer, engine + three slots, Deneme özeti, seviye/hedef/yol, week review.
3. **Then:** Uzay star, answer key, energy finding, backup, before/after line.

Uzay is the one feature that may ship last. Until then its segment opens the old app's `app.html#uzay`; nothing is lost.

### Acceptance checks
- Save each document type in v2, open and edit it in the old app, reopen in v2: no field lost beyond the contract table.
- Every line the timer writes parses in the old parser to the same soru, dk and total.
- `weekText`, `fhReport`, `fhStats`, `planOf`, `dfReview` return the same as the old code on the fake data.
- Σ`P` check (2.1). Hex positions unchanged after adding a newer exam.
- Tap counts of section 3, measured in the browser harness.
