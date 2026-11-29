import { useMemo, useRef, useState } from 'react';
import { ParzButton, ParzInput, ParzProvider, ParzSlider, ParzTabs, ParzToggle, ParzWindow, ParzWindowDock, type ParzMotionPreset, type ParzWindowControls, type ParzWindowHandle, type ParzWindowLabels, type ParzWindowState, type ParzWindowTheme } from '../lib';
import { Sec } from './App';
import { P0 } from './DialogEditor';
import { useInputLabels } from './InputEditor';
import { S0, SettingsPage } from './SettingsPage';
import { useT } from './i18n';

function Tabs<V extends string>({ label, value, options, onChange }: { label: string; value: V; options: [V, string][]; onChange: (v: V) => void }) {
  const t = useT();
  return <ParzTabs size="md" overflow="more" moreLabel={t('Ещё')} ariaLabel={label} value={value} onChange={onChange}
    options={options.map(([v, l]) => ({ value: v, label: l }))} />;
}

export function useWindowLabels(): ParzWindowLabels {
  const t = useT();
  return useMemo(() => ({
    close: t('Закрыть'), maximize: t('На весь экран'), restore: t('Выйти из полного экрана'), dock: t('Закрепить на странице'), undock: t('Открепить'),
    move: t('Стрелки двигают окно, Alt и стрелки меняют размер')
  }), [t]);
}

type O = {
  motion: ParzMotionPreset; theme: ParzWindowTheme; resize: 'both' | 'x' | 'y' | 'off'; controls: ParzWindowControls; narrow: 'full' | 'sheet'; minW: number; minH: number;
  drag: boolean; dock: boolean; full: boolean; subtitle: boolean; footer: boolean; cross: boolean;
};
const O0: O = { motion: 'bouncy', theme: 'dark', resize: 'both', controls: 'icons', narrow: 'full', minW: 280, minH: 200, drag: true, dock: true, full: true, subtitle: true, footer: false, cross: true };

function codeFor(o: O, t: (k: string) => string) {
  const a = ['open={open}', 'onOpenChange={setOpen}', `title="${t('Настройки профиля')}"`];
  if (o.subtitle) a.push(`subtitle="${t('Изменения видны сразу')}"`);
  if (o.theme === 'light') a.push('theme="light"');
  if (o.controls === 'dots') a.push('controls="dots"');
  if (o.resize !== 'both') a.push(o.resize === 'off' ? 'resize={false}' : `resize="${o.resize}"`);
  if (o.minW !== 240) a.push(`minWidth={${o.minW}}`);
  if (o.minH !== 160) a.push(`minHeight={${o.minH}}`);
  if (!o.drag) a.push('draggable={false}');
  if (!o.dock) a.push('dockable={false}');
  if (!o.full) a.push('maximizable={false}');
  if (!o.cross) a.push('showClose={false}');
  if (o.narrow === 'sheet') a.push('narrowView="sheet"');
  a.push('defaultState={saved}', 'onStateChange={save}');
  if (o.footer) a.push(`footer={({ close }) => <ParzButton onClick={close}>${t('Сохранить')}</ParzButton>}`);
  const page = o.dock ? ['  <ParzWindowDock id="top" />', `  <div style={{ display: 'flex' }}>`, `    <main style={{ flex: 1, minWidth: 0 }}>…</main>`, '    <ParzWindowDock id="side" axis="x" />', '  </div>'] : [];
  return [`import { useState } from 'react';`, `import { ParzProvider, ParzWindow, ${o.dock ? 'ParzWindowDock, ' : ''}ParzButton } from '@carparkteam/parz-ui';`, `import '@carparkteam/parz-ui/style.css';`, '',
    'const [open, setOpen] = useState(false);', `const saved = JSON.parse(localStorage.getItem('window') ?? '{}');`, `const save = state => localStorage.setItem('window', JSON.stringify(state));`, '',
    `<ParzProvider motion="${o.motion}">`, ...page, `  <ParzButton onClick={() => setOpen(true)}>${t('Открыть окно')}</ParzButton>`,
    `  <ParzWindow\n    ${a.join('\n    ')}\n  >`, '    …', '  </ParzWindow>', '</ParzProvider>'].join('\n');
}

/** Инструкция под кодом: как подключить места для окон. */
function Guide() {
  const t = useT();
  const steps: [string, string, string][] = [
    [t('Отметьте места'), t('Поставьте ParzWindowDock там, где можно закрепить окно. axis="y" — место во всю ширину, axis="x" — колонка сбоку: положите её рядом с содержимым в строку с display: flex. У каждого места свой id. Пустое место не видно и ничего не сдвигает.'),
      `<ParzWindowDock id="top" size={300} /> {/* ${t('сверху, высота 300px')} */}\n<div style={{ display: 'flex' }}>\n  <main style={{ flex: 1, minWidth: 0 }}>…</main>\n  <ParzWindowDock id="side" axis="x" size={320} /> {/* ${t('справа, ширина 320px')} */}\n</div>`],
    [t('Добавьте окна'), t('Окон и мест может быть сколько угодно. В каждом месте помещается одно окно: для двух закреплённых окон нужны два места. Свободные окна могут перекрывать друг друга, а то, которое нажали, выходит вперёд.'),
      `const [notes, setNotes] = useState(false);\nconst [chat, setChat] = useState(false);\n\n<ParzWindow open={notes} onOpenChange={setNotes} title="${t('Заметки')}">…</ParzWindow>\n<ParzWindow open={chat} onOpenChange={setChat} title="${t('Чат')}">…</ParzWindow>`],
    [t('Выберите, куда можно закреплять'), t('Без настройки окно закрепляется в любом свободном месте. Можно перечислить id нужных мест или выключить закрепление.'),
      `<ParzWindow dockable={['side']} … /> {/* ${t('только справа')} */}\n<ParzWindow dockable={false} … /> {/* ${t('закрепить нельзя')} */}`],
    [t('Закрепите окно сразу или из кода'), t('Через defaultState окно откроется уже закреплённым. Через ref его можно закрепить и открепить в любой момент.'),
      `const win = useRef<ParzWindowHandle>(null);\n\n<ParzWindow ref={win} defaultState={{ mode: 'docked', dock: 'side' }} … />\n\nwin.current?.dock('top');\nwin.current?.undock();`],
    [t('Сохраните расположение'), t('onStateChange сообщает место, размер и режим окна. Сохраняйте их для каждого окна отдельно, под своим ключом.'),
      `const load = (key: string) => JSON.parse(localStorage.getItem(key) ?? '{}');\nconst save = (key: string) => (s: ParzWindowState) =>\n  localStorage.setItem(key, JSON.stringify(s));\n\n<ParzWindow defaultState={load('notes')} onStateChange={save('notes')} … />\n<ParzWindow defaultState={load('chat')} onStateChange={save('chat')} … />`]
  ];
  return (
    <div className="win-guide">
      <h3>{t('Как настроить места и несколько окон')}</h3>
      <ol>{steps.map(([name, text, code]) => (
        <li key={name}><b>{name}</b><p>{text}</p><div className="code"><pre><code>{code}</code></pre></div></li>
      ))}</ol>
    </div>
  );
}

export function WindowEditor() {
  const t = useT();
  const labels = useWindowLabels(), inputLabels = useInputLabels();
  const [o, setO] = useState<O>(O0);
  const [open, setOpen] = useState(false), [note, setNote] = useState(false);
  const [profile, setProfile] = useState(P0), [settings, setSettings] = useState(S0);
  const [text, setText] = useState('');
  const [state, setState] = useState<ParzWindowState | null>(null);
  const [copied, setCopied] = useState(false);
  const win = useRef<ParzWindowHandle>(null);
  const upd = (p: Partial<O>) => setO(x => ({ ...x, ...p }));
  const code = useMemo(() => codeFor(o, t), [o, t]);
  const copy = async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* буфер недоступен */ } };
  type Flag = { [K in keyof O]: O[K] extends boolean ? K : never }[keyof O];
  const toggle = (k: Flag, name: string) => <ParzToggle className="chk" checked={o[k]} onChange={x => upd({ [k]: x })} label={name} />;
  const soft = o.theme === 'dark' ? '#e8e8ee' : '#3a3a44';
  const main = o.theme === 'light' ? { accent: '#12804a', textColor: '#fff' } : {};
  const shared = {
    theme: o.theme, controls: o.controls, labels, resize: o.resize === 'off' ? false as const : o.resize, minWidth: o.minW, minHeight: o.minH,
    draggable: o.drag, dockable: o.dock, maximizable: o.full, showClose: o.cross, narrowView: o.narrow
  };
  const small = (name: string, f: () => void) => <ParzButton size="sm" variant="soft" accent={soft} onClick={f}>{name}</ParzButton>;

  return (
    <div className="ed">
      <aside className="ctl" aria-label={t('Настройки окна')}>
        <Sec title={t('Движение')}>
          <Tabs label={t('Движение')} value={o.motion} options={[['calm', 'Calm'], ['bouncy', 'Bouncy'], ['snappy', 'Snappy']]} onChange={x => upd({ motion: x })} />
        </Sec>
        <Sec title={t('Тема')}>
          <Tabs label={t('Тема')} value={o.theme} options={[['dark', t('Тёмная')], ['light', t('Светлая')]]} onChange={x => upd({ theme: x })} />
        </Sec>
        <Sec title={t('Кнопки окна')}>
          <Tabs label={t('Кнопки окна')} value={o.controls} options={[['icons', t('Значки справа')], ['dots', t('Цветные слева')]]} onChange={x => upd({ controls: x })} />
        </Sec>
        <Sec title={t('Изменение размера')}>
          <Tabs label={t('Изменение размера')} value={o.resize} options={[['both', t('В обе стороны')], ['x', t('Только ширина')], ['y', t('Только высота')], ['off', t('Выключено')]]} onChange={x => upd({ resize: x })} />
          <div className="cp-segs in-limit">
            <ParzSlider value={o.minW} onChange={x => upd({ minW: x })} min={240} max={480} step={20} label={t('Наименьшая ширина')} formatValue={x => `${x}px`} />
            <ParzSlider value={o.minH} onChange={x => upd({ minH: x })} min={160} max={400} step={20} label={t('Наименьшая высота')} formatValue={x => `${x}px`} />
          </div>
        </Sec>
        <Sec title={t('Окно')}>
          {toggle('drag', t('Перетаскивать за шапку'))}
          {toggle('dock', t('Закреплять на странице'))}
          {toggle('full', t('Открывать на весь экран'))}
          {toggle('subtitle', t('Подпись под заголовком'))}
          {toggle('footer', t('Кнопки внизу'))}
          {toggle('cross', t('Крестик'))}
        </Sec>
        <Sec title={t('На узком экране')}>
          <Tabs label={t('На узком экране')} value={o.narrow} options={[['full', t('Весь экран')], ['sheet', t('Панель снизу')]]} onChange={x => upd({ narrow: x })} />
          <div className="days-btns"><ParzButton size="sm" variant="outline" icon="ms:restart_alt" onClick={() => { setO(O0); setProfile(P0); setSettings(S0); }}>{t('По умолчанию')}</ParzButton></div>
        </Sec>
      </aside>

      <section className="stage">
        <ParzProvider motion={o.motion}>
          <div className={`win-page win-page--${o.theme}`}>
            <ParzWindowDock id="demo-top" size={300} theme={o.theme} />
            <div className="win-row">
              <div className="win-text">
                <h3>{t('Поездка в Дилижан')}</h3>
                <p>{t('Откройте окно и потяните его за шапку. Над текстом и справа появится мягкая тень: там окно можно закрепить. Чем ближе окно, тем она сильнее.')}</p>
                <p>{t('Закреплённое окно тоже меняет размер: потяните его за край. Чтобы снова сделать окно свободным, потяните за шапку.')}</p>
                <div className="win-btns">
                  <ParzButton {...main} onClick={() => { setOpen(true); win.current?.bringToFront(); }}>{t('Открыть окно')}</ParzButton>
                  {small(t('Открыть заметку'), () => setNote(true))}
                </div>
                {open && <div className="win-btns">
                  {o.dock && small(t('Закрепить справа'), () => win.current?.dock('demo-side'))}
                  {small(t('В центр экрана'), () => { win.current?.setState({ mode: 'free' }); win.current?.center(); })}
                </div>}
              </div>
              <ParzWindowDock id="demo-side" axis="x" size={320} theme={o.theme} />
            </div>
          </div>

          <ParzWindow ref={win} {...shared} open={open} onOpenChange={setOpen} title={t('Настройки профиля')} subtitle={o.subtitle ? t('Изменения видны сразу') : undefined}
            defaultState={{ width: 560, height: 460 }} onStateChange={setState}
            footer={o.footer ? ({ close }) => <>
              <ParzButton variant="soft" accent={soft} onClick={close}>{t('Отмена')}</ParzButton>
              <ParzButton {...main} onClick={close}>{t('Сохранить')}</ParzButton>
            </> : undefined}>
            <SettingsPage theme={o.theme} profile={profile} onProfile={setProfile} value={settings} onChange={setSettings} />
          </ParzWindow>
          <ParzWindow {...shared} open={note} onOpenChange={setNote} title={t('Заметка к поездке')} defaultState={{ width: 320, height: 260 }}>
            <ParzInput theme={o.theme} multiline label={t('Текст заметки')} placeholder={t('Что взять с собой?')} value={text} onChange={setText} labels={inputLabels} style={{ width: '100%' }} />
          </ParzWindow>
        </ParzProvider>
        <p className="logo-hint days-api win-state">onStateChange → <code>{state ? JSON.stringify(state) : '—'}</code></p>
        <p className="logo-hint">{t('Двойное нажатие на шапку открывает окно на весь экран. С клавиатуры: выберите шапку клавишей Tab, двигайте окно стрелками, а с Alt меняйте размер.')}</p>
        <div className="code">
          <div className="code-h"><b>{t('Код')}</b><button onClick={copy}>{copied ? t('Скопировано') : t('Скопировать')}</button></div>
          <pre><code>{code}</code></pre>
        </div>
        <Guide />
      </section>
    </div>
  );
}
