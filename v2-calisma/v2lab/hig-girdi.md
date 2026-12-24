# HIG input rules for CORPUS (buttons, controls, entry, gestures, Pencil, focus, menus, undo, VoiceOver)

Source: 24 HIG pages in `../hig-ham/`, read in full. Quotes are exact. Column "CORPUS" is our application, not Apple's words.
`[web]` = no native component available to a web app; closest solution given. `[test]` = browser behaviour stated from general knowledge, check on a real iPad before relying on it.
UI copy is Turkish, everything else English.

## 0. Every exact number these pages contain

| Value | What | Page |
|---|---|---|
| **44 x 44 pt** | minimum hit region of any button (60 x 60 only visionOS) | buttons |
| **1 to 2** | prominent buttons per view | buttons |
| **12 pt** | padding around an element that has a bezel (filled/outlined shape) | pointing-devices |
| **24 pt** | padding around an element without a bezel (bare icon or text) | pointing-devices |
| **5 to 7** wide, **5** iPhone | maximum segments | segmented-controls |
| **3** | minimum items that justify a pull-down menu | pull-down-buttons |
| **about 5** | maximum submenu items; submenus **1** level deep | menus, context-menus |
| **about 3** | maximum separator groups in a context menu | context-menus |
| **about 5** | maximum radio options; more = pop-up button | toggles |
| **3 or 4** | icon items in the top row of a menu (3 = icon + label, 4 = icon only) | menus |
| **about 3 pt** | drag distance after which the drag image must appear | drag-and-drop |
| **divides 60** | allowed minute step in a time picker (5, 10, 15...) | pickers |
| **23 h 59 min** | countdown picker maximum | pickers |
| **3 fingers** | system undo/redo/copy/paste gestures; **4** = app switch. Never take them | gestures |

1 pt = 1 CSS px in a home-screen web app at normal zoom.
These pages contain **no** contrast ratio, type table, tracking or animation time. Those come from accessibility, typography, color and motion. Times below marked "ours" are our choice.
Page `controls` is only about Control Center, Lock Screen and the Action button. A web app cannot offer any of it. Nothing to apply.

## 1. Buttons

| # | Rule | Page, quote | CORPUS |
|---|---|---|---|
| B1 | Hit region at least 44 x 44 | buttons: "a button needs a hit region of at least 44x44 pt" | `button,a,[role=button],input,select{min-width:44px;min-height:44px}`. If the drawing is smaller, grow the target with padding or `::after{position:absolute;inset:-8px}`, not the drawing. |
| B2 | Space around buttons | buttons: "enough space around a button so that people can visually distinguish it" ; pointing-devices: "add about 12 points of padding around elements that include a bezel" | Separate filled buttons: `gap:12px`. Bare icons: 24 px between visible glyph edges. Segments, chips in one track and bar buttons touch each other instead (P4). |
| B3 | Press state on every custom button | buttons: "Always include a press state for a custom button." | One global rule, no exceptions: `button:active,a:active,[role=button]:active{...}`. Rows: background to surface 3. Filled buttons: darker fill + `scale(.97)`. Hex: brighter fill. Add `document.addEventListener("touchstart",()=>{},{passive:true})` so `:active` fires on iOS `[test]`. |
| B4 | One or two prominent buttons per view | buttons: "Keep the number of prominent buttons to one or two per view." | One filled primary per screen: Bugün `Başla`, Defter `Doğru çözdüm`, sheet `Kaydet`. A permanent white `+` counts as one: make `+` a normal grey button. |
| B5 | Prominence by style, not size | buttons: "Use style — not size — to visually distinguish the preferred choice" | Buttons in one set have equal height and, side by side, equal width (`flex:1 1 0`). Primary = fill. |
| B6 | Primary = most likely action, answers Return | buttons: "When a primary button responds to the Return key" | Sheets are `<form method="dialog">` with one `type=submit`. Everything else `type=button`. |
| B7 | Destructive is never primary | buttons: "Don’t assign the primary role to a button that performs a destructive action" | `Sil`, `Temizle`, `Dersi at`: plain style, red text, never filled, never the submit button. Red text is only for destruction, so the Fizik red must be a different hue or never appear as button text. |
| B8 | Coloured content: monochrome labels | buttons: "prefer using the default monochromatic appearance of button labels" | Button labels are white or black. Subject colour is a dot, bar or hex next to the label. No tinted text on a dark tint of the same hue. |
| B9 | Label says the action | buttons: "consider starting the label with a verb" | `Başla`, `Duraklat`, `Kaydet`, `Deftere taşı`. Unclear alone: `Sonra`, `Bitti` as an action (use `Bitir`, `Sona al`). |
| B10 | Familiar icon for familiar action | buttons: "Try to associate familiar actions with familiar icons." | Own inline SVGs drawn after the usual shapes: plus, share box, trash, pencil, magnifier, gear, ellipsis, curved undo arrows. SF Symbols files may not ship in a web app. No common icon = use text. |
| B11 | Slow action: indicator inside the button | buttons: "Configure a button to display an activity indicator" | `Kaydet` becomes spinner + `Kaydediliyor...`, width locked, `aria-busy=true`. Only when the save really takes time; local saves are instant. |
| B12 | Icon-only buttons get a name | (V1) | `aria-label` always; `title` for pointer tooltip. |

## 2. Toggles, segments, choices

| # | Rule | Page, quote | CORPUS |
|---|---|---|---|
| T1 | Switch only inside a list row | toggles: "Use the switch toggle style only in a list row." | Only in Ayarlar rows. `<input type="checkbox" switch>` gives the real iOS switch in Safari 17.4+ `[test]`; elsewhere it falls back to a checkbox we style as a 51 x 31 track. |
| T2 | Outside a list, a button that changes background | toggles: "Outside of a list, use a button that behaves like a toggle, not a switch." | Pen, eraser, dark paper, filter: icon button + `aria-pressed`, filled when on. The label does not change. |
| T3 | State visible without colour | toggles: "Avoid relying solely on different colors to communicate state" | Done lesson: check mark, not just brighter fill. Conquered hex: filled + check or raised edge; open hex: outline only. Planned vs done bars: outline or hatch vs solid. Test every screen in greyscale. |
| T4 | Obvious difference | toggles: "Make sure the visual differences in a toggle’s state are obvious." | Selected segment: lighter thumb + white semibold text. Thumb vs track at least 1.8:1 (ours); 1.25:1 is too weak. |
| T5 | Up to about 5 exclusive options may be listed; more = pop-up | toggles: "If you need to present more than about five options" | Topic status (5) and error code (5): visible list or grid, `role=radiogroup`. Ders (10+), yayın, konu: pop-up or list. |
| S1 | Segments: related views, one control type | segmented-controls: "Keep control types consistent within a single segmented control." | `TYT / AYT / Branş`, `Hepsi / Genel / Branş`, `Soru / Süre`. Never put `+` or `Kopyala` in the same track. |
| S2 | Count limit | segmented-controls: "no more than about five segments on iPhone" | Ders filter never becomes a segmented control. |
| S3 | Equal width | segmented-controls: "When all segments have equal width, a segmented control feels balanced." | `display:grid;grid-auto-flow:column;grid-auto-columns:1fr`. Full width on iPhone. |
| S4 | Text or images, not both; nouns; no intro text | segmented-controls: "Prefer using either text or images — not a mix of both" | Text nouns only. |
| S5 | Not for switching app sections | segmented-controls: "use a Tab bars instead" | Main sections stay in the tab bar / sidebar. |
| S6 | Semantics | (V1) | `role=radiogroup` + `role=radio aria-checked`, arrows move, one tab stop. |

## 3. Pickers, steppers, sliders

| # | Rule | Page, quote | CORPUS |
|---|---|---|---|
| P-1 | Dates: system picker | pickers: "Use a compact date picker when space is constrained." | `<input type="date">` / `<input type="time">`: iOS opens its own compact calendar or wheels. Best native control the web has. Do not draw our own calendar. |
| P-2 | Coarser minutes | pickers: "Consider providing less granularity when specifying minutes" | Lesson length: chips 20, 30, 45, 60, 90 and a 5 min stepper. iOS may ignore `step` on time inputs `[test]`; round to 5 ourselves. |
| P-3 | Show picker in place | pickers: "Avoid switching views to show a picker." | Popover beside the field on iPad, sheet from the bottom on iPhone. |
| P-4 | Short list: menu. Very long list: list with index and search | pickers: "consider using a Lists and tables" | Topic choice (200+): his own most frequent topics first, then search. Not a wheel. |
| P-5 | Predictable order | pickers: "Use predictable and logically ordered values." | Dersler always in the ÖSYM order, everywhere the same. |
| ST1 | Value beside the stepper | steppers: "Make the value that a stepper affects obvious." | `−  12  +` with the unit in the row label. |
| ST2 | Large changes: field as well | steppers: "Consider pairing a stepper with a text field when large value changes are likely." | The number between − and + is always tappable and opens the pad. A stepper alone for Türkçe Y (0 to 40) is a violation. Holding the button repeats, faster after 1 s (ours). |
| SL1 | Direction | sliders: "minimum values on the leading side and maximum values on the trailing side" | The timer ruler runs left to right (or bottom to top). |
| SL2 | Pair with exact entry | sliders: "Consider supplementing a slider with a corresponding text field and stepper." | Dragging the timer ruler also has ±5 min buttons and Left/Right keys. `role=slider aria-valuenow aria-valuetext="28 dakika kaldı"`. |
| SL3 | Live feedback, tick marks | sliders: "Use tick marks to increase clarity and accuracy." | Ticks every 5 min, label every 10 or 15; the number follows the finger. |

## 4. Text entry and keyboards

| # | Rule | Page, quote | CORPUS |
|---|---|---|---|
| E1 | Do not ask what we know | entering-data: "Pre-gathering as much information as possible" | Date = today, minutes from the timer, D = soru − Y − B, next branş number, publisher from the last exams. |
| E2 | Choice before typing | entering-data: "When possible, offer choices instead of requiring text entry." | Chips for publisher and topic, digits for scores, text only for notes and the agenda. |
| E3 | Good defaults | entering-data: "prefill fields with reasonable default values" | Y and B start at 0. |
| E4 | Validate at once | entering-data: "Dynamically validate field values." | Y + B > soru: cell outlined + text `En çok 40` under it at that keystroke. No error toast after `Kaydet`. |
| E5 | Save is unavailable until the required data exists | entering-data: "make the button available only after people enter the data you require" | `Kaydet` has `disabled` until valid, with a line saying what is missing (`Konu seç`). |
| E6 | Placeholder plus a real label | text-fields: "it can also be useful to include a separate label describing the field" | `<label>` above every field; placeholder only as an example. |
| E7 | Width shows expected length | text-fields: "match the size of a text field to the quantity of anticipated text" | Score 72 px, name 280 px, note full width. |
| E8 | Clear button | text-fields: "Display a Clear button in the trailing end of a text field" | Own 44 px `x` in search and name fields, shown only when not empty. Search uses `type=search`. |
| E9 | Logical tab order | text-fields: "move focus in a logical sequence" | DOM order = visual order: Türkçe Y, Türkçe B, Tarih Y... No positive `tabindex`. |
| E10 | Right keyboard | virtual-keyboards: "Choose a keyboard that matches the type of content people are editing." | Digits `inputmode=numeric`, decimals `decimal`, search `type=search`, URL `url`. Turkish comma accepted. All fields `font-size:17px` (under 16 px iOS zooms the page). |
| E11 | Return key | virtual-keyboards: "Consider customizing the Return key type" | `enterkeyhint`: `next` between scores, `done` on the last, `search` in search. Return really does it. |
| E12 | Own pad must be worth it | virtual-keyboards: "Make sure your custom input view makes sense in the context of your app." | Exam entry only: iPad has no small number pad for `numeric` `[test]`, so an own 3 x 4 pad + `İleri`, `Full`. Field gets `inputmode=none` so both never show; a hardware keyboard still works. |
| E13 | Key sound | virtual-keyboards: "Play the standard keyboard sound while people type." | `[web]` impossible (no `playInputClick`, and we cannot read the user's sound setting). Stay silent, give a strong press state. |
| E14 | Keyboard never covers field or button | virtual-keyboards: "keep important parts of your interface visible while the virtual keyboard is onscreen" | `[web]` no layout guide. Use `visualViewport` (snippet A): the sheet footer with `Kaydet` rides above the keyboard. |
| E15 | Do not raise the keyboard unasked | focus-and-selection: "Avoid changing focus without people’s interaction." | `dialog.showModal()` focuses the first field. Put `autofocus` on the sheet title (`tabindex=-1`), except for sheets whose only job is typing (`Günü yaz`). |
| E16 | Paste and drop as input | entering-data: "let people provide data by dragging and dropping it or by pasting it" | Agenda accepts pasted days; Defter accepts pasted and dropped photos. |
| E17 | Useful text selectable | text-views: "Make useful text selectable." ; edit-menus: "let people copy content text, but not control labels" | `user-select:none` only on buttons, tabs, map and pen area. Notes, question text, agenda lines, report, error text: `user-select:text`. |
| E18 | Secure field, never prefilled | entering-data: "Never prepopulate a password field." | Sync sign-in only: `type=password autocomplete=current-password`. |

## 5. Gestures and drag

| # | Rule | Page, quote | CORPUS |
|---|---|---|---|
| G1 | Never the only way | gestures: "Give people more than one way to interact with your app." | Swipe-delete, long press, pinch and drag each have a visible button that does the same. |
| G2 | Standard meaning | gestures: "Avoid using a familiar gesture like tap or swipe to perform an action that’s unique to your app" | Tap = select/open, hold = menu, drag = move, pinch = zoom, double tap = zoom in / back out (map, photo). |
| G3 | Leave system gestures alone | gestures: "Avoid conflicting with gestures that access system UI." | No own edge swipes (left = back, bottom = Home). Nothing on 3 or 4 fingers. Keep drag handles 24 px away from edges. |
| G4 | Back is a button first | gestures: "people expect to find a Back button in a top toolbar" | Every detail view: `‹ Denemeler` top left, 44 px. Hash routing, so the system back works too. |
| G5 | Immediate response | gestures: "Handle gestures as responsively as possible." | Map follows the finger 1:1 in the same frame (`pointermove` + `requestAnimationFrame`, transform only). `touch-action:manipulation` on controls. |
| G6 | Say why it does not work | gestures: "Indicate when a gesture isn’t available." | Disabled = 40 % text **and** no fill, plus the reason near it. Map at its zoom limit: button disabled, slight rubber band. |
| G7 | Small targets | gestures: "Make tap targets bigger, not the controls themselves." | Hexes under 44 px on screen: first tap zooms to that topic, second selects. (This quote is macOS guidance; the 44 pt rule in B1 covers iOS.) |
| D1 | Drag image at once | drag-and-drop: "Display a drag image as soon as people drag a selection about three points." | Plan rows: own pointer drag from a 44 px handle, no long press, row lifts after 3 px, translucent copy (`opacity:.85`). |
| D2 | Alternative to drag | drag-and-drop: "Offer alternative ways to accomplish drag-and-drop actions." | Row menu: `Yukarı taşı`, `Aşağı taşı`, `Yarına al`. |
| D3 | Show where it lands | drag-and-drop: "Show people whether a destination can accept dragged content." | One insertion line at a time, gone when the finger leaves. |
| D4 | Failed drop is visible | drag-and-drop: "the item can move back from its current location to its source" | Row animates back. |
| D5 | Auto-scroll | drag-and-drop: "Scroll the contents of a destination when necessary." | Scroll when dragging within 60 px (ours) of the list edge. |
| D6 | Undo a drop | drag-and-drop: "Prefer letting people undo a drag-and-drop operation." | Reorder is one undo step. |
| D7 | Several files at once | drag-and-drop: "Support multi-item drag and drop when it makes sense." | Defter: `drop` event, `dataTransfer.files`, from Photos in Split View `[test]`. While over: whole page outlined, `Bırak, deftere ekle`. |

## 6. Apple Pencil and Scribble (Defter)

| # | Rule | Page, quote | CORPUS |
|---|---|---|---|
| AP1 | Ink at first touch, no mode | apple-pencil-and-scribble: "Let people make a mark the moment Apple Pencil touches the screen." | `pointerType==="pen"` always draws on the card. No pen button first. |
| AP2 | Pencil also presses every control | apple-pencil-and-scribble: "ensure that your app’s controls respond to Apple Pencil" | Use `click` for controls, never touch-only events. Palm filter applies to the canvas only. |
| AP3 | Finger scrolls, pen draws | apple-pencil-and-scribble: "Let people choose when to switch between Apple Pencil and finger input." | Finger on the card scrolls. Toggle `Parmakla çiz` (T2) for iPhone and for days without the Pencil. Remember it per device. |
| AP4 | Pressure and tilt | apple-pencil-and-scribble: "When responding to pressure, keep things simple and intuitive." | Width = base x (0.6 + 0.8 x pressure), smoothed. Colour does not change. Tilt optional. Finger: constant width. |
| AP5 | Ink sticks to the tip | apple-pencil-and-scribble: "Make sure Apple Pencil appears to directly and immediately manipulate content" | `getCoalescedEvents()`, 2D context with `{desynchronized:true}`, canvas at `devicePixelRatio`, draw only the new segment, full redraw at stroke end. |
| AP6 | Both hands | apple-pencil-and-scribble: "Avoid placing controls in locations that may be obscured by either hand." | Tool bar **above** the paper, centred. If on a side: setting `Araçlar solda / sağda`. Never bottom right or bottom left of the paper. Same for toasts while writing. |
| AP7 | Hover preview | apple-pencil-and-scribble: "Avoid using hover to initiate an action." | Pen `pointermove` without contact: ring in tool colour at mid pressure size, constant size. Only for `pointerType==="pen"`, only preview `[test]`. |
| AP8 | Double tap, squeeze, barrel roll | apple-pencil-and-scribble: "Respect people’s settings for the double-tap gesture" | `[web]` not exposed to web pages. Closest: `Silgi` is one tap in the bar, and a second tap returns to the last pen. Do not promise the gestures. |
| AP9 | Ink on photos keeps its colour | apple-pencil-and-scribble: "prevent the dynamic adjustment of colors so that the markup remains sharp and visible" | Paper stays light in the dark app. If he inverts the photo, the ink layer is not run through the same filter; pick ink for contrast. |
| AP10 | Undo and redo buttons | apple-pencil-and-scribble: "you could display undo and redo buttons in a toolbar" | Both in the pen bar on both devices, standard arrow symbols, disabled when empty. |
| AP11 | Scribble everywhere text is accepted | apple-pencil-and-scribble: "editable fields in web content" | Works by itself in real `<input>`/`<textarea>`. So: never fake fields with divs; fields visible without a tap to open; agenda and note fields at least 56 px high, full width. |
| AP12 | Field stays still while writing | apple-pencil-and-scribble: "While people are writing in a text field, make sure it remains stationary." | No auto-grow, no re-render, no chips under the field during input. Validate and resize after 800 ms pause (ours) or `blur`. Never replace the field's DOM node on save. |
| AP13 | No autocomplete ghost text | apple-pencil-and-scribble: "avoid displaying autocompletion text as people write in a text field" | Suggestions only as chips above the field, never inside. |
| AP14 | Margins are for writing | apple-pencil-and-scribble: "people often want to write in the margins" | The canvas covers the photo **and** free space below it; `Sayfa ekle` extends it. |

## 7. Pointer, focus, hardware keyboard

| # | Rule | Page, quote | CORPUS |
|---|---|---|---|
| P1 | Hover for a pointer only | pointing-devices: "When possible, support the system-provided content effects." | `[web]` no pointer morphing or lift API. `@media(hover:hover) and (pointer:fine)` tint. Large elements: tint only. |
| P2 | No scaling in dense lists | pointing-devices: "scaling doesn’t work well for a table row" | Rows and hexes tint. Scale 1.03 only for free-standing buttons. |
| P3 | No decoration | pointing-devices: "Avoid creating gratuitous pointer and content effects." | No glow, no custom cursors. Only `grab`/`grabbing` on the map, `crosshair` on paper. |
| P4 | No dead gaps in bars | pointing-devices: "Create contiguous hit regions for custom bar buttons." | Tab bar, sidebar, pen bar: buttons touch (`gap:0`), highlight is an inset pseudo-element. |
| P5 | Values on charts | pointing-devices: "display X and Y values when people hold the pointer over a graphing area" | Chart shows value on pointer hover and on touch-drag, same label. |
| P6 | Secondary click = hold | pointing-devices: "Secondary click" row, "Reveal context menus." | `contextmenu` event opens the same menu as long press. |
| F1 | Ring for fields, fill for rows | focus-and-selection: "use a focus ring for a text or search field, but use a highlight in a list or collection" | `:focus-visible` : fields and buttons `outline:3px solid; outline-offset:2px`; list rows get the accent fill with white text, no ring. Selected but unfocused row: grey fill. |
| F2 | Tab between groups, arrows inside | focus-and-selection: "Pressing the Tab key moves focus among focus groups" | Sidebar, list, detail, map strip = one tab stop each (roving `tabindex`), arrows move, Return opens. |
| F3 | Reading order | focus-and-selection: "leading to trailing, and top to bottom" | Sidebar, list, detail in the DOM in that order. |
| F4 | Do not steal focus | focus-and-selection: "Avoid changing focus without people’s interaction." | A re-render restores focus to the same key. Focus moves only on navigation (to the new `h1`), sheet open/close (back to the opener) and typed digits that fill a cell. |
| K1 | Full Keyboard Access | keyboards: "Support Full Keyboard Access when possible." | Real `<button>`, `<a href>`, `<input>`. No clickable `<div>`, `<g>` or canvas without an equal button elsewhere. |
| K2 | Standard shortcuts keep their meaning | keyboards: "In general, don’t repurpose standard keyboard shortcuts for custom actions." | Esc close, Return primary, ⌘Z undo, ⇧⌘Z redo, ⌘F search, ⌘, settings, ⌘S save sheet. Skip ⌘N/⌘W/⌘T: Safari may own them `[test]`. |
| K3 | Few custom ones, ⌘ first | keyboards: "Prefer the Command key as the main modifier key" | Only ⌘1 to ⌘5 for tabs. No Control. Inside text fields never intercept ⌘Z. List them in Ayarlar as Control, Option, Shift, Command order. |

## 8. Menus

| # | Rule | Page, quote | CORPUS |
|---|---|---|---|
| M1 | Pop-up = one of several values | pop-up-buttons: "Use a pop-up button to present a flat list of mutually exclusive options or states." | Style a `<select>` as a grey capsule with up-down chevrons: iOS then opens the real system menu. Use for ders, yayın, sıralama, sınıf. |
| M2 | Useful default, predictable content | pop-up-buttons: "Provide a useful default selection." | `Ders: Tümü`. The button always shows its current value. |
| M3 | Custom option | pop-up-buttons: "include a Custom option in a pop-up button’s menu" | Duration: `Özel...` after the fixed values. |
| M4 | Pull-down = actions, at least 3 | pull-down-buttons: "listing a minimum of three items can help the interaction feel worthwhile" | `+` opens: `Deneme`, `Branş`, `Günü yaz`, `Soru`, `Hatırlatma`. One or two actions stay as buttons. Built with the `popover` attribute, anchored to the button; iPhone same, not a full sheet. |
| M5 | Do not hide the main action | pull-down-buttons: "Avoid putting all of a view’s actions in one pull-down button." | `Başla`, `Kaydet`, `Test çözüldü` never live only in `...`. |
| M6 | Verb labels, ellipsis when more input follows | menus: "Append an ellipsis to a menu item’s label when the action requires more information" | `Sil`, `Kopyala`, `Taşı...`, `Tarihi değiştir...`. The same ellipsis on buttons is macOS only in `buttons`; keep it to menus. |
| M7 | Icons: all or none per group, only if clear | menus: "provide icons for all menu items in a group, or none of them" | Default none. |
| M8 | Order: most used first, related together | menus: "Prefer listing important or frequently used menu items first." | Destructive group last, after a separator. |
| M9 | Unavailable: dim in normal menus, hide in context menus | context-menus: "Hide unavailable menu items, don’t dim them." | Follow both; `aria-disabled` in the `+` menu. |
| M10 | State = check mark | menus: "Consider using a checkmark to show that an attribute is currently in effect." | Leading check column in sort/filter/status menus. |
| M11 | Context menu everywhere or nowhere | context-menus: "Support context menus consistently throughout your app." | Hold/right click works on **every** exam, topic, hex, plan row, agenda day and card. iPhone too. |
| M12 | Everything also in the main UI | context-menus: "Always make context menu items available in the main interface, too." | Same actions in the detail view's `...`. No coach mark needed. |
| M13 | Short, relevant, no shortcuts shown | context-menus: "Aim for a small number of menu items." | At most 5 items, 3 groups. Example hex: `Testi başlat`, `Test çözüldü`, `Deftere taşı`. |
| M14 | Preview the target | context-menus: "Prefer a graphical preview that clarifies the target of a context menu’s commands." | Lift the held row or hex (scale 1.03), dim the rest to 50 %, menu next to it with its radius matched. |
| M15 | Destructive: last, red | context-menus: "list them at the end of the menu and identify them as destructive" | Red `Sil`. |
| M16 | Destructive: confirm, or let undo carry it | pull-down-buttons: "ask them to confirm their intent" | Reversible delete: no dialog, undo (U1). Not reversible (sign out, clear all ink of a saved solution, restore backup): confirm at another place than the menu: bottom sheet iPhone, popover iPad. |
| M17 | System edit menu for text | edit-menus: "Prefer the system-provided edit menu." | Never `preventDefault` hold inside selectable text. An element has a context menu **or** selectable text, not both (context-menus: "but not both"). Notes = selectable, rows = context menu. |

`[web]` iOS Safari fires `contextmenu` for a pointer's right click, not for a touch hold `[test]`; use snippet C. `navigator.vibrate` does nothing on iOS, so no haptic: the lift must appear at once.

## 9. Undo

| # | Rule | Page, quote | CORPUS |
|---|---|---|---|
| U1 | Many steps | undo-and-redo: "Avoid placing unnecessary limits on the number of times people can undo or redo." | A real stack since app start (cap 100, ours), not a single closure that dies with the toast. The 7 s bar is only the fast way in; `Geri al` stays reachable in the `...` menu of the screen and with ⌘Z. |
| U2 | Say what will be undone | undo-and-redo: "Briefly and precisely describe the operation to be undone or redone." | `Geri al: Fizik testi`. Toast text = what happened, button = `Geri al`. |
| U3 | Show the result | undo-and-redo: "it’s crucial to highlight the result of each undo and redo" | Navigate and scroll to the restored thing, one 600 ms (ours) highlight, `role=status` text `Fizik testi geri alındı`. |
| U4 | Batch related steps | undo-and-redo: "undo a batch of discrete but related actions" | One saved sheet = one step. One lesson finish (log + plan + hex + session) = one step. Ten taps on + = one step. |
| U5 | Standard symbols in a toolbar, only if important | undo-and-redo: "use the standard system-provided symbols and put the buttons in a toolbar" | Dedicated buttons only in the pen bar and the coding flow. |
| U6 | Leave the system gestures | undo-and-redo: "Avoid redefining standard gestures for undo and redo." | `[web]` shake and three-finger swipe reach only native text editing. Do not imitate them. |

## 10. VoiceOver

| # | Rule | Page, quote | CORPUS |
|---|---|---|---|
| V1 | Label everything, keep current | voiceover: "Provide alternative labels for all key interface elements." | Label = object + state: `Hız Problemleri, eksik var, 15 kayıp, 2 test çözüldü`. − and + : `Türkçe yanlış, artır`. |
| V2 | Charts | voiceover: "Provide a concise description of each infographic that explains what it conveys." | `role=img` + one sentence with the finding: `Son 6 TYT: 71 netten 89 nete`. Values reachable: the list under the chart, or a visually hidden `<table>`. |
| V3 | Map equally usable | voiceover: "make these interactions available to people using VoiceOver, too" | Canvas/SVG = `role=img` with a summary. The full equal is `Liste` view (hexes grouped by ders and topic, same actions). Do not expose 140 hexes one by one. |
| V4 | Hide decoration | voiceover: "Exclude purely decorative images from VoiceOver." | Icons beside text, colour bars, contour lines, grid dots: `aria-hidden=true`. |
| V5 | Unique title, real headings | voiceover: "Offer unique titles that succinctly describe each page’s content and purpose." | One `<h1>` per route, `h2` sections, `document.title="Fetih, CORPUS"`. Big number is not the h1. |
| V6 | Group | voiceover: "Specify how elements are grouped, ordered, or linked." | A row is one button with one label, not 5 separate texts. `<ul>`, `<fieldset><legend>`, `aria-labelledby`. |
| V7 | Announce changes | voiceover: "Inform VoiceOver when visible content or layout changes occur." | One permanent `role=status` element; filter result counts, saves, undo. The timer is `role=timer` without live announcements; say only start, last 5 min, end. |
| V8 | Rotor | voiceover: "Support the VoiceOver rotor when possible." | Free with landmarks (`nav`, `main`, `aside`), headings, links, lists. |

## 11. Snippets

**A. Sheet footer above the keyboard**
```js
const vv=visualViewport, kb=()=>document.documentElement.style.setProperty("--kb",Math.max(0,innerHeight-vv.height-vv.offsetTop)+"px");
vv.addEventListener("resize",kb); vv.addEventListener("scroll",kb);
```
```css
.sheet{max-height:calc(100dvh - var(--kb,0px) - 16px);margin-bottom:var(--kb,0px);display:flex;flex-direction:column}
.sheet .body{overflow:auto;flex:1}.sheet .foot{flex:none;padding-bottom:max(16px,env(safe-area-inset-bottom))}
```

**B. Pencil draws, finger scrolls** (canvas `touch-action:pan-y`)
```js
const pen=e=>[...e.changedTouches].some(t=>t.touchType==="stylus");
let down=null;
for(const n of["touchstart","touchmove"])cv.addEventListener(n,e=>{if(pen(e)||down!==null||parmak)e.preventDefault()},{passive:false});
cv.addEventListener("pointerdown",e=>{if(e.pointerType!=="pen"&&!parmak)return;if(down!==null)return;down=e.pointerId;cv.setPointerCapture(e.pointerId);begin(e)});
cv.addEventListener("pointermove",e=>{if(e.pointerId!==down)return;for(const c of(e.getCoalescedEvents?.()??[e]))add(c)});
for(const n of["pointerup","pointercancel"])cv.addEventListener(n,e=>{if(e.pointerId===down){down=null;end()}});
```
While the pen is down every touch is blocked: that is the palm rejection. `parmak` = the `Parmakla çiz` toggle.

**C. One menu for hold and right click**
```js
let t,x0,y0,held=false;
root.addEventListener("pointerdown",e=>{const el=e.target.closest("[data-menu]");if(!el||e.button)return;held=false;x0=e.clientX;y0=e.clientY;t=setTimeout(()=>{held=true;menu(el,x0,y0)},500)}); // 500 ms: ours
root.addEventListener("pointermove",e=>{if(Math.hypot(e.clientX-x0,e.clientY-y0)>10)clearTimeout(t)});
for(const n of["pointerup","pointercancel","scroll"])root.addEventListener(n,()=>clearTimeout(t),true);
root.addEventListener("click",e=>{if(held){e.preventDefault();e.stopPropagation();held=false}},true);
root.addEventListener("contextmenu",e=>{const el=e.target.closest("[data-menu]");if(el){e.preventDefault();clearTimeout(t);menu(el,e.clientX,e.clientY)}});
```
```css
[data-menu]{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
```

**D. Undo stack**
```js
const U=[],R=[];
function yap(ad,ileri,geri,yer){ileri();U.push({ad,ileri,geri,yer});if(U.length>100)U.shift();R.length=0;bildir(ad)}
function geriAl(){const s=U.pop();if(!s)return;s.geri();R.push(s);goster(s.yer);duyur(s.ad+" geri alındı")}
function yinele(){const s=R.pop();if(!s)return;s.ileri();U.push(s);goster(s.yer)}
addEventListener("keydown",e=>{if(!e.metaKey||e.key.toLowerCase()!=="z"||e.target.closest("input,textarea"))return;e.preventDefault();e.shiftKey?yinele():geriAl()});
```

## 12. Prototypes: measured

Method: all three built pages loaded in Chromium at 820x1180, 1180x820, 390x844; every visible control measured; code searched; screenshots viewed. The exam sheet (all three) and odak's plan sheet were measured open too: no control under 44. Other sheets were judged from screenshots and code. Nothing was run on a real iPad.

### All three
- **Good:** no visible control under 44 x 44 on any of the 7 screens x 3 sizes; no unnamed button; undo in the toast after every save; one primary button in most views; Defter pair `Yine yanlış` / `Doğru çözdüm` is the model for B5 (same size, different fill); reduced motion handled.
- **Violates**
  - U1: undo is one step and disappears with the toast after 6 to 7 s. No redo, no ⌘Z.
  - G1/M11: no context menu at all (0 `contextmenu`, 0 hold). Not wrong alone, but iPad users will try it.
  - D/E16: no drag reorder, no photo drop, no paste.
  - E5: `Kaydet` stays enabled when required data is missing and answers with a toast (`Konu ve ders seç`, `Önce bir satır yaz`, `Metin boş`).
  - B3: many controls without press state (list below).
  - B2: 5 to 10 px between neighbouring filled buttons (12 advised).
  - S3: segments sized by text, not equal (only kokpit on iPhone is equal).
  - V5: `document.title` never changes. K2: no `⌘` shortcut. E11: no `enterkeyhint`. E14: no keyboard handling (`visualViewport` 0 uses).
- Snippets C, D and the pen logic of B were run in Chromium and behave; `touchType` and the real palm test need an iPad.

### odak
- **Good:** result screen: stepper + editable number + defaults from the timer + live net (ST2, E1, E3). `Bitir / Duraklat / Vazgeç`: destructive one is the quiet one, and it has undo. Broadest press states. Back button with text. `Yanlış` ticks are outlined, not only recoloured.
- **Violates**
  - AP1: pen works only after tapping the pencil button.
  - AP3: in pen mode finger and palm also draw. AP10: no stroke undo; `Çizimi sil` wipes everything with no undo at all.
  - E15: `Denemeler > Ekle` focuses `Deneme adı` and raises the keyboard at once.
  - Exam sheet: no close button, and `Kaydet` is outside the visible sheet (iPhone y=854 of 844; iPad landscape y=831 while the sheet ends at 763). ST2: number is an `<output>`, so 13 wrong = 13 taps.
  - T3: done vs planned lesson, conquered vs open hex, and Ajanda done vs planned differ only by brightness of one colour.
  - B8: ders chips in the plan sheet are tinted text on a dark tint of the same colour (readable, 7:1 to 9.6:1, but colour-on-colour).
  - B5: `Başla` is a 112 px slab beside 48 px buttons: preference shown by size.
  - No hover state at all (P1). Press missing on segments, ders filter, Ajanda day columns, week rows.
  - G7: tap on a hex of about 24 px on iPhone selects directly.
  - Two `h1` in iPad landscape exam detail. Toast sits on top of the plan rows on iPhone.

### kokpit
- **Good:** pencil draws at once, no mode (AP1), coalesced events, pressure, stroke undo, and clear is undoable. **G7 solved:** a tap on a hex under 44 px zooms to the topic first. Exam sheet has a close button and a `Kaydet` that never scrolls away. Timer ruler is a `role=slider` with arrow keys. Regions list beside the map = accessible equal (V3). Uses `<select>` for topics (M1). Selected status has icon, weight and dot, not only colour.
- **Violates**
  - AP3: canvas takes every pointer (`touch-action:none`, no `pointerType` check): palm draws, and on iPhone a finger cannot scroll over the 450 px card.
  - AP6: undo and delete are at the bottom right of the paper, under a right hand; the toast covers the bottom left.
  - Toast overlaps the zoom buttons on Fetih.
  - B3: the weakest: only `.btn`, `.key`, `+` react. Tabs, rows, segments, check circles, error codes, icon buttons do not. No hover either.
  - T4: selected segment vs track 1.32:1.
  - E17: `user-select:none` on the whole body, question text cannot be copied.
  - Exam entry steppers are not paired with a field (ST2).
  - No `h1` on Bugün and Fetih (V5). iPhone Ajanda: two pairs of `‹ ›` 200 px apart that move different things (week, day).
  - White labels on bright hexes: 1.4:1 (Türkçe), 2.1:1 (Kimya), saved only by the black outline.
  - `Bitti` and `Sonra` are unclear as actions (B9).

### sefer
- **Good:** the only one with hover, correctly behind `@media(hover:hover)`. Conquered = filled and raised, open = outline: state readable without colour (T3 model). Radio roles with `aria-checked`. Zoom buttons in one contiguous capsule (P4). `Yaz` button right on unwritten days. Repeat steps 1, 3, 7, 21 written out.
- **Violates**
  - AP1 to AP14: no ink at all in Defter.
  - V3: the map is a canvas called only `Fetih haritası`; hexes cannot be reached by VoiceOver or keyboard (the ders strip only filters).
  - ST2/E12: exam entry is plain number fields, no stepper or pad: about 20 fields with the full iPad keyboard.
  - B3: no press state on tabs, `+`, rows, chips, segments, plan hexes.
  - T4: selected segment vs track 1.25:1.
  - B4: selected chip `Tümü` is the same white capsule as a primary button, so state looks like an action.
  - G6: future days at 40 % opacity (secondary text 2.2:1) with no reason.
  - G7: about 27 px hexes select directly on iPhone.

## 13. Conflicts to decide

1. **Title case.** HIG: buttons, segments and menu items "Using title-style capitalization". Apple's Turkish system apps do this too, as far as I know (`Tümünü Seç`). Our copy (`urun.md`, prototypes) is sentence case. Following the named guide = `Doğru Çözdüm`, `Deftere Taşı`, `Günü Yaz` for buttons, menus, segments only; sentences and hints stay as they are. Recommended: follow HIG.
2. **7 s undo bar** (`urun.md`) is fine as a shortcut but breaks U1 alone. Add the stack.
3. **"Long press adds photo, code, note"** (`urun.md` 3.4) needs a visible `...` on the row (G1).
4. **"Swipe to delete"** in the plan editor needs a visible delete (G1) and undo.
5. **Auto-advance in the number pad** changes focus by itself. Allowed here because each move answers a typed digit; the active cell must be strongly marked, and going back must keep values.
6. **Ders filter with 10+ chips** is neither segment nor menu. iPad landscape: list column. Portrait and iPhone: one pop-up `Ders: Tümü` (M1), or keep the scroll strip with a cut-off last chip as the hint.
7. **White `+`** on every screen uses up one of the two prominent buttons. Make it grey.

## 14. Acceptance check

- [ ] Script: every control at least 44 x 44, separate filled buttons at least 12 px apart, also inside open sheets.
- [ ] Script: every `button,a` matches a `:active` rule.
- [ ] Greyscale screenshot: done/planned, conquered/open, selected/unselected still readable.
- [ ] At most 2 filled primary buttons per screen, none destructive.
- [ ] Sheet opens without the keyboard; `Kaydet` and close visible at 390x844, 820x1180, 1180x820, and with the keyboard up.
- [ ] TYT entry works fully with pad only, hardware keyboard only, VoiceOver only.
- [ ] Pencil: first stroke without a tap; palm leaves nothing; finger scrolls; both undo and redo; tools visible for left and right hand.
- [ ] Five actions, then ⌘Z five times restores all five, each shown on screen.
- [ ] Hold and right click give the same menu on every object; each item also exists in the detail view.
- [ ] Tab: sidebar, list, detail; arrows inside; Esc closes; Return saves.
- [ ] VoiceOver headings rotor: one h1 per screen, unique.
