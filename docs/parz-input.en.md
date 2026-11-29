# Parz Input

`ParzInput` is the Parz UI text field. The label springs up, the border gently grows, and a drop spreads from where you press.

- **captions**: `label` above or inside the field, `placeholder`, `hint` and `error`. All are optional;
- **error**: the field shakes, the hint smoothly changes to the error text, and the space for it opens without a jump;
- **clearing**: `clearable`. The old text melts away in a wave while the field itself is empty at once; a multiline field gently shrinks;
- **password**: a button shows and hides it, and the caret stays in place. Spell checking is off while the password is visible;
- **multiline**: `multiline`. The field grows up to `maxRows` (8 rows by default) or `maxHeight`, then scrolls;
- **long text**: edges softly fade where the text doesn’t fit. In a multiline field, a Parz-style thumb replaces the system scrollbar. Set the fade width with `--pz-in-fade` (32 px);
- **counter**: `showCount`. The digits change with Parz Number Flow;
- **read only**: `readOnly`. The field has no fill, a thin border and a lock; the text can still be selected and copied;
- **forms**: `name`, `required`, autofill and form reset work as in a regular field;
- **ParzProvider**: springs come from the `calm` / `bouncy` / `snappy` preset;
- **reduced motion**: with `prefers-reduced-motion` everything changes at once.

```tsx
import { useState } from 'react';
import { ParzProvider, ParzInput } from '@carparkteam/parz-ui';
import '@carparkteam/parz-ui/style.css';

const [email, setEmail] = useState('');
const bad = email !== '' && !email.includes('@');

<ParzProvider motion="bouncy">
  <ParzInput type="email" value={email} onChange={setEmail} icon="ms:mail" clearable
    label="Email" labelPosition="floating" hint="We’ll send the receipt here" error={bad ? 'Check the address' : undefined} />
  <ParzInput label="Comment" multiline maxRows={6} showCount maxLength={300} />
</ParzProvider>
```

## Props

| Prop | Default | What it does |
|---|---|---|
| `value` | — | Text (controlled) |
| `defaultValue` | `''` | Initial text (uncontrolled) |
| `onChange` | — | `(value, event)` on every change, including the clear button |
| `type` | `'text'` | `'text'`, `'email'`, `'password'`, `'search'`, `'tel'`, `'url'`, `'number'`. The value is always a string |
| `multiline` | `false` | Multiline field that grows with the text |
| `rows` | `3` | Rows visible at first with `multiline` |
| `maxRows` | `8` | How many rows it grows to before scrolling. With only `maxHeight` set, there is no row limit |
| `maxHeight` | — | Maximum height of a multiline field, px. If `maxRows` is set too, the smaller limit applies. One row is always visible |
| `label` | — | Field label |
| `labelPosition` | `'top'` | `'top'`: above the field; `'floating'`: inside, moves up when you type. With `prefix` or `suffix` it stays at the top |
| `placeholder` | — | Text in the empty field. With `floating` it shows while the label is at the top |
| `hint` | — | Hint below the field |
| `error` | — | Error text: replaces the hint and shakes the field |
| `success` | `false` | An “all good” check. Hidden when there is an error |
| `showCount` | `false` | Character counter; with `maxLength` it shows “12 / 50” |
| `clearable` | `false` | Clear button when there is text |
| `revealable` | `true` | Show password button with `type="password"` |
| `icon` / `iconEnd` | — | Icon on the left / right, see “Icons” |
| `prefix` / `suffix` | — | Text or element before / after the input: `'+374'`, `'֏'`. Not part of the value |
| `size` | `'md'` | `'sm'`, `'md'`, `'lg'`. With the label on top, the height matches Parz Select |
| `theme` | `'dark'` | `'dark'` or `'light'` |
| `accent` | `#6ee7a0` / `#12804a` | Color of the focus border, label and check (dark / light theme) |
| `motion` | `ParzProvider` | `'calm'`, `'bouncy'`, `'snappy'` |
| `icons` | — | Your own icons: `clear`, `show`, `hide`, `success`, `readOnly` |
| `labels` | EN | `clear`, `showPassword`, `hidePassword` |
| `ariaLabel` | — | Name for screen readers when there is no `label` |
| `className` / `style` | — | Set on the root element. The default width is 280 px; `style={{ width: '100%' }}` stretches the field |

All other attributes (`name`, `id`, `required`, `readOnly`, `disabled`, `maxLength`, `autoComplete`, `inputMode`, `onBlur`, `onKeyDown` and so on) go to the field itself. `ref` points to the `<input>` or `<textarea>`.

## Icons

`icon`, `iconEnd` and `icons` take an SVG or any React element, an image URL (`'/icons/mail.svg'`), Material (`'ms:mail'`, `'mi:mail'`) and built-in icons (`'bell'`). Your SVG keeps its colors; `currentColor` takes the icon color. Material icons load their font on their own. With `type="search"` there is a magnifier on the left; `icon={null}` removes it.

```tsx
<ParzInput icon={<MyIcon />} clearable icons={{ clear: 'ms:backspace' }} />
```

Set the icon size with `--pz-in-icon` (20 px) on the field or any parent. It doesn’t change the standard button icons.
