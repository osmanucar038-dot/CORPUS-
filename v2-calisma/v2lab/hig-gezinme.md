# HIG: navigation, bars, lists, modality (CORPUS rules)

Source: Apple HIG text in `hig-ham/*.md` (2026 edition). Every English quote is exact (checked by script); the page file follows each one in brackets.
Read in full: tab-bars, tab-views, sidebars, toolbars, split-views, navigation-and-search, search-fields, searching, scroll-views, lists-and-tables, collections, disclosure-controls, outline-views, labels, multitasking, windows, sheets, popovers, alerts, action-sheets, modality, page-controls, panels, activity-views, going-full-screen. Consulted for numbers only: accessibility, buttons, typography, color, materials, segmented-controls.

Tags: **[HIG]** = Apple states it. **[Choice]** = our value, because the HIG gives none. **[Test]** = must be checked on a real iPad or iPhone.

The navigation pages contain almost no pixel sizes. Where a number below is not tagged [HIG], do not present it as Apple's.

---

## 0. Decisions that follow from the rules

1. **iPad navigation is a floating tab bar at the top centre, not a left icon rail.** Same bar on iPhone at the bottom.
2. **Five tabs, not six:** Bugün, Denemeler, Fetih, Ajanda, Defter. Konular becomes the list half of Fetih through a `Harita | Konular` segmented control. Both show the same data (topics with open wrong questions). [Choice, driven by the "five or fewer" rule. If all six must stay, keep all six visible and never build a "More" tab.]
3. **One toolbar pattern everywhere:** leading = back or nothing, centre = tab bar (iPad) or title (iPhone, once scrolled), trailing = actions, with one white prominent action at most.
4. **One sheet component everywhere:** Vazgeç (X) leading, title centred, Kaydet (tick) trailing, grabber on iPhone, swipe down, dirty check.
5. **Three containers only:** sheet (task), popover on wide / sheet on compact (small choice), full-screen cover (timer, pencil solving). Alerts only for irreversible loss.
6. **System behaviours are never re-implemented** when Safari already gives them: momentum, rubber band, scroll indicator, share sheet, photo picker, back swipe.

---

## 1. Numbers table

| What | Value | Origin |
|---|---|---|
| Hit area, iPhone and iPad | 44x44 default, 28x28 absolute minimum | [HIG] accessibility |
| Padding around controls | about 12 with a bezel, about 24 without | [HIG] accessibility |
| Text size | 17 default, 11 minimum | [HIG] accessibility |
| Contrast | 4.5:1 up to 17pt, 3:1 from 18pt or bold | [HIG] accessibility |
| Contrast target for custom colours | 7:1, above all for small text | [HIG] dark-mode |
| Button heights | 28 mini, 32 small, 44 regular, 52 large, 64 extra large | [HIG] buttons (visionOS table; a scale, not an iPad rule) |
| Large title / inline title | 34/41 bold / 17/22 semibold | [HIG] typography, Large (default) |
| List title / subtitle / tab label | 17/22 / 15/20 / 11/13 or larger | [HIG] typography; the mapping is ours |
| Tabs | 5 or fewer by default | [HIG] tab-bars |
| Toolbar title | under 15 characters | [HIG] toolbars |
| Toolbar groups | 3 at most | [HIG] toolbars |
| Alert buttons / title | 3 at most / 2 lines at most | [HIG] alerts |
| Action sheet title / buttons | 1 line / 4 including Cancel (watchOS rule, good ceiling) | [HIG] action-sheets |
| Segments | 5 to 7 wide, 5 on iPhone | [HIG] segmented-controls |
| Page dots | about 10 at most | [HIG] page-controls |
| Sidebar depth | 2 levels at most | [HIG] sidebars |
| Pane divider | 1 | [HIG] split-views (macOS) |
| Split ratio | 1/3 list, 2/3 detail | [HIG] split-views (tvOS default; the only ratio given) |
| Sheet detents | medium = about half, large = full | [HIG] sheets |
| Dimming behind clear glass on bright content | 35% black | [HIG] materials |
| Bar height | 50 content + safe area | [Choice] |
| iPad sheet | 560 wide, max-height 86dvh | [Choice] |
| Compact breakpoint | container under 700 | [Choice] |

`1pt = 1 CSS px` in a home-screen web app with `width=device-width`.

---

## 2. Tab bar (tab-bars.md, sidebars.md, tab-views.md)

**T1. Tabs navigate, they never act.**
"Use a tab bar to support navigation, not to provide actions." [tab-bars]
CORPUS: no `+` inside the nav element. `+` goes to the toolbar's trailing side.
Check: every child of `<nav>` is an `<a href="#...">`.

**T2. Top of the screen on iPad, bottom on iPhone.**
"The system displays a tab bar near the top of the screen." [tab-bars] / "A tab bar floats above content at the bottom of the screen." [tab-bars]
Also: "Prefer a tab bar for navigation." [tab-bars]
Web limit: no native tab bar and no Liquid Glass refraction. Closest: one `<nav>` moved by CSS, blurred capsule.
```css
#nav{position:fixed;z-index:20;left:50%;translate:-50% 0;display:flex;padding:4px;border-radius:28px;
 background:rgba(28,28,30,.72);-webkit-backdrop-filter:blur(24px) saturate(1.6);backdrop-filter:blur(24px) saturate(1.6);
 box-shadow:inset 0 0 0 .5px rgba(255,255,255,.14)}
#nav a{min-width:44px;min-height:44px;border-radius:22px}
@media(min-width:700px){#nav{top:calc(env(safe-area-inset-top) + 8px)}
 #nav a{display:flex;align-items:center;gap:6px;padding:0 14px;font:500 15px/20px var(--f)}}
@media(max-width:699.98px){#nav{bottom:max(12px,env(safe-area-inset-bottom));left:16px;right:16px;translate:none}
 #nav a{flex:1;flex-direction:column;justify-content:center;height:52px;font:500 11px/13px var(--f)}}
@media(prefers-reduced-transparency:reduce){#nav{background:#1c1c1e;backdrop-filter:none;-webkit-backdrop-filter:none}}
```
Contrast, calculated: over a solid yellow hexagon (`#ffd60a`) the unselected label keeps 4.9:1 and the selected one 8:1 at .72 alpha. Do not lower the alpha. `prefers-reduced-transparency` may not be exposed by Safari. [Test]

**T3. The bar stays visible in every section.**
"Make sure the tab bar is visible when people navigate to different sections of your app." [tab-bars]
CORPUS: also on exam detail, topic detail and map selection. Only a sheet or a full-screen cover may hide it. Do not hide it on scroll: minimising is described for bars with an attached accessory.

**T4. Few tabs, no More tab.**
"aim for a default list of five or fewer to preserve continuity between compact and regular view sizes" [tab-bars]
"The More tab makes it harder for people to reach and notice content on tabs that are hidden" [tab-bars]
Note: the HIG gives the number five for bars people can customise; there is no hard limit for a fixed bar. It is still the only number it gives.
CORPUS: five (section 0). Check at 320 wide: every label on one line, no scrolling in the bar.

**T5. Tabs never disappear or grey out.**
"Don’t disable or hide tab bar buttons, even when their content is unavailable." [tab-bars]
"If a section is empty, explain why its content is unavailable." [tab-bars]
CORPUS: empty Defter = one sentence and one button ("Defterde soru yok." + "Soru ekle").

**T6. Icon and one-word label, always.**
"Use single words whenever possible." [tab-bars]
"whereas in regular views, the icons and labels appear side by side" [tab-bars]
CORPUS: icon beside label from 700 wide, above label below 700.

**T7. Filled icons.**
"Prefer filled symbols or icons for consistency with the platform." [tab-bars]
Web limit: SF Symbols are not available to web pages. Draw five own 24x24 SVGs, solid shapes, one optical weight. Unselected and selected use the same filled glyph; selection is colour plus a capsule behind it.

**T8. Bar is monochrome.**
"If your app already has bright, colorful content in the content layer, prefer a monochromatic appearance for tab bars" [tab-bars]
CORPUS: selected `#fff` on `rgba(255,255,255,.16)`; unselected `rgba(235,235,245,.78)`. Never a subject colour.

**T9. Badges are rare and red.**
"a red oval containing white text and either a number or an exclamation point" [tab-bars]
"Reserve badges for critical information so you don’t dilute their impact and meaning." [tab-bars]
CORPUS: one badge only, on Defter, when reviews are overdue (due before today), not for normal daily work. `min-width:18px;height:18px;border-radius:9px;background:#ff4245;color:#fff;font:700 12px/18px`. White on this red is 3.4:1, which passes only because it is bold; never use regular weight. Put the count in `aria-label="Defter, 4 gecikmiş tekrar"`.

**T10. Each tab remembers where it was.**
"quickly switch between sections of the view while preserving the current navigation state within each section" [tab-bars]
CORPUS: keep `{hash, scrollTop, filter, selection}` per tab. Leaving Denemeler from an exam and coming back shows that exam. Tapping the active tab pops to the root, then scrolls to top (standard iOS behaviour, not in the HIG text).
```js
const tab={}; // tab[k]={hash,y,...}
function leave(k){tab[k]={hash:location.hash,y:pane.scrollTop}}
function tapTab(k){k===cur ? (atRoot()?pane.scrollTo({top:0,behavior:rm?'auto':'smooth'}):go(root[k])) : go(tab[k]?.hash||root[k])}
```

**T11. Sidebar only if the app outgrows the bar.**
"Consider using a tab bar first." [sidebars]
"In general, show no more than two levels of hierarchy in a sidebar." [sidebars]
CORPUS: no sidebar. A narrow column of small icons is neither an Apple tab bar nor a sidebar. If a sidebar is ever added it needs 17px labels in rows and must be hideable: "Avoid hiding the sidebar by default to ensure that it remains discoverable." [sidebars]

**T12. Sub-views inside a tab use a segmented control.**
"For similar functionality, consider using a segmented control instead." [tab-views] (tab views are not supported on iOS and iPadOS)
"In general, keep segment size consistent." [segmented-controls]
CORPUS: `TYT | AYT | Branş`, `Harita | Konular`. Equal widths with `display:grid;grid-auto-columns:1fr;grid-auto-flow:column`. Text only. Never more than 5. Eleven subjects are not segments: use a filter row or a menu.
A segment changes only its own pane: "Make sure the controls within a pane affect content only in the same pane." [tab-views]

---

## 3. Toolbar (toolbars.md)

**B1. Three places, fixed jobs.**
"You can position toolbar items in three locations: the leading edge, center area, and trailing edge of the toolbar." [toolbars]
CORPUS: `grid-template-columns:1fr auto 1fr`. Leading: back. Centre: tab bar on iPad, inline title on iPhone. Trailing: view actions, then `+`.
iPad may share one row: "a toolbar and a Tab bars can coexist in the same horizontal space at the top of the view" [toolbars].

**B2. Three groups at most.**
"In general, aim for a maximum of three." [toolbars]
Do not overfill: "Choose items deliberately to avoid overcrowding." [toolbars]

**B3. One prominent action, trailing.**
"Only specify one primary action, and put it on the trailing side of the toolbar." [toolbars]
CORPUS: `Başla`, `Kaydet` or `+`, never two white or coloured fills in the same view. Everything else is a neutral capsule.

**B4. Symbols for common actions, words when a symbol is unclear.**
"Prefer simple, recognizable symbols for items instead of text, except for actions like edit" [toolbars]
CORPUS: `+`, share, back, close, more are icons with `aria-label`. `Düzenle` stays a word.
A word and an icon never share a capsule: "Keep actions with text labels separate." [toolbars]
No circle drawn inside the icon: "Borders (like outlined circle symbols) aren’t necessary because the section provides a visible container" [toolbars].

**B5. Standard back and close.**
"Prefer the standard symbols for each, and don’t use a text label that says Back or Close." [toolbars]
CORPUS: 44x44 circle with a chevron, leading; 44x44 circle with an X for close. `aria-label="Denemeler listesine dön"`. No "Kapat" text button.
Behaviour: call `history.back()` when the previous entry is ours, so the edge swipe and the button do the same thing. [Test] edge swipe in the installed app.

**B6. Title says where you are.**
"Don’t title windows with your app name." [toolbars] / "keep the title under 15 characters long" [toolbars]
CORPUS: the h1 is the section name, equal to the tab label. Counts and values go below it. No logo in the bar. An exam name longer than 14 characters: large title may wrap, inline title truncates.

**B7. Large title collapses on scroll.**
"a large title transitions to a standard title as people begin scrolling the content" [toolbars]
CORPUS (iPhone, and iPad detail panes): h1 at 34/41 scrolls away; a 17/22 semibold copy fades in inside the bar.
```js
new IntersectionObserver(([e])=>bar.classList.toggle('kucuk',!e.isIntersecting),{root:pane,rootMargin:'-52px 0px 0px'}).observe(h1)
```
The bar copy is `aria-hidden="true"`.

**B8. No bar paint, use an edge effect.**
"Reduce the use of toolbar backgrounds and tinted controls." [toolbars]
CORPUS: transparent bar, see S4.

**B9. More menu only when needed.**
"only add this menu if you really need it" [toolbars]
CORPUS: exam detail only: Düzenle, Sil. Under 700, less important actions move there.

**B10. Hiding bars.**
"Consider temporarily hiding toolbars for a distraction-free experience." [toolbars] Only in the timer and pencil solving (F1).

---

## 4. Split views and window sizes (split-views.md, windows.md, multitasking.md, panels.md)

**W1. Split only when wide.**
"Prefer using a split view in a regular — not a compact — environment." [split-views]
CORPUS: Denemeler, Konular and Defter: list + detail from 1000 wide; two or three panes at most. Below that, one pane with push navigation.

**W2. The selected row stays highlighted.**
"persistently highlight the current selection in each pane that leads to the detail view" [split-views]
CORPUS: `[aria-current=true]{background:#2c2c2e;border-radius:12px}` (1.5:1 on black, so also set the title to `#fff` semibold; do not rely on the fill alone).
With list and detail both visible, no back button in the detail.

**W3. Every width works.**
"Account for narrow, compact, and intermediate window widths." [split-views]
"make sure it adapts gracefully to different screen sizes" [multitasking]
CORPUS: use container queries (`container-type:inline-size` on `#main`), never device detection or orientation. Test widths [Choice]: 320, 375, 390, 507, 639, 744, 820, 1024, 1180, 1366. Rotating or resizing keeps tab, selection, scroll, open sheet, typed text and pencil strokes. Do not rebuild the DOM on `resize`.

**W4. Window controls must not cover our buttons.**
"Make sure window controls don’t overlap toolbar items." [windows]
"move them inward when the window controls appear" [windows]
Web limit: as far as I know Safari gives no signal for iPadOS window controls. Closest: compare long sides and short sides (`screen.width` does not swap on rotation in iOS): windowed when `Math.max(innerWidth,innerHeight) < Math.max(screen.width,screen.height)-60` or the same with `Math.min`. Then give the bar's leading side extra space (`--pc:76px` [Choice]). Centring the tab bar already avoids the corner. [Test]

**W5. Divider 1px, or no divider.**
"The thin divider measures one point in width" [split-views]
Balance: "a third of the screen width to the primary pane and two-thirds to the secondary pane" [split-views] (tvOS default). CORPUS: `minmax(320px,1fr) 2fr`. Fetih is the exception: map 2fr, inspector 1fr at the trailing side.

**W6. Inspector follows the selection.**
"automatically updating its contents when the item changes or when people select a new item" [panels]
CORPUS: Fetih wide: hex details in a trailing pane; choosing another hex swaps the content with no close step. Floating panels are macOS only ("Not supported in iOS, iPadOS, tvOS, visionOS, or watchOS" [outline-views]).

**W7. Survive being left.**
"your app or game always needs to be prepared to save and restore their context" [multitasking]
CORPUS: write state on every change and again on `visibilitychange` (hidden) and `pagehide`. The timer stores a start timestamp, never a running counter.
"Pause activities that require people’s attention or active participation when they switch away." [multitasking] The timer is a deliberate exception: he studies on paper, so it keeps counting. On return show the true time without a jump animation. Re-request wake lock on return (Odak already does).

**W8. New windows.** "Avoid opening new windows as default behavior" [windows]. CORPUS: no `target=_blank`, no `window.open`.

---

## 5. Scrolling (scroll-views.md)

**S1. Native scrolling and native indicators.**
"People are accustomed to the systemwide scrolling behavior and expect it to work everywhere." [scroll-views]
"the indicator shows whether the currently visible content is near the beginning, middle, or end" [scroll-views]
CORPUS: remove `scrollbar-width:none` and `::-webkit-scrollbar{display:none}` from vertical panes. iOS indicators are overlays and take no space. Horizontal filter rows may hide theirs because of S2. Keep rubber band inside panes: `overscroll-behavior:contain`, not `none`.

**S2. Show that there is more.**
"displaying partial content at the edge of a view indicates that there’s more content in that direction" [scroll-views]
CORPUS: subject filter row: last visible chip cut by 30 to 60%, full-bleed to the screen edge.

**S3. No scroll inside the same scroll.**
"Avoid putting a scroll view inside another scroll view with the same orientation." [scroll-views]
CORPUS: one vertical scroller per pane. No `max-height;overflow:auto` boxes in a page. Horizontal in vertical is fine. A sheet has exactly one scroller: its body.

**S4. Edge effect, only under floating controls.**
"Scroll edge effects aren’t decorative." [scroll-views]
"Apply one scroll edge effect per view." [scroll-views]
Web limit: no `ScrollEdgeEffectStyle`. Closest: a masked blur strip, invisible at scroll top.
```css
.kenar{position:sticky;top:0;height:calc(env(safe-area-inset-top) + 64px);margin-bottom:-64px;z-index:10;pointer-events:none;opacity:0;transition:opacity .2s;
 background:linear-gradient(#000 35%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);
 -webkit-mask:linear-gradient(#000 55%,transparent);mask:linear-gradient(#000 55%,transparent)}
.kaydi .kenar{opacity:1}
```
Same height in both panes of a split ("keep them consistent in height to maintain alignment" [scroll-views]). Pinned table headers use the hard version: solid `#000`.

**S5. Scroll for the user, but only as much as needed.**
"automatically scroll the content only as much as necessary to help people retain context" [scroll-views]
CORPUS: `el.scrollIntoView({block:'nearest'})` when a selected row, a focused input or a selected hex would be hidden by a sheet or the keyboard. Never jump to top after an edit.

**S6. Zoom limits.**
"If you support zoom, set appropriate maximum and minimum scale values." [scroll-views]
CORPUS map: min = whole map fits, max = one hex about 120 wide [Choice]. Pinch around the fingers, double tap to zoom, one "Sığdır" button. The buttons are a fallback, so one compact control, not three loose circles.

**S7. Page dots only for a short flat sequence.**
"More than about 10 dots are hard to count at a glance." [page-controls]
CORPUS: no page control planned. Defter queue uses text ("3 / 17"). If ever used: centred at the bottom, white and grey only ("Avoid coloring indicator images." [page-controls]), hide the scroll indicator on that axis.

---

## 6. Lists, collections, disclosure, labels

**L1. Text goes in a list, pictures and hexes in a grid.**
"Consider using a table instead of a collection for text." [collections]
"Avoid creating a custom layout that might confuse people or draw undue attention to itself." [collections]
CORPUS: the hex map is a custom layout, so it needs a plain list equivalent with the same content and actions: the `Harita | Konular` switch. The list is also the VoiceOver path.

**L2. Chevron = goes deeper. (i) = more about this row.**
"An info button [...] doesn’t support navigation through a hierarchical table or list." [lists-and-tables]
"drill into a list or table row’s subviews, use a disclosure indicator accessory control" [lists-and-tables]
CORPUS: every row that opens a detail ends with a chevron (10x17, `rgba(235,235,245,.6)`); rows that do nothing have none and are not `<button>`. In a wide split the selected row's fill replaces the chevron. No alphabet index beside chevrons.

**L3. Options get a checkmark.**
"adding an image — such as a checkmark — indicating that the item is selected" [lists-and-tables]
CORPUS: Bilmiyorum, Çalışıyorum, Eksik var, Biliyorum: `role=radio`, tick at the trailing end. Not a filled row, not a dot.

**L4. Short rows.**
"Keep item text succinct so row content is comfortable to read." [lists-and-tables]
"an ellipsis in the middle of text can make an item easier to distinguish" [lists-and-tables]
CORPUS: title one line, subtitle one line, row min 44, target 60 with a subtitle [Choice]. CSS cannot truncate in the middle; allow two lines for topic names (`-webkit-line-clamp:2`) instead of cutting them.

**L5. Columns have names.**
"Use descriptive column headings in a multicolumn table." [lists-and-tables]
"don’t add ending punctuation" [lists-and-tables]
CORPUS: exam table heading row: Ders, D, Y, B, Net, Fark. Real `<table>` with `<th scope=col>`; tabular numbers right-aligned.

**L6. Group visibly.**
"the grouped style uses headers, footers, and additional space to separate groups of data" [lists-and-tables]
CORPUS: inset grouped blocks: `background:#1c1c1e;border-radius:26px;padding:0 16px`, header above, separators inset to the text start. This replaces endless full-width hairlines.

**L7. Editing and reordering.**
"People appreciate being able to reorder a list, even if they can’t add or remove items." [lists-and-tables]
"people must enter an edit mode before they can select table items" [lists-and-tables]
CORPUS: plan list: `Düzenle` shows handles and red minus buttons; done with a tick. Drag by handle through Pointer Events, plus up and down actions for VoiceOver. A swipe-to-delete copy is optional and must not fight the system back swipe on the left edge.

**L8. Disclosure hides detail, not the main thing.**
"Use a disclosure control to hide details until they’re relevant." [disclosure-controls]
"points inward from the leading edge when its content is hidden and down when its content is visible" [disclosure-controls]
"Use no more than one disclosure button in a single view." [disclosure-controls]
CORPUS: `<details>` or `aria-expanded`; chevron turns 90 degrees in 200ms. Name what opens ("Kaçan sorular"). In one list, never mix rows that expand with rows that navigate.
"Retain people’s expansion choices." [outline-views] Save open groups locally.

**L9. Layout does not move under the finger.**
"Use caution when making dynamic layout changes." [collections]
CORPUS: a changed value updates in place; re-sorting waits until the user leaves the view. Insert and delete animate (200 to 250ms, none with reduced motion).

**L10. Label colours carry rank.**
"Use system-provided label colors to communicate relative importance." [labels]
Web limit: `-apple-system-label` style keywords are unreliable outside native; use fixed tokens. Primary `#fff`; secondary `rgba(235,235,245,.6)` on black (6.4:1); tertiary is defined as "Text that describes an unavailable item or behavior" [labels], so never for real information. Quaternary: watermark only.
On `#1c1c1e` it is 5.9:1, on `#2c2c2e` 5.3:1. For text under 17px raise it to `.7` (7.6:1 and 6.6:1) to reach the 7:1 target.

**L11. Useful text can be copied.**
"consider letting people select and copy it for pasting elsewhere" [labels]
CORPUS: no global `user-select:none`. Put it on buttons, bars, map and timer only. Notes, results and error text stay selectable.

---

## 7. Search (search-fields.md, searching.md)

The app has over 200 topics plus exams and notebook questions, so search is needed.

**A1. One place.** "Aim to make your app’s content searchable through a single location." [searching]
CORPUS: iPad: field at the trailing side of the toolbar, or above the list column in a split. iPhone: inside Konular, above the list, pinned on scroll ("position an inline search field above the list it searches" [search-fields]).

**A2. Field anatomy.** "a Search icon, a Clear button, and placeholder text" [search-fields]
CORPUS: `<input type="search" enterkeyhint="search" autocapitalize="off" autocorrect="off" placeholder="Konu, deneme veya soru">`, 44 high, capsule, own 44x44 clear button (hide the WebKit one), font-size 17 (under 16 iOS zooms the page).

**A3. Live results.** "If possible, start search immediately when a person types." [search-fields]
Fold Turkish: `s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i')`, so "ucgen" finds "Üçgen".

**A4. Best first, grouped.** "Provide the most relevant search results first" [search-fields]. Groups: Konular, Denemeler, Defter.

**A5. Wide scope first.** "Default to a broader scope and let people refine it as they need." [search-fields] Scope bar under the field: Tümü, TYT, AYT. Always state the scope ("Clearly display the current scope of a search." [searching]).

**A6. Suggestions before typing.** Last 5 opened topics with a "Temizle" button ("provide a way for people to clear it if they want" [searching]).

**A7. Do not pop the keyboard on iPad.** "better to leave the field unfocused to prevent the keyboard from unexpectedly covering the view" [search-fields]
CORPUS: extend this to every sheet: never autofocus the first text field on iPad.

---

## 8. Modality and sheets (modality.md, sheets.md)

**M1. Modal only with a reason.**
"Present content modally only when there’s a clear benefit." [modality]
CORPUS sheets: Deneme gir, Günü yaz, Soru ekle, Planı düzenle. Not sheets: topic detail, exam detail, hex detail (push, pane or non-modal sheet).

**M2. Button places.**
"the Cancel button belongs on the leading edge of the top toolbar" [sheets] / "the Done button belongs on the trailing edge" [sheets]
"If you provide a Done button, always pair it with a Cancel button" [sheets]
"Avoid showing all three buttons — Cancel, Done, and Back — together." [sheets]
CORPUS: sticky 56px header: X (`aria-label="Vazgeç"`) left, title 17/22 semibold centred, tick (`aria-label="Kaydet"`, white fill) right, disabled until valid. A read-only sheet has only the X on the left. No full-width Kaydet at the bottom. Step 2 of a flow swaps the X for a back chevron.

**M3. Name the task.** "provide a title that names the modal view’s task" [modality]: "Deneme gir", not "TYT sonucu".

**M4. One at a time.**
"Display only one sheet at a time from the main interface." [sheets]
"you never want to display more than one alert at the same time" [modality]
CORPUS: the `+` menu closes before its form opens. A photo picker or an action sheet may appear above.

**M5. Never lose typed data.**
"help people avoid data loss by getting confirmation before closing a modal view" [modality]
CORPUS: all exits (X, backdrop tap, swipe, Esc, back) go through one `istek()`:
```js
dlg.addEventListener('cancel',e=>{e.preventDefault();istek()});           // Esc
dlg.addEventListener('pointerdown',e=>{if(e.target===dlg)istek()});       // backdrop
const istek=()=>dirty()?eylem({baslik:'Değişiklikler silinsin mi?',yikici:'Değişiklikleri sil',iptal:'Düzenlemeye dön'}):kapat();
```
Also keep a draft in localStorage for Deneme gir and Günü yaz.

**M6. Grabber, detents, swipe (iPhone).**
"Include a grabber in a resizable sheet." [sheets] / "Support swiping to dismiss a sheet." [sheets]
"they can also tap it to cycle through the detents" [sheets]
Web limit: no `UISheetPresentationController`. Closest: `<dialog>` at the bottom; grabber 36x5 [Choice] in a 44-high button; drag with Pointer Events on header and grabber, and on the body only when `scrollTop<=0`; snap to 52% or `calc(100dvh - env(safe-area-inset-top) - 10px)`; dismiss past 35% or faster than 0.5px/ms [Choice].
Entry forms open at large only, because typing needs room. Medium + large: hex detail, topic detail.
"Prefer using the page or form sheet presentation styles in an iPadOS app." [sheets] iPad: centred 560 card on a dimmed page, no grabber.

**M7. Non-modal sheet when the page behind stays in use.**
"Use a nonmodal view when you want to present supplementary items" [sheets]
CORPUS: Fetih on iPhone and iPad portrait: medium sheet without backdrop, opened with `dialog.show()`; the map still pans, and tapping another hex swaps the content. The map recentres so the hex is above the sheet.

**M8. Full-screen for long work.**
"Consider using a full-screen modal style for in-depth content or a complex task." [modality]
CORPUS: timer and pencil solving. No page inside a page: "avoid creating a modal experience that feels like an app within your app" [modality].

**M9. Accessibility of our copy.** `<dialog>.showModal()` gives focus trap, inert page and Esc. Set `aria-labelledby`, return focus to the opener, lock body scroll. The keyboard covers fixed bottoms on iOS: size sheets from `visualViewport.height`. [Test]
Toasts sit under a modal dialog's top layer: close or move the toast into the dialog.

---

## 9. Popovers, alerts, action sheets, sharing

**P1. Popover = small, wide screens only.**
"Avoid displaying popovers in compact views." [popovers]
"Make sure a popover’s arrow points as directly as possible to the element that revealed it." [popovers]
"Never show a cascade or hierarchy of popovers" [popovers]
CORPUS: `+` menu, status picker, date picker on 700 and wider. Use the `popover` attribute (outside tap and Esc for free), position from the button rect, arrow 16 wide, width 240 to 360 [Choice], max-height 60dvh. Below 700 the same content is a sheet.

**P2. Popover saves by itself.**
"Always save work when automatically closing a nonmodal popover." [popovers] Choosing a status saves and closes. No Close button unless there is a Cancel meaning.
"Avoid using a popover to show a warning." [popovers]

**K1. Alerts are rare. Undo first.**
"Avoid displaying alerts for common, undoable actions, even when they’re destructive." [alerts]
"it’s important to display an alert in case they initiated the action accidentally" [alerts] (uncommon and not undoable)
CORPUS: delete plan block, delete question, undo a conquest: act at once + "Geri al" toast (7s, stays while touched). Alert only for: replacing all data from a backup, deleting an exam after undo is gone, signing out with unsynced data.
"Avoid showing an alert when your app starts." [alerts] Sync failure = small inline line, "Çevrimdışı. Değişiklikler bu cihazda."

**K2. Alert content.**
"Avoid using OK as the default button title unless the alert is purely informational." [alerts]
"Always use “Cancel” to title a button that cancels the alert’s action." [alerts]
"Note that you don’t want to make a Cancel button the default button." [alerts]
CORPUS: Turkish system word is "Vazgeç". Title is a specific question on at most 2 lines; body only if needed; verbs, sentence case, no full stop on buttons. Row: Vazgeç left, action right. Stack: action top, Vazgeç bottom.
Web limit: `alert()` and `confirm()` cannot follow this. Use `<dialog role="alertdialog" aria-labelledby aria-describedby>`, 300 wide, radius 34, buttons 48 [Choice], no closing by backdrop.
Red is for destruction the user did not choose: "Use the destructive style to identify a button that performs a destructive action people didn’t deliberately choose." [alerts].

**E1. Action sheet = choices after an intentional action.**
"Use an action sheet — not an alert — to offer choices related to an intentional action." [alerts]
"place these buttons at the top of the action sheet where they tend to be most noticeable" [action-sheets]
"Place the Cancel button at the bottom of the action sheet" [action-sheets]
"Avoid letting an action sheet scroll." [action-sheets]
CORPUS: leaving a dirty form; ending the timer early (Kaydet ve bitir / Kaydetmeden çık / Vazgeç). iPhone: bottom, rows 52 or more. iPad: small popover at the button. At most 4 rows.
Destructive text on dark: `#ff6165` (the HIG increased-contrast dark red) or `#ff4245` at 17 semibold.

**X1. Real share sheet.**
"Use the Share button to display an activity view." [activity-views]
"Avoid creating duplicate versions of common actions that are already available in the activity view." [activity-views]
CORPUS: "Koça kopyala" and "Haftayı kopyala" become one share icon that calls `navigator.share({title,text})`, directly inside the tap. The system sheet already has Copy, Messages and WhatsApp. Ignore `AbortError`. Fallback only if `!navigator.share`: clipboard + toast. Exam image: `navigator.share({files:[png]})` after `navigator.canShare`.

---

## 10. Full screen (going-full-screen.md)

**F1. Offer it for focus work.**
"perform an in-depth task that benefits from a distraction-free environment" [going-full-screen]
CORPUS: timer and pencil solving are `position:fixed;inset:0` covers. The installed app has no browser bars, so no Fullscreen API.

**F2. Keep the essential controls.**
"Continue to provide access to essential features and controls so people can complete their task" [going-full-screen]
Timer: Duraklat and Bitir always visible. Pencil: pen, eraser, undo, result buttons always visible.

**F3. Hidden things come back with a tap.**
"let people restore the hidden elements with a familiar gesture or action like tapping, swiping down" [going-full-screen]

**F4. The user leaves, not the app.**
"Let people choose when to exit full-screen mode." [going-full-screen]
CORPUS: at 00:00 the timer keeps counting (+) and offers Bitir. No automatic jump to the result page.

**F5. Resume in place.**
"help them resume where they left off when they return" [going-full-screen] Relaunching with a running timer opens the timer.

**F6. Do not fight the system edges.**
Web limit: no `preferredScreenEdgesDeferringSystemGestures`. Keep controls and ink out of `env(safe-area-inset-bottom)` + 8 and 20 from the left edge [Choice]. Canvas has `touch-action:none`.

---

## 11. Prototype audit

Screens checked: all seven views at iPad portrait 820x1180, landscape 1180x820 and iPhone 390x844 for odak, kokpit and sefer, plus the extra state shots of odak and kokpit. Some findings come from the source files.

### In all three
| # | Violation | Rule | Fix |
|---|---|---|---|
| 1 | Left icon rail on iPad (92, 84, 76 wide, 11 to 12px labels) | T2, T11 | Top capsule tab bar; gives back about 80px of width |
| 2 | Six tabs | T4 | Merge Konular into Fetih |
| 3 | Unselected tab icons are outlines; some shapes do not read (Odak Bugün "cup", Kokpit Bugün and Denemeler) | T7 | Filled, familiar shapes |
| 4 | Sheets close on backdrop tap or Esc with no check, so a half-typed exam or day is lost | M5 | One guarded exit |
| 5 | No grabber and no swipe down on iPhone sheets | M6 | Sheet component |
| 6 | Kaydet is a wide bottom button; Vazgeç is bottom right (Odak) or the X is top right (Kokpit) | M2 | X leading, tick trailing |
| 7 | "‹ Denemeler" text back link | B5 | Circular chevron |
| 8 | Scroll indicators hidden everywhere | S1 | Remove the CSS |
| 9 | No search for more than 200 topics | A1 | Add |
| 10 | Copy buttons instead of Share | X1 | `navigator.share` |
| 11 | Large title never collapses, no edge effect, text runs under the status bar | B7, S4 | Add both |
| 12 | Scroll position goes to top when returning to a tab (Odak, Sefer reset it; Kokpit keeps it only while the view is redrawn) | T10 | Per-tab state |

### Odak
Violations
- "4 soru bekliyor" and "Bu hafta" as page titles do not match Defter and Ajanda; the first is exactly 15 characters, the limit is under 15 (B6).
- `ipad-x-ekle`: "Deneme adı" is focused at open, so the iPad keyboard would cover the form (A7).
- `ipadL-x-konu`: the undo toast sits under the dimmed backdrop, visible but not tappable (M9).
- `iphone-x-sonra`: the toast covers the AYT Matematik block (S5).
- Denemeler and Konular rows open something but have no chevron; Kaçanlar rows have one (L2).
- `ipadL-konular`: selected subject is white while the selected exam in Denemeler is grey: two selection styles (W2).
- Status picker marks the choice with a filled row, no tick (L3).
- "Kapat" word button in the topic sheet (B5).
- Ruler numbers `#5b5b62` on `#101012` = 2.8:1 (contrast).

Done well
- `ipadL-deneme`: true list + detail, selected exam stays highlighted, no back button (W1, W2).
- Timer: real full-screen cover, Bitir and Duraklat always visible, timestamp-based, stored, wake lock re-requested (F1, F2, W7).
- `ipadL-x-sonuc`: one question, big steppers, one action.
- "Vazgeç" in the timer can be undone; undo instead of alerts everywhere (K1).
- Chips cut at the edge show there is more (S2). Monochrome bar over vivid content (T8). Selection capsule in the bar.

### Kokpit
Violations
- `+` lives inside the navigation rail (T1).
- "177 gün kaldı" inside the navigation rail: information, not navigation (T1).
- Badge is white with black text and shows normal daily work, all day (T9).
- `ipadL-deneme`: four columns at once (rail, exams, detail, inspector) and also a back link beside the visible list (W1, W2).
- `ipadL-fetih-secili`: the toast lies over the zoom buttons and hex labels; `ipadL-ders-suzme`: over an exam row; `ipadL-defter-kalem`: over the paper (S5).
- `iphone-fetih-secili`: labels clipped or colliding ("Asitler ve BKimyas...", "Sayı ProblemlLoga") (L4).
- Plan sheet closes after every single deleted lesson (M4, L7).
- Selected status shown by an 8px dot, not a tick (L3).
- Caption grey `#7f7f88` = 4.2:1 on `#1d1d20` and 3.6:1 on `#2b2b30`; used at 11 to 13px (contrast).
- Timer has no full-screen mode (F1).
- `iphone-fetih`: "Coğ", "Fel", "Tar" hex labels render at about 10px; chart axis text sits exactly on the 11 minimum.

Done well
- `ipadL-konular`, `ipadL-fetih`: inspector pane follows the selection, highlight stays (W2, W6).
- `ipadL-defter`: list + large paper, best Pencil layout of the three (W1).
- Fetih has a plain list twin ("Bölgeler") with the same numbers (L1).
- Column headings in Konular and Denemeler (L5).
- `iphone-konu-kunye`: detail as a bottom sheet with the page still visible (M7).
- Titles equal tab names (B6). Segments fill the width on iPhone (T12).

### Sefer (screens present for all seven views)
Violations
- Logo "C" at the top of the navigation (B6). `+` in the navigation (T1).
- Page title of Ajanda is "17 sa 20 dk", of Defter "4 soru bekliyor" (B6).
- `ipad-deneme`, `iphone-deneme`: columns 33, 4, 3, 32,00 have no headings (L5).
- `iphone-fetih`: count, map, zoom block, segments, chips and tab bar compete; two stacked control rows sit above the tab bar (B2).
- `iphone-deneme`: back link is in the middle of the page under the map, not in the bar (B5).
- "Soru ekle" and `+` are both on screen in Defter on iPhone (B3).
- The same chevron navigates in Denemeler but expands in Konular (L8).
- Region labels over bright hexes depend on a shadow for contrast (T8, contrast).

Done well
- Rows that open have chevrons, consistently (L2).
- Filled icon for the selected tab is the closest to iOS (T7).
- Zoom controls grouped in one capsule (B2, S6).
- Map as persistent context beside every list in landscape, content reacts to the list (W2, W6).
- "Yaz" buttons on days not written: the empty state names the action (T5).

---

## 12. Acceptance checklist

- [ ] `<nav>` holds 5 links, no buttons, no logo, no counter; top on 700 and wider, bottom below.
- [ ] Every section title equals its tab label.
- [ ] Each view has at most one white or coloured fill button, at the trailing side.
- [ ] Every target is at least 44x44; neighbours about 12 apart.
- [ ] Switching tabs and back restores page, scroll, filter and selection.
- [ ] Type half an exam, then try X, backdrop, swipe, Esc: always asked, never lost.
- [ ] No two dialogs in the DOM with `open` except alert or action sheet over a sheet.
- [ ] iPad: opening any sheet does not open the keyboard.
- [ ] 320 to 1366 wide: no horizontal page scroll, no cut labels; resize keeps typed text.
- [ ] Map content and actions are all reachable from the list.
- [ ] Timer survives app switch, lock and relaunch with the right time.
- [ ] No `alert()`, `confirm()`, `prompt()`, `target=_blank`.
- [ ] Every chevron navigates; every navigating row has one (split selection excepted).
- [ ] Toast never covers a control, a number or the paper, and is reachable with a sheet open.
- [ ] Reduced motion, reduced transparency and larger text each checked once.
