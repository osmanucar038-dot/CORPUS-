# CORPUS: binding design guide (Apple HIG, 2026 text)

Combines `hig-temel.md`, `hig-gezinme.md`, `hig-girdi.md`, `hig-desen.md`. Where they disagreed, the source page in `../hig-ham/` was read again (section 0.2).
Those four files stay useful for snippets and long audits. **If they differ from this file, this file wins.**

**How to read it**
- "Quoted text" is copied exactly from the HIG page named in brackets.
- **HIG** = Apple prints the value or rule. **bizim kararımız** = HIG gives no value, or leaves it open; we chose. Never present those as Apple's.
- **[test]** = browser behaviour from general knowledge. Nothing here was run on a real iPad or iPhone.
- 1 pt = 1 CSS px. UI copy is Turkish and ready to use.

**Order of authority:** the user's wishes (pure dark, vivid subject colours, hex map) → `arastirma.md` for learning rules → this file for look and behaviour → `urun.md` for features. Data contracts in `urun.md` and `veri.md` are not touched by this file.

---

## 0. Decisions at a glance

### 0.1 The short version
1. Five tabs: **Bugün, Denemeler, Fetih, Ajanda, Defter**. No sidebar, no icon rail.
2. iPad: floating tab bar, top centre. iPhone: floating tab bar, bottom.
3. `+` sits at the top trailing corner on every size, grey, and opens a menu. It is never inside the tab bar.
4. Wide screens show list and detail side by side. Topic, exam and hex details are never dialogs there.
5. Sheets: X top left, title centre, `Kaydet` top right. Nothing important at the bottom, so the keyboard cannot cover it.
6. One filled primary button per screen. White fill with black text; only `Başla` and the session screen use the lesson's colour.
7. A subject colour means that subject and nothing else, and always has a name or number beside it.
8. Undo instead of "Emin misin?". The undo stack outlives the toast.
9. Text follows the system text size. Nothing under 11 px.
10. Every entry form keeps a draft. Closing one never loses typed data.

### 0.2 Conflicts between the four files, resolved
| Question | Resolution | Why (source re-read) |
|---|---|---|
| iPad: left rail or top bar? | **Top tab bar** | "The system displays a tab bar near the top of the screen." and "Prefer a tab bar for navigation." [tab-bars]; "Consider using a tab bar first." [sidebars]. [layout] only says "Consider" switching to a sidebar on larger spaces, and an icon rail is not a sidebar |
| iPhone landscape: side rail or bottom bar? | **Bottom bar**, icon beside label | The [tab-bars] illustration shows exactly this. Side controls belong to iPhone Duo only |
| Tab icons: outline or filled? | **Filled, always** | "Prefer filled symbols or icons for consistency with the platform." [tab-bars]. Selection = capsule + white |
| Title case or sentence case? | **Sentence case everywhere** | HIG disagrees with itself: [buttons], [menus], [segmented-controls] say title-style; [alerts] says "As with all button titles, use sentence-style capitalization". [writing] settles it: "Choose a style for each UI element type and use it consistently". Turkish copy is already sentence case |
| `Kaydet`: bottom button or top right? | **Top right** | "the Done button belongs on the trailing edge" [sheets]. This also removes the keyboard problem |
| `Kaydet` as a tick or a word? | **Word** (bizim kararımız) | ✓ already means "bitti/doğru" in this app. "Consider using text when a short label communicates more clearly than an icon" [buttons] |
| Back as text or icon? | **Chevron in a circle** | "don’t use a text label that says Back or Close" [toolbars] |
| Red badge on Defter? | **No badge anywhere** | HIG reserves it: "Reserve badges for critical information" [tab-bars]. `arastirma.md` rule 13 bans red debt counts |
| Text-size setting in Ayarlar? | **No**, follow the system. Add it only if the device test fails | "avoid including redundant versions of them in your custom settings area" [settings]; "either through custom UI, or by adopting Dynamic Type" [accessibility] allows the fallback |
| Reduce Motion: fade or instant? | **Short fade** | "Replacing transitions in x-, y-, and z-axes with fades to avoid motion" [accessibility] |
| 1 or 2 prominent buttons? | **1** (bizim kararımız) | HIG allows "one or two per view" [buttons] and one per toolbar [toolbars] |
| Delete: confirm or undo? | **Undo** when it can be undone | "Avoid displaying alerts for common, undoable actions, even when they’re destructive." [alerts]. The confirm rule in [pull-down-buttons] is kept for irreversible deletes |
| `urun.md` tabs (Analiz, no Denemeler) | **Denemeler** replaces Analiz; Konular moves to Fetih; Uzay opens from Konular `…` | bizim kararımız. A tab names its content; map and topic list show the same topics |
| `Yükleniyor` in `urun.md` | **Drop** | "Avoid vague terms like loading or authenticating" [progress-indicators] |

---

## 1. The eight principles as CORPUS decisions

[design-principles], reintroduced June 8, 2026.

| Principle | Decisions |
|---|---|
| **Purpose** "Make something meaningful." | 1. Four things get the polish: session, exam entry, Fetih, Defter. Uzay, heat table and settings stay plain. 2. Bugün answers one question: what do I do now? |
| **Agency** "Let people do things their own way." | 1. Undo on every write, many steps deep. 2. Coding has `Atla`; every sheet, session and flow has a visible exit. 3. Suggestions never change the plan by themselves |
| **Responsibility** "Act in people’s best interest." | 1. No permission prompt at launch. 2. Unsynced data says so on its own row: `Cihazda bekliyor`. 3. No guilt: no streaks, no debt counts, no rank forecast |
| **Familiarity** "Build on what people know." | 1. iOS places: tabs, back, close, save, share where iOS has them. 2. One hexagon meaning, one tick meaning, one row, one sheet component. 3. Native date input, select, share sheet and photo picker, not copies |
| **Flexibility** "Adapt to diverse contexts and needs." | 1. Layout depends on available space, never on device name. 2. Touch, Pencil, keyboard and VoiceOver all reach every action. 3. Text up to 200% and more without loss |
| **Simplicity** "Be clear and direct." | 1. Removal test: if nothing is lost without an element, it goes. No contour lines, rulers or stripes as texture. 2. At most one big number per screen. 3. Short sentences, one term per idea |
| **Craft** "Care about every detail." | 1. Numbers align right with tabular digits; net always has two decimals. 2. Every control has a pressed state. 3. Section 7 is run before each release, on the real iPad too |
| **Delight** "Make it human." | 1. One defining moment: a hex fills when it is conquered. 2. Calm in the session, small victory in Fetih. "Don’t mistake delight for decoration." |

---

## 2. Tokens

### 2.1 Type, iOS/iPadOS default size "Large" (HIG [typography])

| Style | Size/leading | Weight | Emphasized | Use in CORPUS (bizim kararımız) |
|---|---|---|---|---|
| Large Title | 34/41 | Regular | Bold | Page title, emphasized |
| Title 1 | 28/34 | Regular | Bold | Current lesson, exam name |
| Title 2 | 22/28 | Regular | Bold | Section title |
| Title 3 | 20/25 | Regular | Semibold | Net in a row, card title |
| Headline | 17/22 | Semibold | Semibold | Row title, button, sheet title |
| Body | 17/22 | Regular | Semibold | Text, field values |
| Callout | 16/21 | Regular | Semibold | Helper text |
| Subhead | 15/20 | Regular | Semibold | Row second line, segments, iPad tab labels |
| Footnote | 13/18 | Regular | Semibold | Dates, axis titles, map labels |
| Caption 1 | 12/16 | Regular | Semibold | Axis values |
| Caption 2 | 11/13 | Regular | Semibold | iPhone tab labels only |

- Default 17, minimum 11 (HIG [typography], [accessibility]). This includes SVG text **after scaling**, and map labels.
- Weights 400, 500, 600, 700 only. HIG: "avoid Ultralight, Thin, and Light font weights" [typography].
- **Write no `letter-spacing`.** "In a running app, the system font dynamically adjusts tracking at every point size." [typography]. SF is +12/1000 em at 34 and 0 at 80, so the prototypes' negative tracking is wrong.
- One family: `-apple-system, BlinkMacSystemFont, system-ui, sans-serif`. No serif, no embedded font.
- Three or more lines: line-height 1.4 (bizim kararımız; HIG only says "avoid tight leading" [typography]).
- Big numerals (net, timer) are outside the table: 48-128 px, 600-700, one per screen (bizim kararımız).
- Tab labels do not grow with the text setting: "they don’t expect the tab titles to increase in size" [typography].
- When text grows, stack instead of cutting: grid columns in `rem`, topic names wrap to two lines, icons in `em`.

### 2.2 Colour, dark, sRGB (HIG [color], Specifications)

| Role | HIG name | Dark | Increased contrast |
|---|---|---|---|
| Matematik | blue | `#0091FF` | `#5CB8FF` |
| Geometri | purple | `#DB34F2` | `#EA8DFF` |
| Fizik | pink | `#FF375F` | `#FF8AC4` |
| Kimya | orange | `#FF9230` | `#FFA056` |
| Biyoloji | green | `#30D158` | `#4AD968` |
| Türkçe | yellow | `#FFD600` | `#FEDF43` |
| Tarih, Coğrafya, Felsefe, Din | brown | `#B78A66` | `#DBA679` |
| Delete only | red | `#FF4245` | `#FF6165` |
| Surface 1 | systemGray6 | `#1C1C1E` | `#242426` |
| Surface 2 | systemGray5 | `#2C2C2E` | `#363638` |
| Surface 3 | systemGray4 | `#3A3A3C` | `#444446` |
| Segment thumb | systemGray2 | `#636366` | `#7C7C80` |
| Tertiary text | systemGray | `#8E8E93` | `#AEAEB2` |

The hex values are HIG's. Which subject gets which colour is **bizim kararımız**. Unused system colours: mint `#00DAC3`, teal `#00D2E0`, cyan `#3CD3FE`, indigo `#6D7CFF`.
HIG calls these values reference data that may change between releases; a web page has no colour API, so we fix them here.

Text (bizim kararımız, built from the greys above): primary `#FFFFFF`, secondary `#AEAEB2`, tertiary `#8E8E93`, on glass `#D1D1D6`. Separator `#38383A`, never as text.

**Contrast, calculated (WCAG):**
| | on `#000` | on `#1C1C1E` | on `#2C2C2E` | black text on it | white text on it |
|---|---|---|---|---|---|
| `#FFFFFF` | 21 | 17.0 | 13.9 | | |
| `#AEAEB2` | 9.5 | 7.7 | 6.3 | | |
| `#8E8E93` | 6.4 | 5.2 | **4.3 no** | | |
| Matematik | 6.5 | 5.3 | **4.3 no** | 6.5 | 3.2 |
| Geometri | 5.8 | 4.7 | **3.8 no** | 5.8 | 3.6 |
| Fizik | 6.0 | 4.8 | **4.0 no** | 6.0 | 3.5 |
| Kimya | 9.4 | 7.6 | 6.2 | 9.4 | 2.2 |
| Biyoloji | 10.4 | 8.4 | 6.9 | 10.4 | 2.0 |
| Türkçe | 14.9 | 12.0 | 9.9 | 14.9 | 1.4 |
| Sosyal | 6.8 | 5.5 | 4.5 | 6.8 | 3.1 |

**Minimums (HIG [accessibility]):** up to 17 pt 4.5:1 · 18 pt 3:1 · bold 3:1. Goal: "strive for a contrast ratio of 7:1, especially in small text" [dark-mode].
Stricter, bizim kararımız: 4.5:1 for all text under 18 px, bold or not; 3:1 for lines and shapes that carry data.

**Rules**
- C1. Colour on a subject fill: **black text**, never white.
- C2. On surface 2, write subject names in white with a colour swatch or hex beside them.
- C3. "Avoid using the same color to mean different things." [color]. Subject hues never mean right, wrong, up, down, delete, link or selected.
- C4. "Avoid relying solely on color to differentiate between objects" [color]. HIG names red-green and blue-orange as hard pairs [accessibility]: here Fizik/Biyoloji and Matematik/Kimya. Region names, counts and gaps between regions are therefore required.
- C5. Right, wrong, blank: ✓ ✕ – with the word or a column heading, in white. Not green and red.
- C6. Red appears only as text on destructive actions, always with a verb (`Sil`). It is close to Fizik, so it may never stand alone.
- C7. The accent is white. "Refrain from adding color to the background of multiple controls." [color].
- C8. Nearer is lighter: page `#000`, group surface 1, item inside a group surface 2. Shadows are invisible on black; use none.
- C9. White paper is softened: photo `filter:brightness(.9)`, drawn paper `#E9E9EC`. HIG: "slightly darkening the image to prevent the background from glowing" [dark-mode]; the values are bizim kararımız.
- C10. Dark only. HIG allows it "In rare cases" [dark-mode]. The user chose it. No theme or skin switch.

**Hex states** (bizim kararımız; must read in greyscale)
| State | Drawing |
|---|---|
| Open | 25% subject fill **plus** 1.5 px outline at 75% (3.5:1 or more on black). The fill alone is only 1.3-1.8:1, and a 60% outline drops to 2.6:1 for Geometri and Fizik |
| Fethedildi | Full fill, text black |
| Sağlam (`arastirma.md` rule 3) | Full fill plus a black ✓ |
| Selected | 3 px white ring |
| Same hex everywhere | Map, topic list, exam, plan |

### 2.3 Space, size, radius
| Token | Value | Origin |
|---|---|---|
| Hit area | 44x44, absolute minimum 28x28 | HIG [accessibility]; [buttons] asks for at least 44x44. **We use 44 everywhere** |
| Padding round filled controls | about 12 | HIG [accessibility] |
| Padding round bare icons | about 24 to the visible edge | HIG [accessibility] |
| Inside one capsule (tabs, segments, zoom, pen bar) | 0, targets touch | "Create contiguous hit regions for custom bar buttons." [pointing-devices] |
| Page margin | 16 under 700 · 24 from 700 · 32 from 1180 | bizim kararımız. HIG prints no iOS margins |
| Grid, section gap | 8 · 32 | bizim kararımız |
| Row height | 44 minimum, 60 with a second line | bizim kararımız |
| Button height | 44 normal, 52 primary, 64 in session | HIG scale 28/32/44/52/64, printed for visionOS; use here is bizim kararımız |
| Text width | max 65ch | bizim kararımız; HIG asks to "restrict the width of text for optimal readability" [layout] |
| Radius | HIG prints none. Its rule: custom parts are "concentric with the bar’s corners" [toolbars] | Inner radius = outer radius − padding |
| Radius values | group 26 · sheet 34 · field 12 · paper 16 · buttons and bars: capsule | bizim kararımız |

### 2.4 Materials on the web
HIG: "Don’t use Liquid Glass in the content layer." and "Use Liquid Glass effects sparingly." [materials].

| Glass | Solid |
|---|---|
| Tab bar, toolbar circles, map controls, running-session capsule, toast | Rows, groups, charts, hexes, sheets, menus, session screen |

- Real Liquid Glass (refraction, touch light, automatic light/dark change) **is not available to a web page**. Use a plain blurred dark layer. Do not fake gloss, bevels or highlights.
- At most 3 blurred areas on screen (bizim kararımız). Never animate the blur [accessibility].
- Alpha is **.82**, not .72: Defter scrolls light paper under the bar. Label `#D1D1D6` then keeps 6.7:1 over paper and 7.1:1 over yellow; at .72 it drops to 4.9:1.
- Bars have no painted strip. Content fades under them: "use a scroll edge effect to visually elevate controls above content" [layout]. One per pane, only after scrolling, same height in both panes.
- Safari may not report reduced transparency [test], so .82 must already be readable.

### 2.5 Motion
HIG prints no durations for this. All times are bizim kararımız.
| What | Time |
|---|---|
| Press | 100 ms, background change; filled buttons also scale .97 |
| State change | 180 ms |
| Sheet, pane | 300 ms, `cubic-bezier(.2,.8,.2,1)` |
| Conquest | 400 ms, once, at most 600 |
| Reduce Motion | 150 ms opacity instead of movement; map jumps, no fly-to |

- "generally avoid adding motion to UI interactions that occur frequently" [motion]: tabs, chips, steppers, ticks, energy have no animation beyond press.
- Input stays live during every animation. A view leaves the way it came.
- Motion is never the only signal. Conquest also changes the count and says `Fethedildi`.
- No haptics from a web page on iPad; do not promise them. Sound is off by default and always paired with something visible.

### 2.6 Token block
```css
:root{color-scheme:dark;font:400 17px/1.294 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;
 --bg:#000;--s1:#1C1C1E;--s2:#2C2C2E;--s3:#3A3A3C;--thumb:#636366;--sep:#38383A;
 --tx:#FFF;--tx2:#AEAEB2;--tx3:#8E8E93;--txg:#D1D1D6;--sil:#FF6165;
 --mat:#0091FF;--geo:#DB34F2;--fiz:#FF375F;--kim:#FF9230;--biy:#30D158;--tur:#FFD600;--sos:#B78A66;
 --m:16px;--r-g:26px;--r-s:34px;--r-f:12px;--r-p:16px;--ease:cubic-bezier(.2,.8,.2,1)}
/* system text size, iOS only [test] */
@supports (font:-apple-system-body) and (-webkit-touch-callout:none){:root{font:-apple-system-body}}
:root{font-family:-apple-system,BlinkMacSystemFont,system-ui,sans-serif;-webkit-text-size-adjust:100%}
@media (min-width:700px){:root{--m:24px}} @media (min-width:1180px){:root{--m:32px}}
@media (prefers-contrast:more){:root{--s1:#242426;--s2:#363638;--s3:#444446;--thumb:#7C7C80;--sep:#8E8E93;--tx2:#D1D1D6;--tx3:#AEAEB2;
 --mat:#5CB8FF;--geo:#EA8DFF;--fiz:#FF8AC4;--kim:#FFA056;--biy:#4AD968;--tur:#FEDF43;--sos:#DBA679}}
/* caps = HIG sizes at AX5, the largest setting */
.lt{font-size:min(2rem,60px);line-height:1.206;font-weight:700}      .t1{font-size:min(1.647rem,58px);line-height:1.214;font-weight:700}
.t2{font-size:min(1.294rem,56px);line-height:1.273;font-weight:700}  .t3{font-size:min(1.176rem,55px);line-height:1.25;font-weight:600}
.hl{font-size:1rem;line-height:1.294;font-weight:600}      .co{font-size:.941rem;line-height:1.313}
.sh{font-size:.882rem;line-height:1.333}                   .fn{font-size:max(.765rem,12px);line-height:1.385}
.c1{font-size:max(.706rem,11px);line-height:1.333}         .num{font-variant-numeric:tabular-nums}
.glass{background:rgb(28 28 30/.82);-webkit-backdrop-filter:blur(24px) saturate(1.6);backdrop-filter:blur(24px) saturate(1.6);box-shadow:inset 0 0 0 .5px rgb(255 255 255/.14)}
@media (prefers-reduced-transparency:reduce),(prefers-contrast:more){.glass{background:#1C1C1E;-webkit-backdrop-filter:none;backdrop-filter:none}}
```
The `--sil` token uses HIG's increased-contrast red as normal delete text, because `#FF4245` is only 4.1:1 on surface 2 (bizim kararımız).

### 2.7 Icons and app icon
- Own inline SVG, 24 px grid, one optical weight. SF Symbols are not available to web pages.
- Tabs: Bugün sun, Denemeler bar chart, Fetih hexagons, Ajanda calendar, Defter book. All **filled**.
- Elsewhere the standard shapes from [icons]: plus, X, tick, bin, curved arrow, pencil, share box, ellipsis, magnifier.
- App icon: two or three large overlapping hexagons in subject colours on a deep blue ground (bizim kararımız). No text, no own rounded corners, no gloss. Files: `apple-touch-icon` 180 and a 1024 master. No 192/512 set is needed for iOS.
- No logo inside the app; no logo or text at launch: "The launch screen isn’t a branding opportunity." [launching].

---

## 3. Navigation

### 3.1 Tabs
**Bugün · Denemeler · Fetih · Ajanda · Defter**

- **Five.** HIG: "aim for a default list of five or fewer to preserve continuity between compact and regular view sizes" [tab-bars]. It says this about bars people can customise; it is not a hard limit, but it is the only number given. Six labels at 390 px were squeezed in all three prototypes.
- **Konular** is the second segment of Fetih: `Harita | Konular`. Same topics, two views. The list is also the VoiceOver path to the map. It lists **all** topics, also those without a hex.
- **Uzay** opens from the `…` menu in Konular. **Ayarlar** is a gear on Bugün.
- If a sixth tab is ever demanded, show all six. Never build a "More" tab: it "makes it harder for people to reach and notice content" [tab-bars].

### 3.2 Where the bar sits
| | iPad portrait 820x1180 | iPad landscape 1180x820 | iPhone 390x844 | iPhone landscape 844x390 |
|---|---|---|---|---|
| Tab bar | Top centre | Top centre | Bottom, 16 px side margins | Bottom centre |
| Icon and label | Side by side, 15 px | Side by side, 15 px | Label under icon, 11 px | Side by side, 15 px |
| Leading corner | Back, only in a detail | empty (list stays visible) | Back, only in a detail | Back, only in a detail |
| Trailing corner | Search, `+` | Search, `+` | `+` | `+` |
| Page title | Large, below the bar | Large, top of each pane | Large, collapses to 17 px | Inline, 17 px |
| Panes | One, push to detail | Two: list 1/3, detail 2/3. Fetih: map 2/3, detail 1/3 | One, push to detail | One, push to detail |

Rule in code (bizim kararımız): **top bar when width ≥ 700 and height ≥ 500, otherwise bottom. Side-by-side labels from 700 wide. Two panes from 1000 wide and 500 high.** Query the available space, never the device.

Checked in Chromium with a substitute font: the wide bar is 545x52. It leaves 138 px each side at 820 and 100 px at 744, so search and `+` fit from 820. Between 700 and 819 only `+` stays in the bar and search moves above the list. On iPhone each tab is 70x52 at 390 and 56x52 at 320.

**Why top, not a sidebar**
- "The system displays a tab bar near the top of the screen." [tab-bars]
- "A sidebar requires a large amount of vertical and horizontal space." [sidebars]. Five places need no hierarchy, and Defter and Fetih need the width.
- The prototypes' 76-92 px icon rail is neither of Apple's two forms.
- The empty top corners also keep clear of window controls: "Make sure window controls don’t overlap toolbar items." [windows]

**Trade-off:** the top bar is a longer reach than a rail when the iPad is hand-held. Accepted: tabs change rarely, while `Başla`, `Doğru çözdüm` and `Duraklat` sit in the content.

### 3.3 Where Add goes
- `+` is an action, so it is not a tab: "Use a tab bar to support navigation, not to provide actions." [tab-bars]
- Place: top trailing, always the same. "The trailing edge contains important items that need to remain available" [toolbars].
- On iPhone the bottom is easier to reach [designing-for-ios]. We still keep `+` on top: it is secondary, `Başla` holds the lower half, and a floating button would cover rows and the map (bizim kararımız).
- Style: grey glass circle 44, not white.
- It opens a menu: `Deneme`, `Branş`, `Günü yaz`, `Soru`, `Hatırlatma`. HIG: "listing a minimum of three items can help the interaction feel worthwhile" [pull-down-buttons].
- An empty screen shows its own direct button as well (`Soru ekle`).

### 3.4 Behaviour
- N1. The bar is on every page. Only a sheet, the session or full-screen solving hides it. It does not hide on scroll.
- N2. Each tab keeps page, scroll, filter and selection, also after a reload. Tapping the active tab goes to its root, then to the top (usual iOS behaviour, not in the HIG text).
- N3. Bar is monochrome: selected white on `rgb(255 255 255/.16)`, others `#D1D1D6`. No subject colour, badge, logo or day counter in it.
- N4. The page title equals the tab name (`Defter`, not `4 soru bekliyor`). Counts go in the line below. HIG: under 15 characters [toolbars]. Bugün may use the date as its subtitle.
- N5. Toolbar: at most 3 groups [toolbars]. Back and close are 44 px circles with a chevron or X plus `aria-label`.
- N6. Large title scrolls away; a 17 px copy fades into the bar (iPhone and iPad panes).
- N7. In two panes the selected row stays highlighted: "persistently highlight the current selection" [split-views]. No back button in the detail.
- N8. Real history entries, so the system back swipe and the back button do the same [test].
- N9. iPad window controls: Safari gives no signal for them. If the window is smaller than the screen, keep the first 76 px of the leading corner free; under 820 wide, back moves to the title row (bizim kararımız) [test].
- N10. **Running session** outside its screen: a glass capsule `AYT Matematik 24 dk` directly above the iPhone bar, and bottom centre on iPad. Like the MiniPlayer accessory in [tab-bars]. A tap returns to the session.
- N11. Keyboard: ⌘1-⌘5 tabs, ⌘F search, ⌘Z / ⇧⌘Z, Esc close, Return saves. Never the only way [test].
- N12. iPhone Duo: no special code. HIG: "Avoid fixed widths and display-specific dependencies." [designing-for-iphone-duo] Apple moves bars to the side there; a web page cannot detect the outer display, so our bar follows the same size rule as everywhere. Card grids use 2 or 4 columns. Known gap.

---

## 4. Components

### 4.1 Buttons
- One filled primary per screen: white, black label, 52 high. `Başla` and session controls may use the lesson's colour, with black text.
- "Use style — not size — to visually distinguish the preferred choice among multiple options." [buttons]. Buttons in a set are equal in height and width.
- Destructive is never primary: plain, red text.
- One global `:active` rule for every button, link, row, chip, hex: "Always include a press state for a custom button." [buttons]
- Hover only under `@media (hover:hover) and (pointer:fine)`: tint, no scaling in rows.
- Unavailable = no fill, grey text, and a line saying why.

### 4.2 Sheets
Only for a task with a save: `Deneme gir`, `Günü yaz`, `Soru ekle`, `Planı düzenle`, `Oturumu bitir`. Topic, exam and hex details are pages or panes.

- **Bar:** X left (`aria-label="Vazgeç"`), title centre 17 semibold, `Kaydet` right (white capsule). HIG: "the Cancel button belongs on the leading edge of the top toolbar" [sheets]. In step 2 the X becomes a back chevron. Read-only sheets have only the X.
- **iPad:** centred card, 560 wide, max 86% of height (bizim kararımız), dimmed page. **iPhone:** from the bottom, full height for forms.
- Half height (medium) only for the hex detail on the map: `dialog.show()` without a backdrop, so the map stays usable. It has a grabber: "Include a grabber in a resizable sheet." [sheets]
- Swipe down closes. The X does the same.
- "Display only one sheet at a time from the main interface." [sheets]. The `+` menu closes before a form opens.
- **One exit function** for X, backdrop, swipe, Esc and back. If something was typed, an action sheet asks: `Taslağı sil` (red, top) · `Taslağı sakla` · `Vazgeç` (bottom). The draft is also written on every change.
- A sheet never opens the keyboard by itself. Exception: `Günü yaz` with a hardware keyboard.
- One scroller: the body. Bar always visible, also at 390x844 with the keyboard up.
- Build: `<dialog>` + `showModal()`, `aria-labelledby`, focus back to the opener. Toasts go **inside** the open dialog, or they lie untappable below it.

### 4.3 Alerts, action sheets, popovers
- Alert only for unexpected, irreversible loss: restore a backup, sign out with unsynced data, clear saved ink from an earlier day. Nothing at launch.
- At most 3 buttons, title at most 2 lines (HIG [alerts]). Verbs, never `Tamam`. Cancel is `Vazgeç`, left or bottom, and never the default. Use `<dialog role="alertdialog">`, never `confirm()`.
- Action sheet = choices after the user's own action. Destructive on top, `Vazgeç` at the bottom, one-line title, no scrolling. On iPad a small popover at the button.
- Popover from 700 wide; below that the same content is a sheet: "Avoid displaying popovers in compact views." [popovers]. Choosing saves and closes. One at a time.

### 4.4 Menus and choices
| Choice | Control |
|---|---|
| 2-5 related views: `TYT / AYT / Branş`, `Harita / Konular` | Segmented control, equal widths, text only. HIG: about 5 on iPhone, 5-7 wide |
| Ders (10+), yayın, sort | Pop-up: `<select>` styled as a grey capsule, always showing its value: `Ders: Tümü`. In two panes: a list column |
| Topic status, error code (5) | Visible radio list with a tick at the end |
| Konu (200+) | His most frequent topics first, then search. Never a wheel |
| On/off in Ayarlar | `<input type="checkbox" switch>` [test]. Outside lists: icon button with `aria-pressed` |

- Selected segment: thumb `#636366` on surface 2, 2.3:1, white semibold text. The prototypes had 1.25-1.32:1.
- Hold and right click open the same menu on every exam, topic, hex, plan row, day and card, or on none. At most 5 items (bizim kararımız), destructive last and red, unavailable ones hidden, and everything also in the detail view.
- Useful text (notes, results, errors, questions) stays selectable. No global `user-select:none`.

### 4.5 Lists
- Groups: surface 1, radius 26, header above, separators inset to the text.
- Chevron = goes deeper. Every such row has one; other rows have none. The selected row in a split shows its fill instead.
- Options get a tick. In one list, never mix rows that open and rows that expand.
- Tables have column headings (`Ders D Y B Net Fark`) and are real `<table>`s: "Use descriptive column headings in a multicolumn table." [lists-and-tables]
- Reorder and delete under `Düzenle`: 44 px handle, red minus, and menu items `Yukarı taşı`, `Aşağı taşı`. Swiping is only a shortcut.
- Values update in place. A list re-sorts only after he leaves it.
- Keep native scroll indicators and rubber band. One vertical scroller per pane. The last chip in a row is visibly cut.

### 4.6 Search
- One place: toolbar on iPad, above Konular on iPhone. Finds topics, exams and notebook questions.
- Live results, best first, scope `Tümü / TYT / AYT`, starting wide.
- `ucgen` finds `Üçgen`: fold Turkish letters.
- 17 px field, clear button, last 5 opened topics before typing. iPad: "leave the field unfocused" [search-fields].

### 4.7 Charts
- Result sentence first, picture second: "summarize key information so that people can grasp it quickly" [charts]. `Son net 89,25. Son 5 denemenin ortalaması 84,00.`
- Line = net over time, bar = hours or questions, table = D/Y/B. No donut, no radar, never three nested rings: "Never use Activity rings to display other types of data." [activity-rings]
- Bars start at 0. Net lines may start higher, but span at least 20 net (bizim kararımız), so a normal swing does not look like a cliff.
- Dates on a true time scale: `x=(tarih−ilk)/(son−ilk)`. Never by index.
- Ticks 0/5/10 or 0/2/4/6; at most 4 grid lines, 3 when touchable; main chart 180-240 px high (bizim kararımız).
- Last value and unit are printed. Touch anywhere on the plot reads the nearest exam; `touch-action:pan-y`.
- Subjects are labelled directly. D/Y/B = filled, outlined, dim, plus the numbers. 2 px gaps; no mark under 3 px (bizim kararımız). On iPhone the 120-question strip becomes one bar per subject.
- Net difference: grey number. Coloured arrow only above the "büyük" limit in `arastirma.md` rule 8. Level = plain mean of the last 5.
- `role="img"` with one sentence (type, axes, range, result), a hidden table, and a hidden `<input type="range">` for keyboard and VoiceOver.

### 4.8 Map (Fetih)
- Regions apart, each with name and count, sentence case, on black **beside** the region or on open hexes, never white on a full fill.
- Pinch, drag, double tap, plus one capsule `+ − Sığdır`. Minimum = whole map, maximum = one hex about 120 px wide (bizim kararımız).
- Hex smaller than 44 px on screen: first tap zooms to the topic, second selects.
- Wide: details in the right pane, swapping without a close step. Compact: half sheet, and the map recentres.
- The map is one labelled image for VoiceOver; Konular holds the same actions.

### 4.9 Forms and keyboards
- Prefill: today, minutes from the timer, D = soru − Y − B, next branş number, last publisher.
- Exam entry: own number pad with `İleri` and `Full`, field `inputmode="none"`, hardware keyboard still works. The active cell has a white 3 px ring. The focus moves on alone only after a digit.
- Every stepper number is tappable for direct entry: 13 wrong answers must not take 13 taps.
- Validate at the keystroke, beside the row: `Yanlış + boş en çok 40.`
- `Kaydet` is unavailable until the entry is valid: "make the button available only after people enter the data you require" [entering-data]. A line says what is missing: `Konu seç`. No error toast.
- Visible label above every field; placeholder only as an example. Fields are at least 17 px, or iOS zooms [test].
- Native `<input type="date">`. `enterkeyhint` `next`, `done`, `search`. Minute steps of 5 (HIG: the step must divide 60).
- Agenda accepts pasted days; Defter accepts pasted and dropped photos.

### 4.10 Pencil (Defter)
- P1. Ink at first touch, no mode: "Let people make a mark the moment Apple Pencil touches the screen." [apple-pencil-and-scribble]
- P2. A finger scrolls, the palm leaves nothing. A `Parmakla çiz` toggle for iPhone; remembered per device.
- P3. Tools in one bar **above** the paper: pen, colour, eraser, undo, redo. Never at the bottom corners, where a hand covers them. The pencil also presses every button.
- P4. The canvas covers the photo and free space below it; `Sayfa ekle` extends it.
- P5. Pressure changes width only. `getCoalescedEvents()`, full device resolution.
- P6. Strokes are saved one by one. `Temizle` can be undone.
- P7. No toast over the paper while solving.
- P8. Text fields for Scribble are real inputs, at least 56 px high (bizim kararımız), and do not move while he writes.
- P9. Double tap, squeeze and barrel roll do not reach a web page. Closest: `Silgi` toggles back to the last pen with one tap.
- P10. Topic, code and note stay hidden until answered (`arastirma.md` rule 2). `Yine yanlış` and `Doğru çözdüm`: equal size, different fill.

### 4.11 Undo
- A stack since app start: "Avoid placing unnecessary limits on the number of times people can undo or redo." [undo-and-redo]. Cap 100 (bizim kararımız).
- Three ways: `Geri al` in the toast (7 s, bizim kararımız), `Geri al: Fizik testi` in the screen's `…`, and ⌘Z.
- One saved sheet, or one finished lesson, is one step.
- After undo: scroll to the item, highlight it once, and say `Fizik testi geri alındı`.
- Do not copy shake or three-finger gestures.

### 4.12 Feedback and saving
- Everything saves itself on each change, and again on `pagehide` and `visibilitychange`. `Kaydet` only ends an entry.
- Toast only for: session saved, exam saved, hex conquered, deletes, and moves he cannot see. Not for energy, filters, status or codes.
- Toast place: bottom centre, above the bar and the session capsule, in space the page keeps free. It never covers a control, a number or the paper.
- Status on the row itself: `Cihazda bekliyor`. Offline is a small line, not a dialog.

### 4.13 Loading and launch
- Black start, then the last screen from local data. No logo, spinner or skeleton. HIG: people "don’t want to wait more than a couple of seconds" [launching]; our target is under 1 s offline (bizim kararımız).
- "Restore the previous state when your app restarts" [launching]: tab, segment, scroll, open item, draft, map position, session. A new day opens Bugün (bizim kararımız).
- An indicator appears only after 1 s (bizim kararımız) and says what happens: `3 / 8 fotoğraf`.

### 4.14 Empty states
One sentence and one button, never a disabled tab.
| Place | Text | Button |
|---|---|---|
| Bugün, no plan | `Plan yok. Bir kez yaz, her gün gelsin.` | `Planı yaz` |
| Denemeler | `Deneme yok.` | `Deneme gir` |
| Fetih | `İlk denemeyle harita açılır.` | `Deneme gir` |
| Ajanda | `Bugün yazılmadı.` | `Günü yaz` |
| Defter, empty | `Soru yok.` | `Soru ekle` |
| Defter, none due | `Bugün tekrar yok.` | `Tüm sorular` |

### 4.15 Study session
Closest HIG page: [workouts].
- Full screen in the lesson's colour: lesson, remaining minutes, end time, `Duraklat`, `Bitir`, shrink. No nets, plan, tabs or `+`: "Avoid distracting people from a workout with information that’s not relevant."
- Digits at least 120 px on iPad and 88 on iPhone, controls 64 high (bizim kararımız). Minutes only, no pulsing. Digits lie fully in one colour zone.
- Dim version has the identical layout and is on by default after 21.00 (bizim kararımız).
- Time comes from the start timestamp, so it survives lock, reload and app switch. Wake lock is requested again on return [test]. Promise no alarm.
- At 0 it counts on: `5 dk fazladan`. It never closes by itself.
- `Bitir` opens the summary. "Discard extremely brief workout sessions.": under 1 minute → `1 dakikadan kısa. Yazılmadı.`
- A paused or running session never shares a page with scores or charts.

### 4.16 Share, help, settings, permissions
- `Koça kopyala` becomes a share icon with `navigator.share()`; clipboard only as fallback.
- No onboarding slides. At most one tip per 24 hours, 1-2 sentences, never for a feature already used.
- Ayarlar: at most 8 rows (bizim kararımız). Filters and sorting stay on their screens.
- Photos only from `Fotoğraf ekle`; notifications only from a switch. No icon badge for days left or due questions.
- No password or service key in code or `localStorage`.

---

## 5. Writing (Turkish)

| Rule | Yes | No |
|---|---|---|
| Buttons are verbs [writing] | `Başla` `Bitir` `Kaydet` `Sona al` `Ertele` | `Bitti` `Sonra` `Gir` `Tamam` |
| Sentence case, no full stop on buttons | `Doğru çözdüm` | `Doğru Çözdüm` `DOĞRU ÇÖZDÜM` |
| Shortest wording: "If you can use fewer words, do so." | `Son net` | `Son girdiğin denemenin neti` |
| "Use possessive pronouns sparingly." | `Planı düzenle` | `Planını düzenle` |
| "Avoid using we altogether" | `Kaydedilemedi. Tekrar dene.` | `Kaydedemedik` |
| Errors say the fix, beside the field, no blame | `Yanlış + boş en çok 40.` | `Hatalı giriş` |
| Touch words | `Dokun` | `Tıkla` |
| Codes always with their word | `K Bilmiyordum` | `K` |
| `Y` means yanlış only in number columns | `Yanlış yöntem` | `Y` for both |
| Net has two decimals, Turkish comma | `80,00` | `80` |
| Numbers instead of judgement | `Türkçe 30,75 / 40` | `En pahalı ders` `harikasın` `geridesin` |
| No forecast without its basis | `Son 7 günde 39 altıgen` | `Bu hızla 8 Ocak'ta biter` |
| Titles name the place | `Ajanda` | `17 sa 20 dk` |

**One word per idea:** altıgen, fethet, sağlam, tekrar, net, kayıp, boş, yanlış, deneme, branş, oturum. Do not swap in yer, hücre, alındı, tamam or seans.
**Time:** `1 sa 30 dk`, `20 Aralık`. For VoiceOver `1 saat 30 dakika`.
**Fixed texts:** `Kaydedildi` (only after the local write) · `Cihazda bekliyor` · `Bağlantı yok. Kayıtlar cihazda.` · `Geri al` · `Vazgeç`.
Never write `Öğrenildi` or `Kalıcı öğrenildi` (`arastirma.md` rule 7): `Şimdilik sağlam`.
Records written by Claude carry `Claude ekledi`. Rule-based suggestions are not called yapay zeka.

---

## 6. Accessibility

- **Text:** system size up to 200% ("by at least 200 percent" [accessibility]) and beyond without cut or overlapping text. No `user-scalable=no`, no `maximum-scale`.
- **Contrast:** minimums from 2.2, also with Increase Contrast. Test Increase Contrast and Reduce Transparency "both separately and together" [dark-mode].
- **Colour:** every screen makes sense in greyscale.
- **Names:** every control has one: object plus state. `Hız problemleri, eksik var, 15 kayıp`. Visible label = spoken label.
- **Structure:** one `h1` per screen, `h2` sections, `nav`, `main`, real lists and tables. `document.title` changes with the screen.
- **Real elements:** `<button>`, `<a href>`, `<input>`. No clickable `div`; the map and canvas have a list equal.
- **Announcements:** one permanent `role="status"`. The timer is not read continuously.
- **Decoration:** `aria-hidden` on icons beside text, grids, axis ticks.
- **Gestures:** "Offer alternatives to gestures." [accessibility]. Swipe, hold, drag and pinch each have a button. Nothing on 3 or 4 fingers or the screen edges.
- **Keyboard:** Tab moves between bar, list, detail; arrows inside. `:focus-visible` = 3 px white ring, 2 px offset. Focused list rows get surface 3 plus the ring (HIG uses the accent colour; ours is white, which would look like a primary button).
- **Time limits:** "Prefer dismissing views with an explicit action." [accessibility]. The toast may leave, undo stays.
- **Motion:** Reduce Motion gives fades, no zoom, no repeat.
- **Sound:** never the only signal.

---

## 7. Acceptance checklist (45)

Sizes: 320x693, 390x844, 844x390, 744x1133, 820x1180, 1180x820, 1366x1024. **S** = by script, **H** = by hand, **D** = on the real device.

**Look**
1. S. No rendered text under 11 px, SVG and map included.
2. S. Text contrast ≥ 4.5:1 under 18 px and ≥ 3:1 from 18 px, on its real background, in normal and increased contrast.
3. S. With root text at 34 px: no overlap, no cut text, no sideways page scroll.
4. S. CSS has no `letter-spacing`, no `user-scalable`, no `maximum-scale`, no font weight under 400.
5. S. No white text on a full subject fill.
6. S. At most one filled primary button per screen, never a destructive one.
7. H. Greyscale screenshots: open/conquered, done/planned, selected/unselected and D/Y/B are still clear.
8. S. Blur only on tab bar, toolbar circles, map controls, session capsule, toast; at most 3 areas at once.
9. H. No text is readable behind the clock while scrolling.
10. H. No logo in the app; launch shows only black and then the last screen.

**Navigation**
11. S. `<nav>` holds exactly 5 links and nothing else.
12. S. Bar on top at 744, 820, 1180 and 1366 wide; at the bottom at 320x693, 390x844 and 844x390; all 5 tabs visible at every size.
13. S. `h1` equals the tab name on the five root pages; one `h1` per screen.
14. S. `+` is at the top trailing corner on all root pages and opens 5 items.
15. H. Open an exam, change tab, return: same exam, scroll and filter.
16. S. Scroll 400 px, reload: still at 400 px, same tab and segment.
17. H. Rotate and resize in each view: same open item, typed text and ink kept.
18. S. At 1180x820 a topic, an exam and a hex open in a pane, not in a dialog.
19. H. Every row with a chevron opens something; every row that opens something has a chevron or a visible selection.

**Controls and sheets**
20. S. Every control is at least 44x44, also in open sheets; separate filled neighbours are at least 12 px apart.
21. S. Every button, link, row, chip and segment has an `:active` style.
22. S. Every sheet has X left and title centre; entry sheets have `Kaydet` right; all are visible at 390x844.
23. D. The same three stay visible with the keyboard up.
24. S. Opening a sheet leaves focus on its title, not in a text field.
25. H. Type half an exam, then leave by X, backdrop, swipe and Esc: it asks each time and nothing is lost.
26. S. No `alert(`, `confirm(`, `prompt(` or `target="_blank"` in the code.
27. S. Never more than one sheet open; only an alert or action sheet may lie above it.
28. H. With Y+B over the question count, the message appears beside the row at that keystroke and `Kaydet` is unavailable.
29. H. A full TYT can be entered with the pad only, and with a hardware keyboard only.
30. S. The toast covers no control, number or paper, and is tappable while a sheet is open.
31. H. Do five different actions, undo five times: all are restored, each shown on screen.
32. H. Each tab with empty data shows one sentence and one button.

**Charts and map**
33. S. Every chart has a result sentence, a unit and a printed last value.
34. H. Two exams 7 days apart are half as far apart as two 14 days apart.
35. S. All bar charts start at 0; no mark is narrower than 3 px.
36. S. No SVG or canvas over 60 px without a label or `aria-hidden`.
37. H. Every map action also works from Konular.
38. H. A tap on a hex under 44 px zooms first and does not select.

**Session and Pencil**
39. H. Start a session, close the app, reopen after 5 minutes: session screen with the right time.
40. H. A 40-second session writes nothing and says so; `Bitir` always shows a summary otherwise.
41. D. The first Pencil stroke draws without any tap; the palm leaves nothing; a finger scrolls.
42. D. Pencil undo and redo work, also after `Temizle`; tools are not under either hand.

**System**
43. D. Text-size setting, Increase Contrast, Reduce Motion and Reduce Transparency each change the app or leave it readable.
44. D. VoiceOver: from Bugün start and finish a lesson, read the net chart, and mark a hex as `Test çözüldü`.
45. D. Airplane mode: opens, every write works, rows show `Cihazda bekliyor`, and it syncs later.

---

## 8. Prototype verdicts

Basis: the four audits (Chromium measurements and all screenshots) plus a second look at 21 screenshots for this file. None of the three can ship as it is.

### All three
| Keep | Change | Drop |
|---|---|---|
| 44 px targets on main screens, named controls, black ground, vivid colours | Fixed px type → rem and system size. Six tabs → five. Rail → tab bar. Outline tab icons → filled. One-step undo → stack. Sheets that drop typed data → one guarded exit with draft. Sheet buttons → top bar. `Kaydet` always on → only when valid | Icon rail, `letter-spacing`, hidden scroll indicators, copy buttons, topic name shown with the question before the answer |

Missing in all: search, Increase Contrast, share, context menus, touch icon, scroll position after reload.

### odak
| | |
|---|---|
| **Keep** | One clear action on Bugün. The session: full screen, dim version, stored timestamp, wake lock, summary. Result screen with stepper, field and live net. List plus detail in Denemeler. Filled / outlined / dim question marks with legend. Separated map regions with names outside. Softened paper. Broad press states |
| **Change** | `Başla`: normal 52 px button, not a slab of about 110 px. Bugün card shorter, so the plan is visible at once. Plan rows: state by tick and outline, not only by brightness; no tinted text on a tint of the same hue. Exam bars get subject names. `80` → `80,00`. Topic on landscape iPad → pane. Titles `4 soru bekliyor`, `Bu hafta` → tab names. Pen without a mode button; add undo and redo. Session digits not cut by the fill edge. White `Sıradaki yeri göster` is fine as the one primary on Fetih |
| **Drop** | Ruler on the Bugün card (2.8:1, no meaning before the start). Cup and half-circle icons. Dot pattern behind the map. `En pahalı ders`. `Doğruysa öğrenildi`. Autofocus in the exam form |

**Verdict:** closest to HIG in focus and session. Base for **Bugün, session, summary, exam detail**.

### kokpit
| | |
|---|---|
| **Keep** | Landscape panes with an inspector that follows the selection. Region list beside the map. Net chart with touch reading. `Kaybın yarısı 8 konuda.` Column headings. Small hexes zoom first. Pencil draws at once. Number entry with an always visible save. Titles equal tab names |
| **Change** | Density: about 126 strings at 11 px on iPad → 13 px or more, fewer blocks. Exam detail: four columns → two. Chart dates by index → true time. Grey `#7F7F88` on raised surfaces → `#AEAEB2`. Pencil tools from bottom right → above the paper; palm rejection. Plan sheet stays open after a delete. Toast to a free zone. Letter codes get words |
| **Drop** | Running timer inside the dashboard, with two exam strips and a week chart beside it. 1-2 px stripes as data, above all on iPhone. `+`, `177 gün` and the badge inside the navigation. White names on bright hexes. Empty grey hexes around the map. Three loose map circles |

**Verdict:** best use of the iPad's width, weakest on simplicity. Base for **panes, Konular, net chart, exam entry, Pencil start**.

### sefer
| | |
|---|---|
| **Keep** | Hexagon as the one unit in plan, list, exam and map: filled = conquered, outline = open. Repeat track 1/3/7/21 (extend per `arastirma.md` rule 1). Zoom controls in one capsule. True time scale. Chevrons on rows that open. Familiar tab icons, but always filled. Hover only for pointers. `Yaz` on unwritten days |
| **Change** | Map names: capitals and white on yellow (1.4:1) → sentence case beside the region. Map beside every list → only in Fetih and as a small preview elsewhere if it answers a question. D/Y/B columns get headings. Plan state also in words for VoiceOver. Paper `#FFFFFF` → softened. Segment thumb contrast. Social subjects: pale greys → the brown token with names. One chevron meaning |
| **Drop** | Logo. Contour lines. Map as the header of Bugün and Denemeler on iPhone, where it pushes the lesson and the net down. `177 gün` line, mostly empty future. `Bu hızla 8 Ocak'ta biter.` Serif question text. Canvas without a list equal. Exam entry with about 20 bare fields |

**Verdict:** best visual idea, but decoration outweighs the task, and there is no session and no ink. Base for **hex states, repeat track, plan markers**.

### The build
odak's focus and session + kokpit's panes and chart + sefer's hexagon language, all on the tab bar, toolbar, sheet and undo components defined here.

---

## 9. Open points for the real iPad
1. Does `font:-apple-system-body` follow the text-size setting in the installed app? If not, add `Yazı boyutu` (100, 125, 150, 200%).
2. Where do window controls sit over a home-screen app, and is 76 px enough?
3. Edge swipe back, `navigator.share`, wake lock and `<input switch>` in the installed app.
4. Palm rejection with `touchType`, and whether `prefers-contrast` and reduced transparency are reported.
5. Pink against red in evening light: is Fizik clearly not "delete"?
