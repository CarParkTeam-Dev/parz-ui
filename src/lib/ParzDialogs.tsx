import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ParzButton } from './ParzButton';
import { ParzDialog, type ParzDialogContext, type ParzDialogProps, type ParzDialogReason, type ParzDialogViews } from './ParzDialog';
import { ParzInput, type ParzInputProps } from './ParzInput';

export interface ParzDialogsLabels { ok: string; cancel: string; required: string; error: string }
const LABELS: ParzDialogsLabels = { ok: 'OK', cancel: 'Cancel', required: 'Fill in this field', error: 'Something went wrong' };

export interface ParzAskOptions {
  title?: string;
  text?: string;
  /** Свои элементы под текстом. */
  content?: ReactNode;
  okLabel?: string;
  cancelLabel?: string;
  /** Опасное действие: красная кнопка, а фокус — на «Отмена». */
  danger?: boolean;
  /** Вид только для этого окна: 'window', 'sheet' или { narrow, wide }. */
  view?: ParzDialogViews;
  /** Размытие и затенение страницы только для этого окна, как у Parz Dialog. */
  blur?: boolean | number;
  dim?: number;
  /** Действие по кнопке «ОК». Пока Promise не выполнен, кнопка показывает загрузку и окно не закрыть.
   *  Ошибка остаётся в окне: покажется её message. У prompt сюда приходит введённый текст. */
  onConfirm?: (value: string) => unknown;
}
export interface ParzPromptOptions extends ParzAskOptions {
  /** Начальный текст. Он сразу выделен. */
  defaultValue?: string;
  /** Нельзя оставить пустым. */
  required?: boolean;
  /** Проверка: верните текст ошибки, если значение не подходит. */
  validate?: (value: string) => string | undefined | null | false;
  /** Настройки Parz Input: label, placeholder, type, icon, maxLength, multiline… */
  input?: Omit<ParzInputProps, 'value' | 'defaultValue' | 'onChange' | 'error' | 'theme' | 'required'>;
}

/** Что получают children и footer у parzOpen. */
export interface ParzOpenContext<T> extends Omit<ParzDialogContext, 'close'> {
  /** Закрыть окно и вернуть результат. */
  close: (result?: T) => void;
}
type OpenSlot<T> = ReactNode | ((ctx: ParzOpenContext<T>) => ReactNode);
/** Настройки parzOpen: всё, что умеет Parz Dialog. */
export interface ParzOpenOptions<T = unknown> extends Omit<ParzDialogProps, 'open' | 'onOpenChange' | 'children' | 'footer'> {
  children?: OpenSlot<T>;
  footer?: OpenSlot<T>;
  /** Перед закрытием без результата: Esc, крестик, нажатие мимо, смахивание. Верните false (или Promise с false), чтобы окно осталось. */
  beforeClose?: (reason: ParzDialogReason) => boolean | void | Promise<boolean | void>;
}

type Kind = 'alert' | 'confirm' | 'prompt';
type AskItem = { id: number; kind: Kind; o: ParzPromptOptions; busy?: boolean; seen?: boolean; done: (v: unknown) => void };
type OpenItem = { id: number; kind: 'open'; o: ParzOpenOptions<unknown>; done: (v: unknown) => void };
type Item = AskItem | OpenItem;
const CANCEL: Record<Item['kind'], unknown> = { alert: undefined, confirm: false, prompt: null, open: undefined };
const hosts: ((i: Item) => void)[] = [];
let nextId = 0;

function ask(kind: Kind, message: string | ParzPromptOptions, more?: ParzPromptOptions): Promise<unknown> {
  const o = typeof message === 'string' ? { ...more, title: message } : message;
  const host = hosts[hosts.length - 1];
  if (host) return new Promise(done => host({ id: ++nextId, kind, o, done }));
  if (typeof window === 'undefined') return Promise.resolve(CANCEL[kind]);
  console.warn('Parz UI: add <ParzDialogs /> to your app — the browser dialog is shown for now.');
  return native(kind, o);
}
/** <ParzDialogs /> ещё нет на странице — спрашиваем обычным окном браузера, но с теми же проверками. */
async function native(kind: Kind, o: ParzPromptOptions) {
  const text = [o.title, o.text].filter(Boolean).join('\n\n');
  if (kind === 'alert') { window.alert(text); await o.onConfirm?.(''); return undefined; }
  if (kind === 'confirm') { if (!window.confirm(text)) return false; await o.onConfirm?.(''); return true; }
  let value = o.defaultValue ?? '', fail = '';
  for (;;) {
    const v = window.prompt(fail ? `${text}\n\n${fail}` : text, value);
    if (v === null) return null;
    value = v;
    fail = (o.required && !v.trim() && LABELS.required) || o.validate?.(v) || '';
    if (!fail) { await o.onConfirm?.(v); return v; }
  }
}

/** Замена alert: await parzAlert('Готово'). Строка — заголовок, остальное — во втором параметре. */
export function parzAlert(message: string | ParzAskOptions, options?: ParzAskOptions) { return ask('alert', message, options) as Promise<void>; }
/** Замена confirm: if (await parzConfirm('Удалить?')) … Отмена и закрытие окна — false. */
export function parzConfirm(message: string | ParzAskOptions, options?: ParzAskOptions) { return ask('confirm', message, options) as Promise<boolean>; }
/** Замена prompt: const name = await parzPrompt('Имя'). Отмена и закрытие окна — null. */
export function parzPrompt(message: string | ParzPromptOptions, options?: ParzPromptOptions) { return ask('prompt', message, options) as Promise<string | null>; }

/** Любое своё окно из кода: const data = await parzOpen<Data>({ title, children: ({ close }) => … }). Закрыли без результата — undefined. */
export function parzOpen<T = unknown>(options: ParzOpenOptions<T>): Promise<T | undefined> {
  const host = hosts[hosts.length - 1];
  if (host) return new Promise(done => host({ id: ++nextId, kind: 'open', o: options as ParzOpenOptions<unknown>, done: done as (v: unknown) => void }));
  console.warn('Parz UI: add <ParzDialogs /> to your app to use parzOpen.');
  return Promise.resolve(undefined);
}

/** Parz UI · ParzDialogs — место для окон parzAlert, parzConfirm, parzPrompt и parzOpen. Ставится один раз, внутри ParzProvider. */
export interface ParzDialogsProps extends Pick<ParzDialogProps, 'breakpoint' | 'width' | 'sheetWidth' | 'sheetCloseSide' | 'blur' | 'dim' | 'theme' | 'motion'> {
  /** Общий вид окон: 'window', 'sheet' или { narrow, wide }. */
  view?: ParzDialogViews;
  /** Показывать обычный alert() страницы в окне Parz. Код после alert() при этом не ждёт ответа. По умолчанию false. */
  captureAlert?: boolean;
  labels?: Partial<ParzDialogsLabels>;
}

export function ParzDialogs({ captureAlert = false, labels, ...look }: ParzDialogsProps) {
  const [queue, setQueue] = useState<Item[]>([]);
  const all = useRef<Item[]>([]);
  useEffect(() => {
    const add = (i: Item) => { all.current = [...all.current, i]; setQueue(all.current); };
    hosts.push(add);
    return () => {
      hosts.splice(hosts.indexOf(add), 1);
      // место для окон убрали — никто не должен ждать ответа вечно
      all.current.forEach(i => i.done(CANCEL[i.kind]));
      all.current = [];
      setQueue([]);
    };
  }, []);
  useEffect(() => {
    if (!captureAlert) return;
    const real = window.alert;
    const mine = (m?: unknown) => { void parzAlert({ text: m === undefined ? '' : String(m) }); };
    window.alert = mine;
    return () => { if (window.alert === mine) window.alert = real; };
  }, [captureAlert]);

  const gone = (item: Item) => { all.current = all.current.filter(x => x !== item); setQueue(all.current); };
  // вопросы показываем по одному. Но если прошлый ждёт onConfirm, оттуда мог прийти новый вопрос:
  // он открывается сверху, иначе оба ждали бы друг друга. Свои окна (parzOpen) не ждут никого
  let free = true;
  const visible = queue.filter(i => {
    if (i.kind === 'open') return true;
    // уже появившееся окно остаётся, пока само не закроется: иначе оно пропало бы посреди анимации и осталось в очереди
    const show = free || !!i.seen;
    if (show) i.seen = true;
    if (!i.busy) free = false;
    return show;
  });
  return (
    <>
      {visible.map(i => i.kind === 'open'
        ? <Custom key={i.id} item={i} look={look} onGone={() => gone(i)} />
        : <Ask key={i.id} item={i} look={look} labels={{ ...LABELS, ...labels }} onGone={() => gone(i)}
          onBusy={b => { i.busy = b; setQueue(q => [...q]); }} />)}
    </>
  );
}

type Look = Omit<ParzDialogsProps, 'captureAlert' | 'labels'>;

function Custom({ item, look, onGone }: { item: OpenItem; look: Look; onGone: () => void }) {
  const { children, footer, beforeClose, ...props } = item.o;
  const [open, setOpen] = useState(true);
  const s = useRef({ done: false, asking: false, t: 0, gone: onGone });
  s.current.gone = onGone;
  useEffect(() => () => clearTimeout(s.current.t), []);
  const settle = (v?: unknown) => {
    if (s.current.done) return;
    s.current.done = true;
    item.done(v);
    setOpen(false);
    s.current.t = window.setTimeout(() => s.current.gone(), 360);
  };
  const leave = async (reason: ParzDialogReason) => {
    if (s.current.asking || s.current.done) return; // вопрос «выйти?» уже на экране
    s.current.asking = true;
    try {
      if (!beforeClose || (await beforeClose(reason)) !== false) settle();
    } finally { s.current.asking = false; }
  };
  const fill = (slot: OpenSlot<unknown>) => (typeof slot === 'function' ? (c: ParzDialogContext) => slot({ ...c, close: settle }) : slot);
  return <ParzDialog {...look} {...props} open={open} onOpenChange={(_, reason) => { void leave(reason); }} footer={fill(footer)}>{fill(children)}</ParzDialog>;
}

function Ask({ item, look, labels: L, onGone, onBusy }: { item: AskItem; look: Look; labels: ParzDialogsLabels; onGone: () => void; onBusy: (busy: boolean) => void }) {
  const { kind, o } = item;
  const [open, setOpen] = useState(true);
  const [value, setValue] = useState(o.defaultValue ?? '');
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState('');
  const s = useRef({ busy: false, done: false, t: 0, gone: onGone });
  s.current.gone = onGone;
  useEffect(() => () => clearTimeout(s.current.t), []);

  const settle = (v: unknown) => {
    if (s.current.done) return;
    s.current.done = true;
    item.done(v);
    setOpen(false);
    s.current.t = window.setTimeout(() => s.current.gone(), 360);
  };
  const confirm = async () => {
    if (s.current.busy || s.current.done) return;
    if (kind === 'prompt') {
      const bad = (o.required && !value.trim() && L.required) || o.validate?.(value);
      if (bad) { setFail(bad); return; }
    }
    setFail('');
    if (o.onConfirm) {
      s.current.busy = true;
      onBusy(true);
      try {
        const r = o.onConfirm(value);
        if (r && typeof (r as Promise<unknown>).then === 'function') { setBusy(true); await r; }
      } catch (e) {
        setFail((e instanceof Error && e.message) || (typeof e === 'string' && e) || L.error);
        return;
      } finally {
        s.current.busy = false;
        setBusy(false);
        onBusy(false);
      }
    }
    settle(kind === 'prompt' ? value : kind === 'confirm' ? true : undefined);
  };

  const danger = o.danger && kind !== 'alert';
  const footer = ({ view, theme }: ParzDialogContext) => {
    const full = view === 'sheet';
    return (
      <>
        {kind !== 'alert' && (
          <div {...(danger && kind === 'confirm' ? { 'data-autofocus': '' } : {})}>
            <ParzButton variant="soft" fullWidth={full} disabled={busy} accent={theme === 'dark' ? '#e8e8ee' : '#3a3a44'} onClick={() => { if (!s.current.busy) settle(CANCEL[kind]); }}>{o.cancelLabel ?? L.cancel}</ParzButton>
          </div>
        )}
        <div {...(kind !== 'prompt' && !danger ? { 'data-autofocus': '' } : {})}>
          <ParzButton fullWidth={full} loading={busy} onClick={() => { void confirm(); }} {...(danger ? { accent: '#d92d43', textColor: '#fff' } : {})}>{o.okLabel ?? L.ok}</ParzButton>
        </div>
      </>
    );
  };

  return (
    <ParzDialog {...look} view={o.view ?? look.view} blur={o.blur ?? look.blur} dim={o.dim ?? look.dim} open={open} onOpenChange={() => { if (!s.current.busy) settle(CANCEL[kind]); }}
      title={o.title || undefined} ariaLabel={o.text || L.ok} role={kind === 'prompt' ? 'dialog' : 'alertdialog'} dismissible={!busy} showClose={false}
      // введённый текст не должен пропасть от случайного нажатия мимо
      closeOnOutside={kind !== 'prompt'} swipe={kind !== 'prompt'} footer={footer}>
      {({ theme }) => (
        <div className="pz-dlg-ask">
          {o.text && <div className={`pz-dlg-msg${o.title ? '' : ' is-main'}`}>{o.text}</div>}
          {o.content}
          {kind === 'prompt' && (
            <form data-autofocus="select" noValidate onSubmit={(e: FormEvent) => { e.preventDefault(); void confirm(); }}>
              <ParzInput autoComplete="off" {...o.input} ariaLabel={o.input?.ariaLabel ?? o.title ?? o.text} theme={theme} required={o.required} value={value} error={fail || undefined}
                readOnly={busy || o.input?.readOnly} onChange={v => { setValue(v); setFail(''); }} style={{ width: '100%', ...o.input?.style }} />
            </form>
          )}
          {fail && kind !== 'prompt' && <div className="pz-dlg-fail" role="alert">{fail}</div>}
        </div>
      )}
    </ParzDialog>
  );
}
