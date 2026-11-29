import { useMemo, useState } from 'react';
import { ParzInput, ParzProvider, ParzTabs, ParzToggle, ParzButton, ParzColorPicker, ParzSlider, type ParzInputIcons, type ParzInputLabelPosition, type ParzInputProps, type ParzInputSize, type ParzMotionPreset } from '../lib';
import { Sec } from './App';
import { useT } from './i18n';

function Tabs<V extends string>({ label, value, options, onChange }: { label: string; value: V; options: [V, string][]; onChange: (v: V) => void }) {
  const t = useT();
  return <ParzTabs size="md" overflow="more" moreLabel={t('Ещё')} ariaLabel={label} value={value} onChange={onChange}
    options={options.map(([v, l]) => ({ value: v, label: l }))} />;
}

type Kind = 'text' | 'email' | 'password' | 'search' | 'number' | 'multi';
type IconKind = 'none' | 'ms' | 'svg';
type O = {
  motion: ParzMotionPreset; kind: Kind; size: ParzInputSize; pos: ParzInputLabelPosition; icon: IconKind; ui: boolean; label: boolean; placeholder: boolean; hint: boolean;
  error: boolean; success: boolean; count: boolean; clear: boolean; reveal: boolean; affix: boolean; required: boolean; readOnly: boolean; disabled: boolean; accent: string;
  limit: 'rows' | 'px'; maxRows: number; maxHeight: number;
};
const O0: O = {
  motion: 'bouncy', kind: 'text', size: 'md', pos: 'floating', icon: 'ms', ui: false, label: true, placeholder: true, hint: true,
  error: false, success: false, count: false, clear: true, reveal: true, affix: false, required: false, readOnly: false, disabled: false, accent: '',
  limit: 'rows', maxRows: 8, maxHeight: 200
};
type Info = { label: string; placeholder: string; hint: string; error: string; ms: string; prefix?: string; suffix?: string; auto?: string };
const INFO: Record<Kind, Info> = {
  text: { label: 'Имя', placeholder: 'Как к вам обращаться', hint: 'Его увидят другие', error: 'Введите имя', ms: 'ms:person', prefix: '@', auto: 'off' },
  email: { label: 'Почта', placeholder: 'name@example.com', hint: 'Пришлём на неё чек', error: 'Проверьте адрес', ms: 'ms:mail', suffix: '.com', auto: 'off' },
  password: { label: 'Пароль', placeholder: 'Не меньше 8 символов', hint: 'Не меньше 8 символов', error: 'Пароль слишком короткий', ms: 'ms:lock', prefix: '#', auto: 'new-password' },
  search: { label: 'Поиск', placeholder: 'Что найти?', hint: 'Можно искать по названию', error: 'Ничего не найдено', ms: 'ms:search', suffix: '/', auto: 'off' },
  number: { label: 'Сумма', placeholder: '0', hint: 'Только цифры', error: 'Введите сумму', ms: 'ms:payments', suffix: '֏', auto: 'off' },
  multi: { label: 'Комментарий', placeholder: 'Расскажите подробнее', hint: 'Поле растёт вместе с текстом', error: 'Напишите комментарий', ms: 'ms:chat', prefix: '—' }
};
const pen = <svg viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="#7aa7ff" /><path d="M14 6l4 4" stroke="#fff" strokeWidth="1.6" /></svg>;
const UI_ICONS: Partial<ParzInputIcons> = { clear: 'ms:backspace', show: 'ms:lock', hide: 'ms:lock_open', success: 'ms:verified', readOnly: 'ms:edit_off' };

function codeFor(o: O, t: (k: string) => string) {
  const i = INFO[o.kind], a = ['value={value}', 'onChange={setValue}'];
  if (o.kind === 'multi') a.push('multiline', ...(o.limit === 'px' ? [`maxHeight={${o.maxHeight}}`] : o.maxRows !== 8 ? [`maxRows={${o.maxRows}}`] : []));
  else if (o.kind !== 'text') a.push(`type="${o.kind}"`);
  if (o.label) { a.push(`label="${t(i.label)}"`); if (o.pos !== 'top') a.push(`labelPosition="${o.pos}"`); } else a.push(`ariaLabel="${t(i.label)}"`);
  if (o.placeholder) a.push(`placeholder="${t(i.placeholder)}"`);
  if (o.hint) a.push(`hint="${t(i.hint)}"`);
  if (o.error) a.push(`error="${t(i.error)}"`);
  if (o.success) a.push('success');
  if (o.icon === 'ms') a.push(`icon="${i.ms}"`);
  if (o.icon === 'svg') a.push('icon={<Pen />}');
  if (o.kind === 'search' && o.icon === 'none') a.push('icon={null}');
  if (o.affix && i.prefix) a.push(`prefix="${i.prefix}"`);
  if (o.affix && i.suffix) a.push(`suffix="${i.suffix}"`);
  if (o.clear) a.push('clearable');
  if (o.kind === 'password' && !o.reveal) a.push('revealable={false}');
  if (o.count) a.push('showCount', ...(o.kind === 'number' ? [] : [`maxLength={${o.kind === 'multi' ? 300 : 40}}`]));
  if (o.size !== 'md') a.push(`size="${o.size}"`);
  if (o.accent) a.push(`accent="${o.accent}"`);
  if (o.ui) a.push(`icons={{ clear: 'ms:backspace', show: 'ms:lock', hide: 'ms:lock_open', success: 'ms:verified', readOnly: 'ms:edit_off' }}`);
  if (o.required) a.push('required');
  if (o.readOnly) a.push('readOnly');
  if (o.disabled) a.push('disabled');
  return [`import { useState } from 'react';`, `import { ParzProvider, ParzInput } from '@carparkteam/parz-ui';`, `import '@carparkteam/parz-ui/style.css';`, ``,
    ...(o.icon === 'svg' ? [`const Pen = () => (`, `  <svg viewBox="0 0 24 24">`, `    <path d="M4 20l1-5L16 4l4 4L9 19z" fill="#7aa7ff" />`, `  </svg>`, `);`] : []),
    `const [value, setValue] = useState('');`, ``,
    `<ParzProvider motion="${o.motion}">`, `  <ParzInput\n    ${a.join('\n    ')}\n  />`, `</ParzProvider>`].join('\n');
}

export function useInputLabels() {
  const t = useT();
  return { clear: t('Очистить'), showPassword: t('Показать пароль'), hidePassword: t('Скрыть пароль') };
}

export function InputEditor() {
  const t = useT();
  const labels = useInputLabels();
  const [o, setO] = useState<O>(O0);
  const [value, setValue] = useState('');
  const [copied, setCopied] = useState(false);
  const upd = (p: Partial<O>) => setO(x => ({ ...x, ...p }));
  const code = useMemo(() => codeFor(o, t), [o, t]);
  const copy = async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* буфер недоступен */ } };
  type Flag = { [K in keyof O]: O[K] extends boolean ? K : never }[keyof O];
  const toggle = (k: Flag, text: string) => <ParzToggle className="chk" checked={o[k]} onChange={x => upd({ [k]: x })} label={text} />;
  const i = INFO[o.kind], multi = o.kind === 'multi';

  const props: ParzInputProps = {
    value, onChange: v => setValue(v), labels, ariaLabel: t(i.label), autoComplete: i.auto,
    ...(multi ? { multiline: true, ...(o.limit === 'px' ? { maxHeight: o.maxHeight } : { maxRows: o.maxRows }) } : { type: o.kind as Exclude<Kind, 'multi'> }),
    label: o.label ? t(i.label) : undefined, labelPosition: o.pos, placeholder: o.placeholder ? t(i.placeholder) : undefined,
    hint: o.hint ? t(i.hint) : undefined, error: o.error ? t(i.error) : undefined, success: o.success,
    icon: o.icon === 'ms' ? i.ms : o.icon === 'svg' ? pen : null, icons: o.ui ? UI_ICONS : undefined,
    prefix: o.affix ? i.prefix : undefined, suffix: o.affix ? i.suffix : undefined,
    clearable: o.clear, revealable: o.reveal, showCount: o.count, maxLength: o.count && o.kind !== 'number' ? (multi ? 300 : 40) : undefined,
    size: o.size, accent: o.accent || undefined, required: o.required, readOnly: o.readOnly, disabled: o.disabled
  };
  const panel = (bg: 'dark' | 'light') => (
    <div className={`tg-stage tg-stage--${bg} cp-stage`}>
      <span className="tg-cap">{bg === 'dark' ? t('Тёмный фон') : t('Светлый фон')}</span>
      <ParzInput key={multi ? 'm' : 's'} theme={bg} {...props} />
    </div>
  );

  return (
    <div className="ed">
      <aside className="ctl" aria-label={t('Настройки поля ввода')}>
        <Sec title={t('Движение')}>
          <Tabs label={t('Движение')} value={o.motion} options={[['calm', 'Calm'], ['bouncy', 'Bouncy'], ['snappy', 'Snappy']]} onChange={x => upd({ motion: x })} />
        </Sec>
        <Sec title={t('Поле')}>
          <div className="cp-segs">
            <Tabs label={t('Вид поля')} value={o.kind} options={[['text', t('Текст')], ['password', t('Пароль')], ['multi', t('Много строк')], ['email', t('Почта')], ['search', t('Поиск')], ['number', t('Число')]]}
              onChange={x => { upd({ kind: x }); setValue(''); }} />
          </div>
          {multi && <div className="cp-segs in-limit">
            <span>{t('Наибольшая высота')}</span>
            <Tabs label={t('Наибольшая высота')} value={o.limit} options={[['rows', t('В строках')], ['px', t('В пикселях')]]} onChange={x => upd({ limit: x })} />
            {o.limit === 'rows'
              ? <ParzSlider key="r" value={o.maxRows} onChange={x => upd({ maxRows: x })} min={3} max={16} step={1} label="maxRows" formatValue={x => String(x)} />
              : <ParzSlider key="p" value={o.maxHeight} onChange={x => upd({ maxHeight: x })} min={100} max={400} step={10} label="maxHeight" formatValue={x => `${x}px`} />}
          </div>}
          {toggle('clear', t('Кнопка очистки'))}
          {o.kind === 'password' && toggle('reveal', t('Кнопка показа пароля'))}
          {toggle('count', t('Счётчик символов'))}
          {toggle('affix', t('Текст до или после ввода'))}
        </Sec>
        <Sec title={t('Тексты')}>
          {toggle('label', t('Подпись'))}
          {o.label && <div className="cp-segs">
            <Tabs label={t('Где подпись')} value={o.pos} options={[['floating', t('Внутри поля')], ['top', t('Над полем')]]} onChange={x => upd({ pos: x })} />
          </div>}
          {toggle('placeholder', t('Текст в пустом поле'))}
          {toggle('hint', t('Подсказка под полем'))}
          {toggle('error', t('Ошибка'))}
        </Sec>
        <Sec title={t('Иконки')}>
          <div className="cp-segs">
            <Tabs label={t('Иконка')} value={o.icon} options={[['ms', 'Material'], ['svg', 'SVG'], ['none', t('Без иконок')]]} onChange={x => upd({ icon: x })} />
          </div>
          {toggle('ui', t('Свои значки кнопок и галочки'))}
        </Sec>
        <Sec title={t('Вид')}>
          <div className="cp-segs">
            <Tabs label={t('Размер')} value={o.size} options={[['sm', 'S'], ['md', 'M'], ['lg', 'L']]} onChange={x => upd({ size: x })} />
            <ParzColorPicker mode="popover" label={t('Акцент')} value={o.accent || '#6ee7a0'} onChange={v => upd({ accent: v })} alpha={false} />
          </div>
          {toggle('success', t('Всё верно'))}
          {toggle('required', t('Обязательное поле'))}
          {toggle('readOnly', t('Только чтение'))}
          {toggle('disabled', t('Отключён'))}
          <div className="days-btns"><ParzButton size="sm" variant="outline" icon="ms:restart_alt" onClick={() => { setO(O0); setValue(''); }}>{t('По умолчанию')}</ParzButton></div>
        </Sec>
      </aside>

      <section className="stage">
        <ParzProvider motion={o.motion}>
          <div className="tg-stages">{panel('dark')}{panel('light')}</div>
        </ParzProvider>
        <p className="logo-hint">{t('Нажмите на поле — подпись уйдёт наверх. Введите текст и очистите его: он растает волной. Включите ошибку — она сменит подсказку, а поле вздрогнет.')}</p>
        <div className="code">
          <div className="code-h"><b>{t('Код')}</b><button onClick={copy}>{copied ? t('Скопировано') : t('Скопировать')}</button></div>
          <pre><code>{code}</code></pre>
        </div>
      </section>
    </div>
  );
}
