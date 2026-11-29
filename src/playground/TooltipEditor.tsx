import { useMemo, useState } from 'react';
import { ParzCheckbox, ParzSelect, type ParzTooltipCard } from '../lib';
import { useSelectLabels } from './SelectEditor';
import { ParzTooltip, ParzProvider, ParzTabs, ParzToggle, ParzButton, ParzColorPicker, ParzSlider, type ParzMotionPreset, type ParzTooltipDetails, type ParzTooltipProps, type ParzTooltipSide, type ParzTooltipTouch } from '../lib';
import { Sec } from './App';
import { useT } from './i18n';

function Tabs<V extends string>({ label, value, options, onChange }: { label: string; value: V; options: [V, string][]; onChange: (v: V) => void }) {
  const t = useT();
  return <ParzTabs size="md" overflow="more" moreLabel={t('Ещё')} ariaLabel={label} value={value} onChange={onChange}
    options={options.map(([v, l]) => ({ value: v, label: l }))} />;
}

type O = { motion: ParzMotionPreset; side: ParzTooltipSide; touch: ParzTooltipTouch; radius: number; delay: number; offset: number; arrow: boolean; disabled: boolean; bg: string;
  card: boolean; title: boolean; text: boolean; copy: boolean; link: boolean; parts: boolean };
const O0: O = { motion: 'bouncy', side: 'top', touch: 'hold', radius: 96, delay: 400, offset: 10, arrow: true, disabled: false, bg: '',
  card: true, title: true, text: true, copy: true, link: true, parts: true };

const SHARE = 'https://dev.carpark.am/parz-ui';
/** Карточка для примеров. */
export function shareDetails(t: (k: string) => string): ParzTooltipDetails {
  return { title: t('Поделитесь Parz UI'), text: t('Скопируйте ссылку и отправьте её друзьям.'), copy: SHARE, link: { label: t('Открыть сайт'), href: SHARE, newTab: true } };
}
/** Пример: компоненты Parz внутри карточки. */
type Notify = { on: boolean; mail: boolean; when: string | null };
function NotifyForm({ theme, close, value: v, onChange }: ParzTooltipCard & { value: Notify; onChange: (v: Notify) => void }) {
  const t = useT();
  const labels = useSelectLabels();
  return <>
    <ParzToggle checked={v.on} onChange={x => onChange({ ...v, on: x })} label={t('Показывать уведомления')} />
    <ParzCheckbox checked={v.mail} onChange={x => onChange({ ...v, mail: x })} disabled={!v.on} label={t('Ещё и на почту')} />
    <ParzSelect theme={theme} size="sm" value={v.when} onChange={x => onChange({ ...v, when: x })} disabled={!v.on} label={t('Как часто')} labels={labels} style={{ width: '100%' }}
      options={[{ value: 'now', label: t('Сразу') }, { value: 'day', label: t('Раз в день') }, { value: 'week', label: t('Раз в неделю') }]} />
    <ParzButton size="sm" onClick={close}>{t('Готово')}</ParzButton>
  </>;
}
export function useTooltipLabels() {
  const t = useT();
  return { copy: t('Скопировать'), copied: t('Скопировано'), close: t('Закрыть'), details: t('Подробнее') };
}

function codeFor(o: O, t: (k: string) => string) {
  const a: string[] = [];
  if (o.side !== 'top') a.push(`side="${o.side}"`);
  if (o.radius !== 96) a.push(`flowRadius={${o.radius}}`);
  if (o.delay !== 400) a.push(`delay={${o.delay}}`);
  if (o.offset !== 10) a.push(`offset={${o.offset}}`);
  if (!o.arrow) a.push('arrow={false}');
  if (o.touch !== 'hold') a.push(`touch="${o.touch}"`);
  if (o.bg) a.push(`background="${o.bg}"`);
  if (o.disabled) a.push('disabled');
  const rest = a.length ? ' ' + a.join(' ') : '';
  const d = [
    o.title && `title: '${t('Поделитесь Parz UI')}'`, o.text && `text: '${t('Скопируйте ссылку и отправьте её друзьям.')}'`,
    o.copy && `copy: '${SHARE}'`, o.link && `link: { label: '${t('Открыть сайт')}', href: '${SHARE}', newTab: true }`
  ].filter(Boolean);
  const form = [`const [on, setOn] = useState(true);`, `const [when, setWhen] = useState<string | null>('now');`,
    `const options = [{ value: 'now', label: '${t('Сразу')}' }, { value: 'day', label: '${t('Раз в день')}' }];`,
    `const settings = {`, `  title: '${t('Уведомления')}',`, `  content: ({ theme, close }) => <>`,
    `    <ParzToggle checked={on} onChange={setOn} label="${t('Показывать уведомления')}" />`,
    `    <ParzSelect theme={theme} value={when} onChange={setWhen} options={options} />`,
    `    <ParzButton size="sm" onClick={close}>${t('Готово')}</ParzButton>`, `  </>`, `};`, ``];
  const card = o.card && d.length ? ` details={details}` : '';
  const one = (text: string, icon: string, extra = '') => [`  <ParzTooltip content="${text}"${extra}${rest}>`, `    <ParzButton icon="${icon}" iconOnly ariaLabel="${text}" />`, `  </ParzTooltip>`];
  return [...(o.card && o.parts ? [`import { useState } from 'react';`] : []), `import { ParzProvider, ParzTooltip, ParzButton${o.card && o.parts ? ', ParzToggle, ParzSelect' : ''} } from '@carparkteam/parz-ui';`, `import '@carparkteam/parz-ui/style.css';`, ``,
    ...(card ? [`const details = {`, d.map(x => `  ${x}`).join(',\n'), `};`, ``] : []),
    ...(o.card && o.parts ? form : []),
    `<ParzProvider motion="${o.motion}">`, ...one(t('Сохранить'), 'ms:bookmark'), ...one(t('Поделиться с друзьями'), 'ms:ios_share', card),
    ...(o.card && o.parts ? one(t('Уведомления'), 'ms:notifications', ' details={settings}') : []), `</ParzProvider>`].join('\n');
}

export function TooltipEditor() {
  const t = useT();
  const [o, setO] = useState<O>(O0);
  const [notify, setNotify] = useState<Notify>({ on: true, mail: false, when: 'now' }); // живёт снаружи карточки — при закрытии не сбрасывается
  const [copied, setCopied] = useState(false);
  const upd = (p: Partial<O>) => setO(x => ({ ...x, ...p }));
  const code = useMemo(() => codeFor(o, t), [o, t]);
  const labels = useTooltipLabels();
  const all = shareDetails(t);
  const details: ParzTooltipDetails | undefined = o.card && (o.title || o.text || o.copy || o.link)
    ? { title: o.title ? all.title : undefined, text: o.text ? all.text : undefined, copy: o.copy ? all.copy : undefined, link: o.link ? all.link : undefined } : undefined;
  const copy = async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* буфер недоступен */ } };

  const panel = (bg: 'dark' | 'light') => {
    const props: Omit<ParzTooltipProps, 'content' | 'children'> = {
      theme: bg, side: o.side, touch: o.touch, flowRadius: o.radius, delay: o.delay, offset: o.offset, arrow: o.arrow, disabled: o.disabled, background: o.bg || undefined, labels
    };
    const btn = (text: string, icon: string, card?: ParzTooltipDetails) => (
      <ParzTooltip {...props} content={text} details={card}>
        <ParzButton variant="soft" accent={bg === 'dark' ? '#e8e8ee' : '#3a3a44'} icon={icon} iconOnly ariaLabel={text} />
      </ParzTooltip>
    );
    return (
      <div className={`tg-stage tg-stage--${bg} cp-stage tip-stage`}>
        <span className="tg-cap">{bg === 'dark' ? t('Тёмный фон') : t('Светлый фон')}</span>
        <div className="tip-row">
          {btn(t('Сохранить'), 'ms:bookmark')}
          {btn(t('Поделиться с друзьями'), 'ms:ios_share', details)}
          {btn(t('Уведомления'), 'ms:notifications', o.card && o.parts ? { title: t('Уведомления'), content: c => <NotifyForm {...c} value={notify} onChange={setNotify} /> } : undefined)}
        </div>
        <div className="tip-far">{btn(t('Удалить навсегда'), 'ms:delete')}</div>
      </div>
    );
  };

  return (
    <div className="ed">
      <aside className="ctl" aria-label={t('Настройки подсказки')}>
        <Sec title={t('Движение')}>
          <div className="cp-segs in-limit">
            <Tabs label={t('Движение')} value={o.motion} options={[['calm', 'Calm'], ['bouncy', 'Bouncy'], ['snappy', 'Snappy']]} onChange={x => upd({ motion: x })} />
            <ParzSlider value={o.radius} onChange={x => upd({ radius: x })} min={0} max={300} step={4} label={t('Радиус перетекания')} formatValue={x => `${x}px`} />
            <ParzSlider value={o.delay} onChange={x => upd({ delay: x })} min={0} max={1000} step={50} label={t('Задержка показа')} formatValue={x => `${x}ms`} />
          </div>
        </Sec>
        <Sec title={t('Вид')}>
          <div className="cp-segs in-limit">
            <Tabs label={t('Сторона')} value={o.side} options={[['top', t('Сверху')], ['bottom', t('Снизу')], ['left', t('Слева')], ['right', t('Справа')]]} onChange={x => upd({ side: x })} />
            <ParzSlider value={o.offset} onChange={x => upd({ offset: x })} min={6} max={24} step={1} label={t('Отступ')} formatValue={x => `${x}px`} />
          </div>
          <ParzToggle className="chk" checked={o.arrow} onChange={x => upd({ arrow: x })} label={t('Хвостик')} />
          <div className="cp-segs"><ParzColorPicker mode="popover" label={t('Фон подсказки')} value={o.bg || '#f3f4f7'} onChange={v => upd({ bg: v })} alpha={false} /></div>
        </Sec>
        <Sec title={t('Карточка по нажатию')}>
          <ParzToggle className="chk" checked={o.card} onChange={x => upd({ card: x })} label={t('Открывать карточку')} />
          {o.card && <>
            <ParzToggle className="chk" checked={o.title} onChange={x => upd({ title: x })} label={t('Заголовок')} />
            <ParzToggle className="chk" checked={o.text} onChange={x => upd({ text: x })} label={t('Текст')} />
            <ParzToggle className="chk" checked={o.copy} onChange={x => upd({ copy: x })} label={t('Строка для копирования')} />
            <ParzToggle className="chk" checked={o.link} onChange={x => upd({ link: x })} label={t('Ссылка')} />
            <ParzToggle className="chk" checked={o.parts} onChange={x => upd({ parts: x })} label={t('Компоненты Parz внутри')} />
          </>}
        </Sec>
        <Sec title={t('На телефоне')}>
          <div className="cp-segs">
            <Tabs label={t('На телефоне')} value={o.touch} options={[['hold', t('Долгое нажатие')], ['tap', t('Касание')], ['none', t('Не показывать')]]} onChange={x => upd({ touch: x })} />
          </div>
          <ParzToggle className="chk" checked={o.disabled} onChange={x => upd({ disabled: x })} label={t('Отключён')} />
          <div className="days-btns"><ParzButton size="sm" variant="outline" icon="ms:restart_alt" onClick={() => setO(O0)}>{t('По умолчанию')}</ParzButton></div>
        </Sec>
      </aside>

      <section className="stage">
        <ParzProvider motion={o.motion}>
          <div className="tg-stages">{panel('dark')}{panel('light')}</div>
        </ParzProvider>
        <p className="logo-hint">{t('Проведите по кнопкам в ряду — подсказка перетечёт от одной к другой. Наведите на нижнюю кнопку: она дальше радиуса, и подсказка появится заново пружиной. На телефоне подержите палец на кнопке.')} {o.card && t('Нажмите на «Поделиться» или «Уведомления» — подсказка вырастет в карточку.')}</p>
        <div className="code">
          <div className="code-h"><b>{t('Код')}</b><button onClick={copy}>{copied ? t('Скопировано') : t('Скопировать')}</button></div>
          <pre><code>{code}</code></pre>
        </div>
      </section>
    </div>
  );
}
