import { isValidElement, useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent as RKeyboardEvent, type MouseEvent, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ScrollThumb } from './ScrollThumb';
import { parzSpringCss, useParzMotion, type ParzMotionPreset } from './ParzProvider';
import { tipLayer, type TipOptions, type TipOwner } from './tooltipLayer';
import './surface.css';
import './ParzTooltip.css';

export type ParzTooltipSide = 'top' | 'bottom' | 'left' | 'right';
export type ParzTooltipTheme = 'dark' | 'light';
/** 'hold' — долгое нажатие, 'tap' — касание, 'none' — не показывать. */
export type ParzTooltipTouch = 'hold' | 'tap' | 'none';

export interface ParzTooltipLink {
  label: string;
  /** Адрес: http(s), mailto, tel или путь на сайте. Другие схемы, например javascript:, не открываются. */
  href?: string;
  /** Открыть в новой вкладке. */
  newTab?: boolean;
  /** Нажатие. Без href ссылка станет кнопкой. */
  onClick?: (e: MouseEvent<HTMLElement>) => void;
}
/** Что получает content, если это функция. */
export interface ParzTooltipCard {
  /** Тема для компонентов внутри карточки: она противоположна теме страницы. При своём background выберите тему сами. */
  theme: ParzTooltipTheme;
  /** Закрыть карточку. */
  close: () => void;
}
/** Карточка, которая открывается по нажатию. Все части необязательны. */
export interface ParzTooltipDetails {
  title?: ReactNode;
  text?: ReactNode;
  /** Строка с кнопкой копирования: промокод, ссылка, номер заказа. */
  copy?: string;
  onCopy?: (value: string) => void;
  /** Одна ссылка или несколько. */
  link?: ParzTooltipLink | ParzTooltipLink[];
  /** Любые компоненты под текстом: Parz Toggle, Checkbox, Select, Input, Button, свои. Функция получает тему и close(). */
  content?: ReactNode | ((card: ParzTooltipCard) => ReactNode);
}
export interface ParzTooltipLabels { copy: string; copied: string; close: string; details: string }
const LABELS: ParzTooltipLabels = { copy: 'Copy', copied: 'Copied', close: 'Close', details: 'Details' };

/** Parz UI · Parz Tooltip — подсказка: к соседнему элементу перетекает, у дальнего появляется заново пружиной. */
export interface ParzTooltipProps {
  /** Текст или элементы подсказки. Без кнопок и ссылок: подсказка не принимает нажатия. Пусто — не показывается. */
  content?: ReactNode;
  /** Карточка по нажатию: заголовок, текст, копирование, ссылки. Подсказка вырастает в неё и остаётся открытой. */
  details?: ParzTooltipDetails;
  /** Ширина карточки, px. По умолчанию 300. */
  detailsWidth?: number;
  labels?: Partial<ParzTooltipLabels>;
  /** Один элемент, к которому относится подсказка. Обычный текст тоже можно: он получит фокус с клавиатуры. */
  children: ReactNode;
  /** С какой стороны. Если места нет, встанет с другой. По умолчанию 'top'. */
  side?: ParzTooltipSide;
  /** Отступ от элемента, px. По умолчанию 10. */
  offset?: number;
  /** До какого расстояния между элементами (px) подсказка перетекает; дальше — появляется заново. 0 — только если они соприкасаются. По умолчанию 96. */
  flowRadius?: number;
  /** Задержка перед первым показом, мс. К следующему элементу подсказка переходит сразу. По умолчанию 400. */
  delay?: number;
  /** Сколько ждать, прежде чем скрыться, мс. По умолчанию 120. */
  hideDelay?: number;
  /** Хвостик, который смотрит на элемент. По умолчанию true. */
  arrow?: boolean;
  /** Наибольшая ширина, px. На узком экране подсказка станет ещё уже. По умолчанию 260. */
  maxWidth?: number;
  /** Как открывать на сенсорном экране. По умолчанию 'hold'. */
  touch?: ParzTooltipTouch;
  /** Тема страницы: на тёмной подсказка светлая, на светлой — тёмная. По умолчанию 'dark'. */
  theme?: ParzTooltipTheme;
  /** Свой фон подсказки. */
  background?: string;
  /** Свой цвет текста. */
  color?: string;
  /** Пресет движения. По умолчанию из ParzProvider. */
  motion?: ParzMotionPreset;
  /** Не показывать подсказку. */
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Адрес ссылки, если его безопасно открывать. */
function safeHref(href?: string) {
  if (!href) return undefined;
  try { return ['http:', 'https:', 'mailto:', 'tel:'].includes(new URL(href, window.location.href).protocol) ? href : undefined; } catch { return undefined; }
}
async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* буфер недоступен — старый способ */ }
  const back = document.activeElement as HTMLElement | null, x = document.createElement('textarea');
  x.value = text; x.readOnly = true; x.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.appendChild(x); x.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* не поддерживается */ }
  x.remove();
  back?.focus({ preventScroll: true });
  return ok;
}

function Details({ d, theme, labels: L, titleId, squish, onClose }: { d: ParzTooltipDetails; theme: ParzTooltipTheme; labels: ParzTooltipLabels; titleId: string; squish: number; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null), value = useRef<HTMLSpanElement>(null);
  const [copied, setCopied] = useState(false);
  const t = useRef(0);
  useEffect(() => () => clearTimeout(t.current), []);
  const copy = async () => {
    const text = d.copy!;
    if (await copyText(text)) {
      clearTimeout(t.current);
      setCopied(true);
      t.current = window.setTimeout(() => setCopied(false), 1800);
      d.onCopy?.(text);
    } else if (value.current) {
      window.getSelection()?.selectAllChildren(value.current); // не вышло — выделяем, чтобы скопировать вручную
    }
  };
  const links = d.link ? (Array.isArray(d.link) ? d.link : [d.link]) : [];
  return (
    <>
      <div ref={box} className="pz-tip-d">
        <div className="pz-tip-di">
          {d.title != null && <div className="pz-tip-title" id={titleId}>{d.title}</div>}
          {d.text != null && <div className="pz-tip-txt">{d.text}</div>}
          {d.content != null && <div className={`pz-tip-slot pz-on-${theme}`}>{typeof d.content === 'function' ? d.content({ theme, close: onClose }) : d.content}</div>}
          {d.copy && (
            <div className="pz-tip-copy">
              <span ref={value} className="pz-tip-val">{d.copy}</span>
              <button type="button" className={`pz-tip-cb${copied ? ' is-done' : ''}`} onClick={copy} aria-label={`${L.copy}: ${d.copy}`} title={L.copy}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <g className="pz-tip-ci"><rect x="7" y="7" width="9" height="9" rx="2.4" /><path d="M13 7V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h1" /></g>
                  <path className="pz-tip-ck" pathLength={1} d="M4.5 10.5 8.3 14.3 15.8 6" />
                </svg>
              </button>
              <span className="pz-tip-sr" role="status">{copied ? L.copied : ''}</span>
            </div>
          )}
          {links.length > 0 && (
            <div className="pz-tip-links">
              {links.map((l, i) => {
                const href = safeHref(l.href);
                if (!href && !l.onClick) return null;
                return href
                  ? <a key={i} className="pz-tip-link" href={href} onClick={l.onClick} {...(l.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    <span>{l.label}</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d={l.newTab ? 'M3 9l6-6M4.2 3H9v4.8' : 'M2 6h7.5M6.5 3l3 3-3 3'} /></svg>
                  </a>
                  : <button key={i} type="button" className="pz-tip-link" onClick={l.onClick}><span>{l.label}</span></button>;
              })}
            </div>
          )}
        </div>
      </div>
      <ScrollThumb target={box} squish={squish} />
      <button type="button" className="pz-tip-x" onClick={onClose} aria-label={L.close} title={L.close}><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" /></svg></button>
    </>
  );
}

type View = { n: number; on: boolean; flow: boolean; rich: boolean };
const HOLD = 450, AFTER_HOLD = 1600, SLIP = 10;

export function ParzTooltip(p: ParzTooltipProps) {
  const spec = useParzMotion(p.motion);
  const { easing, ms } = parzSpringCss(spec);
  const id = useId();
  const touch = p.touch ?? 'hold';
  const L = { ...LABELS, ...p.labels };
  const off = !!p.disabled || p.content == null || p.content === false || p.content === ''; // короткой подсказки нет
  const rich = !!p.details && !p.disabled;

  const wrap = useRef<HTMLSpanElement>(null), node = useRef<HTMLDivElement>(null);
  const opts = useRef<TipOptions>(null as never);
  opts.current = {
    side: p.side ?? 'top', offset: p.offset ?? 10, delay: p.delay ?? 400, hideDelay: p.hideDelay ?? 120, flowRadius: p.flowRadius ?? 96,
    arrow: p.arrow !== false, theme: p.theme ?? 'dark', background: p.background, color: p.color, spec, easing, ms
  };
  const change = useRef(p.onOpenChange);
  change.current = p.onOpenChange;

  // слои содержимого: уходящий растворяется, пока новый уже проявляется. n растёт при каждом показе
  const [views, setViews] = useState<View[]>([]);
  const timers = useRef(new Set<number>()), shows = useRef(0), described = useRef<Element | null>(null);
  const live = views.find(v => v.on);

  const describe = (on: boolean) => {
    const el = on ? wrap.current?.firstElementChild ?? null : described.current;
    if (!el) return;
    const ids = (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(x => x && x !== id);
    if (on) ids.push(id);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' ')); else el.removeAttribute('aria-describedby');
    described.current = on ? el : null;
  };
  const focusAnchor = () => {
    press.current = { type: 'return', time: performance.now() }; // вернули фокус сами — короткую подсказку не показываем
    (wrap.current?.firstElementChild as HTMLElement | null)?.focus?.({ preventScroll: true });
  };
  const fadeOut = (flow: boolean) => {
    const last = shows.current;
    setViews(v => v.map(x => (x.on ? { ...x, on: false, flow } : x)));
    const t = window.setTimeout(() => { timers.current.delete(t); setViews(v => v.filter(x => x.on || x.n > last)); }, flow ? 200 : 260);
    timers.current.add(t);
  };
  const isOpen = useRef(false);
  const act = useRef({ mount: (_f: boolean, _r: boolean) => {}, release: (_f: boolean) => {} });
  act.current = {
    mount: (flow, card) => {
      fadeOut(true);
      const n = ++shows.current;
      setViews(v => [...v, { n, on: true, flow, rich: card }]);
      describe(!card); // у карточки своё имя, описанием кнопки она не служит
      if (!isOpen.current) { isOpen.current = true; change.current?.(true); }
    },
    release: flow => {
      if (node.current?.contains(document.activeElement)) focusAnchor();
      fadeOut(flow);
      describe(false);
      if (isOpen.current) { isOpen.current = false; change.current?.(false); }
    }
  };
  const ownerRef = useRef<TipOwner | null>(null);
  const owner = (ownerRef.current ??= {
    anchor: () => wrap.current?.firstElementChild ?? null,
    node: () => node.current,
    options: () => opts.current,
    mount: (f, card) => act.current.mount(f, card),
    release: f => act.current.release(f)
  });

  // после каждого показа и изменения содержимого или настроек ставим пузырёк на место
  useLayoutEffect(() => { if (live) tipLayer.place(owner); });
  useEffect(() => { if (live?.rich ? !rich : off) tipLayer.close(owner); }, [off, rich, live?.rich, owner]);
  // карточка открылась — фокус переходит в неё: дальше работает Tab
  const card = live?.rich ? live.n : 0;
  useEffect(() => { if (card) node.current?.focus({ preventScroll: true }); }, [card]);
  useEffect(() => {
    const el = wrap.current?.firstElementChild;
    if (!el || !rich) return;
    el.setAttribute('aria-haspopup', 'dialog');
    el.setAttribute('aria-expanded', String(!!card));
    return () => { el.removeAttribute('aria-haspopup'); el.removeAttribute('aria-expanded'); };
  }, [rich, card]);
  useEffect(() => {
    const el = node.current;
    if (!card || !el) return;
    const ro = new ResizeObserver(() => tipLayer.place(owner)); // своё содержимое карточки могло измениться
    ro.observe(el);
    return () => ro.disconnect();
  }, [card, owner]);
  useEffect(() => () => {
    tipLayer.close(owner);
    timers.current.forEach(clearTimeout); clearTimeout(hold.current.t);
  }, [owner]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- мышь, касание, клавиатура ---------- */
  const blocked = useRef(false); // нажали мышью — до ухода курсора больше не показываем
  const press = useRef({ type: '', time: -Infinity });
  const hold = useRef({ t: 0, x: 0, y: 0, down: false, held: false });
  const enter = (e: RPointerEvent) => { if (!off && e.pointerType !== 'touch' && !blocked.current) tipLayer.enter(owner); };
  const leave = (e: RPointerEvent) => {
    if (e.pointerType === 'touch') return;
    blocked.current = false;
    tipLayer.leave(owner);
  };
  const down = (e: RPointerEvent) => {
    press.current = { type: e.pointerType, time: performance.now() };
    if (e.pointerType !== 'touch') {
      if (!rich) { blocked.current = true; tipLayer.close(owner); } // с карточкой подсказка остаётся: нажатие её расширит
      return;
    }
    const h = hold.current;
    clearTimeout(h.t);
    h.held = false; h.down = true; h.x = e.clientX; h.y = e.clientY;
    if (touch !== 'hold' || off) return;
    h.t = window.setTimeout(() => { h.held = true; tipLayer.enter(owner, true); }, HOLD);
  };
  const move = (e: RPointerEvent) => {
    const h = hold.current;
    if (e.pointerType === 'touch' && !h.held && Math.hypot(e.clientX - h.x, e.clientY - h.y) > SLIP) clearTimeout(h.t); // это прокрутка
  };
  const up = (e: RPointerEvent) => {
    const h = hold.current;
    if (e.pointerType !== 'touch') return;
    clearTimeout(h.t);
    h.down = false;
    if (h.held) tipLayer.leave(owner, AFTER_HOLD); // палец убрали — есть время дочитать
  };
  const click = (e: MouseEvent) => {
    if (hold.current.held) {
      // долгое нажатие показало подсказку — сама кнопка не срабатывает
      hold.current.held = false;
      e.preventDefault(); e.stopPropagation();
      return;
    }
    if (rich) {
      if (tipLayer.isPinned(owner)) tipLayer.close(owner); else tipLayer.pin(owner);
      return;
    }
    if (touch === 'tap' && !off && press.current.type === 'touch' && e.detail !== 0) {
      if (tipLayer.isOpen(owner)) tipLayer.close(owner); else tipLayer.enter(owner, true);
    }
  };
  const focus = (e: FocusEvent) => {
    if (!off && performance.now() - press.current.time > 600 && (e.target as Element).matches(':focus-visible')) tipLayer.enter(owner, true);
  };
  const blur = (e: FocusEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) tipLayer.leave(owner); };

  /* ---------- Tab в карточке: она стоит в конце страницы, поэтому на краях возвращаемся к элементу ---------- */
  const panelKey = (e: RKeyboardEvent<HTMLDivElement>) => {
    // фокус в окне компонента (например, в списке Parz Select) — там Tab работает по-своему
    if (e.key !== 'Tab' || !e.currentTarget.contains(document.activeElement)) return;
    const f = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'));
    const at = f.indexOf(document.activeElement as HTMLElement);
    if (e.shiftKey ? at <= 0 : at === f.length - 1) {
      if (e.shiftKey) e.preventDefault(); // вперёд — браузер сам перейдёт к следующему после кнопки
      focusAnchor();
      tipLayer.close(owner);
    }
  };

  return (
    <>
      <span ref={wrap} className={`pz-tip-w${touch === 'hold' && !off ? ' is-hold' : ''}`} {...(rich ? { 'data-pz-details': '' } : {})} onPointerEnter={enter} onPointerLeave={leave}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClickCapture={click} onFocus={focus} onBlur={blur}
        onContextMenu={e => { if (touch === 'hold' && !off && (hold.current.down || hold.current.held) && press.current.type === 'touch') e.preventDefault(); }}>
        {isValidElement(p.children) ? p.children : <span className="pz-tip-text" tabIndex={0} {...(rich ? {
          role: 'button',
          onKeyDown: (e: RKeyboardEvent<HTMLElement>) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }
        } : {})}>{p.children}</span>}
      </span>
      {views.map(v => createPortal(
        <div ref={v.on ? node : undefined} id={v.on ? id : undefined}
          className={`pz-tip-c${v.rich ? ' pz-tip-c--rich' : ''}${v.flow ? (v.on ? ' is-in' : ' is-out') : ''}`}
          style={v.rich ? { width: `min(${p.detailsWidth ?? 300}px, calc(100vw - 16px))` } : { maxWidth: `min(${p.maxWidth ?? 260}px, calc(100vw - 16px))` }}
          {...(!v.on ? { 'aria-hidden': true } : v.rich ? {
            role: 'dialog', tabIndex: -1, onKeyDown: panelKey,
            ...(p.details?.title != null ? { 'aria-labelledby': `${id}-title` } : { 'aria-label': L.details })
          } : { role: 'tooltip' })}
          // React передаёт сюда и нажатия в окнах, которые открыли компоненты карточки
          onPointerDownCapture={e => tipLayer.touchInside(e.nativeEvent)}
          // нажатия в карточке не доходят до родителей кнопки на странице; pointerdown не останавливаем — по нему закрываются списки
          onClick={e => e.stopPropagation()}>
          {v.rich
            ? p.details && <Details d={p.details} theme={p.theme === 'light' ? 'dark' : 'light'} labels={L} titleId={`${id}-title`} squish={spec.squish} onClose={() => tipLayer.close(owner)} />
            : p.content}
        </div>, tipLayer.body(), `${v.n}`))}
    </>
  );
}
