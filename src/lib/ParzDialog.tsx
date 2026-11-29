import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { lockScroll, useNarrow } from './overlay';
import { parzSpringCss, useParzMotion, type ParzMotionPreset } from './ParzProvider';
import { ScrollThumb } from './ScrollThumb';
import './surface.css';
import './ParzDialog.css';

/** 'window' — окно по центру, 'sheet' — панель, которая выезжает снизу. */
export type ParzDialogView = 'window' | 'sheet';
/** Один вид для всех экранов или свой для узких и широких. Что не указано — 'window'. */
export type ParzDialogViews = ParzDialogView | { narrow?: ParzDialogView; wide?: ParzDialogView };
export type ParzDialogTheme = 'dark' | 'light';
/** Почему окно просят закрыть. 'action' — вызвали close() из содержимого. */
export type ParzDialogReason = 'escape' | 'outside' | 'close' | 'swipe' | 'action';

/** Что получают children и footer, если это функции. */
export interface ParzDialogContext {
  /** Закрыть окно. */
  close: () => void;
  /** Какой вид сейчас на экране. */
  view: ParzDialogView;
  /** Тема для компонентов внутри. */
  theme: ParzDialogTheme;
}
type Slot = ReactNode | ((ctx: ParzDialogContext) => ReactNode);

/** Parz UI · Parz Dialog — окно: вырастает пружиной из места нажатия или выезжает панелью снизу. */
export interface ParzDialogProps {
  open: boolean;
  /** Окно просят закрыть. Само оно не закрывается — поменяйте open. */
  onOpenChange?: (open: boolean, reason: ParzDialogReason) => void;
  title?: ReactNode;
  /** Подпись под заголовком. Экранный диктор читает её как описание окна. */
  subtitle?: ReactNode;
  children?: Slot;
  /** Низ окна с кнопками: не прокручивается вместе с содержимым. */
  footer?: Slot;
  /** Вид: один на все экраны или { narrow, wide }. По умолчанию 'window'. */
  view?: ParzDialogViews;
  /** До какой ширины экрана (px) он считается узким. По умолчанию 640. */
  breakpoint?: number;
  /** Ширина окна, px. По умолчанию 440. */
  width?: number;
  /** Ширина панели снизу на большом экране, px. По умолчанию 560. */
  sheetWidth?: number;
  /** Размытие страницы под окном: true — 12px, число — своя сила в px. По умолчанию false. */
  blur?: boolean | number;
  /** Затенение страницы под окном: от 0 (нет) до 1 (сплошной цвет). По умолчанию 0.5, в светлой теме 0.4. */
  dim?: number;
  /** Отступы вокруг содержимого. false — для фото, видео, карты на всю ширину. По умолчанию true. */
  padded?: boolean;
  /** Можно ли закрыть без кнопок внутри: false выключает Esc, нажатие мимо, крестик и смахивание. По умолчанию true. */
  dismissible?: boolean;
  closeOnEsc?: boolean;
  closeOnOutside?: boolean;
  /** Крестик. По умолчанию true. */
  showClose?: boolean;
  /** Где крестик у панели снизу: 'start' — слева, заголовок сразу за ним; 'end' — справа, заголовок слева. В письме справа налево стороны меняются. По умолчанию 'start'. */
  sheetCloseSide?: 'start' | 'end';
  /** Панель снизу можно смахнуть вниз за верхнюю часть. По умолчанию true. */
  swipe?: boolean;
  theme?: ParzDialogTheme;
  /** Пресет движения. По умолчанию из ParzProvider. */
  motion?: ParzMotionPreset;
  /** 'alertdialog' — для важного вопроса. По умолчанию 'dialog'. */
  role?: 'dialog' | 'alertdialog';
  /** Имя для экранных дикторов, если нет title. */
  ariaLabel?: string;
  /** Подпись крестика. По умолчанию 'Close'. */
  closeLabel?: string;
  className?: string;
  style?: CSSProperties;
}

const OUT_MS = 340;
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
const stack: object[] = []; // открытые окна: на клавиши отвечает только верхнее
let tap = { x: 0, y: 0, t: -Infinity }; // последнее нажатие: окно вырастает из него
const onTap = (e: PointerEvent) => { tap = { x: e.clientX, y: e.clientY, t: performance.now() }; };
let watchers = 0;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function ParzDialog({
  open, onOpenChange, title, subtitle, children, footer, view: views = 'window', breakpoint = 640, width = 440, sheetWidth = 560, padded = true, blur = false, dim,
  dismissible = true, closeOnEsc = true, closeOnOutside = true, showClose = true, sheetCloseSide = 'start', swipe = true,
  theme = 'dark', motion, role = 'dialog', ariaLabel, closeLabel = 'Close', className, style
}: ParzDialogProps) {
  const spec = useParzMotion(motion);
  const { easing, ms } = parzSpringCss(spec);
  const narrow = useNarrow(breakpoint);
  // незнакомое значение из кода без TypeScript — обычное окно
  const view: ParzDialogView = (typeof views === 'string' ? views : narrow ? views.narrow : views.wide) === 'sheet' ? 'sheet' : 'window';
  const sheet = view === 'sheet';
  const id = useId();

  // свой контейнер появляется раньше содержимого: окна Parz Select, Color Picker и других лягут в body после него, то есть выше
  const [box, setBox] = useState<HTMLElement | null>(null);
  const made = useRef<HTMLElement | null>(null), used = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  const pos = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null), scroll = useRef<HTMLDivElement>(null);
  const token = useRef({}), back = useRef<HTMLElement | null>(null);
  const live = useRef({ ask: (_: ParzDialogReason) => {}, esc: true });
  const ask = (reason: ParzDialogReason) => onOpenChange?.(false, reason);
  live.current = { ask, esc: dismissible && closeOnEsc };

  useEffect(() => {
    if (watchers++ === 0) document.addEventListener('pointerdown', onTap, true);
    return () => { if (--watchers === 0) document.removeEventListener('pointerdown', onTap, true); };
  }, []);

  useLayoutEffect(() => {
    if (open) {
      const a = document.activeElement as HTMLElement | null;
      if (a && a !== document.body && !panel.current?.contains(a)) back.current = a;
      // контейнер один на всё время показа. Хранится в ref: StrictMode запускает эффект дважды, и второй контейнер
      // пересоздал бы содержимое — без фокуса и без анимации появления
      if (!made.current) {
        made.current = document.createElement('div');
        document.body.appendChild(made.current);
      }
      setBox(made.current);
      return;
    }
    setShown(false); setDrag(null);
    const t = window.setTimeout(() => { made.current = null; setBox(null); }, OUT_MS);
    return () => clearTimeout(t);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (!box) return;
    used.current = box;
    if (!box.isConnected) document.body.appendChild(box);
    return () => {
      used.current = null;
      // не сразу: StrictMode тут же подключает эффект снова, а убранный со страницы контейнер потерял бы фокус
      queueMicrotask(() => { if (used.current !== box) box.remove(); });
    };
  }, [box]);

  useLayoutEffect(() => {
    if (!open || !box) return;
    // видимая часть экрана: без экранной клавиатуры
    const place = () => {
      const v = window.visualViewport, s = pos.current?.style;
      if (!s) return;
      s.left = `${v?.offsetLeft ?? 0}px`; s.top = `${v?.offsetTop ?? 0}px`;
      s.width = `${Math.min(v?.width ?? Infinity, document.documentElement.clientWidth)}px`;
      s.height = `${v?.height ?? window.innerHeight}px`;
    };
    const unlock = lockScroll();
    place();
    const p = panel.current!, w = pos.current!;
    const near = performance.now() - tap.t < 1000;
    const ox = near ? clamp(tap.x - w.offsetLeft - p.offsetLeft, -160, p.offsetWidth + 160) : p.offsetWidth / 2;
    const oy = near ? clamp(tap.y - w.offsetTop - p.offsetTop, -160, p.offsetHeight + 160) : p.offsetHeight / 2;
    p.style.setProperty('--pz-dlg-o', `${ox}px ${oy}px`);
    // создание содержимого и блокировка прокрутки — тяжёлый кадр. Даём браузеру нарисовать закрытое окно и только потом
    // запускаем движение: иначе начало анимации пропадёт. Таймер — на случай, если вкладка не рисует кадры
    let raf = 0;
    const show = () => {
      cancelAnimationFrame(raf); clearTimeout(late);
      void p.getBoundingClientRect(); // закрытый вид зафиксирован — от него и пойдёт пружина
      setShown(true);
    };
    const late = window.setTimeout(show, 120);
    raf = requestAnimationFrame(() => { raf = requestAnimationFrame(show); });

    const me = token.current;
    stack.push(me);
    const v = window.visualViewport;
    window.addEventListener('resize', place); v?.addEventListener('resize', place); v?.addEventListener('scroll', place);

    // Esc: открытый внутри список закрывается первым. Смотрим на него до того, как он успеет закрыться, а решаем после всех
    let popup = false;
    const before = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== me) return;
      if (e.key === 'Escape') popup = !!p.querySelector('[aria-haspopup][aria-expanded="true"]');
      // фокус пропал (например, кнопка под ним исчезла) — Tab не должен уйти на страницу под окном
      if (e.key === 'Tab' && (document.activeElement === document.body || !document.activeElement)) { e.preventDefault(); p.focus({ preventScroll: true }); }
    };
    const after = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || popup || stack[stack.length - 1] !== me) return;
      e.preventDefault();
      if (live.current.esc) live.current.ask('escape');
    };
    document.addEventListener('keydown', before, true); document.addEventListener('keydown', after);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(late);
      setTimeout(unlock, OUT_MS); // прокрутка вернётся после анимации: пересчёт страницы не помешает ей
      const i = stack.indexOf(me);
      if (i >= 0) stack.splice(i, 1);
      window.removeEventListener('resize', place); v?.removeEventListener('resize', place); v?.removeEventListener('scroll', place);
      document.removeEventListener('keydown', before, true); document.removeEventListener('keydown', after);
      // фокус возвращаем туда, откуда открыли, если человек не успел перейти в другое место
      const to = back.current;
      setTimeout(() => {
        if (stack.includes(me)) return; // окно не закрыли: StrictMode отключил эффекты и тут же подключил снова
        const a = document.activeElement;
        if (to?.isConnected && (!a || a === document.body || p.contains(a))) to.focus({ preventScroll: true });
      });
    };
  }, [open, box]);

  useEffect(() => {
    const p = panel.current;
    if (!shown || !p || p.contains(document.activeElement)) return; // содержимое уже взяло фокус само (autoFocus)
    const want = p.querySelector<HTMLElement>('[data-autofocus]');
    const el = want && (want.matches(FOCUSABLE) ? want : want.querySelector<HTMLElement>(FOCUSABLE));
    (el ?? p).focus({ preventScroll: true });
    if (want?.dataset.autofocus === 'select' && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) el.select();
  }, [shown]);

  const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
    const p = e.currentTarget, a = document.activeElement as HTMLElement | null;
    // фокус в окне компонента (например, в списке Parz Select) — там Tab работает по-своему
    if (e.key !== 'Tab' || e.defaultPrevented || !p.contains(a)) return;
    const f = Array.from(p.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(x => x.getClientRects().length && !x.closest('[inert]') && getComputedStyle(x).visibility !== 'hidden');
    const first = f[0] ?? p, last = f[f.length - 1] ?? p;
    if (e.shiftKey ? a === first || a === p : a === last || !f.length) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
  };

  /* ---------- панель снизу тянется за верхнюю часть ---------- */
  const [drag, setDrag] = useState<number | null>(null);
  const dg = useRef<{ id: number; y: number; ly: number; t: number; v: number } | null>(null);
  const canSwipe = dismissible && swipe;
  const dragDown = (e: RPointerEvent) => {
    if (!sheet || e.button !== 0 || !e.currentTarget.contains(e.target as Node) || (e.target as HTMLElement).closest('button,a,input,select,textarea')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dg.current = { id: e.pointerId, y: e.clientY, ly: e.clientY, t: e.timeStamp, v: 0 };
    setDrag(0);
  };
  const dragMove = (e: RPointerEvent) => {
    const d = dg.current;
    if (!d || d.id !== e.pointerId) return;
    const dt = e.timeStamp - d.t;
    if (dt > 0) d.v = d.v * 0.4 + ((e.clientY - d.ly) / dt) * 0.6;
    d.ly = e.clientY; d.t = e.timeStamp;
    const y = e.clientY - d.y;
    // вверх, а если смахивать нельзя — и вниз, тянется с сопротивлением
    setDrag(y >= 0 ? (canSwipe ? y : 36 * (1 - Math.exp(-y / 110))) : -24 * (1 - Math.exp(y / 90)));
  };
  const dragUp = (e: RPointerEvent) => {
    const d = dg.current;
    if (!d || d.id !== e.pointerId) return;
    dg.current = null;
    const y = e.clientY - d.y, v = e.timeStamp - d.t > 80 ? 0 : d.v; // палец остановился — броска нет
    setDrag(null);
    if (canSwipe && e.type === 'pointerup' && (v > 0.5 || (y > (panel.current?.offsetHeight ?? 300) * 0.3 && v > -0.2))) ask('swipe');
  };

  if (!box) return null;
  const ctx: ParzDialogContext = { close: () => ask('action'), view, theme };
  const fill = (s: Slot) => (typeof s === 'function' ? s(ctx) : s);
  const foot = fill(footer);
  const cross = showClose && dismissible;
  const named = title != null && title !== false && title !== '', noted = subtitle != null && subtitle !== false && subtitle !== '';
  const haze = blur === true ? 12 : typeof blur === 'number' && blur > 0 ? Math.min(blur, 100) : 0;
  const shade = typeof dim === 'number' && !Number.isNaN(dim) ? clamp(dim, 0, 1) : undefined;
  return createPortal(
    <div className={['pz-dlg', `pz-dlg--${theme}`, `is-${view}`, !padded && 'is-flush', haze > 0 && 'is-blur', sheet && cross && sheetCloseSide === 'start' && 'is-close-start', open && shown && 'is-open', drag !== null && 'is-drag'].filter(Boolean).join(' ')}
      style={{ '--pz-dlg-ease': easing, '--pz-dlg-dur': `${ms}ms`, '--pz-dlg-dy': `${drag ?? 0}px`,
        ...(haze ? { '--pz-dlg-blur': `${haze}px` } : null), ...(shade !== undefined ? { '--pz-dlg-dim': shade } : null) } as CSSProperties} {...(open ? {} : { inert: '' }) as object}
      // React передаёт события окна и родителям на странице: нажатие и отправка формы внутри не должны их задевать
      onClick={e => e.stopPropagation()} onSubmit={e => e.stopPropagation()}>
      <div className="pz-dlg-scrim" onClick={() => { if (dismissible && closeOnOutside) ask('outside'); }} />
      <div ref={pos} className="pz-dlg-pos">
        <div ref={panel} role={role} aria-modal="true" aria-labelledby={named ? `${id}-t` : undefined} aria-label={named ? undefined : ariaLabel}
          aria-describedby={[noted && `${id}-s`, role === 'alertdialog' && `${id}-b`].filter(Boolean).join(' ') || undefined} tabIndex={-1} onKeyDown={onKey}
          className={['pz-dlg-panel', `pz-on-${theme}`, className].filter(Boolean).join(' ')} style={{ width: sheet ? sheetWidth : width, ...style }}>
          {(sheet || named || noted || cross) && (
            <div className={`pz-dlg-top${!named && !noted ? ' is-bare' : ''}`} onPointerDown={dragDown} onPointerMove={dragMove} onPointerUp={dragUp} onPointerCancel={dragUp}>
              {sheet && <span className="pz-dlg-grab" aria-hidden="true" />}
              {(named || noted) && (
                <div className="pz-dlg-heads">
                  {named && <div className="pz-dlg-title" id={`${id}-t`} role="heading" aria-level={2}>{title}</div>}
                  {noted && <div className="pz-dlg-note" id={`${id}-s`}>{subtitle}</div>}
                </div>
              )}
              {cross && (
                <button type="button" className="pz-dlg-x" aria-label={closeLabel} title={closeLabel} onClick={() => ask('close')}>
                  <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" /></svg>
                </button>
              )}
            </div>
          )}
          <div className="pz-dlg-mid">
            <div ref={scroll} className="pz-dlg-scroll"><div className="pz-dlg-body" id={`${id}-b`}>{fill(children)}</div></div>
            <ScrollThumb target={scroll} squish={spec.squish} />
          </div>
          {foot != null && foot !== false && <div className="pz-dlg-foot">{foot}</div>}
        </div>
      </div>
    </div>, box);
}
