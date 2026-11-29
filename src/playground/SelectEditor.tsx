import { useMemo, useState, type ReactNode } from 'react';
import { ParzSelect, ParzProvider, ParzTabs, ParzToggle, ParzButton, ParzColorPicker, type ParzMotionPreset, type ParzSelectIcons, type ParzSelectOption, type ParzSelectPresentation, type ParzSelectSize } from '../lib';
import { Sec } from './App';
import { useT } from './i18n';

function Tabs<V extends string>({ label, value, options, onChange }: { label: string; value: V; options: [V, string][]; onChange: (v: V) => void }) {
  const t = useT();
  return <ParzTabs size="md" overflow="more" moreLabel={t('Ещё')} ariaLabel={label} value={value} onChange={onChange}
    options={options.map(([v, l]) => ({ value: v, label: l }))} />;
}

/* ---------- примеры значков ---------- */
export type IconSet = 'ms' | 'builtin' | 'svg' | 'url' | 'none';
type Place = 'am' | 'ge' | 'it' | 'online' | 'soon';
const MS: Record<Place, string> = { am: 'ms:landscape', ge: 'ms:forest', it: 'ms:local_pizza', online: 'ms:language', soon: 'ms:schedule' };
const BUILTIN: Record<Place, string> = { am: 'pin', ge: 'ticket', it: 'film', online: 'bell', soon: 'search' };
const stroke = (d: string) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
/* разные svg: контур цветом текста и цветные с заливкой — цвета внутри остаются своими */
const SVG: Record<Place, ReactNode> = {
  am: <svg viewBox="0 0 24 24"><path d="M1 20 9 6l5 8 2-3 7 9z" fill="#7aa7ff" /><path d="M9 6l3 5-3 2-3-2z" fill="#fff" /></svg>,
  ge: <svg viewBox="0 0 24 24"><path d="M12 2 5 12h3l-4 6h16l-4-6h3z" fill="#34d27b" /><path d="M11 18h2v4h-2z" fill="#a8703a" /></svg>,
  it: <svg viewBox="0 0 24 24"><path d="M3 6c6-3 12-3 18 0l-9 16z" fill="#ffc24d" /><circle cx="10" cy="10" r="1.8" fill="#ff4d5e" /><circle cx="14" cy="12" r="1.6" fill="#ff4d5e" /></svg>,
  online: stroke('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'),
  soon: stroke('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2')
};
const file = (color: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="${color}"/><circle cx="9" cy="9" r="3" fill="#fff" opacity=".55"/></svg>`)}`;
const URLS: Record<Place, string> = { am: file('#ff9f0a'), ge: file('#ff453a'), it: file('#34d27b'), online: file('#4d9bff'), soon: file('#8b8b96') };
const ICONS: Record<IconSet, Partial<Record<Place, ReactNode>>> = { ms: MS, builtin: BUILTIN, svg: SVG, url: URLS, none: {} };
/** Свои значки самого компонента: часть — svg, часть — Material. */
const UI_ICONS: Partial<ParzSelectIcons> = {
  chevron: stroke('M12 5v14M6 13l6 6 6-6'), check: 'ms:check_circle', search: 'ms:manage_search', clear: 'ms:backspace',
  close: 'ms:keyboard_arrow_down', back: 'ms:arrow_back', submenu: 'ms:arrow_forward'
};

/** Города по странам — для редактора и карточки в каталоге. */
export function cityOptions(t: (k: string) => string, set: IconSet = 'ms'): ParzSelectOption[] {
  const ic = ICONS[set];
  return [
    { value: 'am', label: t('Армения'), icon: ic.am, description: t('3 города'), options: [
      { value: 'evn', label: t('Ереван'), description: t('Столица') },
      { value: 'gyumri', label: t('Гюмри') },
      { value: 'dilijan', label: t('Дилижан'), description: t('Город в горах') }
    ] },
    { value: 'ge', label: t('Грузия'), icon: ic.ge, description: t('2 города'), options: [
      { value: 'tbs', label: t('Тбилиси'), description: t('Столица') },
      { value: 'batumi', label: t('Батуми'), description: t('У моря') }
    ] },
    { value: 'it', label: t('Италия'), icon: ic.it, description: t('По областям'), options: [
      { value: 'lazio', label: t('Лацио'), options: [{ value: 'rome', label: t('Рим'), description: t('Столица') }] },
      { value: 'lombardy', label: t('Ломбардия'), options: [{ value: 'milan', label: t('Милан') }, { value: 'bergamo', label: t('Бергамо') }] }
    ] },
    { value: 'online', label: t('Онлайн'), icon: ic.online, description: t('Из любого города') },
    { value: 'soon', label: t('Другие страны'), icon: ic.soon, description: t('Пока недоступно'), disabled: true }
  ];
}

type O = {
  motion: ParzMotionPreset; presentation: ParzSelectPresentation; size: ParzSelectSize; search: boolean; placeholder: boolean; sub: boolean; path: boolean;
  label: boolean; hint: boolean; desc: boolean; error: boolean; clear: boolean; disabled: boolean; accent: string; icons: IconSet; ui: boolean;
};
const O0: O = {
  motion: 'bouncy', presentation: 'auto', size: 'md', search: true, placeholder: true, sub: true, path: true,
  label: true, hint: true, desc: true, error: false, clear: true, disabled: false, accent: '', icons: 'ms', ui: false
};

const CODE: Record<IconSet, { top: string[]; am: string; online: string }> = {
  ms: { top: [], am: `, icon: 'ms:landscape'`, online: `, icon: 'ms:language'` },
  builtin: { top: [], am: `, icon: 'pin'`, online: `, icon: 'bell'` },
  svg: {
    top: [`const Mountain = () => (`, `  <svg viewBox="0 0 24 24">`, `    <path d="M1 20 9 6l5 8 2-3 7 9z" fill="#7aa7ff" />`, `  </svg>`, `);`,
      `const Globe = () => (`, `  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">`, `    <circle cx="12" cy="12" r="9" /><path d="M3 12h18" />`, `  </svg>`, `);`],
    am: ', icon: <Mountain />', online: ', icon: <Globe />'
  },
  url: { top: [], am: `, icon: '/icons/armenia.svg'`, online: `, icon: '/icons/online.svg'` },
  none: { top: [], am: '', online: '' }
};
function codeFor(o: O, t: (k: string) => string) {
  const c = CODE[o.icons];
  const a = ['options={options}', 'value={city}', 'onChange={setCity}'];
  if (o.placeholder) a.push(`placeholder="${t('Выберите город')}"`);
  if (o.label) a.push(`label="${t('Город')}"`);
  else a.push(`ariaLabel="${t('Город')}"`);
  if (o.hint) a.push(`hint="${t('Где вам удобнее')}"`);
  if (o.error) a.push(`error="${t('Выберите город из списка')}"`);
  if (o.search) a.push('searchable');
  if (!o.sub) a.push('subselect={false}');
  if (o.path) a.push('showPath');
  if (!o.desc) a.push('showDescriptions={false}');
  if (o.clear) a.push('clearable');
  if (o.presentation !== 'auto') a.push(`presentation="${o.presentation}"`);
  if (o.size !== 'md') a.push(`size="${o.size}"`);
  if (o.accent) a.push(`accent="${o.accent}"`);
  if (o.ui) a.push('icons={icons}');
  if (o.disabled) a.push('disabled');
  return [`import { useState } from 'react';`, `import { ParzProvider, ParzSelect } from '@carparkteam/parz-ui';`, `import '@carparkteam/parz-ui/style.css';`, ``,
    ...c.top, ...(c.top.length ? [''] : []),
    ...(o.ui ? [`const ArrowDown = () => (`, `  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">`, `    <path d="M12 5v14M6 13l6 6 6-6" />`, `  </svg>`, `);`,
      `const icons = {`, `  chevron: <ArrowDown />,`, `  check: 'ms:check_circle',`, `  search: 'ms:manage_search',`, `  clear: 'ms:backspace',`,
      `  close: 'ms:keyboard_arrow_down',`, `  back: 'ms:arrow_back',`, `  submenu: 'ms:arrow_forward'`, `};`, ``] : []),
    `const options = [`,
    `  { value: 'am', label: '${t('Армения')}'${c.am}, options: [`,
    `    { value: 'evn', label: '${t('Ереван')}', description: '${t('Столица')}' },`,
    `    { value: 'gyumri', label: '${t('Гюмри')}' }`,
    `  ] },`,
    `  { value: 'online', label: '${t('Онлайн')}'${c.online} }`,
    `];`,
    `const [city, setCity] = useState<string | null>(null);`, ``,
    `<ParzProvider motion="${o.motion}">`, `  <ParzSelect\n    ${a.join('\n    ')}\n  />`, `</ParzProvider>`].join('\n');
}

export function useSelectLabels() {
  const t = useT();
  return { search: t('Поиск'), empty: t('Ничего не найдено'), back: t('Назад'), clear: t('Очистить'), close: t('Закрыть'), submenu: t('открывает список') };
}

export function SelectEditor() {
  const t = useT();
  const labels = useSelectLabels();
  const [o, setO] = useState<O>(O0);
  const [city, setCity] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const upd = (p: Partial<O>) => setO(x => ({ ...x, ...p }));
  const options = useMemo(() => cityOptions(t, o.icons), [t, o.icons]);
  const code = useMemo(() => codeFor(o, t), [o, t]);
  const copy = async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* буфер недоступен */ } };
  const toggle = (k: 'search' | 'placeholder' | 'sub' | 'path' | 'label' | 'hint' | 'desc' | 'error' | 'clear' | 'disabled' | 'ui', text: string) =>
    <ParzToggle className="chk" checked={o[k]} onChange={x => upd({ [k]: x })} label={text} />;

  const panel = (bg: 'dark' | 'light') => (
    <div className={`tg-stage tg-stage--${bg} cp-stage`}>
      <span className="tg-cap">{bg === 'dark' ? t('Тёмный фон') : t('Светлый фон')}</span>
      <ParzSelect theme={bg} options={options} value={city} onChange={v => setCity(v)} labels={labels} ariaLabel={t('Город')}
        placeholder={o.placeholder ? t('Выберите город') : undefined} label={o.label ? t('Город') : undefined}
        hint={o.hint ? t('Где вам удобнее') : undefined} error={o.error ? t('Выберите город из списка') : undefined}
        searchable={o.search} subselect={o.sub} showPath={o.path} showDescriptions={o.desc} clearable={o.clear}
        presentation={o.presentation} size={o.size} accent={o.accent || undefined} icons={o.ui ? UI_ICONS : undefined} disabled={o.disabled} />
    </div>
  );

  return (
    <div className="ed">
      <aside className="ctl" aria-label={t('Настройки выбора из списка')}>
        <Sec title={t('Движение')}>
          <Tabs label={t('Движение')} value={o.motion} options={[['calm', 'Calm'], ['bouncy', 'Bouncy'], ['snappy', 'Snappy']]} onChange={x => upd({ motion: x })} />
        </Sec>
        <Sec title={t('Список')}>
          {toggle('search', t('Поиск'))}
          {toggle('sub', t('Вложенные списки отдельным шагом'))}
          {toggle('path', t('Показывать страну в поле'))}
          {toggle('clear', t('Кнопка очистки'))}
        </Sec>
        <Sec title={t('Иконки')}>
          <div className="cp-segs">
            <Tabs label={t('Иконки вариантов')} value={o.icons} options={[['ms', 'Material'], ['svg', 'SVG'], ['url', t('Файл')], ['builtin', t('Встроенные')], ['none', t('Без иконок')]]} onChange={x => upd({ icons: x })} />
          </div>
          {toggle('ui', t('Свои стрелка, галочка и другие значки'))}
        </Sec>
        <Sec title={t('Тексты')}>
          {toggle('placeholder', t('Текст в пустом поле'))}
          {toggle('label', t('Подпись над полем'))}
          {toggle('hint', t('Подсказка под полем'))}
          {toggle('desc', t('Подписи вариантов'))}
          {toggle('error', t('Ошибка'))}
        </Sec>
        <Sec title={t('Вид')}>
          <div className="cp-segs">
            <Tabs label={t('Как открывать')} value={o.presentation} options={[['auto', t('Авто')], ['popover', t('Окно')], ['sheet', t('Панель снизу')]]} onChange={x => upd({ presentation: x })} />
            <Tabs label={t('Размер')} value={o.size} options={[['sm', 'S'], ['md', 'M'], ['lg', 'L']]} onChange={x => upd({ size: x })} />
            <ParzColorPicker mode="popover" label={t('Акцент')} value={o.accent || '#6ee7a0'} onChange={v => upd({ accent: v })} alpha={false} />
          </div>
          {toggle('disabled', t('Отключён'))}
          <div className="days-btns"><ParzButton size="sm" variant="outline" icon="ms:restart_alt" onClick={() => { setO(O0); setCity(null); }}>{t('По умолчанию')}</ParzButton></div>
        </Sec>
      </aside>

      <section className="stage">
        <ParzProvider motion={o.motion}>
          <div className="tg-stages">{panel('dark')}{panel('light')}</div>
        </ParzProvider>
        <p className="logo-hint days-api">onChange → <code>{city ?? 'null'}</code></p>
        <p className="logo-hint">{t('Выберите страну — список перетечёт к её городам. Поиск находит города сразу во всех странах. На узком экране список выезжает снизу: потяните его вниз за верхний край, чтобы закрыть.')}</p>
        <div className="code">
          <div className="code-h"><b>{t('Код')}</b><button onClick={copy}>{copied ? t('Скопировано') : t('Скопировать')}</button></div>
          <pre><code>{code}</code></pre>
        </div>
      </section>
    </div>
  );
}
