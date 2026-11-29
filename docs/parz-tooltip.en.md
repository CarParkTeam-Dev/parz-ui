# Parz Tooltip

`ParzTooltip` is the Parz UI tooltip. There is one per page, so it can flow from element to element.

- **nearby**: when the next element is within `flowRadius`, the tooltip flows to it. It resizes and stretches as it moves, and its tail reaches for the target;
- **far away**: it fades in place and springs up at the new element;
- **card on click**: `details`. The short tooltip grows into a card with a title, text, copying and links;
- **always on screen**: it picks a side with room, stays within the edges and moves with the element while scrolling. If the element leaves the screen, the tooltip hides;
- **phones**: opens with a long press or a tap (`touch`). After a long press it stays for another 1.6 seconds so you can finish reading;
- **keyboard**: appears at once when you reach the element with Tab; Esc hides it. Screen readers get it as the element’s description;
- **ParzProvider**: springs come from the `calm` / `bouncy` / `snappy` preset;
- **reduced motion**: with `prefers-reduced-motion` everything changes at once.

```tsx
import { ParzProvider, ParzTooltip, ParzButton } from '@carparkteam/parz-ui';
import '@carparkteam/parz-ui/style.css';

<ParzProvider motion="bouncy">
  <ParzTooltip content="Save">
    <ParzButton icon="ms:bookmark" iconOnly ariaLabel="Save" />
  </ParzTooltip>
  <ParzTooltip content="Share with friends">
    <ParzButton icon="ms:ios_share" iconOnly ariaLabel="Share with friends" />
  </ParzTooltip>
</ParzProvider>
```

There is no need to group tooltips: every `ParzTooltip` on the page is connected automatically. A tooltip doesn’t replace a button’s name, so set `ariaLabel` on icon-only buttons too. A mouse click hides the tooltip until the pointer leaves the element.

## Props

| Prop | Default | What it does |
|---|---|---|
| `content` | — | Text or elements. No buttons or links: the tooltip doesn’t take clicks. Empty content isn’t shown |
| `details` | — | Card on click, see below. Without `content`, there is only the card |
| `detailsWidth` | `300` | Card width, px. Smaller on narrow screens |
| `children` | — | One element, such as a button. A component must render a real page element. Plain text becomes reachable with the keyboard |
| `side` | `'top'` | `'top'`, `'bottom'`, `'left'`, `'right'`. Moves to another side when there is no room |
| `offset` | `10` | Distance from the element, px |
| `flowRadius` | `96` | How far apart element edges can be (px) for the tooltip to flow. Taken from the new element. `0`: only when they touch |
| `delay` | `400` | Delay before the first show, ms. No delay for the keyboard or when moving between elements |
| `hideDelay` | `120` | Delay before hiding, ms |
| `arrow` | `true` | Tail pointing at the element |
| `maxWidth` | `260` | Maximum width, px. Smaller on narrow screens |
| `touch` | `'hold'` | On touch screens: `'hold'` is a long press (the button itself won’t fire), `'tap'` is a tap, `'none'` never shows it |
| `theme` | `'dark'` | Page theme: the tooltip is light on `'dark'` and dark on `'light'` |
| `background` / `color` | — | Custom background and text colors |
| `motion` | `ParzProvider` | `'calm'`, `'bouncy'`, `'snappy'` |
| `labels` | English | `copy`, `copied`, `close`, `details` (name of a card without a title) |
| `disabled` | `false` | Don’t show the tooltip |
| `onOpenChange` | — | `(open: boolean) => void` |

## Card on click

```tsx
<ParzTooltip content="Share" details={{
  title: 'Share Parz UI',
  text: 'Copy the link and send it to your friends.',
  copy: 'https://dev.carpark.am/parz-ui',
  link: { label: 'Open the site', href: 'https://dev.carpark.am/parz-ui', newTab: true }
}}>
  <ParzButton icon="ms:ios_share" iconOnly ariaLabel="Share" />
</ParzTooltip>
```

| `details` field | What it does |
|---|---|
| `title` | Title |
| `text` | Text |
| `copy` | Text with a copy button. After copying, a check draws itself on the button |
| `onCopy` | `(value: string) => void`: the text was copied |
| `link` | One link or an array: `{ label, href, newTab, onClick }`. Without `href` it is a button. `javascript:` and other unsafe URLs don’t open |
| `content` | Any components below the text or a function `({ theme, close }) => …`, see below |

All fields are optional. The card opens with a mouse click, a tap, Enter or Space. It closes with another click on the element, the cross, a click outside or Esc. It also closes if the element leaves the screen. While it is open, other tooltips don’t appear; clicking a nearby element with `details` makes the card flow there. Focus moves into the card. If focus is still there when the card closes, it returns to the element. Use a button or plain text: a link would also open its own page. The button’s own `onClick` runs too.

### Components in the card

`content` takes any Parz components or your own.

```tsx
const settings = {
  title: 'Notifications',
  content: ({ theme, close }) => <>
    <ParzToggle checked={on} onChange={setOn} label="Show notifications" />
    <ParzSelect theme={theme} value={when} onChange={setWhen} options={options} />
    <ParzButton size="sm" onClick={close}>Done</ParzButton>
  </>
};

<ParzTooltip content="Notifications" details={settings}>
  <ParzButton icon="ms:notifications" iconOnly ariaLabel="Notifications" />
</ParzTooltip>
```

- `theme` is the theme for the components inside. The card contrasts with the page: `'light'` on a dark page, `'dark'` on a light one. If you set `background`, choose the theme yourself;
- on a light card, Button, Checkbox, Toggle, Slider, Range, Progress, Tabs and Expander get matching colors on their own. Colors from their props take priority. If you set your own `accent` on Checkbox, choose a matching `checkColor` too;
- `close()` closes the card;
- component popups open above the card, and choosing something in them doesn’t close it. If a list or popup is open, Esc closes it first;
- the card resizes with its content and scrolls when it doesn’t fit on screen;
- keep values outside the card: its content is removed when it closes;
- short `ParzTooltip` hints don’t appear inside the card.
