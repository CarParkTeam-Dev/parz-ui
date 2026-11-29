# Changelog

**English** · [Հայերեն](CHANGELOG.hy.md) · [Русский](CHANGELOG.ru.md)

All notable changes to Parz UI. Versions follow [semantic versioning](https://semver.org): **patch** — fixes, **minor** — new components and options, **major** — changes that may break existing code.

Update in your project:

```bash
npm update @carparkteam/parz-ui
```

## Unreleased

### Added
- **Parz Window** — new component: a working window in the Parz Dialog family that leaves the page usable. Drag it by the header, resize it both ways or only in width or height (`resize`), or open it full screen with a button or a double-click. `ParzWindowDock` marks a place on the page: a window pinned there becomes part of it, the content around it makes room, and typed text stays. `defaultState`, `state`, `onStateChange` and `ref` set and save its position, size and mode. Several windows can be open, and you can move and resize them from the keyboard. On phones it fills the screen or becomes a bottom sheet (`narrowView`). Window buttons are icons on the right or colored dots on the left (`controls`). Dark and light themes. Supports `ParzProvider`.
- **Parz Dialog** — new component: a window for anything. It springs out of where you click, or slides up as a bottom sheet you can swipe away; `view` sets one view for all screens or separate ones for narrow and wide (`{ narrow, wide }`). Any components work inside, with a fixed title and `footer`, focus handling, stacked windows, background blur and dimming (`blur`, `dim`), `subtitle`, `sheetCloseSide`, `padded`, dark and light themes. `ParzDialogs` with `parzAlert`, `parzConfirm` and `parzPrompt` replaces the browser dialogs, with async `onConfirm` and input checks; `captureAlert` shows regular `alert()` calls in a Parz window. `parzOpen` opens your own window from code and returns a result. Supports `ParzProvider`.
- **Parz Tooltip** — new component: one tooltip for the whole page that flows to a nearby element, resizing and stretching as it goes, and springs up anew at a distant one (`flowRadius`). On click it can grow into a card (`details`) with a title, text, a copy button, links and any components inside, such as Parz Toggle, Checkbox or Select. Always stays on screen and moves with the element while scrolling. Options: `side`, `offset`, `delay`, `hideDelay`, `arrow`, `maxWidth`, `background`, `color`. Opens with a long press or a tap on touch screens (`touch`) and on keyboard focus; Esc hides it. Dark and light themes. Supports `ParzProvider`.
- **Parz Input** — new component: a text field whose label springs up and whose border gently grows; an error shakes the field and smoothly replaces the hint. Optional and set by props: a label above or inside (`label`, `labelPosition`), `placeholder`, `hint`, `error`, `success`, `readOnly`, a clear button (`clearable`), password reveal (`revealable`, on by default), a counter (`showCount`), a multiline field that grows with the text (`multiline`, `rows`, `maxRows`, `maxHeight`), `prefix` / `suffix`, icons including your own SVG (`icon`, `iconEnd`, `icons`). Regular field attributes and `ref` work; dark and light themes. Supports `ParzProvider`.
- **Parz Select** — new component: a select whose popover grows out of the field, picks the side with more room and always stays fully on screen; on narrow screens the list slides up as a bottom sheet you can drag down to close. Optional and set by props: search across all levels (`searchable`), `placeholder`, nested lists (`options` inside an option, `subselect`), captions (`label`, `hint`, `error`, `description`, `showDescriptions`), `showPath`, `clearable`. Icons: options take your own SVG, an image URL, Material or built-in icons (`icon`); Select’s own arrow, check, magnifier and other icons can be replaced (`icons`). Keyboard, `name` for forms, dark and light themes. Supports `ParzProvider`.

### Fixed
- **Parz Avatar Group**: it no longer slows down the whole page. Its styles made the browser recalculate every style on the page whenever an element was added to `body`, so windows and pop-ups could stutter as they opened and closed.
- **Parz Button, Parz Badge, Parz Tabs, Parz Avatar, Parz Title Tabs**: Material icons (`ms:`, `mi:`) now load their font on their own, even without Parz Menu on the page; before, the icon name could show up instead of the icon. If you already load this font yourself, it isn’t loaded again.

## 1.2.0 — 2026-11-29

### Added
- **Parz Title Tabs** — new component: large title tabs with an icon and a count; swipeable, the color (`--parz-accent`, `accentRef`) and icon flow along; pull to add (`onAdd`); follows Parz Pager via `ref` (`setProgress`, `release`). Supports `ParzProvider`. **Parz Title Tabs**: a list over the container — jump, “New”, “Reorder” with dragging (`onReorder`), “•••” (`onItemMore`), `listActions`, `listOpen`, `listContainer`, `openList()` / `closeList()`.
- **Parz Pager** — new component: swipeable pages with inertia and a spring, edge resistance, wheel and keyboard; `onProgress` and `onRelease` for dots, parallax and Parz Title Tabs. Supports `ParzProvider`. Effects `effect` (slide, scale, tilt, fade), `peek`, `dots`, `arrows`, `autoplay`, `theme`. `pageWidth`: the page centers in wide containers. `loop`: an endless strip with no rewind; without `loop` autoplay stops on the last page.
- **Parz Number Flow** — new component: a number or string where each character changes on its own — the old one slides out with a blur, the new one springs in; direction follows the value, `locale` / `formatOptions` / `format`, equal-width digits, smooth width changes. Supports `ParzProvider`. **Parz Number Flow**: words — short ones roll through the alphabet (English, Russian, Armenian), long ones change in chunks (`words`).
- **Parz Ruler** — new component: a tick scale under a fixed pointer; drag with inertia and a spring onto the tick, wheel, tap a tick, keyboard; `min` / `max` / `step`, `formatValue`, `majorEvery`, `accent`; the number above uses Parz Number Flow. Supports `ParzProvider`. Ruler: `exclude` (skipped values), a text scale via `labels`, short `minorTicks`; long ticks no longer have a short tick under them.
- **Parz Tabs** — new component: a segmented control whose selection pill flows to the new item like a drop; arrow-key navigation, sizes, full width; badges on items (next to the label or in the corner, with a pulse); when items don’t fit — wrap, a “•••” group with a menu, or scrolling with faded edges and arrows.
- **Parz Expander** — new component: a section that opens smoothly; controlled and uncontrolled, a card look (`variant="card"`), with a “one open at a time” example.
- **Parz Days** — new component: a strip of days under a still card; drag, trackpad, inertia and a spring onto the date, `min` / `max`, unavailable days, dot marks, month header and a “Today” button; a month and year picker — `picker="wheels"` (year and month strips slide out above the days, chosen levels shrink) or `picker="compact"` (mini window with a year field); the date comes out as `onChange(date, "YYYY-MM-DD")` and as a form field via `name`; dates are limited to 1900 … 100 years ahead.
- **Parz Color Picker** — new component: a color field with a liquid thumb (stretches at speed, springs over on tap), hue and opacity, a preview, HEX / RGB / HSL input, `PARZ_COLOR_SWATCHES`, an eyedropper; on the page or in a popover (`mode="popover"`); `onChange` / `onChangeEnd`, `name`, keyboard. Supports `ParzProvider`.
- **Parz Avatar** — new component: a photo, initials or an icon; the photo fades in from a blur, shines while loading and falls back to initials on error; background color from the name; `online` / `away` / `busy` / `offline` status with a spring and a pulse; a “stories” ring (`ring`, `ring="seen"`, `ringSpin`); a `count` badge; button or link; avatar change (`editable`) — a picker with initials, ready-made pictures (`PARZ_AVATAR_PRESETS`) and a disk upload: a blurred preview with running dots while `onUpload` runs; `onChange`, `onUploadError`, controlled `value`; a liquid press. **ParzAvatarGroup** — a stack with “+N” (`max`, `total`, `onMoreClick`) that spreads on hover, with name tooltips. Supports `ParzProvider`.
- **ParzProvider** — a shared motion preset (`calm`, `bouncy`, `snappy`) for new components. Supported starting with Parz Days; earlier components don’t read it yet.
- **Parz Days**: optional time picker — `showTime` puts a time button next to the month; a glass mini window with iOS-style hour and minute drums and a liquid selection band; `minuteStep` (5 by default); `onChange` then gives `"YYYY-MM-DDTHH:mm"`. The current year, month and today share one color (`todayColor`, green by default).
- **Parz Video**: playlists — `playlist` with “previous / next”, a list with thumbnails, an “Up next” card with a countdown and smooth switching between videos; `Shift+N` / `Shift+P`.
- **Parz Video**: “Auto” quality, on by default (`defaultQuality="auto"`) — picked by player size, screen density and network, and lowered if the video keeps stalling.
- **Parz Video**: audio in several languages — `audio` with its own file or qualities per language; the button on the bar or in “More”; the choice carries over to the next episodes in a playlist.
- **Parz Video**: `buttons` — audio, subtitles and speed buttons can sit on the bar or in “More”; at most 5 buttons on the bar, quality and playlist always stay there.
- **Parz Video**: “Share” in “More” — copy the link or open the browser's share sheet (`showShare`, `shareUrl`).
- **Parz Video**: remember progress — `remember` keeps the episode, place, audio, subtitles, quality, speed and volume in the viewer's browser and offers “Continue · 15:12”; `initialState` and `onProgress` for your own storage.

### Fixed
- **Parz Video**: on touch screens the controls no longer hide right after a tap; no endless loader in iOS/iPadOS Safari; the iPhone system full screen now keeps the chosen speed and subtitles; a compact layout for very small players; picture-in-picture and AirPlay sit on the left above the timeline; chapters are marked with thin lines on a continuous timeline; calmer, smaller subtitles on phones; while casting, the player shows a placeholder with a “Play here” button instead of a black screen. The same placeholder covers the browser’s black “picture in picture” screen, with a “Back to player” button.
- **Parz Button, Parz Menu, Parz Video, Parz Title Tabs**: the bottoms of letters (such as “g”, “y” and Armenian letters) are no longer cut off in labels and titles; component sizes are unchanged.
- **Parz Menu**: minor behavior fixes on narrow screens.

### Changed
- **Parz Video**: on a computer the player starts at 70% volume; on phones the device controls the sound.
- **Parz Video**: subtitles are off by default even when tracks are given; `default` now picks the track the C key turns on.

## 1.1.0 — 2026-11-16

### Added
- **Parz Button** (`ParzButton`) — button that gently squeezes when pressed while a drop spreads from the touch point; five looks (`solid`, `soft`, `outline`, `ghost`, `glass`), icons, links and smooth loading.
- **Parz Progress** (`ParzProgress`) — progress bar or ring where the fill flows to each new value; unknown-duration mode, states (`success`, `warning`, `error`, `paused`), a soft glow at 100% and a beta `successMorph`: on success the bar turns into a circle with a check.
- **Parz Badge** (`ParzBadge`) — label or counter that appears like a drop; digits roll and the width flows when the number changes; on its own or in the corner of a button, with a pulsing dot.
- **Parz Video** (`ParzVideo`) — video player in liquid glass with an Apple-style layout: play/pause with −10 / +10 in the center, a timeline capsule and separate capsules for volume, quality, subtitles, speed, picture in picture, cast and full screen; a compact layout for phones. Quality switching with a frame crossfade and an automatic 4K / HD mark, chapters, a frame preview on the timeline, WebVTT subtitles, an audio format badge (e.g. Dolby Atmos), a poster that fades out on start and returns at the end, a right-click menu, keyboard shortcuts and two motion styles — `liquid` (elements appear and hide like drops) and `fade`.

### Changed
- Parz Toggle: the thumb is now a capsule, like on iOS, and the track is a little longer. While pressed, dragged or switching, the thumb swells well past the track and turns into translucent glass with a light rim, then settles back.
- Parz Slider and Parz Range: the thumb is now a capsule too; while pressed or dragged it swells past the track and turns into clear glass with a light rim, then settles back.

### Fixed
- Parz Checkbox: no more small black dots on the box in Safari on iPhone and iPad.
- Parz Slider and Parz Range: on phones the thumb now stays right under the finger while dragging instead of lagging behind.

## 1.0.2 — 2026-11-12

### Added
- Test versions: new features can be tried before the release with `npm install @carparkteam/parz-ui@next`. A regular install keeps the stable version.

### Changed
- The playground in this repository now focuses on the library: components with live editors and docs, plus the changelog (`npm run dev`).
- The update check on the “What’s new” page now speaks up only when a newer version is out.

## 1.0.1 — 2026-11-12

### Added
- “What’s new” page on the site with this changelog in three languages.
- The current version is shown next to the install command on the home page.
- `CHANGELOG.md` is now shipped with the package.
- The “What’s new” page tells you when a newer version of Parz UI is out.

### Fixed
- **Parz Menu:** tapping the search field on iPhone (Safari) and some Android browsers no longer zooms the page — on touch screens the field text is now 16 px.

## 1.0.0 — 2026-11-11

First public release on npm as `@carparkteam/parz-ui`.

### Added
- **Parz Menu** (`ParzMenu`) — navigation bar where the highlight flows between tabs like a drop; on desktop it turns into a header with search.
- **Parz Toggle** (`ParzToggle`) — switch with a liquid, draggable thumb and a “too fast” rejected state (`cooldown`, `canChange`, `onReject`).
- **Parz Checkbox** (`ParzCheckbox`) — color spreads like a drop, the tick draws itself; indeterminate and error states.
- **Parz Slider** (`ParzSlider`) — the thumb stretches with the speed of the drag.
- **Parz Range** (`ParzRange`) — 2 to 5 thumbs on one track, `minDistance`, `fill="pairs"`.
- **AnimoLogo** — living text logo.
- **ParzCredit** — ready-made “Components by CarPark Team” attribution required by the license.
- Playground site with a live editor and docs for every component in English, Russian and Armenian.
