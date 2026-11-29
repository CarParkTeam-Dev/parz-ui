# Parz Dialog

`ParzDialog` — окно Parz UI для чего угодно: формы, настроек, вопроса, фото или условий. Внутри работают любые компоненты, свои и Parz.

- **два вида**: обычное окно вырастает пружиной из места нажатия, панель выезжает снизу. На узких и широких экранах вид может быть разным;
- **всегда на экране**: длинное содержимое прокручивается, заголовок и кнопки остаются на месте. Экранная клавиатура учитывается;
- **клавиатура**: Tab не выходит из окна, Esc закрывает его, но сначала открытый внутри список. После закрытия фокус возвращается туда, откуда окно открыли;
- **несколько окон**: новое открывается сверху, Esc закрывает верхнее;
- **замены окон браузера**: `parzAlert`, `parzConfirm`, `parzPrompt`, а `parzOpen` открывает любое своё окно из кода;
- **ParzProvider**: пружины берутся из пресета `calm` / `bouncy` / `snappy`;
- **меньше движения**: при `prefers-reduced-motion` всё меняется сразу.

```tsx
import { useState } from 'react';
import { ParzProvider, ParzDialog, ParzButton, ParzInput } from '@carparkteam/parz-ui';
import '@carparkteam/parz-ui/style.css';

const [open, setOpen] = useState(false);

<ParzProvider motion="bouncy">
  <ParzDialog open={open} onOpenChange={setOpen} title="Профиль" view={{ narrow: 'sheet' }}
    footer={({ close }) => <ParzButton onClick={close}>Сохранить</ParzButton>}>
    {({ theme }) => <ParzInput theme={theme} label="Имя" />}
  </ParzDialog>
</ParzProvider>
```

Передавайте `theme` компонентам, у которых она есть: Select, Input. Button, Checkbox, Toggle, Slider, Range, Progress, Tabs и Expander сами получают подходящие цвета. Чтобы при открытии фокус встал на нужный элемент, добавьте ему или его обёртке `data-autofocus`.

## Вид

```tsx
<ParzDialog view="sheet" />                                  // панель снизу на всех экранах
<ParzDialog view={{ narrow: 'sheet' }} />                    // только на узких, на широких — окно
<ParzDialog view={{ wide: 'sheet' }} />                      // только на широких, на узких — окно
```

По умолчанию на всех экранах обычное окно. Если указать только `narrow` или `wide`, на другом экране будет `'window'`. Узкий экран — до `breakpoint` (640 px).

## Вместо alert, confirm и prompt

Один раз поставьте `<ParzDialogs />` в корне приложения, внутри `ParzProvider`:

```tsx
<ParzProvider>
  <App />
  <ParzDialogs view={{ narrow: 'sheet' }} labels={{ ok: 'ОК', cancel: 'Отмена', required: 'Заполните поле', error: 'Что-то пошло не так' }} />
</ParzProvider>
```

Затем вызывайте окна где угодно, не только в компонентах:

```tsx
await parzAlert('Готово', { text: 'Изменения сохранены.' });

if (await parzConfirm('Удалить файл?', { danger: true, onConfirm: () => removeFile() })) showList();

const name = await parzPrompt('Новая папка', { required: true }); // null — отменили
```

Первый параметр — заголовок или объект с настройками. Вопросы показываются по одному. Если новый вопрос появился из `onConfirm`, он откроется сверху. Если `<ParzDialogs />` нет, появится обычное окно браузера и предупреждение в консоли.

| Настройка | Что делает |
|---|---|
| `title` / `text` | Заголовок и текст |
| `content` | Свои элементы под текстом |
| `okLabel` / `cancelLabel` | Подписи кнопок |
| `danger` | Красная кнопка. В `parzConfirm` фокус будет на «Отмена» |
| `view` | Вид только для этого окна |
| `blur` / `dim` | Размытие и затенение только для этого окна |
| `onConfirm` | Действие по кнопке «ОК». Пока Promise выполняется, на кнопке загрузка и окно не закрыть. При ошибке окно останется и покажет её `message` |
| `defaultValue`, `required`, `validate` | Только `parzPrompt`: начальный текст, обязательное поле и проверка, которая возвращает текст ошибки |
| `input` | Только `parzPrompt`: настройки Parz Input, например `label`, `type`, `multiline` |

Размытие и затенение можно задать для всех окон сразу: `<ParzDialogs blur={16} dim={0.3} />`. Для отдельного окна их можно изменить, а `blur: false` выключает размытие: `parzConfirm('Удалить?', { blur: false })`.

### Что можно перехватить

| В коде | Что сделать |
|---|---|
| `alert()` | `<ParzDialogs captureAlert />` покажет его в окне Parz. **Код после `alert()` не ждёт**, пока окно закроют. Если ждать нужно, используйте `await parzAlert()` |
| `confirm()` | Заменить на `await parzConfirm()` |
| `prompt()` | Заменить на `await parzPrompt()` |

`confirm()` и `prompt()` автоматически не перехватываются. Браузер останавливает на них код и сразу получает ответ, а окно на странице так не может. Если подменить `confirm()`, условие `if (confirm('Удалить?'))` всегда сработает как «да», ещё до ответа. Окна самого браузера — запрос доступа к камере, вход на сайт, «Покинуть страницу?» — заменить нельзя.

## Любое окно из кода

`parzOpen` открывает своё окно и возвращает результат. Ему тоже нужен `<ParzDialogs />`.

```tsx
const answer = await parzOpen<string>({
  title: 'Как вам Parz UI?',
  view: { narrow: 'sheet' },
  children: ({ close }) => <>
    <ParzButton onClick={() => close('good')}>Отлично</ParzButton>
    <ParzButton onClick={() => close('ok')}>Нормально</ParzButton>
  </>,
  beforeClose: () => parzConfirm('Выйти без ответа?')
});
```

Принимает пропсы `ParzDialog`, кроме `open` и `onOpenChange`. `close(result)` закрывает окно и возвращает результат. Если закрыть его иначе, вернётся `undefined`. `beforeClose(reason)` вызывается перед закрытием без результата: верните `false` или Promise с `false`, чтобы окно осталось. Если внутри меняются данные, вынесите содержимое в отдельный компонент со своим состоянием.

## Пропсы

| Проп | По умолчанию | Что делает |
|---|---|---|
| `open` | — | Открыто ли окно |
| `onOpenChange` | — | `(open, reason)` — окно просят закрыть: `'escape'`, `'outside'`, `'close'`, `'swipe'` или `'action'`. Само оно не закрывается, поменяйте `open` |
| `title` | — | Заголовок |
| `subtitle` | — | Подпись под заголовком. Можно задать и без `title`, тогда добавьте `ariaLabel` |
| `children` / `footer` | — | Содержимое и нижняя строка с кнопками. Элементы или функция `({ close, view, theme }) => …` |
| `view` | `'window'` | `'window'`, `'sheet'` или `{ narrow, wide }`, см. ниже |
| `breakpoint` | `640` | До какой ширины (px) экран считается узким |
| `width` / `sheetWidth` | `440` / `560` | Ширина окна / панели снизу, px. На маленьком экране — не шире него |
| `blur` | `false` | Размытие страницы под окном: `true` — 12 px, число — своя сила в px (до 100) |
| `dim` | `0.5`, в светлой теме `0.4` | Затенение страницы: от `0` (нет) до `1` (сплошной цвет). Работает и без `blur` |
| `padded` | `true` | `false` убирает отступы: для фото, видео или карты |
| `dismissible` | `true` | `false` — закрыть можно только из содержимого: выключает Esc, нажатие мимо, крестик и смахивание |
| `closeOnEsc` / `closeOnOutside` | `true` | Закрывать клавишей Esc / нажатием мимо |
| `showClose` / `swipe` | `true` | Крестик / смахивание панели вниз за верхнюю часть |
| `sheetCloseSide` | `'start'` | Где крестик в `sheet`: `'start'` — слева, заголовок сразу за ним; `'end'` — справа, а заголовок слева. При письме справа налево стороны меняются. Без крестика заголовок стоит в начале строки |
| `theme` | `'dark'` | `'dark'` или `'light'` |
| `motion` | `ParzProvider` | `'calm'`, `'bouncy'`, `'snappy'` |
| `role` | `'dialog'` | `'alertdialog'` — для важного вопроса |
| `ariaLabel` / `closeLabel` | — / `'Close'` | Имя окна, если нет `title` / подпись крестика |
| `className` / `style` | — | На самом окне |
