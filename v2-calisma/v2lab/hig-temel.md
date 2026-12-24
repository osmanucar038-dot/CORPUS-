# CORPUS: HIG foundations as checkable rules

Source: 20 HIG pages in `../hig-ham/`, read in full (3 device pages, foundations, principles). Quotes are verbatim, page file name first.
Priority: the user's wishes first (pure black, vivid subject colours), then this file.
Tags: **[HIG]** = value printed on the page. **[CORPUS]** = our choice, HIG prints no number. **[WEB]** = platform knowledge, not in HIG and not tested here; check on the real iPad.
1 pt = 1 CSS px.

## 0. The twelve gates (fail one = not done)

1. No text under 11 px anywhere, SVG and tab labels included. Body 17 px.
2. Every type size scales with the system text size. No fixed-px type.
3. Text contrast at least 4.5:1; aim 7:1 for anything under 18 px. Check on the raised surface, not only on #000.
4. Every control has a 44×44 hit area. 12 px between filled controls, 24 px between bare ones.
5. Subject colour means subject, nothing else. It always comes with the subject's name or a glyph.
6. One filled primary button per screen.
7. Text on a subject fill is black, never white.
8. No launch logo, no logo in the app, no theme switch.
9. Every gesture has a visible button that does the same.
10. Every change can be undone after the toast is gone.
11. `prefers-reduced-motion` and `prefers-contrast: more` both change the output.
12. Layout follows available width and height, never device name. All tabs reachable at 844×390, 390×844, 590×820, 820×1180, 1180×820.

## 1. Principles as tests

| ID | Rule | Source | CORPUS |
|---|---|---|---|
| P1 | Open straight on the task | design-principles: "get them directly to the task or content at hand" | Bugün opens with the current plan row and `Başla`. No welcome, no splash |
| P2 | No traps | design-principles: "make it easy to skip or escape" | Every sheet, coding flow and timer has a visible exit. Coding has `Atla` |
| P3 | Recovery costs nothing | design-principles: "Recovering from the unexpected shouldn’t cost people their time or work." | Save on every step tap. Timer, exam form and pencil strokes survive reload |
| P4 | One behaviour per element | design-principles: "Once you establish a behavior or appearance for an element, apply it throughout your design." | One row, one chip, one hex, one sheet component. Same hex states on map, list, exam |
| P5 | State is always visible | design-principles: "Show when controls are available, indicate when content changes" | Sync state, running timer and saved state are visible; offline is stated |
| P6 | Position stays put | design-principles: "Keep content and controls in consistent, predictable positions" | Same tab order in rail and bar; `+` in one place per size class |
| P7 | Everything earns its place | design-principles: "with every element earning its place" | Delete any mark that answers no question. No contour lines, ruler or stripes as texture |
| P8 | Delight comes from the task | design-principles: "Don’t mistake delight for decoration." | One defining moment: a hex being conquered. Nothing else celebrates |
| P9 | Test on real devices | design-principles: "Test your product in real-world settings" | iPad on a stand and in hand, night and daylight, before shipping |

## 2. Type

### 2.1 Text styles, iOS/iPadOS Large (default) **[HIG typography]**

| Style | Size/leading | Weight | Emphasized | rem | AX5 size/leading | CORPUS use |
|---|---|---|---|---|---|---|
| Large Title | 34/41 | 400 | 700 | 2 | 60/70 | Screen title |
| Title 1 | 28/34 | 400 | 700 | 1.647 | 58/68 | Current lesson, exam name |
| Title 2 | 22/28 | 400 | 700 | 1.294 | 56/66 | Section title, sheet title |
| Title 3 | 20/25 | 400 | 600 | 1.176 | 55/65 | Net in a row |
| Headline | 17/22 | 600 | 600 | 1 | 53/62 | Row title, button |
| Body | 17/22 | 400 | 600 | 1 | 53/62 | Text, form values |
| Callout | 16/21 | 400 | 600 | .941 | 51/60 | Question text helper |
| Subhead | 15/20 | 400 | 600 | .882 | 49/58 | Row second line, segment |
| Footnote | 13/18 | 400 | 600 | .765 | 44/52 | Date, axis title |
| Caption 1 | 12/16 | 400 | 600 | .706 | 43/51 | Axis values |
| Caption 2 | 11/13 | 400 | 600 | .647 | 40/48 | Tab labels only |

Body at each system setting: 14, 15, 16, **17**, 19, 21, 23, then AX 28, 33, 40, 47, 53.
Dominant numerals (net, timer) are outside the table: allowed at 48–128 px, weight 600–700, one per screen **[CORPUS]**.

### 2.2 Tracking, SF Pro **[HIG typography]**

| px | 11 | 12 | 13 | 15 | 16 | 17 | 20 | 22 | 24 | 28 | 34 | 40 | 48 | 60 | 80+ |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1/1000 em | +6 | 0 | -6 | -16 | -20 | -26 | -23 | -12 | +3 | +14 | +12 | +10 | +8 | +4 | 0 |

SF Pro Rounded: 11 +52, 13 +40, 17 +22, 22 +16, 28 +13, 34 +12, 48 +8, 60 +4, 80+ 0.
The system applies this by itself. So write **no `letter-spacing`** on system-font text. Negative tracking on big numerals is not SF.

### 2.3 Rules

| ID | Rule | Source | CORPUS |
|---|---|---|---|
| T1 | Default 17, minimum 11 | typography: "Follow the recommended default and minimum text sizes for each platform" | Automated check: rendered size (after SVG scale) ≥ 11. 11 only for tab labels, 13 for data |
| T2 | Weights 400, 500, 600, 700 only | typography: "avoid Ultralight, Thin, and Light font weights" | No 100–300 |
| T3 | System font, not embedded | typography: "don’t embed system fonts in your app or game" | `font-family:-apple-system,BlinkMacSystemFont,system-ui,sans-serif`. `ui-rounded` and `ui-serif` exist in WebKit **[WEB]**; use one family |
| T4 | Enlarges to 200% or more | accessibility: "give people the option to enlarge text by at least 200 percent" | See 2.4. Never `user-scalable=no` or `maximum-scale` |
| T5 | Three or more lines never get tight leading | typography: "If you need to display three or more lines of text, avoid tight leading" | Question and note text: line-height 1.35–1.5 |
| T6 | Stack when text is large | typography: "Reduce the number of columns when the font size increases" | Columns in rem/em: `grid-template-columns:repeat(auto-fit,minmax(18rem,1fr))`; value drops under label |
| T7 | Do not truncate | typography: "Keep text truncation to a minimum as font size increases." | Topic names wrap to 2 lines. Ellipsis only where a tap opens the full text |
| T8 | Chrome need not grow | typography: "they don’t expect the tab titles to increase in size" | Tab labels fixed 11 px. Map labels grow with zoom instead |
| T9 | Icons grow with text | typography: "Increase the size of meaningful interface icons as font size increases." | Inline icon = `1.2em` |
| T10 | One typeface | typography: "Minimize the number of typefaces you use" | Notebook questions included: no Times in formulas |
| T11 | Hierarchy by size, weight, colour | typography: "Adjust font weight, size, and color as needed to emphasize important information" | Per screen: one numeral, one title, body, one secondary. Max 5 sizes visible |

### 2.4 Dynamic Type on the web **[WEB, test on device]**

Safari on iOS maps `font:-apple-system-*` keywords to the user's text size. Declare a rem fallback first.

```css
:root{font:400 17px/1.294 -apple-system,BlinkMacSystemFont,system-ui,sans-serif}
@supports (font:-apple-system-body) and (-webkit-touch-callout:none){:root{font:-apple-system-body}} /* iOS and iPadOS only */
:root{font-family:-apple-system,BlinkMacSystemFont,system-ui,sans-serif;-webkit-text-size-adjust:100%}
.large{font-size:min(2rem,60px);line-height:1.206;font-weight:700}
.t1{font-size:min(1.647rem,58px);line-height:1.214;font-weight:700}
.t2{font-size:min(1.294rem,56px);line-height:1.273;font-weight:700}
.t3{font-size:min(1.176rem,55px);line-height:1.25;font-weight:600}
.head{font-size:1rem;line-height:1.294;font-weight:600}
.sub{font-size:max(.882rem,12px);line-height:1.333}
.foot{font-size:max(.765rem,12px);line-height:1.385}
.cap{font-size:max(.706rem,11px);line-height:1.333}
.tab{font-size:11px;line-height:13px;font-weight:500}
.num{font-variant-numeric:tabular-nums}
```

If the home-screen app does not follow the setting, add `Yazı boyutu` (100, 125, 150, 200%) in Ayarlar that sets `:root` size. HIG accepts either: accessibility: "either through custom UI, or by adopting Dynamic Type".

## 3. Colour

### 3.1 System colours, dark, sRGB **[HIG color]** and contrast (computed, WCAG)

| Colour | Dark | Increased contrast | on #000 | on #1C1C1E | on #2C2C2E | white text on it |
|---|---|---|---|---|---|---|
| red | #FF4245 | #FF6165 | 6.1 | 5.0 | 4.1 | 3.4 |
| orange | #FF9230 | #FFA056 | 9.4 | 7.6 | 6.2 | 2.2 |
| yellow | #FFD600 | #FEDF43 | 14.9 | 12.1 | 9.9 | 1.4 |
| green | #30D158 | #4AD968 | 10.4 | 8.4 | 6.9 | 2.0 |
| mint | #00DAC3 | #54DFCB | 11.8 | 9.6 | 7.8 | 1.8 |
| teal | #00D2E0 | #3BDDEC | 11.3 | 9.2 | 7.5 | 1.9 |
| cyan | #3CD3FE | #6DD9FF | 11.9 | 9.7 | 7.9 | 1.8 |
| blue | #0091FF | #5CB8FF | 6.5 | 5.3 | 4.3 | 3.2 |
| indigo | #6D7CFF | #A7AAFF | 6.0 | 4.8 | 4.0 | 3.5 |
| purple | #DB34F2 | #EA8DFF | 5.8 | 4.7 | 3.8 | 3.6 |
| pink | #FF375F | #FF8AC4 | 6.0 | 4.8 | 4.0 | 3.5 |
| brown | #B78A66 | #DBA679 | 6.8 | 5.5 | 4.5 | 3.1 |

Greys, dark / increased contrast: gray #8E8E93/#AEAEB2, gray2 #636366/#7C7C80, gray3 #48484A/#545456, gray4 #3A3A3C/#444446, gray5 #2C2C2E/#363638, gray6 #1C1C1E/#242426.
Read-off: blue, purple, pink, red and indigo fail 4.5:1 as small text on #2C2C2E. On raised surfaces write the subject name in white and put the colour in a swatch.

### 3.2 Tokens **[CORPUS, built on 3.1]**

```css
:root{color-scheme:dark;
--bg:#000;--el1:#1C1C1E;--el2:#2C2C2E;--el3:#3A3A3C;         /* base, elevated, control on elevated */
--tx:#fff;--tx2:#AEAEB2;--tx3:#8E8E93;--sep:#38383A;         /* 21, 9.5, 6.4 on #000; tx3 only on bg and el1 */
--mat:#0091FF;--geo:#DB34F2;--fiz:#FF375F;--kim:#FF9230;--biy:#30D158;--tur:#FFD600;--sos:#B78A66}
@media (prefers-contrast:more){:root{--tx2:#D1D1D6;--tx3:#AEAEB2;--sep:#8E8E93;--el1:#242426;--el2:#363638;
--mat:#5CB8FF;--geo:#EA8DFF;--fiz:#FF8AC4;--kim:#FFA056;--biy:#4AD968;--tur:#FEDF43;--sos:#DBA679}}
```

Wider colour is optional (color: "use the Display P3 color profile"): `@media (color-gamut:p3)` with `color(display-p3 …)` and the sRGB value as fallback. Pick those on the iPad, not from a screenshot.

### 3.3 Rules

| ID | Rule | Source | CORPUS |
|---|---|---|---|
| C1 | One colour, one meaning | color: "Avoid using the same color to mean different things." | Subject hues never mark right/wrong, up/down, delete, link or selection |
| C2 | Never colour alone | color: "Avoid relying solely on color to differentiate between objects" | Hex map: region name plus count. Charts: direct labels. Right/wrong/blank: filled, outline, dot |
| C3 | Interactive colour is not text colour | color: "using the same or similar color to stylize noninteractive text is confusing" | Accent is white. White-filled = primary. Coloured subject labels are not tappable-looking |
| C4 | One tinted control | color: "Refrain from adding color to the background of multiple controls." | One filled button per screen. The rest use `--el1` or no fill |
| C5 | Tint background, not label | color: "apply color to the background rather than to symbols or text" | `Başla`: fill + black label |
| C6 | Neutral chrome over colour | color: "prefer a monochromatic appearance for toolbars and tab bars" | Rail, bar, segmented control: white and grey only |
| C7 | Keep like colours apart | color: "avoiding overlap of similar colors in the content layer and controls when possible" | Zoom buttons over the map: dark glass with white glyph |
| C8 | Semantic tokens | color: "Avoid redefining the semantic meanings of dynamic system colors." | Never `--sep` as text, never `--tx2` as a fill |
| C9 | Increased contrast variant | color: "an increased contrast option for each variant" | 3.2 media query |
| C10 | Two or more levels of ground | color: "Secondary for grouping content or elements within the overall view" | `--bg` view, `--el1` group, `--el2` inside group |
| C11 | Test dark room and daylight | color: "In dark environments, colors appear bright and saturated." | Full-screen saturated timer needs a dim state; start dim after 21.00 **[CORPUS]** |
| C12 | Colour in large marks | color (visionOS section, still sound here): "Color in lightweight text or small areas can make them harder to see" | No 1–2 px coloured stripes as data |
| C13 | Contrast floor | accessibility table: up to 17 pt 4.5:1; 18 pt 3:1; bold 3:1 | dark-mode: "strive for a contrast ratio of 7:1, especially in small text" |
| C14 | Colour-blind pairs | accessibility: "particular difficulty with pairings such as red-green and blue-orange" | Fizik/Biyoloji and Matematik/Kimya are exactly these pairs. Names and gaps between regions are required |

Success and danger: `✓` and `✕` glyphs with words, in white. Red is only for delete inside a confirm, always with the word `Sil` (Fizik #FF375F is too close to red to carry meaning alone).

## 4. Dark

| ID | Rule | Source | CORPUS |
|---|---|---|---|
| D1 | Dark-only is allowed but rare | dark-mode: "In rare cases, consider using only a dark appearance in the interface." | The user chose it. Long evening sessions and the map justify it |
| D2 | No theme setting | dark-mode: "Avoid offering an app-specific appearance setting." | No skins. The timer's dim state is not a theme |
| D3 | Nearer is lighter | dark-mode: "the elevated colors are brighter, making foreground interfaces appear to advance" | Sheet `--el1`, controls in it `--el2`. No shadows on black; they are invisible |
| D4 | Soften white images | dark-mode: "slightly darkening the image to prevent the background from glowing" | Question photo: `filter:brightness(.9)`; full on zoom. Paper colour about #E9E9EC, not #FFF |
| D5 | Both settings together | dark-mode: "Increase Contrast and Reduce Transparency turned on (both separately and together)" | Test all four combinations |

## 5. Layout

| ID | Rule | Source | CORPUS |
|---|---|---|---|
| L1 | Size, not device | layout: "Determine layout based on size classes, not device type or orientation." | No UA checks. Width and height queries only |
| L2 | All functions at every size | layout: "Don’t change your app’s functionality based on the space it occupies." | A pane may become a sheet, never vanish |
| L3 | Bar to sidebar when wide | layout: "Consider taking advantage of larger spaces to switch from a Tab bars to a Sidebars" | Bar in compact width, rail in regular width or compact height |
| L4 | Important content top and leading | layout: "place the most important items near the top and leading side" | Now card first; map second |
| L5 | Align, group, indent | layout: "they perceive indented items as subordinate to the item they follow" | One left edge per pane. Numbers right-aligned, tabular |
| L6 | Group by space first | layout: "use negative space, container shapes, or separator lines" | Pick one per group. Not a card plus hairline plus gap |
| L7 | Reveal in steps | layout: "Use progressive disclosure to make layouts cleaner" | `Hata tipi`, tables, notes sit under `Ayrıntı` |
| L8 | Controls look different from content | layout: "Instead of applying a solid or semi-opaque background color beneath controls, use a scroll edge effect" | Section 6 |
| L9 | Background runs under chrome | layout: "be sure to extend it underneath sidebars, toolbars, and tab bars" | Fetih SVG is full-bleed; HUD floats |
| L10 | Safe areas | layout: "Respecting the safe area is essential" | `viewport-fit=cover` + `env(safe-area-inset-*)` on all four sides, landscape left/right too |
| L11 | Readable width | layout: "restrict the width of text for optimal readability" | Text `max-width:65ch` **[CORPUS]**; screen `max-width` 1160 |
| L12 | Smallest and largest first | layout: "testing versions of your experience that use the largest and the smallest layouts" | CI shots: 320×820, 844×390, 1366×1024, each at 100% and 200% text |

HIG layout prints no margins for iOS or iPadOS. **[CORPUS]**: margin 16 compact, 24 regular, 32 at ≥1180; 8-px grid; row ≥ 56; section gap 32.

Size classes for CSS **[CORPUS]**:

```css
/* compact width: bottom bar */            @media (max-width:699px) and (min-height:500px){}
/* regular width: leading rail */          @media (min-width:700px) and (min-height:500px){}
/* compact height: rail, compressed */     @media (max-height:499px){}
/* two panes */                            @media (min-width:1000px) and (min-height:500px){}
```

Compact height rail: six 44-px items = 264 px plus `+` 44 = 308 of 390. Icons only, labels as `aria-label`; if they still do not fit, the rail scrolls.

### iPad
designing-for-ipados: "minimizing modal interfaces and full-screen transitions". In two-pane widths a topic, exam or hex opens in the side pane, not a dialog. Sheets only for a short task with a save.
designing-for-ipados: "people are typically within about 3 feet of the device". Default to 17 px body on iPad; do not fill space with 11 px data.
designing-for-ipados: "a physical keyboard or trackpad, or Apple Pencil". `:hover` under `@media (hover:hover)`, arrow keys, Return, Esc; Pencil draws in Defter while a finger scrolls.
Window controls on iPad are a reserved region (named on the Duo page). Keep the top 60×32 px corner free of controls **[CORPUS]**, check on device.

### iPhone
designing-for-ios: "limiting the number of onscreen controls". Fetih on iPhone: fit button plus filter only; zoom by pinch or double tap with a visible `+`/`−` on selection.
designing-for-ios: "easier and more comfortable for people to reach a control when it’s located in the middle or bottom area". Primary action in the lower half; `+` near the bar.
designing-for-ios: "let people swipe to navigate back or initiate actions in a list row". Real history entries give edge-swipe back **[WEB]**; row swipe always has a button twin.

### iPhone Duo
| ID | Rule | Source | CORPUS |
|---|---|---|---|
| F1 | Resize, no new design | designing-for-iphone-duo: "Avoid fixed widths and display-specific dependencies." | Same breakpoints. No Duo code |
| F2 | Outer display is wide and short: controls at the side | designing-for-iphone-duo: "moves controls to the side to preserve vertical space for content" | Compact-height rail covers it |
| F3 | Inner portrait keeps bars | designing-for-iphone-duo: "The exception is the inner display in portrait" | Regular width with tall height may keep rail or bar; keep tab order equal |
| F4 | Order on the vertical bar | designing-for-iphone-duo: "Reserve the top of the vertical axis for primary navigation controls, like Back or Close" | Rail: Geri, then tabs, then `+` |
| F5 | Even columns | designing-for-iphone-duo: "prefer an even number of columns so content divides cleanly" | Card grids 2 or 4, not 3 |
| F6 | Small moves on fold | designing-for-iphone-duo: "Move only what’s necessary to keep elements visible and easy to tap." | On resize keep scroll, selection, timer, open pane |
| F7 | Title and symbol both | designing-for-iphone-duo: "Provide both a title and a symbol for each toolbar item" | Icon buttons carry `aria-label` + `title` |
| F8 | Ellipsis means overflow only | designing-for-iphone-duo: "Reserve the ellipsis symbol for overflow" | No `…` for anything else |

A web app gets no fold or reserved-region API that we can rely on **[WEB]**. Even columns and no control in the exact centre are the closest honest answer.

## 6. Materials (Liquid Glass on the web)

| ID | Rule | Source | CORPUS |
|---|---|---|---|
| M1 | Glass only for controls and navigation | materials: "Don’t use Liquid Glass in the content layer." | Tab bar, rail over the map, floating map controls, toast. Never cards, rows, charts |
| M2 | Few | materials: "Limit these effects to the most important functional elements in your app." | At most 3 blurred elements on screen |
| M3 | Regular for text, clear only over rich pictures | materials: "Only use clear Liquid Glass for components that appear over visually rich backgrounds." | Regular everywhere. Clear is not used |
| M4 | Dim bright content behind clear | materials: "consider adding a dark dimming layer of 35% opacity" | Pencil tools over a white question: `#0009` or darker, not clear |
| M5 | Thicker for fine text | materials: "Thicker materials, which are more opaque, can provide better contrast for text" | Sheets are solid `--el1`, not glass |

The refraction, lensing and touch response of real Liquid Glass are not available to a web page. Closest faithful form:

```css
.glass{background:rgb(28 28 30/.72);-webkit-backdrop-filter:blur(24px) saturate(1.8);backdrop-filter:blur(24px) saturate(1.8);
 box-shadow:inset 0 0 0 .5px rgb(255 255 255/.14)}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.glass{background:#1C1C1E}}
@media (prefers-reduced-transparency:reduce),(prefers-contrast:more){.glass{background:#1C1C1E;backdrop-filter:none;-webkit-backdrop-filter:none}}
.edge{mask-image:linear-gradient(#0000,#000 24px,#000 calc(100% - 24px),#0000)} /* scroll edge effect */
```
As far as I know Safari does not report `prefers-reduced-transparency`, so .72 must already be readable by itself. Do not fake a glossy highlight or bevel.

## 7. Motion

HIG prints no durations on this page. Numbers here are **[CORPUS]**: tap 100–120 ms, state 150–200, sheet 280–320, conquest 600 max. One easing: `cubic-bezier(.2,.8,.2,1)`.

| ID | Rule | Source | CORPUS |
|---|---|---|---|
| A1 | Purpose or nothing | motion: "Don’t add motion for the sake of adding motion." | No entrance animation on tab change, no count-up numbers |
| A2 | Frequent actions stay still | motion: "generally avoid adding motion to UI interactions that occur frequently" | Steppers, chips, ticks, tab taps: colour change only |
| A3 | Short feedback | motion: "Aim for brevity and precision in feedback animations." | Conquest: one hex fills, once |
| A4 | Never wait for it | motion: "don’t make people wait for an animation to complete before they can do anything" | Input live during every animation; second tap cancels |
| A5 | Exit the way it came | motion: "they don’t expect to dismiss the view by sliding it to the side" | Bottom sheet closes down; side pane closes to its side |
| A6 | Motion is not the message | motion: "avoid using it as the only way to communicate important information" | Conquest also changes the count and shows a word |
| A7 | Reduce Motion becomes fade | accessibility: "Replacing transitions in x-, y-, and z-axes with fades to avoid motion" | Not `animation:none` everywhere: swap transforms for 150 ms opacity. Map jumps, no fly-to |
| A8 | No blur animation | accessibility: "Avoiding animating into and out of blurs" | Never transition `backdrop-filter` |
| A9 | Haptic pairing | accessibility: "Use haptics in addition to audio cues." | iOS Safari has no dependable vibration API **[WEB]**. Sound (off by default) is always paired with a visible change |

## 8. Controls, access, time

| ID | Rule | Source | CORPUS |
|---|---|---|---|
| X1 | 44×44 default, 28×28 floor | accessibility table, iOS, iPadOS | 44 for all. Hex under 28 px at fit zoom: first tap picks the region and zooms, plus list view |
| X2 | Spacing | accessibility: "about 12 points of padding around elements that include a bezel" ; "about 24 points of padding works well around the element’s visible edges" | `gap:12px` filled, `gap:24px` bare glyphs |
| X3 | Simple gestures | accessibility: "avoid custom multifinger and multihand gestures" | Tap, drag, pinch only |
| X4 | Gesture twin | accessibility: "if you use a swipe gesture to dismiss a view, also make a button available" | Sheet has `Kapat`; reorder has up/down; pinch has `+ −` |
| X5 | No vanishing controls | accessibility: "Prefer dismissing views with an explicit action." | Toast may leave after 6 s, but undo stays: `Geri al` on the row or in `Son işlemler`. Toast pauses while focused |
| X6 | Names for assistive tech | accessibility: "label interface elements appropriately" | Real `button`, `nav`, `h1`, `dialog`. Visible label = accessible name |
| X7 | Keyboard alone | accessibility: "Let people use the keyboard alone to navigate and interact with your app." | `:focus-visible` 3 px white, 2 px offset; roving focus on the map |
| X8 | Charts and map described | accessibility: "Describe your app’s interface and content for VoiceOver." | `role="img"` + one-sentence `aria-label`; full list beside it. Canvas map needs a DOM list |
| X9 | Nothing by sound alone | accessibility: "Augment audio cues with visual cues." | Timer end: sound + full-screen state |

## 9. Icons, symbols, images, app icon

| ID | Rule | Source | CORPUS |
|---|---|---|---|
| I1 | One icon family | icons: "need to use a consistent size, level of detail, stroke thickness (or weight), and perspective" | 24-px grid, one stroke (1.8–2), round caps, inline SVG |
| I2 | Match text weight | icons: "match the weights of interface icons and adjacent text" | 600 label = 2.2 stroke; 400–500 = 1.8 |
| I3 | Familiar metaphors | icons: "familiar visual metaphors that are directly related to the actions they initiate" | Bugün sun or list, Denemeler chart, Fetih hexes, Ajanda calendar, Defter book. A cup or half circle is not known |
| I4 | Standard actions | icons, Standard icons table | plus add, xmark close, checkmark done, trash delete, uturn-left undo, pencil edit, square+pencil compose, square+arrow-up share, ellipsis more, magnifier search, three shrinking lines filter |
| I5 | Fill for selected tab | sf-symbols: "making it a good choice for iOS tab bars and swipe actions" | Outline idle, filled selected. Toolbars and lists: outline |
| I6 | Optical centring | icons: "slightly adjust the position of the icon until it’s optically centered" | Play triangle shifts 1–2 px right |
| I7 | Symbol states | sf-symbols: "use the fill variant to indicate selection" | Slash = off, fill = on |
| I8 | Vector | icons: "use a vector format like PDF or SVG" | Raster only for photos and app icon. Photos ≥ 2× on iPad, 3× on iPhone |
| I9 | Colour profile | images: "Include a color profile with each image." | Export icon sRGB; keep uploaded photo profile |
| I10 | App icon | app-icons: "Find a concept or element that captures the essence of your app" | Two or three filled overlapping hexes, subject colours, one plain background. No text, no UI copy, no SF Symbol |
| I11 | Unmasked square | app-icons: "provide square layers so the system can apply rounded corners" | Full-bleed opaque PNG, no own corners, shadow, gloss |
| I12 | Dark home screen | app-icons: "Color backgrounds generally offer the greatest contrast in dark icons." | Deep blue or purple ground, not #000 |

SF Symbols cannot be called from CSS and its licence limits reuse **[WEB]**. Draw own SVGs in the same spirit.
Web icon: `<link rel="apple-touch-icon" sizes="180x180" href="icon-180.png">` plus manifest 192, 512, maskable, and a 1024 master. A web app cannot supply the dark, clear and tinted variants or Icon Composer layers; the system derives them, so keep shapes large and simple (app-icons: "applies Liquid Glass effects to foreground layers that feature large, simple shapes").

## 10. Branding

- branding: "Resist the temptation to display your logo throughout your app or game". No CORPUS mark in the rail. That space can show days left.
- branding: "Avoid using a launch screen as a branding opportunity." Startup image plain #000.
- branding: "Minimize its use on controls and instead use it intentionally for primary actions or status indicators". The brand is the subject palette, in content.
- branding: "ensure that details like sizing, placement, and behavior continue to preserve a familiar experience". Custom look is fine, custom behaviour is not.

## 11. Writing (Turkish)

| ID | Rule | Source | CORPUS |
|---|---|---|---|
| W1 | Verb on buttons | writing: "it’s almost always best to use a verb" | `Başla`, `Kaydet`, `Bitir`, `Ertele`. Not `Sonra`, `Bitti`, `Gir` |
| W2 | One word per idea | writing: "Create a list of common terms, and reference that list" | altıgen, fethet, tekrar, net, kayıp. Not altıgen/yer/test/alındı/açık for one thing |
| W3 | Shortest wording | writing: "If you can use fewer words, do so." | Fits the user's wish for short text |
| W4 | Few possessives | writing: "Use possessive pronouns sparingly." | `Son net`, not `Son netin` |
| W5 | No "we" | writing: "Avoid using we altogether" | `Kaydedilemedi. Tekrar dene.` |
| W6 | Error: cause and fix, beside the field | writing: "display it as close to the problem as possible, avoid blame" | `Yanlış ve boş toplamı 40’ı geçemez.` under the row |
| W7 | Empty screen gives the next step | writing: "give them a button or link to do so if possible" | `Tekrar yok.` + `Soru ekle` |
| W8 | One case style | writing: "Choose a style for each UI element type and use it consistently" | Sentence case everywhere, map labels too |
| W9 | Hints in fields | writing: "use hint or placeholder text so people know how to format the information" | Visible label plus `Örn. Kuzey 3` |
| W10 | Setting says what on does | writing: "Describe what it does when turned on" | `Mola süresi bitince ses çalar.` |
| W11 | Define codes | inclusion: "Avoid using specialized or technical terms without defining them." | K/Y/İ/O/Z never without the word. `Y` must not mean both yanlış and yöntem |
| W12 | Plain, no jokes | inclusion: "Consider carefully before including humor." | No idle slogans, no streak shaming |
| W13 | Touch words | writing: "Make sure you describe gestures correctly on each device" | `Dokun`, never `tıkla` |

Numbers: Turkish comma, always two decimals for net (`80,00`), `aria-label` with units.

## 12. Privacy

- privacy: "Request permission only when your app clearly needs access to the data or resource." Camera/photos only from `Fotoğraf ekle` via `<input type="file" accept="image/*">`; notifications only when a reminder is switched on.
- privacy: "Avoid requesting permission at launch". Zero prompts at first open.
- Purpose text sits beside the button, active and specific: `Tekrar günü gelince haber verir.` Pre-prompt has one button, `Devam` (privacy: "Include only one button and make it clear that it opens the system alert.").
- privacy: "Process data on the device where possible." Parsing, statistics and image downscale run locally.
- privacy: "Never store passwords or other secure content in plain-text files." The web has no Keychain. Store only the session token; no password and no service key in code or `localStorage`.
- Ayarlar states where data lives and offers export (design-principles: "be clear about what you collect and how you use it").

## 13. Prototype audit

Method: all shots viewed; the three HTML files run in Chromium at 820×1180, 1180×820, 390×844, 844×390 plus 320, 375, 590, 694 wide. Sizes, text contrast, targets, gaps read from the DOM. SVG and canvas text contrast judged by eye and by palette. Chromium used a fallback font, not SF, so wrapping may differ on the iPad. The prototypes may still be changing.

### All three
| Finding | Rule |
|---|---|
| Fixed-px type, no `-apple-system-body`, no rem, no text-size setting. Biggest gap | T4 |
| No `prefers-contrast`, no reduced-transparency handling | C9, D5 |
| Negative tracking on titles and numerals (-.02 to -.07em); SF table is +12 at 34 and 0 at 80 | 2.2 |
| No `apple-touch-icon`, no manifest | I10 |
| Opaque nav with a hairline, no material and no edge effect. Quiet, but content just gets cut | L8, M1 |
| Undo only in a toast that leaves after 6–7 s; kokpit also drops the undo data | X5 |
| Filled neighbours 6–10 px apart (chips 6, week arrows 6, button rows 10) | X2 |
| Six tabs at 390 px: labels squeezed | L7 |
| Fit-zoom hexes on iPhone about 23–28 px wide | X1 |

### odak
| Bad | Rule |
|---|---|
| Ruler digits on Bugün 2.82:1; the upper half of the card is empty | C13, P7 |
| Tab labels 10.5 px on iPhone | T1 |
| Topic opens a centred dialog on landscape iPad where a pane fits | iPad |
| Cup and half-circle tab icons say nothing | I3 |
| At 844×390 `Başla` is cut and Fetih names run under the filter | L12 |
| Net shown as 80 beside 88,75; `Son netin` | W4, numbers |
| Good | |
| One unmistakable action; subject fill with black text (6.5:1) | C4, C5 |
| Timer has a dim state and keeps the screen awake | C11 |
| Question paper softened to #E9E9EC | D4 |
| Fetih regions separated, each with name and count | C2, C14 |
| Filled selected tab; no 11 px text on iPad outside the map | I5, T1 |

### kokpit
| Bad | Rule |
|---|---|
| About 126 strings at 11 px across the iPad screens; tab labels 10.5 px on iPhone | T1, iPad |
| `--ink3` on raised surfaces 4.24:1 at 13 px | C13 |
| 1–2 px coloured stripes need a written key ("Yukarı doğru, aşağı yanlış, nokta boş") | C12, P7 |
| At 844×390 the rail is 525 px tall: Defter and `+` cannot be reached | L2 |
| Letter codes K Y İ O Z alone on tiles; Y also means yanlış elsewhere | W11 |
| White names over yellow, green and orange hexes | C13 |
| Toast covers map controls | X5 |
| Good | |
| Landscape panes: list, detail, inspector without modals. Best iPad use | iPad |
| Exam chart with last value labelled; delta has arrow plus number | C2 |
| Neutral accent, colour only for subjects | C1, C6 |
| Topic status by glyph shape and word | C2 |
| Undo on codes, day, strokes; coalesced pencil input | P3 |

### sefer
| Bad | Rule |
|---|---|
| White names on filled hexes: yellow 1.4:1, green 2.0, orange 2.1; saved only by a shadow | C13 |
| Map fills the top of Bugün and Konular and half of 5 landscape screens, cut at the edge; contour lines carry no data | P7, P8 |
| Logo in the rail | branding |
| Pure white question, 21:1 glow; soft mode is opt-in | D4 |
| Names in caps on the map, sentence case in lists; serif question text | W8, T10 |
| At 844×390 names pile up and `+` touches Defter | L12 |
| Canvas map needs a DOM equivalent | X8 |
| Four social subjects in pale greys, not vivid, hard to tell apart | user wish, C14 |
| Good | |
| Smallest text is 11 px, on tab labels only | T1 |
| Conquered = filled, open = outlined; same hex in lists, plan, reviews | C2, P4 |
| Repeat ladder 1, 3, 7, 21 gün is readable at once | P5 |
| Familiar tab icons with filled selected state; side insets handled | I3, L10 |
| Change is said in words: `+0,25 öncekine göre` | C2 |

### Take from each
odak: Bugün card, timer with dim state, separated map regions. kokpit: landscape panes, exam chart, status glyphs. sefer: hex as the one unit, outline for open, repeat ladder, tab icons.
Hex states: open = 25% subject fill + 1.5 px outline at 60% (25% alone is only 1.3–1.8:1 on black), conquered = full fill, selected = 3 px white ring, code or name inside in black on full fill and white on 25% fill.

## 14. Automated checks

1. Text nodes: rendered size ≥ 11; contrast ≥ 4.5 (≥ 3 for 18 px+ or bold), at every size and both contrast modes.
2. Controls ≥ 44×44; same-row filled neighbours ≥ 12 apart; every control has a name.
3. No horizontal overflow, no control outside the viewport or an own scroller: 320×820, 390×844, 844×390, 590×820, 820×1180, 1180×820, 1366×1024, each at root 17 and 34 px.
4. `grep`: `letter-spacing`, `user-scalable`, `maximum-scale`, `#fff` on a subject fill, font px in CSS → none.
5. On the device, by hand: text size setting, Increase Contrast, Reduce Motion, VoiceOver through Bugün and Fetih, Pencil with resting palm, icon in dark and tinted home screens, window resize.
