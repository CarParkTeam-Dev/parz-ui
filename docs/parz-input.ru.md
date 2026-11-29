# Parz Input

`ParzInput` — поле ввода Parz UI. Подпись пружиной перетекает наверх, рамка мягко вырастает, а от места нажатия расходится капля.

- **подписи**: `label` над полем или внутри него, `placeholder`, `hint` и `error`. Все необязательны;
- **ошибка**: поле вздрагивает, подсказка плавно сменяется текстом ошибки, и место под него раскрывается без рывка;
- **очистка**: `clearable`. Старый текст тает волной, а само поле сразу пустое; многострочное поле при этом мягко сжимается;
- **пароль**: кнопка показывает и скрывает его, курсор остаётся на месте. Пока пароль виден, проверка орфографии выключена;
- **много строк**: `multiline`. Поле растёт до `maxRows` (по умолчанию 8 строк) или `maxHeight`, дальше прокручивается;
- **длинный текст**: края мягко тают там, где текст не поместился. В многострочном поле вместо системной полосы прокрутки — бегунок в стиле Parz. Ширину затенения задаёт `--pz-in-fade` (32 px);
- **счётчик**: `showCount`. Цифры меняются через Parz Number Flow;
- **только чтение**: `readOnly`. Поле без заливки, с тонкой рамкой и замком; текст можно выделить и скопировать;
- **формы**: `name`, `required`, автозаполнение и сброс формы работают как у обычного поля;
- **ParzProvider**: пружины берутся из пресета `calm` / `bouncy` / `snappy`;
- **меньше движения**: при `prefers-reduced-motion` всё меняется сразу.

```tsx
import { useState } from 'react';
import { ParzProvider, ParzInput } from '@carparkteam/parz-ui';
import '@carparkteam/parz-ui/style.css';

const [email, setEmail] = useState('');
const bad = email !== '' && !email.includes('@');

<ParzProvider motion="bouncy">
  <ParzInput type="email" value={email} onChange={setEmail} icon="ms:mail" clearable
    label="Почта" labelPosition="floating" hint="Пришлём на неё чек" error={bad ? 'Проверьте адрес' : undefined} />
  <ParzInput label="Комментарий" multiline maxRows={6} showCount maxLength={300} />
</ParzProvider>
```

## Пропсы

| Проп | По умолчанию | Что делает |
|---|---|---|
| `value` | — | Текст (управляемый режим) |
| `defaultValue` | `''` | Начальный текст (неуправляемый режим) |
| `onChange` | — | `(value, event)` — каждое изменение, в том числе очистка кнопкой |
| `type` | `'text'` | `'text'`, `'email'`, `'password'`, `'search'`, `'tel'`, `'url'`, `'number'`. Значение всегда строка |
| `multiline` | `false` | Поле на много строк, растёт вместе с текстом |
| `rows` | `3` | Сколько строк видно сразу при `multiline` |
| `maxRows` | `8` | До скольких строк растёт, дальше прокручивается. Если задан только `maxHeight`, предела в строках нет |
| `maxHeight` | — | Наибольшая высота многострочного поля, px. Если задан и `maxRows`, действует меньший предел. Одна строка видна всегда |
| `label` | — | Подпись поля |
| `labelPosition` | `'top'` | `'top'` — над полем, `'floating'` — внутри, при вводе уходит наверх. С `prefix` или `suffix` подпись сразу наверху |
| `placeholder` | — | Текст в пустом поле. При `floating` виден, когда подпись наверху |
| `hint` | — | Подсказка под полем |
| `error` | — | Текст ошибки: заменяет подсказку, поле вздрагивает |
| `success` | `false` | Галочка «всё верно». При ошибке не показывается |
| `showCount` | `false` | Счётчик символов; с `maxLength` — «12 / 50» |
| `clearable` | `false` | Кнопка очистки, когда есть текст |
| `revealable` | `true` | Кнопка показа пароля при `type="password"` |
| `icon` / `iconEnd` | — | Значок слева / справа, см. «Иконки» |
| `prefix` / `suffix` | — | Текст или элемент до / после ввода: `'+374'`, `'֏'`. В значение не входит |
| `size` | `'md'` | `'sm'`, `'md'`, `'lg'`. С подписью над полем высота та же, что у Parz Select |
| `theme` | `'dark'` | `'dark'` или `'light'` |
| `accent` | `#6ee7a0` / `#12804a` | Цвет рамки при вводе, подписи и галочки (для тёмной / светлой темы) |
| `motion` | `ParzProvider` | `'calm'`, `'bouncy'`, `'snappy'` |
| `icons` | — | Свои значки: `clear`, `show`, `hide`, `success`, `readOnly` |
| `labels` | EN | `clear`, `showPassword`, `hidePassword` |
| `ariaLabel` | — | Имя для экранных дикторов, если нет `label` |
| `className` / `style` | — | На корневом элементе. Ширина по умолчанию 280 px, `style={{ width: '100%' }}` растянет поле |

Остальные атрибуты (`name`, `id`, `required`, `readOnly`, `disabled`, `maxLength`, `autoComplete`, `inputMode`, `onBlur`, `onKeyDown` и другие) передаются самому полю. `ref` указывает на `<input>` или `<textarea>`.

## Иконки

`icon`, `iconEnd` и `icons` принимают SVG или любой элемент React, адрес картинки (`'/icons/mail.svg'`), Material (`'ms:mail'`, `'mi:mail'`) и встроенные значки (`'bell'`). Цвета вашего SVG не меняются, `currentColor` берёт цвет значка. Для Material нужный шрифт загрузится сам. При `type="search"` слева стоит лупа, `icon={null}` её уберёт.

```tsx
<ParzInput icon={<MyIcon />} clearable icons={{ clear: 'ms:backspace' }} />
```

Размер значков задаёт `--pz-in-icon` (20 px) на поле или любом родителе. Он не меняет стандартные значки кнопок.
