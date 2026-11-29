import { useMemo, useState } from 'react';
import { ParzDialog, ParzDialogs, parzAlert, parzConfirm, parzOpen, parzPrompt, ParzButton, ParzCheckbox, ParzInput, ParzProvider, ParzSelect, ParzSlider, ParzTabs, ParzToggle, type ParzDialogTheme, type ParzDialogView, type ParzMotionPreset } from '../lib';
import { Sec } from './App';
import { useInputLabels } from './InputEditor';
import { useSelectLabels } from './SelectEditor';
import { useT } from './i18n';

function Tabs<V extends string>({ label, value, options, onChange }: { label: string; value: V; options: [V, string][]; onChange: (v: V) => void }) {
  const t = useT();
  return <ParzTabs size="md" overflow="more" moreLabel={t('Ещё')} ariaLabel={label} value={value} onChange={onChange}
    options={options.map(([v, l]) => ({ value: v, label: l }))} />;
}

export type Profile = { name: string; city: string | null; news: boolean; agree: boolean };
export const P0: Profile = { name: 'Ani', city: 'evn', news: true, agree: false };
/** Поля внутри окна — обычные компоненты Parz. */
export function ProfileForm({ theme, value: v, onChange }: { theme: ParzDialogTheme; value: Profile; onChange: (v: Profile) => void }) {
  const t = useT();
  const inputLabels = useInputLabels(), selectLabels = useSelectLabels();
  return (
    <div className="dlg-form">
      <ParzInput theme={theme} label={t('Имя')} value={v.name} onChange={name => onChange({ ...v, name })} clearable labels={inputLabels} autoComplete="off" style={{ width: '100%' }} />
      <ParzSelect theme={theme} label={t('Город')} value={v.city} onChange={city => onChange({ ...v, city })} labels={selectLabels} style={{ width: '100%' }}
        options={[{ value: 'evn', label: t('Ереван') }, { value: 'gyumri', label: t('Гюмри') }, { value: 'dilijan', label: t('Дилижан') }]} />
      <ParzToggle checked={v.news} onChange={news => onChange({ ...v, news })} label={t('Присылать новости')} />
      <ParzCheckbox checked={v.agree} onChange={agree => onChange({ ...v, agree })} label={t('Показывать профиль всем')} />
    </div>
  );
}

type O = {
  motion: ParzMotionPreset; theme: ParzDialogTheme; same: boolean; view: ParzDialogView; narrow: ParzDialogView; wide: ParzDialogView; width: number;
  title: boolean; subtitle: boolean; footer: boolean; cross: boolean; outside: boolean; esc: boolean; swipe: boolean; capture: boolean;
  closeEnd: boolean; blurOn: boolean; blur: number; dim: number;
};
const O0: O = {
  motion: 'bouncy', theme: 'dark', same: true, view: 'window', narrow: 'sheet', wide: 'window', width: 440,
  title: true, subtitle: false, footer: true, cross: true, outside: true, esc: true, swipe: true, capture: false,
  closeEnd: false, blurOn: false, blur: 12, dim: 50
};
/** Панель снизу выбрана хотя бы для одного экрана. */
const hasSheet = (o: O) => (o.same ? o.view === 'sheet' : o.narrow === 'sheet' || o.wide === 'sheet');
type Example = 'dialog' | 'ask' | 'open';

function codeFor(o: O, ex: Example, t: (k: string) => string) {
  const view = o.same ? (o.view === 'window' ? '' : ` view="${o.view}"`) : ` view={{ narrow: '${o.narrow}', wide: '${o.wide}' }}`;
  const look = `${view}${o.theme === 'light' ? ' theme="light"' : ''}${o.width !== 440 ? ` width={${o.width}}` : ''}${hasSheet(o) && o.cross && o.closeEnd ? ' sheetCloseSide="end"' : ''}${o.blurOn ? (o.blur === 12 ? ' blur' : ` blur={${o.blur}}`) : ''}${o.dim !== 50 ? ` dim={${o.dim / 100}}` : ''}`;
  const css = `import '@carparkteam/parz-ui/style.css';`;
  if (ex === 'dialog') {
    const a = ['open={open}', 'onOpenChange={setOpen}'];
    if (o.title) a.push(`title="${t('Профиль')}"`); else a.push(`ariaLabel="${t('Профиль')}"`);
    if (o.subtitle) a.push(`subtitle="${t('Эти данные увидят ваши друзья')}"`);
    if (look) a.push(look.trim());
    if (!o.cross) a.push('showClose={false}');
    if (!o.outside) a.push('closeOnOutside={false}');
    if (!o.esc) a.push('closeOnEsc={false}');
    if (!o.swipe) a.push('swipe={false}');
    if (o.footer) a.push(`footer={({ close }) => <ParzButton onClick={close}>${t('Сохранить')}</ParzButton>}`);
    return [`import { useState } from 'react';`, `import { ParzProvider, ParzDialog, ParzButton, ParzInput } from '@carparkteam/parz-ui';`, css, ``,
      `const [open, setOpen] = useState(false);`, ``, `<ParzProvider motion="${o.motion}">`, `  <ParzButton onClick={() => setOpen(true)}>${t('Открыть диалог')}</ParzButton>`,
      `  <ParzDialog\n    ${a.join('\n    ')}\n  >`, `    {({ theme }) => <ParzInput theme={theme} label="${t('Имя')}" />}`, `  </ParzDialog>`, `</ParzProvider>`].join('\n');
  }
  const host = [`// ${t('один раз, в корне приложения')}`, `<ParzProvider motion="${o.motion}">`, `  <App />`, `  <ParzDialogs${look}${o.capture ? ' captureAlert' : ''} />`, `</ParzProvider>`, ``, `// ${t('где угодно в коде')}`];
  if (ex === 'ask') return [`import { ParzProvider, ParzDialogs, parzAlert, parzConfirm, parzPrompt } from '@carparkteam/parz-ui';`, css, ``, ...host,
    `await parzAlert('${t('Готово')}', { text: '${t('Изменения сохранены.')}' });`, ``,
    `if (await parzConfirm('${t('Удалить файл?')}', { danger: true })) { /* … */ }`, ``,
    `const name = await parzPrompt('${t('Новая папка')}', { required: true });`].join('\n');
  return [`import { ParzProvider, ParzDialogs, parzOpen, ParzButton } from '@carparkteam/parz-ui';`, css, ``, ...host,
    `const answer = await parzOpen<string>({`, `  title: '${t('Как вам Parz UI?')}',`, `  children: ({ close }) => <>`,
    `    <ParzButton onClick={() => close('good')}>${t('Отлично')}</ParzButton>`, `    <ParzButton onClick={() => close('ok')}>${t('Нормально')}</ParzButton>`, `  </>`, `});`].join('\n');
}

export function DialogEditor() {
  const t = useT();
  const [o, setO] = useState<O>(O0);
  const [ex, setEx] = useState<Example>('dialog');
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(P0);
  const [out, setOut] = useState('—');
  const [copied, setCopied] = useState(false);
  const upd = (p: Partial<O>) => setO(x => ({ ...x, ...p }));
  const code = useMemo(() => codeFor(o, ex, t), [o, ex, t]);
  const copy = async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* буфер недоступен */ } };
  const closeSide = o.closeEnd ? 'end' : 'start';
  // 50% — обычное затенение: тогда значение выбирает тема
  const back = { blur: o.blurOn ? o.blur : false, dim: o.dim === 50 ? undefined : o.dim / 100 };
  const view = o.same ? o.view : { narrow: o.narrow, wide: o.wide };
  type Flag = { [K in keyof O]: O[K] extends boolean ? K : never }[keyof O];
  const toggle = (k: Flag, text: string) => <ParzToggle className="chk" checked={o[k]} onChange={x => upd({ [k]: x })} label={text} />;
  const VIEWS: [ParzDialogView, string][] = [['window', t('Обычное окно')], ['sheet', t('Панель снизу')]];
  const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

  const alertBox = async () => { setEx('ask'); await parzAlert(t('Готово'), { text: t('Изменения сохранены.') }); setOut('undefined'); };
  const confirmBox = async () => {
    setEx('ask');
    setOut(String(await parzConfirm(t('Удалить файл?'), { text: t('Вернуть его не получится.'), okLabel: t('Удалить'), danger: true, onConfirm: () => wait(1200) })));
  };
  const promptBox = async () => {
    setEx('ask');
    const v = await parzPrompt(t('Новая папка'), { required: true, defaultValue: t('Поездка'), okLabel: t('Создать'), input: { maxLength: 30, showCount: true }, validate: x => x.includes('/') && t('Без знака «/»') });
    setOut(v === null ? 'null' : `'${v}'`);
  };
  const openBox = async () => {
    setEx('open');
    const v = await parzOpen<string>({
      title: t('Как вам Parz UI?'), closeLabel: t('Закрыть'),
      children: ({ close }) => (
        <div className="dlg-form">
          <ParzButton variant="soft" fullWidth onClick={() => close('great')}>{t('Отлично')}</ParzButton>
          <ParzButton variant="soft" fullWidth onClick={() => close('ok')}>{t('Нормально')}</ParzButton>
        </div>
      ),
      beforeClose: () => parzConfirm(t('Выйти без ответа?'), { okLabel: t('Выйти') })
    });
    setOut(v === undefined ? 'undefined' : `'${v}'`);
  };

  // тёмная площадка открывает тёмные окна, светлая — светлые
  const panel = (theme: ParzDialogTheme) => {
    const soft = theme === 'dark' ? '#e8e8ee' : '#3a3a44';
    const go = (f: () => void) => () => { upd({ theme }); f(); };
    const small = (text: string, f: () => void) => <ParzButton size="sm" variant="soft" accent={soft} onClick={go(f)}>{text}</ParzButton>;
    return (
      <div className={`tg-stage tg-stage--${theme} dlg-stage`}>
        <span className="tg-cap">{theme === 'dark' ? t('Тёмное окно') : t('Светлое окно')}</span>
        <ParzButton {...(theme === 'light' ? { accent: '#12804a', textColor: '#fff' } : {})} onClick={go(() => { setEx('dialog'); setOpen(true); })}>{t('Открыть диалог')}</ParzButton>
        <div className="dlg-row">
          {small('Alert', () => { void alertBox(); })}
          {small('Confirm', () => { void confirmBox(); })}
          {small('Prompt', () => { void promptBox(); })}
          {small('parzOpen', () => { void openBox(); })}
        </div>
        {o.capture && small('window.alert()', () => window.alert(t('Это обычный alert() в окне Parz.')))}
      </div>
    );
  };

  return (
    <div className="ed">
      <aside className="ctl" aria-label={t('Настройки окна')}>
        <Sec title={t('Движение')}>
          <Tabs label={t('Движение')} value={o.motion} options={[['calm', 'Calm'], ['bouncy', 'Bouncy'], ['snappy', 'Snappy']]} onChange={x => upd({ motion: x })} />
        </Sec>
        <Sec title={t('Вид')}>
          {toggle('same', t('Одинаковый на всех экранах'))}
          <div className="cp-segs in-limit">
            {o.same
              ? <Tabs label={t('Вид')} value={o.view} options={VIEWS} onChange={x => upd({ view: x })} />
              : <>
                <span>{t('На узком экране')}</span>
                <Tabs label={t('На узком экране')} value={o.narrow} options={VIEWS} onChange={x => upd({ narrow: x })} />
                <span>{t('На широком экране')}</span>
                <Tabs label={t('На широком экране')} value={o.wide} options={VIEWS} onChange={x => upd({ wide: x })} />
              </>}
            {hasSheet(o) && o.cross && toggle('closeEnd', t('В панели снизу крестик справа'))}
            <ParzSlider value={o.width} onChange={x => upd({ width: x })} min={300} max={800} step={20} label={t('Ширина обычного окна')} formatValue={x => `${x}px`} />
          </div>
        </Sec>
        <Sec title={t('Фон под окном')}>
          {toggle('blurOn', t('Размывать фон'))}
          <div className="cp-segs in-limit">
            {o.blurOn && <ParzSlider value={o.blur} onChange={x => upd({ blur: x })} min={1} max={40} step={1} label={t('Сила размытия')} formatValue={x => `${x}px`} />}
            <ParzSlider value={o.dim} onChange={x => upd({ dim: x })} min={0} max={100} step={5} label={t('Затенение')} formatValue={x => `${x}%`} />
          </div>
        </Sec>
        <Sec title={t('Своё окно')}>
          {toggle('title', t('Заголовок'))}
          {toggle('subtitle', t('Подпись под заголовком'))}
          {toggle('footer', t('Кнопки внизу'))}
          {toggle('cross', t('Крестик'))}
          {toggle('outside', t('Закрывать нажатием мимо'))}
          {toggle('esc', t('Закрывать клавишей Esc'))}
          {toggle('swipe', t('Смахивать панель вниз'))}
        </Sec>
        <Sec title={t('Окна браузера')}>
          {toggle('capture', t('Перехватывать alert()'))}
          <div className="days-btns"><ParzButton size="sm" variant="outline" icon="ms:restart_alt" onClick={() => { setO(O0); setProfile(P0); }}>{t('По умолчанию')}</ParzButton></div>
        </Sec>
      </aside>

      <section className="stage">
        <ParzProvider motion={o.motion}>
          <div className="tg-stages">{panel('dark')}{panel('light')}</div>
          <ParzDialog open={open} onOpenChange={v => setOpen(v)} title={o.title ? t('Профиль') : undefined} subtitle={o.subtitle ? t('Эти данные увидят ваши друзья') : undefined} ariaLabel={t('Профиль')} view={view} {...back} sheetCloseSide={closeSide} width={o.width} theme={o.theme}
            showClose={o.cross} closeOnOutside={o.outside} closeOnEsc={o.esc} swipe={o.swipe} closeLabel={t('Закрыть')}
            footer={o.footer ? ({ close, view: now, theme }) => <>
              <ParzButton variant="soft" accent={theme === 'dark' ? '#e8e8ee' : '#3a3a44'} fullWidth={now === 'sheet'} onClick={close}>{t('Отмена')}</ParzButton>
              <ParzButton fullWidth={now === 'sheet'} onClick={close}>{t('Сохранить')}</ParzButton>
            </> : undefined}>
            {({ theme }) => <ProfileForm theme={theme} value={profile} onChange={setProfile} />}
          </ParzDialog>
          <ParzDialogs view={view} {...back} sheetCloseSide={closeSide} width={Math.min(o.width, 440)} theme={o.theme} captureAlert={o.capture} labels={{ ok: t('Понятно'), cancel: t('Отмена'), required: t('Заполните поле'), error: t('Что-то пошло не так') }} />
        </ParzProvider>
        <p className="logo-hint days-api">{t('Ответ')} → <code>{out}</code></p>
        <p className="logo-hint">{t('Окно вырастает из места нажатия. Панель снизу можно смахнуть за верхнюю часть. Закройте parzOpen без ответа — второе окно откроется поверх первого.')}</p>
        <div className="code">
          <div className="code-h"><b>{t('Код')}</b><button onClick={copy}>{copied ? t('Скопировано') : t('Скопировать')}</button></div>
          <pre><code>{code}</code></pre>
        </div>
      </section>
    </div>
  );
}
