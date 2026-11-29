import { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent as RKeyboardEvent, type MouseEvent as RMouseEvent, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNarrow } from './overlay';
import { parzSpringCss, useParzMotion, type ParzMotionPreset } from './ParzProvider';
import { ScrollThumb } from './ScrollThumb';
import { atEnd, dockRegistry, dropOrder, edgeOf, moveNode, toFront, windowCount, zoneOf, type Dock, type DockView } from './windowLayer';
import './surface.css';
import './ParzWindow.css';

/** 'free' — свободное окно, 'docked' — закреплено в ParzWindowDock, 'full' — на весь экран. */
export type ParzWindowMode = 'free' | 'docked' | 'full';
/** Что видно сейчас. 'sheet' — панель снизу на узком экране. */
export type ParzWindowView = ParzWindowMode | 'sheet';
export type ParzWindowTheme = 'dark' | 'light';
/** 'both' — в обе стороны, 'x' — только по горизонтали, 'y' — только по вертикали. */
export type ParzWindowResize = 'both' | 'x' | 'y' | false;

/** Кнопки окна: 'icons' — значки справа, 'dots' — цветные кружки слева, значки видны при наведении. */
export type ParzWindowControls = 'icons' | 'dots';

/** Место, размер и режим окна. Обычный объект — его можно сохранить. */
export interface ParzWindowState {
  mode: ParzWindowMode;
  /** Левый верхний угол свободного окна, px от края экрана. */
  x: number;
  y: number;
  /** Размер свободного окна, px. */
  width: number;
  height: number;
  /** В каком ParzWindowDock закреплено. На весь экран — куда окно вернётся. */
  dock?: string;
  /** Размер закреплённого окна, если его меняли. */
  dockWidth?: number;
  dockHeight?: number;
}

export interface ParzWindowHandle {
  getState: () => ParzWindowState;
  setState: (next: Partial<ParzWindowState>) => void;
  /** Закрепить. Без id — в ближайшем свободном месте. */
  dock: (id?: string) => void;
  /** Открепить. */
  undock: () => void;
  maximize: () => void;
  /** Вернуть окно из полного экрана. */
  restore: () => void;
  /** Поставить свободное окно в центр экрана. */
  center: () => void;
  bringToFront: () => void;
}
/** Что получают children, footer и actions, если это функции. */
export interface ParzWindowContext extends Omit<ParzWindowHandle, 'getState' | 'setState'> {
  close: () => void;
  view: ParzWindowView;
  theme: ParzWindowTheme;
}
export interface ParzWindowLabels { close: string; maximize: string; restore: string; dock: string; undock: string; move: string }
const LABELS: ParzWindowLabels = {
  close: 'Close', maximize: 'Full screen', restore: 'Exit full screen', dock: 'Pin to page', undock: 'Unpin',
  move: 'Arrow keys move the window, Alt and arrow keys resize it'
};
type Slot = ReactNode | ((ctx: ParzWindowContext) => ReactNode);

/** Parz UI · Parz Window — рабочее окно: перетаскивается, меняет размер, закрепляется в странице и открывается на весь экран.
 *  Страница под ним остаётся рабочей. */
export interface ParzWindowProps {
  open: boolean;
  /** Окно просят закрыть. Само оно не закрывается — поменяйте open. */
  onOpenChange?: (open: boolean, reason: 'close' | 'swipe' | 'action') => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  children?: Slot;
  /** Низ окна с кнопками: не прокручивается. */
  footer?: Slot;
  /** Свои кнопки в шапке. */
  actions?: Slot;
  /** Начальное место, размер и режим. Без x и y окно встанет в центр, по умолчанию 480 × 400. */
  defaultState?: Partial<ParzWindowState>;
  /** Место, размер и режим снаружи: новое значение окно плавно принимает. Перетаскивание сообщает о себе в onStateChange. */
  state?: Partial<ParzWindowState>;
  /** Человек или код изменили окно. Во время движения не вызывается — только в конце. */
  onStateChange?: (state: ParzWindowState) => void;
  /** Перетаскивание за шапку. По умолчанию true. */
  draggable?: boolean;
  /** По умолчанию 'both'. */
  resize?: ParzWindowResize;
  /** По умолчанию 240. */
  minWidth?: number;
  /** По умолчанию 160. */
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  /** Куда можно закреплять: true — в любое место, массив id — только в эти, false — никуда. По умолчанию true. */
  dockable?: boolean | string[];
  /** Кнопка и двойное нажатие на шапку для полного экрана. По умолчанию true. */
  maximizable?: boolean;
  /** Вид кнопок: 'icons' — значки справа, 'dots' — цветные кружки слева. По умолчанию 'icons'. */
  controls?: ParzWindowControls;
  /** Крестик. По умолчанию true. */
  showClose?: boolean;
  /** Как выглядит свободное окно на узком экране. По умолчанию 'full'. */
  narrowView?: 'full' | 'sheet';
  /** До какой ширины экрана (px) он узкий. По умолчанию 640. */
  breakpoint?: number;
  /** Наибольшая ширина содержимого и низа на весь экран, px: они встают по центру, шапка остаётся у краёв. При padded={false} не действует.
   *  По умолчанию содержимое занимает всю ширину. */
  contentWidth?: number;
  /** Отступы вокруг содержимого. По умолчанию true. */
  padded?: boolean;
  /** Фокус переходит в окно, когда его открывают. По умолчанию true. */
  autoFocus?: boolean;
  theme?: ParzWindowTheme;
  /** Пресет движения. По умолчанию из ParzProvider. */
  motion?: ParzMotionPreset;
  labels?: Partial<ParzWindowLabels>;
  /** Имя для экранных дикторов, если нет title. */
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
}

type Rect = { x: number; y: number; w: number; h: number };
const KEYS = ['x', 'y', 'w', 'h'] as const;
const EDGE = 8, OUT_MS = 300, NEAR = 28, REACH = 320, DEPTH = 150; // DEPTH — насколько тень заходит на страницу
/** Сила тени места: 0 — окно далеко, 1 — над местом. Пишется мимо React, потому что меняется на каждом кадре. */
const shade = (d: Dock, k: number) => d.el()?.style.setProperty('--pz-dock-k', k.toFixed(3));
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(Math.max(a, b), v));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const box4 = (r: DOMRect): Rect => ({ x: r.left, y: r.top, w: r.width, h: r.height });
/** Видимая часть экрана: без экранной клавиатуры. */
function screen(): Rect {
  const v = window.visualViewport;
  return { x: v?.offsetLeft ?? 0, y: v?.offsetTop ?? 0, w: Math.min(v?.width ?? Infinity, document.documentElement.clientWidth), h: v?.height ?? window.innerHeight };
}
const filled = (x: ReactNode) => x != null && x !== false && x !== '';

/** Прозрачный слой на время движения: держит указатель и курсор, а iframe и видео под ним не перехватывают мышь. */
function grab(e: PointerEvent, cursor: string, slip: number, on: { move: (e: PointerEvent) => void; end: (e: PointerEvent | null, ok: boolean) => void }) {
  const cover = document.createElement('div');
  cover.className = 'pz-win-cover';
  cover.style.cursor = cursor;
  // у шапки слой появляется только с движением, иначе он забрал бы себе двойное нажатие
  const show = () => {
    document.body.appendChild(cover);
    try { cover.setPointerCapture(e.pointerId); } catch { /* указатель уже отпущен */ }
  };
  if (!slip) show();
  const move = (m: PointerEvent) => {
    if (m.pointerId !== e.pointerId) return;
    if (!cover.isConnected) { if (Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < slip) return; show(); }
    on.move(m);
  };
  const up = (m: PointerEvent) => { if (m.pointerId === e.pointerId) stop(m, m.type === 'pointerup'); };
  const key = (k: KeyboardEvent) => { if (k.key === 'Escape') { k.preventDefault(); k.stopPropagation(); stop(null, false); } };
  const blur = () => stop(null, false);
  let done = false;
  function stop(m: PointerEvent | null, ok: boolean) {
    if (done) return;
    done = true;
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    window.removeEventListener('keydown', key, true); window.removeEventListener('blur', blur);
    cover.remove();
    on.end(m, ok);
  }
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  window.addEventListener('keydown', key, true); window.addEventListener('blur', blur);
  return () => stop(null, false);
}

const Ico = ({ d }: { d: string }) => <svg viewBox="0 0 16 16" aria-hidden="true"><path d={d} /></svg>;
const I = {
  close: 'M4 4l8 8M12 4l-8 8', full: 'M9.5 3H13v3.5M13 3 9 7M6.5 13H3V9.5M3 13l4-4', back: 'M13 6.5H9.5V3M9.5 6.5 13 3M3 9.5h3.5V13M6.5 9.5 3 13',
  pin: 'M3 4.2A1.2 1.2 0 0 1 4.2 3h7.6A1.2 1.2 0 0 1 13 4.2v7.6a1.2 1.2 0 0 1-1.2 1.2H4.2A1.2 1.2 0 0 1 3 11.8zM3 9.5h10',
  unpin: 'M8 3H4.2A1.2 1.2 0 0 0 3 4.2v7.6A1.2 1.2 0 0 0 4.2 13h7.6a1.2 1.2 0 0 0 1.2-1.2V8M10 3h3v3M13 3 8 8'
};

/* значки в кружках: проще и мельче */
const D: typeof I = {
  close: 'M4.5 4.5l7 7M11.5 4.5l-7 7', full: 'M9 4h3v3M7 12H4V9', back: 'M12 7H9V4M4 9h3v3',
  pin: 'M5.2 2.5h5.6M6.3 2.5v4L4 9.5h8l-2.3-3v-4M8 9.5v4.3', unpin: 'M7 2.5h3.8M9.7 2.5v4L12 9.5M8.2 9.5H4l2.3-3M8 9.5v4.3M2.8 2.8l10.4 10.4'
};

/** Всё, что меняется без перерисовки React. */
interface Sim {
  st: ParzWindowState;
  placed: boolean; // место уже посчитано
  pos: Rect; vel: Rect; last: number; raf: number; prev: Rect | null;
  inDock: boolean; // элемент лежит внутри места на странице
  dock: Dock | null;
  sheetH: number;
  hold: { cx: number; cy: number; rx: number; gy: number } | null; // окно тянут за шапку
  sizing: boolean;
  cancel: (() => void) | null;
  alive: boolean;
}

export const ParzWindow = forwardRef<ParzWindowHandle, ParzWindowProps>(function ParzWindow(p, ref) {
  const { open, theme = 'dark', resize = 'both', draggable = true, dockable = true, maximizable = true, showClose = true, padded = true } = p;
  const dots = p.controls === 'dots';
  const spec = useParzMotion(p.motion);
  const { easing, ms } = parzSpringCss(spec);
  const narrow = useNarrow(p.breakpoint ?? 640);
  const L = { ...LABELS, ...p.labels };
  const id = useId();
  useSyncExternalStore(dockRegistry.watch, dockRegistry.version, () => 0); // появилось или освободилось место — обновляем кнопку

  const sim = useRef<Sim | null>(null);
  const s = (sim.current ??= {
    st: { x: NaN, y: NaN, width: 480, height: 400, mode: 'free', ...p.defaultState, ...p.state },
    placed: false, pos: { x: 0, y: 0, w: 0, h: 0 }, vel: { x: 0, y: 0, w: 0, h: 0 }, last: 0, raf: 0, prev: null,
    inDock: false, dock: null, sheetH: 0, hold: null, sizing: false, cancel: null, alive: false
  });
  const live = useRef({ p, spec, narrow, open });
  live.current = { p, spec, narrow, open };

  const [box, setBox] = useState<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  const [view, setView] = useState<ParzWindowView>('free');
  const [busy, setBusy] = useState<'' | 'drag' | 'size'>('');
  const [side, setSide] = useState<'e' | 'w'>('e'); // с какой стороны тянуть закреплённое окно
  const made = useRef<HTMLElement | null>(null), used = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null), scroll = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLElement | null>(null), early = useRef(true);

  /* ---------- где окно должно быть ---------- */
  const min = () => ({ w: live.current.p.minWidth ?? 240, h: live.current.p.minHeight ?? 160 });
  const max = () => ({ w: live.current.p.maxWidth ?? Infinity, h: live.current.p.maxHeight ?? Infinity });
  const now = (): ParzWindowView => {
    if (s.st.mode === 'docked' && s.dock) return 'docked';
    if (s.st.mode === 'full') return 'full';
    return live.current.narrow ? live.current.p.narrowView ?? 'full' : 'free';
  };
  const size = (scr = screen()) => ({
    w: Math.min(clamp(s.st.width, min().w, max().w), scr.w - EDGE * 2), h: Math.min(clamp(s.st.height, min().h, max().h), scr.h - EDGE * 2)
  });
  const goal = (): Rect => {
    const scr = screen(), v = now();
    if (v === 'docked') { const el = s.dock!.slot(); if (el) return box4(el.getBoundingClientRect()); }
    if (v === 'full') return scr;
    if (v === 'sheet') { const h = clamp(s.sheetH || scr.h * 0.6, scr.h * 0.25, scr.h * 0.94); return { x: scr.x, y: scr.y + scr.h - h, w: scr.w, h }; }
    const z = size(scr);
    return { ...z, x: clamp(s.st.x, scr.x + EDGE, scr.x + scr.w - EDGE - z.w), y: clamp(s.st.y, scr.y + EDGE, scr.y + scr.h - EDGE - z.h) };
  };
  /** Ближайшее место, где свободное окно целиком на экране. */
  const inside = (x: number, y: number) => {
    const scr = screen(), z = size(scr);
    return { x: Math.round(clamp(x, scr.x + EDGE, scr.x + scr.w - EDGE - z.w)), y: Math.round(clamp(y, scr.y + EDGE, scr.y + scr.h - EDGE - z.h)) };
  };
  const centered = (shift = 0) => {
    const scr = screen(), z = size(scr);
    return { x: Math.round(scr.x + (scr.w - z.w) / 2 + shift), y: Math.round(scr.y + (scr.h - z.h) / 2 + shift) };
  };

  /* ---------- движение ---------- */
  const write = () => {
    const e = panel.current;
    if (!e || s.inDock) return;
    e.style.translate = `${s.pos.x}px ${s.pos.y}px`;
    e.style.width = `${Math.max(0, s.pos.w)}px`; e.style.height = `${Math.max(0, s.pos.h)}px`;
  };
  const still = () => { s.vel = { x: 0, y: 0, w: 0, h: 0 }; };
  /** Окно стоит ровно на своём месте — становится частью страницы. */
  const land = () => {
    const e = panel.current, to = s.dock?.slot();
    if (!e || !to || !made.current) return;
    moveNode(made.current, to);
    s.inDock = true;
    e.classList.add('is-in-dock');
    e.style.translate = e.style.width = e.style.height = '';
    still();
  };
  /** Выходит из страницы в слой над ней и остаётся там же, где было видно. */
  const lift = () => {
    const e = panel.current;
    if (!s.inDock || !e || !made.current) return;
    s.pos = box4(e.getBoundingClientRect());
    still();
    moveNode(made.current, document.body);
    s.inDock = false;
    e.classList.remove('is-in-dock');
    write();
  };
  const tick = (t: number) => {
    s.raf = 0;
    if (!s.alive || s.inDock || s.sizing) return;
    const { spec: k } = live.current, to = goal(), v = now();
    const firm = v !== 'free' || s.hold; // у места, края экрана и под курсором перелёт не нужен
    const damping = firm ? 2 * Math.sqrt(k.stiffness) : k.damping;
    if (reduced()) {
      for (const a of KEYS) if (!s.hold || a === 'w' || a === 'h') s.pos[a] = to[a];
      still();
    } else {
      let dt = Math.min(0.05, Math.max(0, (t - s.last) / 1000));
      while (dt > 0) {
        const d = Math.min(dt, 1 / 240);
        for (const a of KEYS) {
          if (s.hold && (a === 'x' || a === 'y')) continue;
          s.vel[a] += (-k.stiffness * (s.pos[a] - to[a]) - damping * s.vel[a]) * d;
          s.pos[a] += s.vel[a] * d;
        }
        dt -= d;
      }
    }
    s.last = t;
    if (s.hold) { s.pos.x = s.hold.cx - s.hold.rx * s.pos.w; s.pos.y = s.hold.cy - s.hold.gy; }
    const near = KEYS.every(a => (s.hold && (a === 'x' || a === 'y')) || (Math.abs(s.pos[a] - to[a]) < 0.4 && Math.abs(s.vel[a]) < 4));
    const calm = !!s.prev && KEYS.every(a => Math.abs(s.prev![a] - to[a]) < 0.1); // место на странице само ещё раскрывается
    s.prev = to;
    if (near && calm) {
      still();
      if (!s.hold) s.pos = to;
      write();
      if (v === 'docked' && !s.hold) land();
      return;
    }
    write();
    s.raf = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (s.inDock || s.raf || !s.alive) return;
    s.last = performance.now(); s.prev = null;
    s.raf = requestAnimationFrame(tick);
  };

  /* ---------- места на странице ---------- */
  const allowed = (d: Dock) => {
    const a = live.current.p.dockable ?? true;
    return (Array.isArray(a) ? a.includes(d.id) : a) && (!d.owner || d.owner === s);
  };
  const freeDocks = () => dockRegistry.all().filter(d => allowed(d) && !!d.el()?.getClientRects().length);
  const release = () => {
    const d = s.dock;
    if (!d) return;
    s.dock = null;
    d.owner = null; d.evict = null;
    d.set({ filled: false, sizing: false, w: undefined, h: undefined });
    dockRegistry.touch();
  };
  const evict = () => {
    const was = s.inDock, key = s.st.dock, d = s.dock;
    lift();
    s.dock = null;
    if (d) { d.owner = null; d.evict = null; }
    queueMicrotask(() => {
      if (!s.alive || s.dock || s.st.dock !== key) return;
      // StrictMode убирает место и тут же ставит обратно — окно возвращается без движения
      if (claim(key)) { if (was && s.st.mode === 'docked') land(); else wake(); return; }
      if (s.st.mode === 'docked') change({ mode: 'free', ...inside(s.pos.x, s.pos.y) });
    });
  };
  const claim = (key?: string) => {
    const d = dockRegistry.get(key);
    if (!d || (d.owner && d.owner !== s)) return false;
    if (s.dock !== d) {
      release();
      s.dock = d; d.owner = s; d.evict = evict;
      dockRegistry.touch();
    }
    d.set({ filled: true, ready: false, over: false, w: s.st.dockWidth, h: s.st.dockHeight });
    // место у правого края растёт влево — тянуть его удобнее за левую сторону
    const r = d.el()?.getBoundingClientRect(), q = d.el()?.parentElement?.getBoundingClientRect();
    if (r && q) setSide(d.axis === 'x' && r.left + r.width / 2 > q.left + q.width / 2 ? 'w' : 'e');
    return true;
  };
  const nearest = () => {
    const c = s.inDock || !panel.current ? s.pos : box4(panel.current.getBoundingClientRect());
    const far = (d: Dock) => { const r = d.el()!.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - c.x - c.w / 2, r.top + r.height / 2 - c.y - c.h / 2); };
    return freeDocks().sort((a, b) => far(a) - far(b))[0]?.id;
  };

  /** Единственный путь смены места, размера и режима. */
  const change = (next: Partial<ParzWindowState>, tell = true) => {
    const st = { ...s.st, ...next };
    if (st.mode === 'docked' && !st.dock) {
      const key = nearest();
      if (!key) return;
      st.dock = key;
    }
    if (st.mode === 'docked' && s.dock?.id !== st.dock) {
      const d = dockRegistry.get(st.dock);
      if (d && d.owner && d.owner !== s) return; // место занято другим окном
      if (next.dock !== undefined || next.mode) { st.dockWidth = next.dockWidth; st.dockHeight = next.dockHeight; } // размер был от прошлого места
      if (s.dock) { lift(); release(); }
    }
    if (st.mode === 'free') { st.dock = st.dockWidth = st.dockHeight = undefined; }
    s.st = st;
    if (s.alive) {
      if (st.mode !== 'docked') lift();
      if (st.mode === 'docked') claim(st.dock); // места ещё нет — дождёмся, пока появится
      else if (st.mode === 'free') release();
      else if (st.dock && !s.dock) claim(st.dock); // на весь экран: место ждёт окно обратно
      setView(now());
      wake();
    }
    if (tell) live.current.p.onStateChange?.({ ...s.st });
  };
  const api = useRef<ParzWindowHandle & { change: typeof change }>(null as never);
  api.current = {
    change,
    getState: () => ({ ...s.st }),
    setState: next => change(next),
    dock: key => change({ mode: 'docked', dock: key ?? (s.st.mode === 'docked' ? s.st.dock : undefined) }),
    undock: () => {
      if (!s.st.dock) return;
      // окно выходит чуть в сторону от места, чтобы было видно, что оно свободно
      const r = s.inDock && panel.current ? box4(panel.current.getBoundingClientRect()) : null;
      change({ mode: 'free', ...(r ? inside(r.x + 24, r.y + 24) : {}) });
    },
    maximize: () => change({ mode: 'full' }),
    restore: () => { if (s.st.mode === 'full') change({ mode: s.st.dock && dockRegistry.get(s.st.dock) ? 'docked' : 'free' }); },
    center: () => { if (s.st.mode === 'free') change(centered()); },
    bringToFront: () => { if (panel.current) toFront(panel.current); }
  };
  const call = useRef<ParzWindowHandle>({
    getState: () => api.current.getState(), setState: n => api.current.setState(n), dock: k => api.current.dock(k), undock: () => api.current.undock(),
    maximize: () => api.current.maximize(), restore: () => api.current.restore(), center: () => api.current.center(), bringToFront: () => api.current.bringToFront()
  }).current;
  useImperativeHandle(ref, () => call, [call]);

  // состояние снаружи: принимаем, только если оно правда другое
  const outer = JSON.stringify(p.state ?? null), seen = useRef(outer);
  useEffect(() => {
    if (seen.current === outer) return;
    seen.current = outer;
    const next = live.current.p.state;
    if (next && (Object.keys(next) as (keyof ParzWindowState)[]).some(k => next[k] !== s.st[k])) api.current.change(next, false);
  }, [outer, s]);

  /* ---------- открытие и закрытие ---------- */
  useLayoutEffect(() => {
    if (open) {
      const a = document.activeElement as HTMLElement | null;
      if (a && a !== document.body && !panel.current?.contains(a)) back.current = a;
      if (!made.current) {
        // один контейнер на всё время показа: содержимое не пересоздаётся ни в StrictMode, ни при закреплении
        made.current = document.createElement('div');
        made.current.className = 'pz-win-box';
        document.body.appendChild(made.current);
      }
      setBox(made.current);
      return;
    }
    setShown(false);
    const t = window.setTimeout(() => { made.current = null; s.inDock = false; setBox(null); }, OUT_MS);
    return () => clearTimeout(t);
  }, [open, s]);
  useLayoutEffect(() => {
    if (!box) return;
    used.current = box;
    if (!box.isConnected) document.body.appendChild(box);
    return () => {
      used.current = null;
      queueMicrotask(() => { if (used.current !== box) box.remove(); });
    };
  }, [box]);

  useLayoutEffect(() => {
    const e = panel.current;
    if (!open || !box || !e) return;
    s.alive = true;
    if (!s.placed) {
      s.placed = true;
      const c = centered((windowCount() % 6) * 24); // несколько новых окон не закрывают друг друга целиком
      if (!Number.isFinite(s.st.x)) s.st.x = c.x;
      if (!Number.isFinite(s.st.y)) s.st.y = c.y;
    }
    toFront(e);
    if (s.st.dock && s.st.mode !== 'free') claim(s.st.dock);
    if (!s.inDock) {
      if (now() === 'docked') land();
      else { s.pos = goal(); still(); write(); }
    }
    setView(now());

    // как у Parz Dialog: сначала рисуем закрытое окно, потом запускаем движение
    let raf = 0;
    const show = () => { cancelAnimationFrame(raf); clearTimeout(late); void e.getBoundingClientRect(); setShown(true); };
    const late = window.setTimeout(show, 120);
    raf = requestAnimationFrame(() => { raf = requestAnimationFrame(show); });

    const fit = () => {
      if (s.inDock || s.hold || s.sizing) return;
      // экран изменился: на весь экран и панель снизу держатся за края сразу, свободное окно доезжает пружиной
      if (now() === 'full' || now() === 'sheet') { if (!s.raf) { s.pos = goal(); write(); } } else wake();
    };
    const arrived = () => {
      if (s.st.mode === 'free' || s.dock || !s.st.dock) return;
      if (claim(s.st.dock)) { setView(now()); wake(); }
    };
    const v = window.visualViewport;
    window.addEventListener('resize', fit); v?.addEventListener('resize', fit); v?.addEventListener('scroll', fit);
    const unwatch = dockRegistry.watch(arrived);
    return () => {
      s.cancel?.();
      s.alive = false;
      cancelAnimationFrame(raf); clearTimeout(late); cancelAnimationFrame(s.raf); s.raf = 0;
      window.removeEventListener('resize', fit); v?.removeEventListener('resize', fit); v?.removeEventListener('scroll', fit);
      unwatch();
      dropOrder(e);
      const to = back.current, had = e.contains(document.activeElement);
      queueMicrotask(() => {
        if (s.alive) return; // StrictMode: эффект тут же подключили снова
        if (s.inDock && e.isConnected) lift(); // место сожмётся сразу, а окно растает над ним
        release();
        if (had && to?.isConnected) to.focus({ preventScroll: true });
      });
    };
  }, [open, box]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (shown && !early.current && live.current.p.autoFocus !== false && !panel.current?.contains(document.activeElement)) panel.current?.focus({ preventScroll: true });
  }, [shown]);
  // окно, открытое сразу при загрузке страницы, фокус не забирает
  useEffect(() => { const t = window.setTimeout(() => { early.current = false; }, open ? 600 : 0); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (!s.alive) return;
    setView(now());
    if (!s.hold && !s.sizing) wake();
  }, [narrow, p.narrowView, p.minWidth, p.minHeight, p.maxWidth, p.maxHeight]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- перетаскивание ---------- */
  const dragDown = (e: RPointerEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    if (e.button !== 0 || s.cancel || !e.currentTarget.contains(t) || t.closest('button,a,input,select,textarea,[contenteditable]')) return;
    const start = now(), sheet = start === 'sheet';
    if (!sheet && (!draggable || (narrow && start === 'full'))) return;
    const el = panel.current!, r = el.getBoundingClientRect(), before = { ...s.st }, beforeH = s.sheetH;
    const x0 = e.clientX, y0 = e.clientY, slip = start === 'docked' ? 12 : e.pointerType === 'touch' ? 7 : 4;
    let on = false, over: Dock | null = null, lx = x0, ly = y0, lt = e.timeStamp, vx = 0, vy = 0;
    const ready: [Dock, boolean, number][] = [];

    const begin = (m: PointerEvent) => {
      on = true;
      setBusy('drag');
      if (sheet) { cancelAnimationFrame(s.raf); s.raf = 0; s.sizing = true; return; }
      const rx = clamp((x0 - r.left) / r.width, 0, 1), gy = Math.min(y0 - r.top, 60);
      if (start !== 'free') {
        lift();
        // из места и полного экрана окно сжимается до своего размера прямо под курсором
        s.st = { ...s.st, mode: 'free', dock: undefined, dockWidth: undefined, dockHeight: undefined };
        release();
        setView(now());
      }
      s.hold = { cx: m.clientX, cy: m.clientY, rx, gy };
      still();
      for (const d of freeDocks()) {
        const end = atEnd(d);
        ready.push([d, end, edgeOf(d, end).gap]);
        shade(d, 0);
        d.set({ ready: true, end, light: theme === 'light' });
      }
      wake();
    };
    const aim = (m: PointerEvent) => {
      // место выбирает указатель, а тень усиливается и от края самого окна
      let hit: Dock | null = null, best = NEAR;
      const w = s.pos;
      for (const [d, end, gap] of ready) {
        if (!d.el()) continue;
        const z = zoneOf(d, end, gap);
        const far = Math.hypot(Math.max(z.x - m.clientX, 0, m.clientX - z.x - z.w), Math.max(z.y - m.clientY, 0, m.clientY - z.y - z.h));
        const edge = Math.hypot(Math.max(z.x - w.x - w.w, 0, w.x - z.x - z.w), Math.max(z.y - w.y - w.h, 0, w.y - z.y - z.h));
        shade(d, Math.max(1 - far / REACH, 0.5 * (1 - edge / REACH), 0));
        if (far < best) { best = far; hit = d; }
      }
      if (hit === over) return;
      over?.set({ over: false });
      hit?.set({ over: true });
      over = hit;
    };
    s.cancel = grab(e.nativeEvent, 'grabbing', slip, {
      move: m => {
        if (!on) begin(m);
        const dt = m.timeStamp - lt;
        if (dt > 0) { vx = vx * 0.4 + ((m.clientX - lx) / dt) * 0.6; vy = vy * 0.4 + ((m.clientY - ly) / dt) * 0.6; }
        lx = m.clientX; ly = m.clientY; lt = m.timeStamp;
        if (sheet) {
          const scr = screen(), top = Math.max(scr.y + scr.h * 0.06, r.top + m.clientY - y0);
          s.pos = { x: scr.x, y: top, w: scr.w, h: Math.max(0, scr.y + scr.h - top) };
          write();
          return;
        }
        s.hold!.cx = m.clientX; s.hold!.cy = m.clientY;
        s.pos.x = m.clientX - s.hold!.rx * s.pos.w; s.pos.y = m.clientY - s.hold!.gy; // ровно за курсором
        write();
        aim(m);
      },
      end: (m, ok) => {
        s.cancel = null;
        if (!on) return;
        setBusy('');
        if (sheet) {
          const scr = screen(), fling = m && m.timeStamp - lt < 80 ? vy : 0;
          s.sizing = false;
          if (!ok) s.sheetH = beforeH;
          else if (showClose && (fling > 0.7 || s.pos.h < scr.h * 0.2)) live.current.p.onOpenChange?.(false, 'swipe');
          else s.sheetH = s.pos.h;
          wake();
          return;
        }
        s.hold = null;
        ready.forEach(([d]) => d.set({ ready: false, over: false }));
        if (!ok) { change(before, false); return; }
        if (over) { change({ mode: 'docked', dock: over.id }); return; }
        const speed = Math.hypot(vx, vy), fast = m && m.timeStamp - lt < 80 && speed > 0.4 ? Math.min(1, 1 / speed) : 0; // отпустили на ходу — окно ещё немного проедет
        s.vel.x = vx * 1000 * fast; s.vel.y = vy * 1000 * fast;
        // за краем экрана окно не останется; ширину берём полную: после места на странице она ещё растёт
        change({ mode: 'free', ...inside(s.pos.x + s.vel.x * 0.04, s.pos.y + s.vel.y * 0.04) });
      }
    });
  };

  /* ---------- размер ---------- */
  const canX = resize === 'both' || resize === 'x', canY = resize === 'both' || resize === 'y';
  /** Наибольший размер закреплённого окна: по ширине — сколько есть у родителя. */
  const dockLimit = () => {
    const q = s.dock?.el()?.parentElement;
    const c = q ? getComputedStyle(q) : null;
    return { w: Math.min(max().w, q && c ? q.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) : Infinity), h: max().h };
  };
  const sizeDown = (dir: string) => (e: RPointerEvent) => {
    if (e.button !== 0 || s.cancel || (now() !== 'free' && !s.inDock)) return;
    e.preventDefault(); e.stopPropagation();
    const docked = s.inDock, el = panel.current!, a = box4(el.getBoundingClientRect()), before = { ...s.st };
    const x0 = e.clientX, y0 = e.clientY, lo = min(), hi = docked ? dockLimit() : max(), scr = screen();
    cancelAnimationFrame(s.raf); s.raf = 0;
    if (!docked) s.pos = { ...a };
    still();
    s.sizing = true;
    setBusy('size');
    s.dock?.set({ sizing: docked });
    s.cancel = grab(e.nativeEvent, getComputedStyle(e.currentTarget).cursor, 0, {
      move: m => {
        const dx = m.clientX - x0, dy = m.clientY - y0, r = { ...a };
        if (dir.includes('e')) r.w = clamp(a.w + dx, lo.w, docked ? hi.w : Math.min(hi.w, scr.x + scr.w - EDGE - a.x));
        if (dir.includes('w')) { r.w = clamp(a.w - dx, lo.w, docked ? hi.w : Math.min(hi.w, a.x + a.w - scr.x - EDGE)); r.x = a.x + a.w - r.w; }
        if (dir.includes('s')) r.h = clamp(a.h + dy, lo.h, docked ? hi.h : Math.min(hi.h, scr.y + scr.h - EDGE - a.y));
        if (dir.includes('n')) { r.h = clamp(a.h - dy, lo.h, Math.min(hi.h, a.y + a.h - scr.y - EDGE)); r.y = a.y + a.h - r.h; }
        if (docked) {
          const next: Partial<ParzWindowState> = {};
          if (/[ew]/.test(dir)) next.dockWidth = Math.round(r.w);
          if (dir.includes('s')) next.dockHeight = Math.round(r.h);
          s.st = { ...s.st, ...next };
          s.dock?.set({ w: s.st.dockWidth, h: s.st.dockHeight });
        } else { s.pos = r; write(); }
      },
      end: (_, ok) => {
        s.cancel = null; s.sizing = false;
        setBusy('');
        s.dock?.set({ sizing: false });
        if (!ok) { change(before, false); return; }
        if (docked) change({}); else change({ x: Math.round(s.pos.x), y: Math.round(s.pos.y), width: Math.round(s.pos.w), height: Math.round(s.pos.h) });
      }
    });
  };

  /* ---------- клавиатура и двойное нажатие ---------- */
  const keys = (e: RKeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Enter' && maximizable && !narrow) { e.preventDefault(); toggleFull(); return; }
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
    if (!d) return;
    const step = e.shiftKey ? 64 : 16, v = now();
    if (e.altKey) {
      const dx = canX ? d[0] * step : 0, dy = canY ? d[1] * step : 0;
      if (!dx && !dy) return;
      e.preventDefault();
      if (v === 'free') {
        const z = size(), scr = screen();
        change({
          ...(dx ? { width: clamp(z.w + dx, min().w, Math.min(max().w, scr.w - EDGE * 2)) } : {}),
          ...(dy ? { height: clamp(z.h + dy, min().h, Math.min(max().h, scr.h - EDGE * 2)) } : {})
        });
      } else if (v === 'docked' && s.inDock) {
        const r = panel.current!.getBoundingClientRect(), hi = dockLimit();
        change({ ...(dx ? { dockWidth: Math.round(clamp(r.width + dx, min().w, hi.w)) } : {}), ...(dy ? { dockHeight: Math.round(clamp(r.height + dy, min().h, hi.h)) } : {}) });
      }
      return;
    }
    if (!draggable || v !== 'free') return;
    e.preventDefault();
    const at = inside(s.st.x, s.st.y); // считаем от видимого места
    change(inside(at.x + d[0] * step, at.y + d[1] * step));
  };
  const toggleFull = () => { if (s.st.mode === 'full') call.restore(); else call.maximize(); };
  const twice = (e: RMouseEvent<HTMLDivElement>) => {
    if (maximizable && !narrow && e.currentTarget.contains(e.target as Node) && !(e.target as HTMLElement).closest('button,a,input,select,textarea,[contenteditable]')) toggleFull();
  };

  if (!box) return null;
  const close = (reason: 'close' | 'action') => p.onOpenChange?.(false, reason);
  const ctx: ParzWindowContext = {
    close: () => close('action'), view, theme, dock: call.dock, undock: call.undock, maximize: call.maximize, restore: call.restore, center: call.center, bringToFront: call.bringToFront
  };
  const fill = (x: Slot) => (typeof x === 'function' ? x(ctx) : x);
  const foot = fill(p.footer), named = filled(p.title), noted = filled(p.subtitle);
  const pinned = !!s.st.dock && s.st.mode === 'docked', canPin = dockable !== false && (pinned || freeDocks().length > 0) && view !== 'full' || (narrow && dockable !== false && freeDocks().length > 0);
  const movable = view === 'sheet' || (draggable && !(narrow && view === 'full'));
  const btn = (kind: keyof typeof I, name: string, f: () => void) => (
    <button type="button" className={`pz-win-b pz-win-b--${kind === 'unpin' ? 'pin' : kind === 'back' ? 'full' : kind}`} aria-label={name} title={name} onClick={f}><Ico d={(dots ? D : I)[kind]} /></button>
  );
  const pinB = canPin && (pinned ? btn('unpin', L.undock, call.undock) : btn('pin', L.dock, () => call.dock()));
  const fullB = maximizable && !narrow && (view === 'full' ? btn('back', L.restore, call.restore) : btn('full', L.maximize, call.maximize));
  const closeB = showClose && btn('close', L.close, () => close('close'));
  const own = fill(p.actions);
  const edges = view === 'free'
    ? [...(canX ? ['e', 'w'] : []), ...(canY ? ['n', 's'] : []), ...(canX && canY ? ['ne', 'nw', 'se', 'sw'] : [])]
    : view === 'docked' ? [...(canX ? [side] : []), ...(canY ? ['s'] : []), ...(canX && canY ? ['s' + side] : [])] : [];

  return createPortal(
    <div ref={el => {
      panel.current = el;
      // React мог заново записать className — отметку о закреплении ставим снова
      if (el) el.classList.toggle('is-in-dock', s.inDock);
    }} role="dialog" aria-modal="false" tabIndex={-1} aria-labelledby={named ? `${id}-t` : undefined} aria-label={named ? undefined : p.ariaLabel} aria-describedby={noted ? `${id}-s` : undefined}
      className={['pz-win', `pz-win--${theme}`, `pz-on-${theme}`, `is-${view}`, open && shown && 'is-open', busy && `is-${busy}`, !filled(foot) && 'no-foot', dots && 'is-dots', padded && p.contentWidth && 'is-col', !padded && 'is-flush', s.inDock && 'is-in-dock', p.className].filter(Boolean).join(' ')}
      style={{ ...p.style, '--pz-win-ease': easing, '--pz-win-dur': `${ms}ms`, ...(p.contentWidth ? { '--pz-win-col': `${p.contentWidth}px` } : null) } as CSSProperties} {...(open ? {} : { inert: '' }) as object}
      onPointerDownCapture={e => { if (e.currentTarget.contains(e.target as Node)) toFront(e.currentTarget); }}
      onFocusCapture={e => { if (e.currentTarget.contains(e.target as Node)) toFront(e.currentTarget); }}
      onClick={e => e.stopPropagation()} onSubmit={e => e.stopPropagation()}>
      <div className={`pz-win-top${movable ? ' is-movable' : ''}`} onPointerDown={dragDown} onDoubleClick={twice} onKeyDown={keys}
        {...(view !== 'sheet' && !narrow && (draggable || resize) ? { tabIndex: 0, role: 'group', 'aria-label': L.move } : {})}>
        {view === 'sheet' && <span className="pz-win-grab" aria-hidden="true" />}
        {dots && (closeB || pinB || fullB) && <div className="pz-win-dots">{closeB}{pinB}{fullB}</div>}
        <div className="pz-win-heads">
          {named && <div className="pz-win-title" id={`${id}-t`}>{p.title}</div>}
          {noted && <div className="pz-win-note" id={`${id}-s`}>{p.subtitle}</div>}
        </div>
        {dots ? filled(own) && <div className="pz-win-bs">{own}</div> : <div className="pz-win-bs">{own}{pinB}{fullB}{closeB}</div>}
      </div>
      <div className="pz-win-mid">
        <div ref={scroll} className="pz-win-scroll"><div className="pz-win-body">{fill(p.children)}</div></div>
        <ScrollThumb target={scroll} squish={spec.squish} />
      </div>
      {filled(foot) && <div className="pz-win-foot">{foot}</div>}
      {edges.map(d => <div key={d} className={`pz-win-h pz-win-h--${d}`} aria-hidden="true" onPointerDown={sizeDown(d)} />)}
    </div>, box);
});

export interface ParzWindowDockProps {
  /** Имя места: его указывают в dock и dockable у окна. На странице не повторяется. */
  id: string;
  /** 'y' — место раскрывается в высоту во всю ширину, 'x' — в ширину, как боковая колонка. По умолчанию 'y'. */
  axis?: 'x' | 'y';
  /** Высота (для 'x' — ширина) с окном, px. По умолчанию 320. */
  size?: number;
  /** Высота (для 'x' — ширина) без окна, px. По умолчанию 0: место не видно, а когда окно тянут, появляется тень. Страница при этом не сдвигается. */
  emptySize?: number;
  /** Что показать в пустом месте. Задайте и emptySize. */
  children?: ReactNode;
  /** Цвет тени. По умолчанию мягкое зелёное свечение на тёмной странице и тёмная тень на светлой. */
  accent?: string;
  /** Тень для тёмной или светлой страницы. По умолчанию как тема окна, которое тянут. */
  theme?: ParzWindowTheme;
  className?: string;
  style?: CSSProperties;
}

/** Parz UI · ParzWindowDock — место на странице, в котором закрепляется Parz Window. */
export function ParzWindowDock({ id, axis = 'y', size = 320, emptySize = 0, children, accent, theme, className, style }: ParzWindowDockProps) {
  const [v, setV] = useState<DockView>({ filled: false, ready: false, over: false, end: false, light: false, sizing: false });
  const el = useRef<HTMLDivElement>(null), slot = useRef<HTMLDivElement>(null);
  const ref = useRef<Dock | null>(null);
  const dock = (ref.current ??= {
    id, axis, empty: emptySize, el: () => el.current, slot: () => slot.current, owner: null, evict: null,
    set: n => setV(o => ((Object.keys(n) as (keyof DockView)[]).every(k => o[k] === n[k]) ? o : { ...o, ...n }))
  });
  dock.axis = axis;
  dock.empty = emptySize;
  useLayoutEffect(() => {
    dock.id = id;
    dockRegistry.add(dock);
    return () => dockRegistry.remove(dock);
  }, [dock, id]);

  const shadeEl = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const me = el.current, box = shadeEl.current, glow = box?.firstElementChild as HTMLElement | null | undefined;
    if (!v.ready || !me || !box || !glow) return;
    const place = () => {
      const g = edgeOf(dock, v.end), r = me.getBoundingClientRect(), x = axis === 'x';
      // вокруг места нет карточки — тень видна по обе стороны от края
      const c = g.clip ?? (x ? { x: g.line - DEPTH, y: g.from, w: DEPTH * 2, h: g.to - g.from } : { x: g.from, y: g.line - DEPTH, w: g.to - g.from, h: DEPTH * 2 });
      Object.assign(box.style, { left: `${c.x - r.left}px`, top: `${c.y - r.top}px`, width: `${c.w}px`, height: `${c.h}px`, borderRadius: g.round });
      Object.assign(glow.style, x
        ? { left: `${g.line - DEPTH - c.x}px`, top: `${g.from - c.y}px`, width: `${DEPTH * 2}px`, height: `${g.to - g.from}px` }
        : { left: `${g.from - c.x}px`, top: `${g.line - DEPTH - c.y}px`, width: `${g.to - g.from}px`, height: `${DEPTH * 2}px` });
    };
    place();
    // место, из которого вытянули окно, ещё сжимается: тень остаётся у края
    const ro = new ResizeObserver(place);
    ro.observe(me);
    for (let e = me.parentElement, i = 0; e && i < 4; e = e.parentElement, i++) ro.observe(e);
    return () => ro.disconnect();
  }, [v.ready, v.end, axis, dock]);
  // пока окно тянут, размер места не меняется: тень лежит поверх страницы и ничего не сдвигает
  const light = theme ? theme === 'light' : v.light;
  const box: CSSProperties = axis === 'y'
    ? { height: v.filled ? v.h ?? size : emptySize, width: v.filled && v.w !== undefined ? v.w : '100%' }
    : { width: v.filled ? v.w ?? size : emptySize, ...(v.filled && v.h !== undefined ? { height: v.h, alignSelf: 'flex-start' } : {}) };
  return (
    <div ref={el} className={['pz-dock', `pz-dock--${axis}`, v.filled && 'is-filled', v.ready && 'is-ready', v.over && 'is-over', v.end && 'is-end', light && 'is-light', v.sizing && 'is-sizing', className].filter(Boolean).join(' ')}
      style={{ ...style, ...box, ...(accent ? { '--pz-dock-accent': accent } : null) } as CSSProperties}>
      {!v.filled && children != null && <div className="pz-dock-empty">{children}</div>}
      <div ref={shadeEl} className="pz-dock-shade" aria-hidden="true"><span className="pz-dock-glow" /></div>
      <div ref={slot} className="pz-dock-slot" />
    </div>
  );
}
