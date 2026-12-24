# HIG patterns for CORPUS: charts, progress, launch, feedback, help, settings, notifications

Source: 24 HIG pages in `hig-ham/`, all read in full. Date: 24 December 2026.

**How to read a rule**
- **HIG** rows carry an exact quote. The number after `→` is what to build.
- `[ours]` = HIG gives no number, so this is our choice. Do not present it as Apple's.
- `[+page]` = the number comes from a page outside my 24 (accessibility, typography, dark-mode). Checked in the text, not read in full by me.
- UI copy is Turkish and ready to use.
- What Safari can and cannot do (wake lock, push, haptics, print) comes from general knowledge, not from the HIG, and was not tested on a device. Test before relying on it.

---

## 0. The fifteen that matter most

1. A chart opens with one sentence that says the result. The picture comes second. (C1)
2. Colour never carries a value or a subject alone. Every chart in subject colours has a name or number next to the mark. (C10)
3. Bars start at 0. Net lines may start higher. Dates sit on a true time scale. (C4, C5, C6)
4. Touch anywhere on the plot to read a value. The last value is visible without touching. (C8, C9)
5. No three concentric rings, and no Move/Exercise/Stand colours on any ring. (R1)
6. The session screen shows time, lesson, pause, finish. Nothing else. (W2)
7. The session survives lock, reload and app switch, because time comes from the clock. (L3, W1)
8. Ending a session shows a summary. Under 1 minute is not written. (W5, W6)
9. First paint is the last known screen from local data. No logo splash, no spinner. (L1, L4)
10. Reopen where he left off: tab, segment, scroll, open item, half-typed form. (L3)
11. Everything saves itself. `Kaydet` only ends an entry, it never protects one. (F1)
12. Undo bar instead of "Emin misin?". A dialog only for loss that cannot be reversed. (D2, B4)
13. No onboarding flow. At most one tip per 24 hours, 1-2 sentences, gone once the feature is used. (O2, H4)
14. Settings hold only rare things. Filters, sort and view options live on their own screen. (S2, S4)
15. The app is complete with no notifications, no haptics, no network. (N1, T4, L5)

---

## 1. Principles (`design-principles`)

| # | Rule | Quote | In CORPUS |
|---|---|---|---|
| P1 | Go straight to the task | "get them directly to the task or content at hand" | Bugün opens with the current lesson and one start button. No greeting, no dashboard first |
| P2 | Few features, done well | "Prioritize your app’s most important features" | Session, exam entry, Fetih and Defter get the polish. Uzay and heat table stay secondary |
| P3 | Never lock him in a flow | "make it easy to skip or escape" | Every sheet: visible close, `Esc`, swipe down on iPhone. Topic entry can stop halfway and resume |
| P4 | Recovery costs nothing | "Recovering from the unexpected shouldn’t cost people their time or work" | 7 s undo bar on every write. Draft of exam entry in `localStorage` on each keystroke |
| P5 | Say why | "Provide a clear rationale when asking for permission" | Every suggestion has one numeric reason: `Son 4 denemenin 3'ünde çıktı` |
| P6 | One look per behaviour | "Once you establish a behavior or appearance for an element, apply it throughout" | One primary button style, one hexagon meaning, one tick meaning across all tabs |
| P7 | Show state | "Show when controls are available, indicate when content changes" | `:disabled` style, `aria-pressed`, pressed state on `pointerdown` |
| P8 | Keep place across rotation | "Keep content and controls in consistent, predictable positions" | On `resize` keep the same open item, scroll anchor and map centre. Navigation order identical in rail and tab bar |
| P9 | Several inputs | "including voice, touch, keyboard, and more" | Touch, Pencil, hardware keyboard, VoiceOver. All actions are real `<button>`s |
| P10 | Every element earns its place | "with every element earning its place" | Delete test: remove the element. If nothing is lost, it stays out |
| P11 | Delight is not decoration | "Don’t mistake delight for decoration." | One defining moment: the hex fills when a test is finished. No contour rings, dots or glow that carry no data |
| P12 | Pick one emotion | "Know the feeling you want to evoke, and let it shape your design" | Calm focus in session, small victory in Fetih. Never guilt |

---

## 2. Charts (`charts`, `charting-data`)

| # | Rule | Quote | In CORPUS (SVG/CSS/JS) |
|---|---|---|---|
| C0 | Chart only if it answers something | "Not every collection of data needs to be displayed in a chart." | D/Y/B per subject is a table. Trend, comparison and time spent are charts |
| C1 | Headline first | "summarize key information so that people can grasp it quickly" | `<figure>` with `<figcaption>` above: `Son net 89,25. Son 5 denemenin ortalaması 84.` Title says the finding, subtitle gives unit and range |
| C2 | Common chart types | "prefer using common chart types" | Line = net over time. Bar = time or questions per day. Single stacked bar = parts of one exam. No radar, no donut |
| C3 | A new form must be taught | "help people learn how to interpret the chart" | Two novel forms only: hex map and one-mark-per-question strip. First view: regions light up one by one with their names, 1.5 s total [ours], skippable, once. A legend line stays permanently |
| C4 | Bars start at zero | "bar charts can work well when you use zero for the lower bound" | `y0 = 0` hard-coded for every bar chart. Truncated bars are a bug |
| C5 | Lines may start above zero | "defining a lower bound of zero can sometimes make meaningful differences" harder to see | Net line: dynamic range, padded, minimum span 20 net TYT and 20 net AYT [ours], so an 8-net normal swing never looks like a cliff |
| C5b | Fixed range when limits mean something | "Consider using a fixed range when specific minimum and maximum values are meaningful" | Subject success and "3/40": always 0 to question count |
| C6 | Position = value | "maps data values like numbers, dates, or categories to visual characteristics like position" | `x = (tarih − ilk) / (son − ilk)`. Never `i / (n−1)` for dated exams. Numbered branş series may use the index |
| C7 | Familiar ticks | "Prefer familiar sequences of values" | Net: 5 or 10 steps. Hours: 0, 2, 4, 6. Questions: 50 or 100. Max 4 grid lines [ours], 1 px, `#2b2b30`-like. Data always brighter than grid |
| C7b | Fewer grid lines if touchable | "you might use fewer grid lines and light label colors" | Charts with scrubbing: 3 grid lines [ours] |
| C8 | Whole plot is the target | "consider expanding the hit target to include the entire plot area" | `pointerdown/move` on the plot, snap to nearest exam, `touch-action: pan-y` so the page still scrolls |
| C9 | No hidden key facts | "don’t require interaction to reveal critical information" | Last value, best value and unit are printed. Scrub adds detail only |
| C10 | Not colour alone | "Avoid relying solely on color to differentiate between different pieces of data" | Direct label per series or segment. D/Y/B: filled, outlined, dim, plus the numbers. Lit vs dim hex: also a count per region |
| C11 | Gap between colour blocks | "adding separators between the marks can help people distinguish individual ones" | 2 px black gap in stacks [ours], drawn as real space, not as a border |
| C12 | Data dominates | "you want the data itself to be most prominent" | Value 20-34 pt semibold, axis 11-12 pt secondary grey, no chart frame |
| C13 | Wide plot on iPhone | "maximize the width of the plot area" | Y labels `80`, not `80 net`. Unit in the title. Labels on the trailing side, plot flush with the left text edge |
| C14 | Align to the page | "align the leading edge of a chart with the leading edge of other views" | Same `--pad` as headings. Test: a vertical line at `--pad` touches title, plot and rows |
| C15 | Combine marks when clearer | "you might want to add point marks on top of the line" | Net line + point per exam. Selected point larger, others hollow |
| C16 | Announce changes | "highlight the changes in other ways, too" | On filter change animate 250 ms [ours] **and** update the headline sentence inside `aria-live="polite"` |
| C17 | Same data, same dress | "use one chart type and consistent colors, annotations, layouts" | Sparkline in the list and large chart in detail: same line, colour, selected point, scale rule |
| C18 | Size fits the job | "large enough to comfortably display the details you need to include" | Main chart 180-240 px high, full width. Preview 32-48 px, not interactive, whole row opens the big one [ours] |
| C19 | Reveal in steps | "letting people choose when they want additional details" | iPhone: last 6 exams. `Tümü` shows all |
| C20 | Levels of summary | "viewing the data from a macro level can help" find totals and averages | Each analysis screen: one total, then groups, then single questions |

### Chart accessibility
| # | Rule | Quote | In CORPUS |
|---|---|---|---|
| CA1 | Every chart is labelled | "Make every chart in your app accessible." | No SVG over 60 px without `aria-label` or `aria-hidden` inside a labelled parent. Put this in the automated test |
| CA2 | No Audio Graphs → describe structure | "you need to provide an overview of the chart’s structure and purpose" | Web has no Audio Graphs. Label = type, axes, bounds, result: `Çizgi grafik. Yatay tarih, dikey net, 70 ile 95 arası. 6 TYT denemesi. Son 89,25, en yüksek 90,25.` Add a visually hidden `<table>` with date and value |
| CA3 | Value with context | "it’s rarely enough to merely report a data value" | `20 Aralık, Epsilon, 89,25 net`, never `89,25` alone |
| CA4 | No judgement words | "Avoid using subjective terms." | No "hızla", "neredeyse", "harika". Give the number |
| CA5 | No ambiguous abbreviations | "using “June 6” is clearer than using “6/6”" | Labels for VoiceOver: `20 Aralık`, `1 saat 30 dakika`, `4 yanlış`. On screen `1 sa 30 dk` is fine |
| CA6 | Say meaning, not colour | "Describe what the chart’s details represent, not what they look like." | `Matematik 21,25 net`, not `mavi çubuk` |
| CA7 | Fixed axis order | "if you always mention the X axis first" | Always date, then value |
| CA8 | Hide axis text | "Hide visible text labels for axes and ticks from assistive technologies." | `aria-hidden="true"` on tick and grid groups |
| CA9 | One label for previews | "it can make sense to use a single accessibility label" | List row with sparkline: one sentence on the row button |
| CA10 | Keyboard moves along X | "let people navigate along the X axis" | Visually hidden `<input type="range">` bound to the scrub index, with `aria-valuetext`. Gives arrows and VoiceOver adjust for free; touch uses the pointer handler |

---

## 3. Gauges, progress, rings, rating (`gauges`, `progress-indicators`, `activity-rings`, `rating-indicators`)

| # | Rule | Quote | In CORPUS |
|---|---|---|---|
| G1 | Label value and both ends | "describe the current value and both endpoints of the range" | `46 / 146 altıgen`. Session: `37 dk kaldı`, ends `0` and `90`. `role="meter"` or `aria-valuetext` |
| G2 | Discrete segments fill fully | "the segments fill completely — never partially" | Repeat box 0-4 and D/Y/B marks: whole segments only |
| G3 | Large range → continuous | "make the segments of a discrete capacity indicator too small to be useful" | Up to 40 marks per row on iPad. On iPhone at 390 px a full 120-question strip must become continuous segments, one per subject. One mark is never under 3 px wide with a 2 px gap [ours] |
| G4 | Fill colour may flag a state | "Consider changing the fill color to inform people about significant parts of the range." | Planned time exceeded: fill stops, text `5 dk fazladan`. No red |
| G5 | A spinner is only for waiting | "All progress indicators are transient" | Day progress is a gauge. Do not style it as a loading bar, and do not animate it when idle |
| G6 | Prefer determinate | "When possible, use a determinate progress indicator." | Photo upload queue, backup export: `3 / 8 fotoğraf` with `<progress>` |
| G7 | Honest pace | "Be as accurate as possible when reporting advancement" | Session fill is linear in real time. No easing on time |
| G8 | Never frozen | "People tend to associate a stationary indicator with a stalled process" | Upload over 10 s without change [ours]: `Bağlantı yavaş. Beklemene gerek yok.` |
| G9 | Do not swap spinner for bar | "Don’t switch from the circular style to the bar style." | One component per task |
| G10 | No empty words | "Avoid vague terms like loading or authenticating" | Not `Yükleniyor`. Write `Fotoğraflar alınıyor` or nothing |
| G11 | Can be stopped | "When it’s feasible, let people halt processing." | Upload and export have `Vazgeç` |
| G12 | Same place each time | "Display a progress indicator in a consistent location." | Sync state always beside the gear on Bugün |
| G13 | Pull to refresh is a bonus | "Don’t make people responsible for initiating every update." | Sync on `visibilitychange`, `online`, focus. A home-screen web app has no native pull to refresh. Leave it out, live sync covers it |
| R1 | Do not imitate the rings | "Never use Activity rings to display other types of data." | No nested triple ring for soru/süre/plan. Avoid `rgb(250,17,79)`, `rgb(166,255,0)`, `rgb(0,255,246)` on any ring |
| R2 | Not decoration, not icon | "Don’t use Activity rings for decoration." | Icon and empty states carry no rings |
| R3 | Rating marks are whole and equal | "it rounds the value to display complete symbols only" | Energy 1-5 as five equal targets. HIG lists the control as macOS only, so build a `radiogroup` |
| R4 | Change it in place | "let people adjust the rank of individual items inline" | Energy and topic status change on the row, one tap |
| R5 | Purpose of a custom symbol is clear | "make sure that its purpose is clear" | Label ends: `1 düşük`, `5 yüksek`. Bare growing bars do not explain themselves |

---

## 4. Launch and loading (`launching`, `loading`)

| # | Rule | Quote | In CORPUS |
|---|---|---|---|
| L1 | Ready in about two seconds | "sometimes they don’t want to wait more than a couple of seconds" | Inline CSS and JS, service worker cache first, last state from IndexedDB. Budget: first content < 1 s offline [ours] |
| L2 | Launch image = first screen, no text, no logo | "Avoid including text on your launch screen" | `<html style="background:#000">`, `theme-color` and manifest `background_color` `#000`. `apple-touch-startup-image` per size and orientation: black plus the empty rail or tab shape. If skipped, plain black already matches |
| L2b | No advertising | "The launch screen isn’t a branding opportunity." | No CORPUS wordmark on start |
| L3 | Resume exactly | "Restore the previous state when your app restarts so people can continue where they left off." | iOS often kills home-screen apps. Store `{sekme, segment, acik, scroll, taslak, haritaXYZ, seans}` on `pagehide` and every change. Restore scroll before first paint. A new day opens Bugün [ours] |
| L4 | Show something at once | "Show something as soon as possible." | Cached content, then patch. No skeleton for local data. Skeleton only for a photo not on the device: same size box, no layout jump |
| L5 | Work while loading | "Let people do other things in your app or game while they wait" | Sync and photo upload in the background. No blocking overlay |
| L6 | Large files in the background | "downloading large assets in the background" | No Background Assets on the web. Prefetch only photos due in the next 7 days [ours] with `requestIdleCallback` or a timeout fallback |
| L7 | Any orientation | "launch using the device’s current orientation" | Manifest `orientation: "any"`. Layout from container width, not from device name |
| L8 | Progress after a moment or two | "loading takes more than a moment or two" | Indicator appears only after 1 s [ours], so fast loads never flash |

---

## 5. Onboarding and help (`onboarding`, `offering-help`)

| # | Rule | Quote | In CORPUS |
|---|---|---|---|
| O1 | Learn by doing | "Teach through interactivity." | No slides. Empty states are the lesson: `İlk denemeyle harita açılır.` + `Deneme gir` |
| O2 | Tips in context | "Consider providing a collection of context-specific tips instead of a single onboarding flow." | Tips list below |
| O3 | Do not teach iPad | "they don’t need to learn how to use the system or the device" | No "yakınlaştırmak için iki parmağını kullan" |
| O4 | Good defaults | "Postpone nonessential setup flows or customization steps." | Exam date, plan carry-over and day start preset. Zero questions at first open |
| O5 | Skipped stays skipped | "don’t present it again on subsequent launches" | `corpus-ipucu` in synced settings, so a tip dismissed on iPad does not return on iPhone |
| H1 | Tip limit: three actions | "If a feature requires more than three actions, it’s probably too complicated for a tip." | Otherwise fix the screen |
| H2 | 1-2 sentences, action verbs | "Keep your tips to one or two sentences" | `Fotoğrafın üstüne kalemle yaz. Çizim soruyla saklanır.` |
| H3 | Only if useful | "only display a tip if someone might benefit from its use" | Never show if the feature was already used |
| H4 | Calm rate | "for example, once every 24 hours" | One tip per 24 h, app-wide. Never during a session |
| H5 | Popover or inline | "Display a popover tip when you want to preserve the content flow" | Popover for one control. Inline row when the content below must stay visible. Close button 44×44 |
| H6 | Icon filled, not doubled | "avoid repeating the same image in both the tip and the UI" | A tip pointing at an icon is text only |
| H7 | Tooltips: 60-75 characters | "limit tooltip content to a maximum of 60 to 75 characters" | `title`/custom tooltip only under `@media (hover:hover)` (trackpad). Verb first, sentence case, no full stop: `Haritayı ekrana sığdır`. Icon buttons always also have `aria-label` |
| H8 | Right words per device | "don’t write copy that tells people to click a button on an iPhone" | `Dokun`, never `Tıkla` |

**Tips worth having (all optional):** Pencil draws at once (after 1 review without ink) · drag to reorder the plan (after 3 days unchanged) · touch the chart to read an exam (3rd exam).

---

## 6. Feedback, alerts, saving (`feedback`, `file-management`)

| # | Rule | Quote | In CORPUS |
|---|---|---|---|
| B1 | More than one channel | "When you use multiple ways to provide feedback, you reach more people" | Colour + text + `role="status"`. Sound optional, haptic not counted on |
| B2 | Status near the thing | "When status feedback is available near the items it describes" | `Cihazda bekliyor` on the row that is unsynced, not a global banner |
| B3 | Alerts are rare | "Alerts can lose their impact if you use them too often" | `<dialog>` alerts: only failed save, and irreversible loss |
| B4 | Warn only for unexpected, irreversible loss | "Warn people when they initiate a task that can cause data loss that’s unexpected and irreversible." | Dialog: clearing all ink after leaving the page, restore from backup, sign out with unsynced data. Everything else: undo |
| B5 | Do not confirm the expected | "don’t warn people when data loss is the expected result of their action" | `Sil` deletes, then `Geri al` |
| B6 | Confirm only significant success | "reserve this type of confirmation for activities that are sufficiently important" | Bar for: session saved, exam saved, hex conquered. No bar for a filter, a stepper tap, an energy tap |
| B7 | Explain a refusal | "Show people when a command can’t be carried out and help them understand why." | `Yanlış + boş 40'ı geçiyor.` next to the row, while typing. Never a dead grey button without a reason |
| F1 | No save duty | "avoid making people take an explicit action to save their work" | Local write on every change, network later. Ink saved per stroke |
| F2 | Save on leave | "when they close a file or switch to another app" | Flush on `pagehide` and `visibilitychange: hidden`. Not on `beforeunload`: iOS does not fire it reliably |
| F3 | `+` creates | "include an Add (+) button to help people create a new document" | One `+`, same place on every tab |
| F4 | Pick destination on export | "Let people select a destination when exporting" | `navigator.share({files})` opens the share sheet with "Dosyalara Kaydet". Fallback `<a download>` |
| F5 | Hide extensions | "Hide file extensions by default" | List `Yedek, 24 Aralık`. File name `corpus-yedek-2026-12-24.json` |
| F6 | Preview without leaving | "let people preview a file even when your app can’t open it" | Photo opens full screen in the app with pinch zoom. Never a new Safari page |
| F7 | Status words | (from B2, G10) | `Kaydedildi` only when local write succeeded · `Cihazda bekliyor` · `Kaydedilemedi. Tekrar dene.` |

---

## 7. Study session (`workouts`, `always-on`, `status-bars`)
HIG's workout pattern is the closest match to a study session. `always-on` is not supported on iPadOS; it is used here for the dimmed mode.

| # | Rule | Quote | In CORPUS |
|---|---|---|---|
| W1 | Data he cares about | "you might show elapsed or remaining time" | Remaining minutes largest. Lesson and end time second. Screen wake lock (`navigator.wakeLock`), requested again on `visibilitychange`; works in home-screen apps from iOS 18.4, so also handle refusal silently |
| W2 | Nothing unrelated | "Avoid distracting people from a workout with information that’s not relevant." | Hide navigation, net scores, backlog counts, `+`. Only down-arrow to shrink |
| W3 | Active looks different | "Use a distinct visual appearance to indicate an active workout." | Full screen in the subject colour. When shrunk: thin bar with live time on every tab |
| W4 | Controls easy to hit | "Provide workout controls that are easy to find and tap." | `Duraklat` and `Bitir` at least 60 px high [ours], within thumb reach. Clear change on start, pause, stop |
| W5 | Summary at the end | "Provide a summary at the end of a session." | `Bitir` → minutes, soru, yanlış, boş. All optional, one `Kaydet` |
| W6 | Drop accidental sessions | "Discard extremely brief workout sessions." | Under 1 min: `1 dakikadan kısa. Yazılmadı.` |
| W7 | Readable from a distance | "use large font sizes, high-contrast colors" | Time ≥ 120 px iPad, ≥ 88 px iPhone [ours], `font-variant-numeric: tabular-nums`. iPad stands 50-70 cm away on the desk |
| A1 | Dim, do not remove | "Keep important content legible and dim nonessential content." | Dark mode of the session: time ≥ 7:1, rest dimmed, large colour areas darkened to about 25 % [ours] |
| A2 | Layout does not jump | "Maintain a consistent layout." | Normal and dim share every position. Only colour changes |
| A3 | Rare, small updates | "aim to make infrequent, subtle updates to the interface" | Minutes only. No seconds, no pulsing. Fill moves once per minute |
| A4 | Motion comes to rest | "Gracefully transition motion to a resting state; don’t stop it instantly." | On pause the fill eases out 250 ms [ours], then stays |
| SB1 | Nothing behind the clock | "Be sure to keep the status bar readable" | `black-translucent` puts content under the status bar. Every scroll view: `padding-top: env(safe-area-inset-top)` plus a fixed top cover that fades from `#000` to transparent, blurred, `pointer-events:none` |
| SB2 | Do not hide it for good | "Avoid permanently hiding the status bar." | A home-screen app cannot hide it. Fine: he sees the time and battery. In session its white text must stay readable: keep the top strip black, never yellow or light |

---

## 8. Settings, account, sign-in (`settings`, `managing-accounts`)

| # | Rule | Quote | In CORPUS |
|---|---|---|---|
| S1 | Defaults that fit | "provide default settings that give the best experience to the largest number of people" | One user: preset to his real use |
| S2 | Few settings | "Minimize the number of settings you offer." | Max 8 rows [ours]: Sınav tarihi, Hedef, Branş serileri, Bildirimler, Ses, Yedek indir, Hesap, Eski sürüm |
| S3 | Do not ask what you can detect | "Avoid using settings to ask for setup information you can get in other ways." | Pencil from `pointerType`, network from `navigator.onLine` + failed fetch |
| S4 | Options live where they act | "prefer letting people modify task-specific options without going to your settings area" | TYT/AYT, subject filter, sort, pen width stay on their screens |
| S5 | Do not copy system settings | "avoid including redundant versions of them in your custom settings area" | No text size, reduce motion or contrast switch. Read `prefers-reduced-motion`, `prefers-contrast`, `prefers-reduced-transparency`. Text size: use `font: -apple-system-body` as root and `rem`, so iOS text size applies |
| S6 | Shortcut | "the standard Command-Comma (,) keyboard shortcut" | `⌘,` opens Ayarlar when a keyboard is attached. Safari may keep it; test, never the only way |
| M1 | Delay sign-in | "Delay sign-in for as long as possible." | Opens with local data. Asked once per device, stays signed in |
| M2 | Say why | "write a brief, friendly description of the reasons for the requirement" | `Giriş yap ki iPad ve iPhone aynı kayıtları görsün.` |
| M3 | Passkey over password | "prefer using a passkey" | WebAuthn if the backend supports it. Else password with `autocomplete="username"` and `"current-password"` so iCloud Keychain fills it |
| M4 | Name the method | "Always identify the authentication method you offer." | `Google ile giriş yap`, not `Giriş yap` |
| M5 | Do not use the word for the device passcode | "Avoid using the term passcode to refer to account authentication." | iOS in Turkish calls the device code `Parola`. So write `Şifre` |
| M6 | Deletion | "you must also help them delete it, not just deactivate it" | The app creates no accounts. If that changes, add `Tüm verimi sil` with backup first |

---

## 9. Notifications, badge, widget (`notifications`, `managing-notifications`, `widgets`)

A home-screen web app **can** send Web Push (iOS 16.4+, permission after a tap, needs a server) and set an icon badge with `navigator.setAppBadge`. It cannot do local scheduled alarms, action buttons are not dependable, and it cannot choose Time Sensitive. The product plan has no push. If that stays, only N1, N6 and N9 apply.

| # | Rule | Quote | If built |
|---|---|---|---|
| N1 | Consent in context | "you have to get their consent" | Ask only from a switch in Ayarlar. The app never depends on it |
| N2 | One per event | "Avoid sending multiple notifications for the same thing" | Same `tag` replaces. No second reminder |
| N3 | No orders | "Avoid sending a notification that tells people to perform specific tasks" | `Fizik 18.30'da bitti.`, not `Şimdi Kimya çalış` |
| N4 | No private facts | "Avoid including sensitive, personal, or confidential information" | No nets, no "geridesin" on the lock screen |
| N5 | Error is not a notification | "Use an alert — not a notification — to display an error message." | In-app |
| N6 | Foreground: quiet | "discoverable but not distracting or invasive" | Timer end while the app is open: colour change + short sound if enabled. No banner over the page |
| N7 | True urgency, within an hour | "an event that’s happening now or will happen within an hour" | Only "planned time is up" would qualify |
| N8 | Badge = unread notifications only | "Don’t use a badge to convey numeric information that isn’t related to notifications" | Do **not** put days left, due questions or streaks on the app icon |
| N9 | Do not fake a badge | "Avoid creating a custom image or component that mimics the appearance or behavior" of a badge | A count beside a word (`Defter tekrarı 4`) is fine. A red circle on the brand mark or on cards is not. Tab bar badge: `[+tab-bars]` allows it only for critical information, so none here |
| N10 | In-app switch | "Make sure people can manage their notification settings within your app" | Written for marketing messages. Still keep one row in Ayarlar |

**Widget.** A web app cannot ship a Home Screen widget. The existing `widget_today` runs in another host. If it is touched: margins 16 pt, tight groups 11 pt ("16 points for most widgets"), text ≥ 11 pt ("display text using fonts at 11 points or larger"), animation up to 2 s, tap opens the matching screen by hash (`#bugun`), show `Güncellendi 14.20` if data can be old. iPad small canvas 155×155, medium 342×155 at 820×1180.
**Inside the app:** "Avoid mirroring your widget’s appearance within your app." → Bugün is not a grid of rounded tiles that look like widgets. Placeholders: bars of different widths for text, "semi-opaque shapes that stand in for dynamic content".

---

## 10. Haptics and sound (`playing-haptics`)

**Limit.** iPad has no Taptic Engine for apps. Safari has no `navigator.vibrate`. The only haptic a web page reaches is the native switch (`<input type="checkbox" switch>`, haptic on recent iPhones). Tricks that click a hidden switch are unofficial. Do not build on them.

| # | Rule | Quote | In CORPUS |
|---|---|---|---|
| T1 | Standard control → standard feel | "components like switches, sliders, and pickers automatically play haptic feedback" | Real `switch` input in Ayarlar. Nothing else |
| T2 | Replace the missing thud | "match the intensity and sharpness of a haptic with the intensity and sharpness of the animation" | Visual stand-in: press scale 0.97 in 80 ms, release 200 ms; hex fill 400 ms with a small settle [ours]. Optional sound at session start and end |
| T3 | One signal, one meaning | "Use haptics consistently throughout your app or game." | Same sound never means both finished and failed |
| T4 | Optional | "Make haptics optional." | Sound off by default. All meaning is also on screen |
| T5 | Short and rare | "prefer playing short haptics that complement discrete events" | Start, stop. No ticking |
| T6 | None while writing | "can even make holding the pencil less pleasant" | No feedback while the Pencil is down |

---

## 11. Printing (`printing`)

| # | Rule | Quote | In CORPUS |
|---|---|---|---|
| Y1 | In the usual place | "add a toolbar button that opens an action sheet" | Exam detail and Defter: share button → `Yazdır`, `Paylaş`. Not on Bugün |
| Y2 | Only when possible | "dim or hide it when printing isn’t possible" | Hidden when there are no photos. Hide if `window.print` is missing |
| Y3 | System dialog | "use the system-provided view to present them" | `window.print()`. **Test on a device:** behaviour inside home-screen apps was not verified here. Fallback: share a PDF or image |

`@media print`: white paper, black text, no navigation, `@page{size:A4;margin:15mm}`, `break-inside:avoid` per question, 2 questions per page with solving space [ours], subject as a word, no topic name (hidden until answered).
Value: printed wrong questions are useful. Optional, after launch.

---

## 12. AI and suggestions (`generative-ai`)

The plan has no in-app AI. Two places still touch this page: reminders and exam data that Claude writes from another chat, and rule-based suggestions.

| # | Rule | Quote | In CORPUS |
|---|---|---|---|
| Z1 | Mark AI content | "Clearly identify when and where you use AI." | Records written by Claude: small line `Claude ekledi`. Needs a source field that the old app preserves, `cfg.reminders` keeps unknown keys |
| Z2 | He decides | "ensure they remain in charge of decision making" | Suggestions never change the plan. `Başla`, `Bugün değil` |
| Z3 | Editable and reversible | "surfacing controls like Edit, Undo, Retry, or Adjust near generated content" | D/Y/B read from a photo: `Düzelt` on the exam, `Geri al` in the bar |
| Z4 | May be wrong | "clearly communicate that AI-generated content may contain errors" | `Fotoğraftan okundu, kontrol et` until he confirms |
| Z5 | Not magic | "Set clear expectations about what your AI-powered feature can and can’t do." | Rule-based suggestions are not called "yapay zeka" and get no sparkle icon |
| Z6 | Works without | "consider offering a non-AI fallback" | Manual entry is always complete |
| Z7 | Specific waiting text | "instead of “Processing…”, say" what is happening | `Koç raporu hazırlanıyor`, only if it takes over 1 s |

---

## 13. Values in one place

| Item | Value | Source |
|---|---|---|
| Body / minimum text | 17 / 11 pt | `[+typography]` |
| Text styles, default size (size/leading) | Large Title 34/41 · Title1 28/34 · Title2 22/28 · Title3 20/25 · Headline 17/22 semibold · Body 17/22 · Callout 16/21 · Subhead 15/20 · Footnote 13/18 · Caption1 12/16 · Caption2 11/13 | `[+typography]` |
| Contrast | 4.5:1 up to 17 pt · 3:1 from 18 pt or bold | `[+accessibility]` |
| Touch target | 44×44 pt default, 28×28 minimum | `[+accessibility]` |
| Widget margin | 16 pt, tight 11 pt | `widgets` |
| Widget animation | ≤ 2 s | `widgets` |
| Tooltip | 60-75 characters | `offering-help` |
| Tip | 1-2 sentences, ≤ 3 actions, about 1 per 24 h | `offering-help` |
| Launch | "a couple of seconds" at most | `launching` |
| Time Sensitive | now or within 1 hour | `managing-notifications` |
| Notification buttons | ≤ 4 | `notifications` |
| Ring label colours to avoid | 250,17,79 · 166,255,0 · 0,255,246 | `activity-rings` |

HIG gives **no** number for grid lines, chart height, bar gap, chart animation or undo time. Ours: ≤ 4 lines, 180-240 px, 2 px, 250 ms, 7 s.

---

## 14. Native part → closest web part

| Native | Web | Lost |
|---|---|---|
| Swift Charts | Hand-written SVG + pointer scrub | Audio Graphs. Replaced by sentence label, hidden table, range input |
| `ProgressView`, `Gauge` | `<progress>`, `role="meter"` SVG | Nothing important |
| `UIRefreshControl` | Not built; auto sync | Pull gesture |
| Launch storyboard | `apple-touch-startup-image` + black background | One file per size and orientation |
| State restoration | `localStorage` / IndexedDB + `pagehide` | Must be hand-made for each view |
| TipKit | `popover` attribute + rules in settings | Frequency logic is ours |
| UIAlert | `<dialog>` + `showModal()` | System look |
| Haptics | Animation, optional sound | Touch feeling |
| Live Activity, local notification | None. Wake lock + in-app bar | No alarm when the app is closed. Say so |
| Scroll edge effect | Fixed gradient + `backdrop-filter` with mask | Slightly simpler blur |
| Print controller | `window.print()` + `@media print` | Page range preview depends on iOS |
| Files export | `navigator.share({files})` | Nothing important |

---

## 15. Prototype audit

Method: all screenshots, plus an automated pass (Chromium, 820×1180 and 390×844, 7 views each) for contrast, text size, target size, unlabelled charts, scroll restore and session restore. Not tested on a real iPad. Icons and layout are other pages' subject; only my topics are judged here.

### Odak
**Good**
- Session is the best of the three. Full screen in the lesson colour, one huge number, navigation gone, dim mode with identical layout (W2, W3, A1, A2).
- Saves the session to `localStorage`, re-requests the wake lock (L3, W1). `Vazgeç` can be undone.
- Ends with a summary: soru, yanlış, boş, dakika (W5).
- Exam detail: filled, outlined, dim marks **with a legend** and a number (C10, G2). Best chart of all prototypes for reading one exam.
- Headline sentence under the big net (C1). Week chart has a zero base, 2-hour ticks on the trailing side, gaps, planned time dimmed (C4, C7, C11, C13).

**Violations**
1. `Denemeler` bars: subject segments have no names and no legend. Colour alone (C10). The bar is `aria-hidden` and the row speaks only the total (CA1). Fix: column labels above, as in Kokpit, plus net per subject in the row label.
2. Red Fizik `#ff375f` and brown Sosyal `#b78a66` are nearly the same for red-green colour blindness (OKLab distance 1.6 of 100, simulated). In normal vision brown and orange are the closest pair. Fix: names on marks, lighten brown.
3. `Başla` card ruler numbers: 2.8:1. They also mean nothing before the start. Remove them, or 4.5:1.
4. iPad landscape session: the fill edge cuts through the digits, `dk kaldı` stands above the number, and at 37 the top of the 3 is white while the rest is black. Hard to read at a glance (W7). Fix: number fully inside one zone, unit right after it.
5. No rule for sessions under 1 minute (W6).
6. iPhone tab labels 10.5 px, under 11.
7. Net trend has no time axis. The subject sparklines have no dates and no scale; the only net-over-time view is a stack of bars, one row per exam (C6, C12).
8. `En çok Türkçe götürdü: 9,25 net` and `En pahalı ders` interpret (CA4) and break research rule 14. Use `Türkçe 30,75 / 40`.
9. Mola card takes the full hero area for a 10 minute break; the next lesson is one line. Priority is inverted (P1).

### Kokpit
**Good**
- Net line chart: big value, change, 10-step ticks, light grid, scrub on the full plot, selected point and date highlighted (C7, C8, C9, C15).
- Direct subject names above the strips, legend sentence `Her çizgi bir soru. Yukarı doğru, aşağı yanlış, nokta boş.` (C3, C10). Up/down position works without colour.
- `Kaybın yarısı 8 konuda.` with the cut line in the list: the best headline in all three (C1).
- Correct type choice: bar for days, line for net (C2). Previews and large views share one look (C17).
- `role="slider"` with arrow keys on the session ruler.

**Violations**
1. Dates are placed by index. 13 → 20 December (7 days) is as wide as 29 November → 13 December (14 days). The slope lies (C6).
2. Too many marks. iPad landscape Bugün shows two exam strips, one ruler, five plan strips and a week chart next to a running timer (W2, C0, P10). Move the right column away while a session runs.
3. Session is not a distinct state: same page, same navigation, same scores (W3). It is lost on reload: no storage, no wake lock (L3, W1).
4. `Bitti` writes at once with no summary (W5).
5. iPhone: 120 marks in about 358 px, each about 1-2 px wide. Not countable (G3). Labels shrink to `F K B`.
6. Unlabelled SVGs: 8 on iPad `Denemeler`, 5 on Bugün (CA1). Most sit beside text with the same value, so `aria-hidden` is enough.
7. Branş bar charts have no vertical scale (C7).
8. Defter badge `4` on the rail, on top of `4 tekrar bugün` and the list. Repeated, and not critical (N9).
9. The undo bar covers map labels and controls in Fetih, and the question's lower edge in Defter. A fixed free zone is needed (B2).
10. `Kod: Yanlış yöntem`, `Enerji 4`, `Listeye döndü` all raise the bar: too much confirmation (B6).
11. `Enerji` bars without end labels (R5).
12. Topic columns `Eski`, `Kas`, `Ara` have no scale; two blue brightnesses have no legend on that screen (C10).
13. Tab labels 10.5 px; `Sıradaki` caption 4.2:1.

### Sefer
**Good**
- Net chart on a true time scale: the 20 December point sits close to 13 December (C6). Common ticks at 5.
- Legend `alındı / açık` right at the list, filled vs outlined hexagons (C10). One hexagon meaning everywhere (P6).
- `4 soru bekliyor`, `17 sa 20 dk`: titles state the result (C1).
- Repeat steps `1 gün, 3 gün, 7 gün, 21 gün` as a labelled track (G1). Best gauge.
- Exam detail as a plain D/Y/B table: right to not chart it (C0). All text ≥ 11 px.
- Clean first screen, one lesson, one action (P1).

**Violations**
1. **No session at all.** No timer, only `Bitti`. The product needs W1-W6.
2. Contour lines around the map carry no data and read as terrain. On iPad they take a large part of the map pane (P11, C12).
3. Net chart cannot be touched. Its label lists values without dates or names: `Net değişimi: 84,25, 88,5…` (C8, CA3).
4. D/Y/B table columns `33 4 3` have no headers (G1). Unreadable without knowing the order.
5. Weekly bar chart (Ajanda) has no vertical scale and no value for the current bar (C7).
6. `177 gün` line gives about two thirds of that chart's width to empty future (C12).
7. Map is one canvas with `aria-label="Fetih haritası"`. The chips below give region counts, but no single hex is reachable without sight or touch (CA1, P9). Fix: a list view of open hexes per region.
8. Future days 25-27: 3.4:1.
9. `Bu hızla 8 Ocak'ta biter.` is a forecast from one 7-day rate. Say what it is based on, or drop it (P5).
10. Hexagon row per exam mixes subjects by colour only (C10).
11. iPhone: 220 px map above the exam detail pushes the net about 380 px down; the fact comes after the picture (C1, P1).

### All three
- Scroll position is lost on reload; only the tab survives (L3). Tested at 400 px → 0.
- No `prefers-contrast` support (S5). No iOS text-size support (S5).
- Only the Fetih map has a top fade. List pages have none, so on iPhone text will scroll under the clock (SB1). Read from the CSS, not seen on a device.
- Blue Matematik and purple Geometri are close under red-green colour blindness in all three palettes (distance 4-5 in Odak and Sefer, about 9 in Kokpit). They are adjacent on the map. Region names plus a wider gap between regions fix it.

**Take from each:** session, summary and exam detail from Odak. Net chart with scrub, subject header row and `Kaybın yarısı` from Kokpit. Time scale, labelled repeat track, plain titles and hexagon meaning from Sefer.

---

## 16. Conflicts with our own documents

| Topic | HIG | Ours | Follow |
|---|---|---|---|
| Loading text | Avoid "loading" | `urun.md`: `Yükleniyor` | HIG |
| Success message | Only for important actions | `urun.md`: undo bar for all writes | Bar for all **destructive or hard to see** writes. Status, energy and filters undo by tapping again |
| Rings | Praised for goals, never copied | None planned | Keep hexagons |
| Level line | Chart shows data | Research rule 8: swing under 8 net TYT is normal | Research. Show the band as a light area behind the line, change in grey text |
| Badge | Only critical | `arastirma.md`: no red debt counts | Both say no badge |

---

## 17. Pass/fail list before release

1. Each chart: headline, unit, last value printed, touch reads others.
2. `grep` for `i/(n-1)` on dated axes returns nothing.
3. All bar charts have base 0.
4. Greyscale screenshot of each screen: every subject and every D/Y/B still identifiable.
5. No SVG > 60 px without label or `aria-hidden`.
6. Text ≥ 11 px, contrast ≥ 4.5:1 (≥ 3:1 from 18 px or bold), targets ≥ 44 px.
7. Start a session, kill the app, reopen after 5 min: correct remaining time, session screen.
8. Session of 40 s writes nothing and says so.
9. Type half an exam, kill the app, reopen: all digits there.
10. Scroll 400 px, reload: still 400 px.
11. Airplane mode: opens in < 1 s, every write works, rows show `Cihazda bekliyor`.
12. Reload shows no white flash, logo or spinner.
13. Rotate in each view: same item open, same place.
14. Scroll any page: no text legible under the clock, nothing tappable there.
15. First open with empty data: every tab has one sentence and one button.
16. VoiceOver reads the net chart as a sentence and steps through exams.
17. Reduce Motion on: hex fill and chart changes are instant, state still clear.
