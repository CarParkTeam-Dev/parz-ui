import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Icon, loadMaterialFont, parseIcon, type IconSpec } from './Icon';
import { parzSpringCss, useParzMotion, type ParzMotionPreset } from './ParzProvider';
import './ParzSelect.css';

export type ParzSelectSize = 'sm' | 'md' | 'lg';
export type ParzSelectTheme = 'dark' | 'light';
/** 'auto' — окно, а на узком экране панель снизу; 'popover' — всегда окно; 'sheet' — всегда панель снизу. */
export type ParzSelectPresentation = 'auto' | 'popover' | 'sheet';

export interface ParzSelectOption {
  /** Значение. Уникально во всём списке, включая вложенные. */
  value: string;
  label: string;
  /** Подпись под названием. Скрыть все сразу — showDescriptions={false}. */
  description?: string;
  /** Значок: <svg> или любой элемент, адрес картинки ('/icon.svg'), 'ms:home', 'mi:home' или встроенный ('pin'). */
  icon?: IconSpec;
  /** Слова, по которым вариант тоже находится поиском. */
  keywords?: string;
  disabled?: boolean;
  /** Вложенный список (subselect). Сам такой пункт не выбирается — он открывает свой список. */
  options?: ParzSelectOption[];
}

/** Значки самого компонента — каждый можно заменить. Форматы те же, что у icon варианта. */
export interface ParzSelectIcons {
  /** Стрелка поля. При открытии поворачивается на 180°. */
  chevron: IconSpec;
  /** Галочка у выбранного варианта. */
  check: IconSpec;
  /** Лупа в поиске. */
  search: IconSpec;
  /** Очистка поля и поиска. */
  clear: IconSpec;
  /** Закрыть панель снизу. */
  close: IconSpec;
  /** Вернуться на уровень выше. */
  back: IconSpec;
  /** У варианта есть вложенный список. */
  submenu: IconSpec;
}

/** Подписи панели. */
export interface ParzSelectLabels { search: string; empty: string; back: string; clear: string; close: string; submenu: string }
const LABELS: ParzSelectLabels = { search: 'Search', empty: 'Nothing found', back: 'Back', clear: 'Clear', close: 'Close', submenu: 'opens a list' };

/** Parz UI · Parz Select — выбор из списка: окно всегда целиком на экране, на узком экране — панель снизу. */
export interface ParzSelectProps {
  options: ParzSelectOption[];
  /** Выбранное значение (управляемый режим); null — ничего не выбрано. */
  value?: string | null;
  /** Начальное значение (неуправляемый режим). */
  defaultValue?: string | null;
  /** Выбор: значение, вариант и его родители. После очистки — (null, null, []). */
  onChange?: (value: string | null, option: ParzSelectOption | null, path: ParzSelectOption[]) => void;
  onOpenChange?: (open: boolean) => void;
  /** Текст, пока ничего не выбрано. По умолчанию пусто. */
  placeholder?: string;
  /** Поле поиска. Ищет сразу по всем уровням. По умолчанию false. */
  searchable?: boolean;
  /** Своя проверка для поиска. По умолчанию — все слова запроса в названии, подписи, keywords или родителях. */
  filter?: (query: string, option: ParzSelectOption, path: ParzSelectOption[]) => boolean;
  /** true — вложенные списки открываются отдельным шагом; false — все варианты одним списком с заголовками. По умолчанию true. */
  subselect?: boolean;
  /** Показывать в поле родителей: «Армения · Ереван». По умолчанию false. */
  showPath?: boolean;
  /** Подпись над полем. */
  label?: string;
  /** Подсказка под полем. */
  hint?: string;
  /** Текст ошибки: заменяет подсказку и выделяет поле. */
  error?: string;
  /** Показывать подписи вариантов (description). По умолчанию true. */
  showDescriptions?: boolean;
  /** Кнопка очистки. По умолчанию false. */
  clearable?: boolean;
  /** По умолчанию 'auto'. */
  presentation?: ParzSelectPresentation;
  /** До какой ширины экрана (px) при 'auto' открывается панель снизу. По умолчанию 640. */
  sheetBreakpoint?: number;
  /** Наибольшая высота окна, px. На низком экране окно станет ещё ниже. По умолчанию 360. */
  maxHeight?: number;
  size?: ParzSelectSize;
  theme?: ParzSelectTheme;
  /** Цвет галочки и выбранного варианта. По умолчанию '#6ee7a0', в светлой теме '#12804a'. */
  accent?: string;
  /** Пресет движения. По умолчанию из ParzProvider. */
  motion?: ParzMotionPreset;
  /** Имя поля формы. */
  name?: string;
  disabled?: boolean;
  labels?: Partial<ParzSelectLabels>;
  /** Свои значки стрелки, галочки, поиска, очистки, закрытия, возврата и вложенного списка. */
  icons?: Partial<ParzSelectIcons>;
  /** Имя для экранных дикторов, если нет label. */
  ariaLabel?: string;
  id?: string;
  className?: string;
  style?: CSSProperties;
}

type Row = { o: ParzSelectOption; path: ParzSelectOption[]; off: boolean; head?: string };
type Geo = { x: number; y: number; w: number; h: number; body: number; up: boolean };
type View = { rows: Row[]; parent?: ParzSelectOption };

const EDGE = 12, GAP = 8, MIN_W = 220, MIN_H = 200, OUT_MS = 340;
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const isBranch = (o: ParzSelectOption) => !!o.options?.length;
const names = (path: ParzSelectOption[]) => path.map(x => x.label).join(' · ');

/** Все выбираемые варианты по порядку, вместе с родителями. */
function leaves(list: ParzSelectOption[], path: ParzSelectOption[] = [], off = false): Row[] {
  return list.flatMap(o => {
    const dis = off || !!o.disabled;
    return isBranch(o) ? leaves(o.options!, [...path, o], dis) : [{ o, path, off: dis }];
  });
}
const matches = (q: string, o: ParzSelectOption, path: ParzSelectOption[]) => {
  const text = norm([o.label, o.description, o.keywords, ...path.map(x => `${x.label} ${x.keywords ?? ''}`)].filter(Boolean).join(' '));
  return norm(q).split(/\s+/).every(w => text.includes(w));
};

function useNarrow(width: number) {
  const q = `(max-width:${width}px)`;
  const [v, setV] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q), on = () => setV(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [q]);
  return v;
}

/* строка — адрес картинки, а не имя значка: '/a.svg', './a.png', 'https://…', 'data:image/…', 'assets/a.svg' */
const isUrl = (s: string) => /^(https?:|blob:|data:image\/|\.{0,2}\/)/i.test(s) || /\.(svg|png|webp|avif|jpe?g|gif)([?#].*)?$/i.test(s);
/** Значок любого вида. Картинка по адресу показывается через <img>: скрипты внутри svg не выполняются. */
function Glyph({ icon }: { icon: IconSpec }) {
  return typeof icon === 'string' && isUrl(icon)
    ? <span className="ltb-icon"><img src={icon} alt="" draggable={false} /></span>
    : <Icon icon={icon} />;
}
const has = (i: IconSpec) => i !== undefined && i !== null && i !== false && i !== '';
/** Свой значок, если он задан, иначе стандартный. */
const own = (icon: IconSpec | undefined, cls: string, base: ReactNode) =>
  has(icon) ? <span className={`pz-sel-own ${cls}`} aria-hidden="true"><Glyph icon={icon} /></span> : base;
const optionIcons = (list: ParzSelectOption[]): IconSpec[] => list.flatMap(o => [o.icon, ...optionIcons(o.options ?? [])]);

const Chevron = ({ className }: { className: string }) => <svg className={className} viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" /></svg>;
const Cross = () => <svg className="pz-sel-cross" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" /></svg>;

export function ParzSelect(p: ParzSelectProps) {
  const spec = useParzMotion(p.motion);
  const { easing, ms } = parzSpringCss(spec);
  const L = { ...LABELS, ...p.labels };
  const theme = p.theme ?? 'dark', sub = p.subselect !== false, captions = p.showDescriptions !== false;
  const narrow = useNarrow(p.sheetBreakpoint ?? 640);
  const sheet = p.presentation === 'sheet' || (p.presentation !== 'popover' && narrow);
  const uid = useId();
  const id = p.id ?? uid;

  // шрифт Material нужен, только если такие значки есть; подключаем его сами, как Parz Menu
  const ic = p.icons ?? {};
  const fonts = [...new Set([...optionIcons(p.options), ...Object.values(ic)].flatMap(i => {
    if (typeof i !== 'string' || isUrl(i)) return [];
    const x = parseIcon(i);
    return x.kind === 'ms' || x.kind === 'mi' ? [`${x.kind}:${x.style}`] : [];
  }))].sort().join(' ');
  useEffect(() => {
    for (const f of fonts ? fonts.split(' ') : []) { const [k, style] = f.split(':'); loadMaterialFont(k as 'ms' | 'mi', style); }
  }, [fonts]);

  /* ---------- значение ---------- */
  const [inner, setInner] = useState<string | null>(p.defaultValue ?? null);
  const value = p.value !== undefined ? p.value : inner;
  const all = useMemo(() => leaves(p.options), [p.options]);
  const chosen = value == null ? undefined : all.find(r => r.o.value === value);
  const commit = (r: Row | null) => {
    if (p.value === undefined) setInner(r ? r.o.value : null);
    p.onChange?.(r ? r.o.value : null, r ? r.o : null, r ? r.path : []);
  };

  /* ---------- что сейчас в панели ---------- */
  const [path, setPath] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const q = p.searchable ? query.trim() : '';
  const view: View = useMemo(() => {
    if (q) return { rows: all.filter(r => (p.filter ?? matches)(q, r.o, r.path)) };
    if (!sub) {
      let last = '';
      return { rows: all.map(r => { const h = names(r.path), head = h !== last && h ? h : undefined; last = h; return { ...r, head }; }) };
    }
    let list = p.options, off = false;
    const parents: ParzSelectOption[] = [];
    for (const v of path) {
      const o = list.find(x => x.value === v);
      if (!o || !isBranch(o)) break; // список поменялся снаружи — остаёмся на последнем живом уровне
      parents.push(o); off = off || !!o.disabled; list = o.options!;
    }
    return { rows: list.map(o => ({ o, path: parents, off: off || !!o.disabled })), parent: parents[parents.length - 1] };
  }, [q, sub, all, p.options, p.filter, path]);
  const depth = view.parent ? view.rows[0]?.path.length ?? 0 : 0;
  const viewKey = q ? 'search' : `level:${path.slice(0, depth).join('/')}`;

  /* ---------- открытие ---------- */
  const [wanted, setWanted] = useState(false);
  const open = wanted && !p.disabled;
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [active, setActive] = useState(-1);
  const trig = useRef<HTMLButtonElement>(null), layer = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null), level = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null), hl = useRef<HTMLSpanElement>(null);

  const show = (keyboard = false) => {
    if (p.disabled || open) return;
    const at = sub && chosen ? chosen.path : []; // открываемся сразу там, где лежит выбранное
    const rows = sub ? (at.length ? at[at.length - 1].options! : p.options) : all.map(r => r.o);
    const cur = chosen ? rows.findIndex(o => o.value === chosen.o.value) : -1;
    setPath(at.map(o => o.value)); setQuery(''); setGhost(null); setDir('');
    setActive(cur >= 0 ? cur : keyboard ? rows.findIndex(o => !o.disabled) : -1);
    setWanted(true);
    p.onOpenChange?.(true);
  };
  const hide = (focus = true) => {
    if (!wanted) return;
    setWanted(false);
    if (focus) trig.current?.focus({ preventScroll: true });
    p.onOpenChange?.(false);
  };
  useEffect(() => { if (p.disabled && wanted) hide(false); }, [p.disabled]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- место на экране ---------- */
  const side = useRef<boolean | null>(null); // выбранная сторона: держим её, пока хватает места, чтобы окно не прыгало при поиске
  const place = () => {
    const a = trig.current?.getBoundingClientRect(), el = panel.current, b = body.current, lv = level.current;
    if (!a || !el || !b || !lv) return;
    // видимая часть экрана: без экранной клавиатуры и с учётом масштаба пальцами
    const vv = window.visualViewport;
    const vx = vv?.offsetLeft ?? 0, vy = vv?.offsetTop ?? 0, vh = vv?.height ?? window.innerHeight;
    const vw = Math.min(vv?.width ?? Infinity, document.documentElement.clientWidth);
    const chrome = el.offsetHeight - b.offsetHeight;
    let need = 1; // +1: высоты округлены, без запаса появилась бы лишняя полоса прокрутки
    for (const c of Array.from(lv.children) as HTMLElement[]) need += c === list.current ? (c.firstElementChild as HTMLElement).offsetHeight : c.offsetHeight;
    let g: Geo;
    if (sheet) {
      const max = Math.max(0, vh - 28 - chrome);
      g = { x: vx, y: vy, w: vw, h: vh, up: false, body: Math.min(max, vh * 0.8, need) };
    } else {
      const want = Math.min(chrome + need, p.maxHeight ?? 360);
      const below = vy + vh - EDGE - (a.bottom + GAP), above = a.top - GAP - (vy + EDGE);
      const enough = Math.min(want, MIN_H);
      if (side.current === null) side.current = below < want && above > below;
      else if ((side.current ? above : below) < enough) side.current = above > below;
      const up = side.current, space = up ? above : below;
      // места мало с обеих сторон — окно накрывает поле, но остаётся на экране целиком
      const h = Math.min(want, space >= enough ? space : vh - EDGE * 2);
      const w = Math.min(Math.max(a.width, MIN_W), vw - EDGE * 2);
      g = {
        x: clamp(a.left, vx + EDGE, vx + vw - EDGE - w), w, h, up, body: Math.max(0, h - chrome),
        y: up ? clamp(a.top - GAP, vy + EDGE + h, vy + vh - EDGE) : clamp(a.bottom + GAP, vy + EDGE, vy + vh - EDGE - h)
      };
    }
    setGeo(o => {
      // в панели снизу высота не скачет, пока человек печатает
      if (sheet && q && o) g.body = Math.min(Math.max(g.body, o.body), Math.max(0, vh - 28 - chrome));
      return o && (Object.keys(g) as (keyof Geo)[]).every(k => o[k] === g[k]) ? o : g;
    });
  };
  const placeRef = useRef(place);
  placeRef.current = place;

  useLayoutEffect(() => {
    if (open) { side.current = null; setMounted(true); return; }
    setShown(false); setDrag(null);
    const t = window.setTimeout(() => { setMounted(false); setGeo(null); setGhost(null); }, OUT_MS);
    return () => clearTimeout(t);
  }, [open]);
  useLayoutEffect(() => {
    if (!open || !mounted) return;
    placeRef.current();
    void panel.current?.getBoundingClientRect(); // фиксируем закрытый вид — от него и пойдёт пружина
    setShown(true);
  }, [open, mounted]);
  useLayoutEffect(() => { if (open && mounted) placeRef.current(); }, [open, mounted, sheet, viewKey, view, captions, p.maxHeight, p.searchable, p.size]);
  useEffect(() => {
    if (!open || !mounted) return;
    const on = () => placeRef.current();
    const scroll = (e: Event) => {
      if (panel.current?.contains(e.target as Node)) return;
      const a = trig.current?.getBoundingClientRect();
      if (!sheet && a && (a.bottom < 0 || a.top > window.innerHeight)) { hide(false); return; } // поле укатилось с экрана
      on();
    };
    const vv = window.visualViewport;
    window.addEventListener('resize', on); window.addEventListener('scroll', scroll, true);
    vv?.addEventListener('resize', on); vv?.addEventListener('scroll', on);
    const ro = new ResizeObserver(on);
    if (trig.current) ro.observe(trig.current);
    if (list.current?.firstElementChild) ro.observe(list.current.firstElementChild);
    return () => {
      window.removeEventListener('resize', on); window.removeEventListener('scroll', scroll, true);
      vv?.removeEventListener('resize', on); vv?.removeEventListener('scroll', on);
      ro.disconnect();
    };
  }, [open, mounted, sheet, viewKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // окно закрывается нажатием мимо; у панели снизу для этого есть затемнение
  useEffect(() => {
    if (!open || sheet) return;
    const down = (e: PointerEvent) => { const t = e.target as Node; if (!trig.current?.contains(t) && !panel.current?.contains(t)) hide(false); };
    document.addEventListener('pointerdown', down);
    return () => document.removeEventListener('pointerdown', down);
  }, [open, sheet]); // eslint-disable-line react-hooks/exhaustive-deps
  // под панелью снизу страница не прокручивается и не сдвигается из-за пропавшей полосы прокрутки
  useEffect(() => {
    if (!open || !sheet) return;
    const s = document.documentElement.style, was = [s.overflow, s.paddingRight];
    const bar = window.innerWidth - document.documentElement.clientWidth;
    s.overflow = 'hidden';
    if (bar > 0) s.paddingRight = `${bar}px`;
    return () => { [s.overflow, s.paddingRight] = was; };
  }, [open, sheet]);

  // фокус: в поиск, а на сенсорном экране — в список, чтобы клавиатура не выскакивала сама
  useEffect(() => {
    if (!shown) return;
    const el = p.searchable && !coarse() ? search.current : list.current;
    el?.focus({ preventScroll: true });
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (shown && document.activeElement !== search.current) list.current?.focus({ preventScroll: true });
  }, [viewKey]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- уровни: старый уезжает, новый въезжает ---------- */
  const [ghost, setGhost] = useState<{ k: number; view: View; top: number } | null>(null);
  const [dir, setDir] = useState<'' | 'fwd' | 'back'>('');
  const gk = useRef(0);
  const leave = (d: 'fwd' | 'back') => {
    const k = ++gk.current;
    setDir(d);
    if (reduced()) return;
    setGhost({ k, view, top: list.current?.scrollTop ?? 0 });
    window.setTimeout(() => setGhost(g => (g && g.k === k ? null : g)), 300);
  };
  const enter = (o: ParzSelectOption) => {
    leave('fwd');
    setPath([...path.slice(0, depth), o.value]);
    const kids = o.options!, cur = kids.findIndex(x => x.value === value);
    setActive(cur >= 0 ? cur : kids.findIndex(x => !x.disabled));
  };
  const back = () => {
    if (!view.parent) return;
    const from = view.parent.value, parents = view.rows[0].path;
    leave('back');
    setPath(path.slice(0, depth - 1));
    setActive((parents[parents.length - 2]?.options ?? p.options).findIndex(o => o.value === from));
  };
  const pick = (r: Row | undefined) => {
    if (!r || r.off) return;
    if (!q && sub && isBranch(r.o)) { enter(r.o); return; }
    commit(r);
    hide();
  };
  const onQuery = (s: string) => {
    setQuery(s); setDir(''); setGhost(null);
    const n = s.trim();
    setActive(n ? all.filter(r => (p.filter ?? matches)(n, r.o, r.path)).findIndex(r => !r.off) : -1);
    list.current?.scrollTo({ top: 0 });
  };

  /* ---------- подсветка перетекает между вариантами ---------- */
  const was = useRef<{ key: string; y: number } | null>(null);
  const byKey = useRef(true); // прокручиваем к варианту только от клавиатуры и при открытии, не от мыши
  useLayoutEffect(() => {
    const el = hl.current, box = list.current;
    const o = active >= 0 ? box?.querySelector<HTMLElement>(`[data-i="${active}"]`) : null;
    if (!mounted || !el || !box) { was.current = null; return; }
    if (!o) { el.classList.remove('is-on'); was.current = null; return; }
    const y = o.offsetTop, h = o.offsetHeight, prev = was.current?.key === viewKey ? was.current.y : null;
    if (prev === null) { el.style.transition = 'none'; }
    el.style.transform = `translateY(${y}px)`; el.style.height = `${h}px`;
    if (prev === null) { void el.offsetHeight; el.style.transition = ''; }
    el.classList.add('is-on');
    if (prev !== null && prev !== y && !reduced()) {
      const s = spec.squish;
      el.animate([{ scale: '1 1' }, { scale: `${1 - 0.03 * s} ${1 + 0.16 * s}`, offset: 0.3 }, { scale: `${1 + 0.012 * s} ${1 - 0.05 * s}`, offset: 0.65 }, { scale: '1 1' }],
        { duration: Math.min(620, ms), easing: 'ease-out' });
    }
    was.current = { key: viewKey, y };
    if (byKey.current && geo) { // пока размеры окна не посчитаны, прокручивать рано
      const top = active === 0 ? 0 : y - 6, end = y + h + 6 - geo.body + box.offsetTop; // у первого варианта виден и его заголовок
      if (box.scrollTop > top) box.scrollTop = top; else if (box.scrollTop < end) box.scrollTop = end;
    }
  }, [active, viewKey, view, mounted, geo, captions]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- клавиатура ---------- */
  const typed = useRef({ s: '', t: 0 });
  const move = (d: number, from = active) => {
    const n = view.rows.length;
    for (let k = 1, i = from; k <= n; k++) {
      i = (i + d + n) % n;
      if (i < 0) i = n - 1;
      if (!view.rows[i].off) { byKey.current = true; setActive(i); return; }
    }
  };
  const onKey = (e: RKeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    const t = e.target as HTMLElement, inSearch = t === search.current, onButton = t.tagName === 'BUTTON';
    const done = () => { e.preventDefault(); e.stopPropagation(); };
    if (e.key === 'Escape') { done(); hide(); return; }
    if (e.key === 'Tab') {
      if (!sheet) { hide(); return; } // фокус уже на поле — браузер перейдёт к следующему элементу страницы
      const f = Array.from(panel.current!.querySelectorAll<HTMLElement>('button:not([tabindex="-1"]),input,[role=listbox]')).filter(x => !x.closest('[inert]'));
      const i = f.indexOf(document.activeElement as HTMLElement);
      done();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus();
      return;
    }
    if (onButton && (e.key === 'Enter' || e.key === ' ')) return;
    if (e.key === 'ArrowDown') { done(); move(1); return; }
    if (e.key === 'ArrowUp') { done(); move(-1, active < 0 ? 0 : active); return; }
    if (e.key === 'Enter' || (e.key === ' ' && !inSearch && !(typed.current.s && Date.now() - typed.current.t < 600))) { done(); pick(view.rows[active]); return; }
    if (!inSearch || !query) {
      const r = view.rows[active];
      if (e.key === 'ArrowRight' && r && !r.off && sub && !q && isBranch(r.o)) { done(); byKey.current = true; enter(r.o); return; }
      if ((e.key === 'ArrowLeft' || e.key === 'Backspace') && view.parent) { done(); byKey.current = true; back(); return; }
    }
    if (inSearch) return;
    if (e.key === 'Home') { done(); move(1, -1); return; }
    if (e.key === 'End') { done(); move(-1, 0); return; }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (p.searchable) { done(); search.current?.focus(); onQuery(query + e.key); return; }
      // без поиска: набранные буквы переводят на подходящий вариант
      done();
      const now = Date.now(), s = norm((now - typed.current.t < 600 ? typed.current.s : '') + e.key);
      typed.current = { s, t: now };
      const n = view.rows.length, start = s.length === 1 ? active + 1 : Math.max(0, active);
      for (let k = 0; k < n; k++) {
        const i = (start + k) % n;
        if (!view.rows[i].off && norm(view.rows[i].o.label).startsWith(s)) { byKey.current = true; setActive(i); break; }
      }
    }
  };

  /* ---------- панель снизу тянется за верхнюю часть ---------- */
  const [drag, setDrag] = useState<number | null>(null);
  const dg = useRef<{ id: number; y: number; ly: number; t: number; v: number } | null>(null);
  const dragDown = (e: RPointerEvent) => {
    if (!sheet || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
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
    setDrag(y >= 0 ? y : -24 * (1 - Math.exp(y / 90))); // вверх — с сопротивлением
  };
  const dragUp = (e: RPointerEvent) => {
    const d = dg.current;
    if (!d || d.id !== e.pointerId) return;
    dg.current = null;
    const y = e.clientY - d.y, v = e.timeStamp - d.t > 80 ? 0 : d.v; // палец остановился — броска нет
    setDrag(null);
    if (e.type === 'pointerup' && (v > 0.5 || (y > (panel.current?.offsetHeight ?? 300) * 0.3 && v > -0.2))) hide();
  };

  /* ---------- жидкое нажатие поля ---------- */
  const [press, setPress] = useState(false);
  const [drop, setDrop] = useState<{ k: number; x: number; y: number } | null>(null);
  const dk = useRef(0), at = useRef({ x: 50, y: 50 });
  const jelly = () => {
    const el = trig.current;
    if (!el || reduced()) return;
    const k = ++dk.current;
    setDrop({ k, ...at.current });
    window.setTimeout(() => setDrop(d => (d && d.k === k ? null : d)), 700);
    const a = (v: number) => (1 + (v - 1) * Math.max(0.35, spec.squish)).toFixed(4);
    el.animate([
      { scale: '.985 .93' }, { scale: `${a(1.012)} ${a(0.97)}`, offset: 0.3 }, { scale: `${a(0.996)} ${a(1.025)}`, offset: 0.52 },
      { scale: `${a(1.002)} ${a(0.995)}`, offset: 0.74 }, { scale: '1 1' }
    ], { duration: clamp(ms, 520, 900), easing: 'ease-out' });
  };
  const release = () => { if (press) { setPress(false); jelly(); } };

  /* ---------- вид ---------- */
  const vars = { '--pz-sel-ease': easing, '--pz-sel-dur': `${ms}ms`, ...(p.accent ? { '--pz-sel-accent': p.accent } : null) } as CSSProperties;
  const look = `pz-sel--${theme} pz-sel--${p.size ?? 'md'}`;
  const note = p.error || p.hint;
  const text = chosen ? (p.showPath ? names([...chosen.path, chosen.o]) : chosen.o.label) : '';
  const canClear = !!p.clearable && !!chosen && !p.disabled;
  const optId = (i: number) => `${uid}-o${i}`;
  const activeId = active >= 0 && active < view.rows.length ? optId(active) : undefined;

  const renderLevel = (v: View, old?: { top: number }) => (
    <>
      {v.parent && (
        <button type="button" className="pz-sel-back" tabIndex={old ? -1 : undefined} aria-label={`${L.back}: ${v.parent.label}`}
          onClick={() => { byKey.current = !coarse(); back(); }}>
          {own(ic.back, 'pz-sel-own--back', <Chevron className="pz-sel-chev" />)}<span className="pz-sel-tx">{v.parent.label}</span>
        </button>
      )}
      <div ref={old ? el => { if (el) el.scrollTop = old.top; } : list} className="pz-sel-list"
        {...(old ? {} : { role: 'listbox', id: `${uid}-list`, tabIndex: 0, 'aria-label': v.parent?.label ?? p.label ?? p.ariaLabel ?? p.placeholder ?? L.search, 'aria-activedescendant': activeId })}>
        <div className="pz-sel-rows" role="presentation">
          {!old && <span ref={hl} className="pz-sel-hl" aria-hidden="true" />}
          {v.rows.map((r, i) => {
            const { o } = r, branch = !q && sub && isBranch(o);
            const inside = branch && chosen?.path.some(x => x.value === o.value);
            const on = !branch && o.value === value;
            const cap = q && r.path.length ? names(r.path) : captions ? o.description : undefined;
            return [
              r.head && <div key={`h${o.value}`} className="pz-sel-head" role="presentation">{r.head}</div>,
              <div key={o.value} data-i={i} className={['pz-sel-o', on && 'is-on', r.off && 'is-off'].filter(Boolean).join(' ')}
                {...(old ? {} : { id: optId(i), role: 'option', 'aria-selected': on, 'aria-disabled': r.off || undefined })}
                onPointerMove={e => { if (e.pointerType === 'mouse' && !r.off && i !== active) { byKey.current = false; setActive(i); } }}
                onMouseDown={e => e.preventDefault() /* фокус остаётся в поиске или списке */}
                onClick={() => { byKey.current = !coarse(); pick(r); }}>
                {has(o.icon) && <span className="pz-sel-ic" aria-hidden="true"><Glyph icon={o.icon} /></span>}
                <span className="pz-sel-t">
                  <span>{o.label}</span>
                  {cap && <small>{cap}</small>}
                </span>
                {inside && <span className="pz-sel-in pz-sel-tx">{chosen!.o.label}</span>}
                {branch
                  ? <><span className="pz-sel-sr">{L.submenu}</span>{own(ic.submenu, 'pz-sel-own--go', <Chevron className="pz-sel-chev pz-sel-go" />)}</>
                  : own(ic.check, 'pz-sel-own--ck', <svg className="pz-sel-ck" viewBox="0 0 16 16" aria-hidden="true"><path pathLength={1} d="M3 8.4 6.4 11.8 13 4.8" /></svg>)}
              </div>
            ];
          })}
          {!v.rows.length && <div className="pz-sel-empty" role="status">{L.empty}</div>}
        </div>
      </div>
    </>
  );

  return (
    <div className={['pz-sel', look, open && 'is-open', p.error && 'is-error', p.disabled && 'is-disabled', p.className].filter(Boolean).join(' ')} style={{ ...vars, ...p.style }}>
      {p.label && <label className="pz-sel-label" id={`${uid}-label`} htmlFor={id}>{p.label}</label>}
      <div className={`pz-sel-field${canClear ? ' has-x' : ''}`}>
        <button ref={trig} id={id} type="button" role="combobox" className={`pz-sel-trig${press ? ' is-press' : ''}`} disabled={p.disabled}
          aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? `${uid}-panel` : undefined}
          aria-label={p.label ? undefined : p.ariaLabel ?? p.placeholder} aria-labelledby={p.label ? `${uid}-label` : undefined}
          aria-invalid={!!p.error || undefined} aria-describedby={note ? `${uid}-note` : undefined}
          onClick={e => { if (open) { hide(); return; } byKey.current = true; show(e.detail === 0); }}
          onPointerDown={e => {
            if (e.button !== 0) return;
            const r = e.currentTarget.getBoundingClientRect();
            at.current = { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
            setPress(true);
          }}
          onPointerUp={release} onPointerLeave={release} onPointerCancel={() => setPress(false)}
          onKeyDown={e => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); byKey.current = true; show(true); }
            if (e.key === 'Enter' || e.key === ' ') { at.current = { x: 50, y: 50 }; jelly(); }
            if (canClear && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); commit(null); }
          }}>
          {drop && <span key={drop.k} className="pz-sel-drop" style={{ left: `${drop.x}%`, top: `${drop.y}%` }} />}
          <span key={chosen?.o.value ?? ''} className={`pz-sel-v${chosen ? '' : ' is-ph'}`}>
            {chosen && has(chosen.o.icon) && <span className="pz-sel-ic" aria-hidden="true"><Glyph icon={chosen.o.icon} /></span>}
            <span className="pz-sel-tx">{chosen ? text : p.placeholder || ' '}</span>
          </span>
          {own(ic.chevron, 'pz-sel-own--chev', <Chevron className="pz-sel-chev" />)}
        </button>
        {canClear && <button type="button" className="pz-sel-x" aria-label={L.clear} title={L.clear} onClick={() => { commit(null); trig.current?.focus({ preventScroll: true }); }}>{own(ic.clear, '', <Cross />)}</button>}
      </div>
      {note && <div key={p.error ? 'e' : 'h'} className="pz-sel-note" id={`${uid}-note`} role={p.error ? 'alert' : undefined}>{note}</div>}
      {p.name && <input type="hidden" name={p.name} value={value ?? ''} disabled={p.disabled} />}

      {mounted && createPortal(
        <div ref={layer} className={['pz-sel-layer', look, sheet ? 'is-sheet' : 'is-pop', shown && 'is-open', geo?.up && 'is-up', drag !== null && 'is-drag'].filter(Boolean).join(' ')}
          style={vars} {...(open ? {} : { inert: '' }) as object}>
          {sheet && <div className="pz-sel-scrim" onClick={() => hide()} />}
          <div className="pz-sel-pos" style={{ left: geo?.x ?? 0, top: geo?.y ?? 0, width: geo?.w ?? MIN_W, height: sheet ? geo?.h ?? '100%' : 0 }}>
            <div ref={panel} id={`${uid}-panel`} className="pz-sel-panel" role="dialog" aria-modal={sheet || undefined} tabIndex={-1}
              aria-label={p.label ?? p.ariaLabel ?? p.placeholder ?? L.search} onKeyDown={onKey}
              style={{ maxHeight: geo?.h, '--pz-sel-dy': `${drag ?? 0}px`, '--pz-sel-sy': 1 - Math.min(0.3, 100 / Math.max(1, geo?.h ?? 1)) } as CSSProperties}>
              {sheet && (
                <div className="pz-sel-top" onPointerDown={dragDown} onPointerMove={dragMove} onPointerUp={dragUp} onPointerCancel={dragUp}>
                  <span className="pz-sel-grab" aria-hidden="true" />
                  <span className="pz-sel-title pz-sel-tx">{p.label ?? p.ariaLabel ?? p.placeholder}</span>
                  <button type="button" className="pz-sel-close" aria-label={L.close} title={L.close} onClick={() => hide()}>{own(ic.close, '', <Cross />)}</button>
                </div>
              )}
              {p.searchable && (
                <div className="pz-sel-search">
                  {own(ic.search, 'pz-sel-own--lens', <svg className="pz-sel-lens" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="M10.4 10.4 14 14" /></svg>)}
                  <input ref={search} type="text" role="combobox" inputMode="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false}
                    aria-label={L.search} aria-expanded="true" aria-autocomplete="list" aria-controls={`${uid}-list`} aria-activedescendant={activeId}
                    placeholder={L.search} value={query} onChange={e => { byKey.current = true; onQuery(e.target.value); }} />
                  {query && <button type="button" className="pz-sel-qx" aria-label={L.clear} onClick={() => { onQuery(''); search.current?.focus(); }}>{own(ic.clear, '', <Cross />)}</button>}
                </div>
              )}
              <div ref={body} className="pz-sel-body" style={{ height: geo?.body }}>
                {ghost && <div key={`g${ghost.k}`} className={`pz-sel-level is-out-${dir}`} aria-hidden="true" {...{ inert: '' } as object}>{renderLevel(ghost.view, ghost)}</div>}
                <div key={viewKey} ref={level} className={`pz-sel-level${dir ? ` is-in-${dir}` : ''}`}>{renderLevel(view)}</div>
              </div>
            </div>
          </div>
        </div>, document.body)}
    </div>
  );
}
