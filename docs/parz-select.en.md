# Parz Select

`ParzSelect` is the Parz UI select. Its popover springs out of the field, the highlight flows between options, and nested lists smoothly replace each other in the same panel.

- **always on screen**: the popover opens downward or, when there isn’t enough room below, on the side with more room. It never crosses the edges: it gets shorter and scrolls inside. The on-screen keyboard, screen rotation and page scrolling are taken into account;
- **bottom sheet**: on narrow screens (up to 640 px) the list slides up from the bottom. To close it, drag its top part down, tap the cross or tap outside;
- **search**: `searchable`. Looks through all levels at once and shows where each option is;
- **nested lists**: add `options` to an option, with as many levels as you need;
- **captions**: the field has `label`, `hint` and `error`; an option has `description`. All are optional;
- **keyboard**: ↑ ↓ move between options, Enter selects, → opens a nested list, ← or Backspace goes back, Esc closes. Start typing to search; without search, typing moves to the option that starts with those letters;
- **ParzProvider**: springs come from the `calm` / `bouncy` / `snappy` preset;
- **reduced motion**: with `prefers-reduced-motion` everything changes at once.

```tsx
import { useState } from 'react';
import { ParzProvider, ParzSelect } from '@carparkteam/parz-ui';
import '@carparkteam/parz-ui/style.css';

const options = [
  { value: 'am', label: 'Armenia', options: [
    { value: 'evn', label: 'Yerevan', description: 'Capital' },
    { value: 'gyumri', label: 'Gyumri' }
  ] },
  { value: 'online', label: 'Online' }
];
const [city, setCity] = useState<string | null>(null);

<ParzProvider motion="bouncy">
  <ParzSelect options={options} value={city} onChange={setCity}
    label="City" placeholder="Choose a city" searchable showPath />
</ParzProvider>
```

## Props

| Prop | Default | What it does |
|---|---|---|
| `options` | — | Options, see below |
| `value` | — | Selected value (controlled); `null` means nothing is selected |
| `defaultValue` | `null` | Initial value (uncontrolled) |
| `onChange` | — | `(value, option, path)`: the value, the option and its parents. After clearing: `(null, null, [])` |
| `onOpenChange` | — | `(open: boolean) => void` |
| `placeholder` | — | Text shown while nothing is selected |
| `searchable` | `false` | Search field |
| `filter` | — | Custom search check: `(query, option, path) => boolean` |
| `subselect` | `true` | `true`: a nested list opens as a separate step; `false`: all options in one list with headings |
| `showPath` | `false` | Show the parents in the field: “Armenia · Yerevan” |
| `label` | — | Label above the field; also the sheet title on phones |
| `hint` | — | Hint below the field |
| `error` | — | Error text: replaces the hint and highlights the field |
| `showDescriptions` | `true` | Show each option’s `description` |
| `clearable` | `false` | Clear button; on the keyboard, Delete or Backspace on the field |
| `presentation` | `'auto'` | `'auto'`, `'popover'` (always a popover) or `'sheet'` (always a bottom sheet) |
| `sheetBreakpoint` | `640` | Screen width (px) up to which `'auto'` opens the sheet |
| `maxHeight` | `360` | Maximum popover height, px |
| `size` | `'md'` | `'sm'`, `'md'`, `'lg'` |
| `theme` | `'dark'` | `'dark'` or `'light'` |
| `accent` | `#6ee7a0`, `#12804a` in the light theme | Color of the selected option and its check |
| `motion` | from `ParzProvider` | `'calm'`, `'bouncy'`, `'snappy'` |
| `name` | — | Form field name |
| `disabled` | `false` | Disabled |
| `labels` | English | `search`, `empty`, `back`, `clear`, `close`, `submenu` (read by screen readers) |
| `icons` | built-in | Replace the component’s own icons, see “Icons” |
| `ariaLabel` | — | Name for screen readers when there is no `label` |
| `id` | — | Set on the field button |
| `className` / `style` | — | Set on the root element. The default width is 280 px; `style={{ width: '100%' }}` stretches the field |

## Option

| Field | What it does |
|---|---|
| `value` | The value. Unique across the whole list, including nested ones |
| `label` | Name |
| `description` | Caption under the name. In search results, nested options show their parents instead |
| `icon` | Icon: SVG, image URL, Material or built-in, see “Icons” |
| `keywords` | Extra words that search also matches |
| `disabled` | Unavailable, along with the options in its nested list, if any |
| `options` | Nested list. Such an item cannot be selected itself |

## Icons

**Options** take an icon in the `icon` field. It is optional, and one list can mix different kinds:

| Kind | Example | Color |
|---|---|---|
| SVG or any React element | `icon: <MyIcon />` | Your fill and stroke stay as they are. `currentColor` takes the text color |
| Image URL: SVG, PNG, WebP and others | `icon: '/icons/city.svg'` | As in the file; `currentColor` has no effect |
| Material Symbols | `icon: 'ms:home'` or `'ms:home:outlined'` | Text color |
| Material Icons | `icon: 'mi:home'` or `'mi:home:round'` | Text color |
| Built-in icon | `icon: 'pin'` | Text color |

Find names for `ms:` and `mi:` in the [Google Fonts catalog](https://fonts.google.com/icons). When such icons are used, Select loads the font it needs from Google Fonts, unless you already load it yourself. SVGs, images and built-in icons don’t need it. Built-in names are the keys of `BUILTIN_ICONS`, exported by the library.

```tsx
import cityIcon from './city.svg'; // in Vite this is the file URL

const Globe = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="9" /><path d="M3 12h18" />
  </svg>
);

const options = [
  { value: 'online', label: 'Online', icon: <Globe /> },
  { value: 'city', label: 'City', icon: cityIcon },
  { value: 'home', label: 'Home', icon: 'ms:home' }
];
```

If a URL doesn’t look like an image (no leading `/`, `https:` or file extension), pass `<img src={url} alt="" />`. SVG code as a string (`'<svg>…'`) is not supported: paste it as JSX.

**Select’s own icons** are replaced with `icons`. The formats are the same; anything you leave out stays standard:

| Key | Where it is |
|---|---|
| `chevron` | Field arrow. Use a down arrow: it turns 180° when the list opens |
| `check` | Check on the selected option |
| `search` | Magnifier in the search field |
| `clear` | Clears the field and the search |
| `close` | Closes the bottom sheet |
| `back` | Goes up one level |
| `submenu` | Marks an option with a nested list |

```tsx
<ParzSelect options={options} searchable clearable
  icons={{ chevron: <ArrowDown />, check: 'ms:check_circle', search: '/icons/search.svg' }} />
```

**Size:** `--pz-sel-icon` for option icons (20 px) and `--pz-sel-ui-icon` for icons set with `icons` (18 px). Set them on `:root`: the panel opens in `body`, so variables set on the field don’t reach it.
