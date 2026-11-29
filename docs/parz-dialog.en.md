# Parz Dialog

`ParzDialog` is the Parz UI window for anything: a form, settings, a question, a photo or terms. Any components work inside, yours or Parz.

- **two views**: a window springs out of where you click, and a sheet slides up from the bottom. Narrow and wide screens can use different views;
- **always on screen**: long content scrolls while the title and buttons stay in place. The on-screen keyboard is taken into account;
- **keyboard**: Tab stays inside the window; Esc closes it, but closes a list open inside it first. Afterwards, focus returns to where the window was opened from;
- **several windows**: a new one opens on top, and Esc closes the top one;
- **browser dialog replacements**: `parzAlert`, `parzConfirm`, `parzPrompt`; `parzOpen` opens any window of your own from code;
- **ParzProvider**: springs come from the `calm` / `bouncy` / `snappy` preset;
- **reduced motion**: with `prefers-reduced-motion` everything changes at once.

```tsx
import { useState } from 'react';
import { ParzProvider, ParzDialog, ParzButton, ParzInput } from '@carparkteam/parz-ui';
import '@carparkteam/parz-ui/style.css';

const [open, setOpen] = useState(false);

<ParzProvider motion="bouncy">
  <ParzDialog open={open} onOpenChange={setOpen} title="Profile" view={{ narrow: 'sheet' }}
    footer={({ close }) => <ParzButton onClick={close}>Save</ParzButton>}>
    {({ theme }) => <ParzInput theme={theme} label="Name" />}
  </ParzDialog>
</ParzProvider>
```

Pass `theme` to components that have it: Select, Input. Button, Checkbox, Toggle, Slider, Range, Progress, Tabs and Expander get matching colors on their own. To focus a specific element when the window opens, add `data-autofocus` to it or its wrapper.

## View

```tsx
<ParzDialog view="sheet" />                                  // bottom sheet on all screens
<ParzDialog view={{ narrow: 'sheet' }} />                    // only on narrow screens, a window on wide ones
<ParzDialog view={{ wide: 'sheet' }} />                      // only on wide screens, a window on narrow ones
```

The default is a window on all screens. If you set only `narrow` or `wide`, the other uses `'window'`. A narrow screen is up to `breakpoint` (640 px).

## Instead of alert, confirm and prompt

Add `<ParzDialogs />` once at the root of your app, inside `ParzProvider`:

```tsx
<ParzProvider>
  <App />
  <ParzDialogs view={{ narrow: 'sheet' }} />
</ParzProvider>
```

Then call the windows from anywhere, not just from components:

```tsx
await parzAlert('Done', { text: 'Your changes are saved.' });

if (await parzConfirm('Delete the file?', { danger: true, onConfirm: () => removeFile() })) showList();

const name = await parzPrompt('New folder', { required: true }); // null: canceled
```

The first parameter is a title or an options object. Questions appear one at a time. A new question asked from `onConfirm` opens on top. Without `<ParzDialogs />`, the regular browser dialog appears along with a console warning. Set the button and error texts with `labels`: `ok`, `cancel`, `required`, `error`.

| Option | What it does |
|---|---|
| `title` / `text` | Title and text |
| `content` | Your own elements below the text |
| `okLabel` / `cancelLabel` | Button labels |
| `danger` | Red button. In `parzConfirm`, focus goes to Cancel |
| `view` | View for this window only |
| `blur` / `dim` | Blur and dimming for this window only |
| `onConfirm` | Action for the OK button. While its Promise is pending, the button shows loading and the window can’t be closed. On an error, the window stays and shows its `message` |
| `defaultValue`, `required`, `validate` | `parzPrompt` only: initial text, required field and a check that returns the error text |
| `input` | `parzPrompt` only: Parz Input settings such as `label`, `type`, `multiline` |

Set blur and dimming for all windows at once with `<ParzDialogs blur={16} dim={0.3} />`. You can change them for a single window, and `blur: false` turns blur off: `parzConfirm('Delete?', { blur: false })`.

### What can be captured

| In your code | What to do |
|---|---|
| `alert()` | `<ParzDialogs captureAlert />` shows it in a Parz window. **Code after `alert()` doesn’t wait** for the window to close. If it must wait, use `await parzAlert()` |
| `confirm()` | Replace with `await parzConfirm()` |
| `prompt()` | Replace with `await parzPrompt()` |

`confirm()` and `prompt()` are not captured automatically. The browser pauses the code and gets the answer right away, which a window on the page can’t do. If `confirm()` were replaced, `if (confirm('Delete?'))` would always act as “yes”, even before an answer. The browser’s own dialogs, such as camera access, site sign-in or “Leave page?”, can’t be replaced.

## Any window from code

`parzOpen` opens your own window and returns a result. It needs `<ParzDialogs />` too.

```tsx
const answer = await parzOpen<string>({
  title: 'How do you like Parz UI?',
  view: { narrow: 'sheet' },
  children: ({ close }) => <>
    <ParzButton onClick={() => close('good')}>Great</ParzButton>
    <ParzButton onClick={() => close('ok')}>It’s okay</ParzButton>
  </>,
  beforeClose: () => parzConfirm('Leave without answering?')
});
```

It takes the `ParzDialog` props except `open` and `onOpenChange`. `close(result)` closes the window and returns the result. Closing it any other way returns `undefined`. `beforeClose(reason)` runs before closing without a result: return `false` or a Promise of `false` to keep the window open. If data changes inside, move the content into a component with its own state.

## Props

| Prop | Default | What it does |
|---|---|---|
| `open` | — | Whether the window is open |
| `onOpenChange` | — | `(open, reason)`: a request to close: `'escape'`, `'outside'`, `'close'`, `'swipe'` or `'action'`. The window doesn’t close itself; change `open` |
| `title` | — | Title |
| `subtitle` | — | Subtitle below the title. Works without `title` too; add `ariaLabel` in that case |
| `children` / `footer` | — | Content and the bottom row with buttons. Elements or a function `({ close, view, theme }) => …` |
| `view` | `'window'` | `'window'`, `'sheet'` or `{ narrow, wide }`, see below |
| `breakpoint` | `640` | Screen width (px) up to which a screen counts as narrow |
| `width` / `sheetWidth` | `440` / `560` | Window / sheet width, px. Never wider than the screen |
| `blur` | `false` | Blurs the page behind the window: `true` is 12 px, a number sets the strength in px (up to 100) |
| `dim` | `0.5`, `0.4` in the light theme | Dims the page: from `0` (none) to `1` (solid color). Works without `blur` too |
| `padded` | `true` | `false` removes the padding: for photos, videos or maps |
| `dismissible` | `true` | `false`: only the content can close it. Turns off Esc, outside clicks, the cross and swiping |
| `closeOnEsc` / `closeOnOutside` | `true` | Close with Esc / on an outside click |
| `showClose` / `swipe` | `true` | The cross / swiping the sheet down by its top part |
| `sheetCloseSide` | `'start'` | Where the cross is in a `sheet`: `'start'` puts it on the left with the title right next to it; `'end'` puts it on the right and the title on the left. The sides swap in right-to-left text. Without the cross, the title is at the start of the line |
| `theme` | `'dark'` | `'dark'` or `'light'` |
| `motion` | `ParzProvider` | `'calm'`, `'bouncy'`, `'snappy'` |
| `role` | `'dialog'` | `'alertdialog'` for an important question |
| `ariaLabel` / `closeLabel` | — / `'Close'` | Window name when there is no `title` / the cross label |
| `className` / `style` | — | Set on the window itself |
