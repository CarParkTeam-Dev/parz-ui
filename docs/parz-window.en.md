# Parz Window

`ParzWindow` is a working window from the [Parz Dialog](parz-dialog.en.md) family. They share a look, but Parz Window doesn't block the page: you can still read, click and scroll underneath. Use Parz Dialog for questions and confirmations.

- **drag** it by the header, exactly with the pointer or finger. It never stays off screen: a spring brings it back;
- **resize** it both ways, in width only or in height only;
- **pin it**: `ParzWindowDock` marks a place on the page. The window becomes part of the page, and the content around it makes room;
- **full screen**: with a button or a double-click on the header. Restoring puts the window back where it was, pinned or not;
- **several windows**: the one you press comes to the front;
- **content is never recreated**: typed text and component state stay when the window is pinned or changes mode;
- **ParzProvider**: springs come from the `calm` / `bouncy` / `snappy` preset;
- **reduced motion**: with `prefers-reduced-motion`, everything changes instantly.

```tsx
import { useState } from 'react';
import { ParzProvider, ParzWindow, ParzWindowDock, ParzButton } from '@carparkteam/parz-ui';
import '@carparkteam/parz-ui/style.css';

const [open, setOpen] = useState(false);

<ParzProvider motion="bouncy">
  <ParzWindowDock id="top" />
  <div style={{ display: 'flex' }}>
    <main style={{ flex: 1, minWidth: 0 }}>…</main>
    <ParzWindowDock id="side" axis="x" size={320} />
  </div>

  <ParzButton onClick={() => setOpen(true)}>Open</ParzButton>
  <ParzWindow open={open} onOpenChange={setOpen} title="Note">…</ParzWindow>
</ParzProvider>
```

## Size

```tsx
<ParzWindow resize="x" />      // width only
<ParzWindow resize="y" />      // height only
<ParzWindow resize={false} />  // fixed size
```

Set the limits with `minWidth`, `minHeight`, `maxWidth` and `maxHeight`. A free window never gets bigger than the screen, even if its minimum size is.

## Window buttons

```tsx
<ParzWindow controls="dots" />
```

By default, icons sit on the right. With `controls="dots"`, the buttons become colored dots on the left: red closes, yellow pins and green opens full screen. Icons appear on hover and are always visible on touch screens. Your own `actions` stay on the right.

## Places and several windows, step by step

1. **Mark the places.** Put a `ParzWindowDock` wherever a window can be pinned, and give each place its own `id`. `axis="y"` is a full-width place. `axis="x"` is a side column: put it next to your content in a `display: flex` row.
2. **Add windows.** You can have any number of windows and places, and each window has its own `open`. A place holds one window, so two pinned windows need two places.
3. **Choose where windows can be pinned.** By default, any free place works. `dockable={['side']}` allows only the places you list, and `dockable={false}` turns pinning off.
4. **Pin a window from the start, if you need to.** Set `defaultState={{ mode: 'docked', dock: 'side' }}` or call `dock('side')` through a `ref`.
5. **Save the layout.** Save the state of each window separately, under its own key.

```tsx
const [notes, setNotes] = useState(false);
const [chat, setChat] = useState(false);

const load = (key: string) => JSON.parse(localStorage.getItem(key) ?? '{}');
const save = (key: string) => (s: ParzWindowState) => localStorage.setItem(key, JSON.stringify(s));

<ParzWindowDock id="top" size={300} />
<div style={{ display: 'flex' }}>
  <main style={{ flex: 1, minWidth: 0 }}>…</main>
  <ParzWindowDock id="side" axis="x" size={320} />
</div>

<ParzWindow open={notes} onOpenChange={setNotes} title="Notes"
  defaultState={load('notes')} onStateChange={save('notes')}>…</ParzWindow>
<ParzWindow open={chat} onOpenChange={setChat} title="Chat" dockable={['side']}
  defaultState={{ mode: 'docked', dock: 'side', ...load('chat') }} onStateChange={save('chat')}>…</ParzWindow>
```

## Pinning

While a window is dragged by its header, a soft shadow (a glow on dark pages) appears at each free place. The closer the window, the stronger it gets. It lies on top of the page and moves nothing. Drop the window over it to pin it: only then does the content around it make room. Drag a pinned window by its header to free it again. The header button and the `dock()` and `undock()` methods do the same.

The shadow comes out of the edge of the nearest card or panel around the place: an element with a background, border or `overflow`. If that edge is more than 72 px away, the shadow comes out of the place's own edge.

- `axis="y"` is a full-width place that opens in height. `axis="x"` is a side column: put it next to your content in a `display: flex` row;
- each place holds one window;
- `dockable={['side']}` allows only the places you list, and `dockable={false}` turns pinning off;
- a pinned window can be resized wherever `resize` allows it. The new size is stored in `dockWidth` and `dockHeight`;
- if the place is removed from the page, the window becomes free.

**iframes.** In browsers with `moveBefore`, moving a window resets nothing. In others, Parz restores scrolling, focus and video playback, but an `iframe` inside reloads when the window is pinned or unpinned. If that's a problem, use `dockable={false}`.

## Position and size from code

Position, size and mode are a plain object that you can save:

```tsx
<ParzWindow
  defaultState={JSON.parse(localStorage.getItem('notes') ?? '{}')}
  onStateChange={s => localStorage.setItem('notes', JSON.stringify(s))}
/>
```

```ts
{ mode: 'free' | 'docked' | 'full', x, y, width, height, dock?, dockWidth?, dockHeight? }
```

`onStateChange` is called when a movement ends, not on every pixel. Pass a new value to `state`, and the window moves to it smoothly.

You can also control the window with a `ref`:

```tsx
const win = useRef<ParzWindowHandle>(null);

win.current?.dock('side');
win.current?.setState({ mode: 'free', width: 600 });
```

Methods: `getState`, `setState`, `dock`, `undock`, `maximize`, `restore`, `center`, `bringToFront`. Call `center` when the window is free.

## Keyboard and phones

Press Tab to reach the header. Arrow keys move the window, Alt and arrow keys resize it, and Shift makes the steps bigger. Enter opens full screen and goes back. Esc cancels a drag or resize in progress, but doesn't close the window.

On a narrow screen, a free window fills the screen. With `narrowView="sheet"` it becomes a bottom sheet: drag the header to change its height, or swipe down to close it. Swiping to close works while `showClose` is on. On a narrow screen, pin a window with the header button.

Windows sit below Parz Dialog and the Parz Select list: their `z-index` is 900 to 999.

The soft scroll edges use the window background. To change the background, set `style={{ '--pz-win-bg': '#101820' } as CSSProperties}` so the edges match.

## ParzWindow

| Prop | Default | Description |
|---|---|---|
| `open` | — | Whether the window is open. |
| `onOpenChange` | — | The window asks to close: `(open, reason)`, where reason is `'close'`, `'swipe'` or `'action'`. Update `open`. |
| `title` / `subtitle` | — | Title and subtitle. |
| `children` / `footer` / `actions` | — | Content, the bottom area and your own header buttons. Each can be a function that gets `close`, `view`, `theme` and the window methods. |
| `defaultState` | 480 × 400 | Initial state. Without `x` and `y`, the window opens in the center. |
| `state` | — | State set from outside. |
| `onStateChange` | — | The state has changed. |
| `draggable` | `true` | Dragging by the header. |
| `resize` | `'both'` | `'both'`, `'x'`, `'y'` or `false`. |
| `minWidth` / `minHeight` | 240 / 160 | Minimum size, px. |
| `maxWidth` / `maxHeight` | — | Maximum size, px. |
| `dockable` | `true` | Where the window can be pinned: `true`, an array of ids or `false`. |
| `maximizable` | `true` | Full screen with the button, a double-click or Enter. |
| `controls` | `'icons'` | Button style: `'icons'` on the right or colored `'dots'` on the left. |
| `showClose` | `true` | Close button. |
| `narrowView` | `'full'` | How it looks on a narrow screen: `'full'` or `'sheet'`. |
| `breakpoint` | 640 | Screens up to this width are narrow, px. |
| `contentWidth` | — | Maximum width of the content and bottom area in full screen, px: they are centered, and the header stays at the edges. Without it, content takes the full width. Has no effect with `padded={false}`. |
| `padded` | `true` | Padding around the content. |
| `autoFocus` | `true` | Move focus into the window when it opens. A window that is already open when the page loads does not take focus. |
| `theme` | `'dark'` | `'dark'` or `'light'`. |
| `motion` | — | Motion preset. Comes from ParzProvider by default. |
| `labels` | EN | Button names: `close`, `maximize`, `restore`, `dock`, `undock`, `move`. |
| `ariaLabel` | — | Window name when there is no `title`. |
| `className` / `style` | — | Your own styles. |

## ParzWindowDock

| Prop | Default | Description |
|---|---|---|
| `id` | — | Name of the place. Must be unique on the page. |
| `axis` | `'y'` | `'y'` opens in height, `'x'` in width. |
| `size` | 320 | Size with a window, px. |
| `emptySize` | 0 | Size without a window, px. With `0`, the place is hidden, and a shadow appears while a window is dragged. |
| `children` | — | What to show in an empty place. Set `emptySize` too. |
| `accent` | — | Shadow color. By default, a green glow on dark pages and a dark shadow on light ones. |
| `theme` | — | Shadow for a `'dark'` or `'light'` page. Follows the theme of the dragged window by default. |
| `className` / `style` | — | Your own styles. Set the size with `size`. |
