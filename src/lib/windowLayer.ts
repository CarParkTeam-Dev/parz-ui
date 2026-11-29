/* Внутренняя часть Parz Window: места для закрепления, порядок окон и перенос готового элемента по странице. */

export interface DockView { filled: boolean; ready: boolean; over: boolean; end: boolean; light: boolean; sizing: boolean; w?: number; h?: number }
export interface Dock {
  id: string;
  axis: 'x' | 'y';
  /** Толщина пустого места на странице, px. */
  empty: number;
  /** Весь элемент места. */
  el: () => HTMLElement | null;
  /** Куда кладётся окно: внутри React ничего не рисует. */
  slot: () => HTMLElement | null;
  set: (p: Partial<DockView>) => void;
  owner: object | null;
  /** Место убирают со страницы — окно должно успеть выйти. */
  evict: (() => void) | null;
}

/** Полоса у места, px: если отпустить в ней окно, оно закрепится. */
export const ZONE = 72;
/** Место стоит во второй половине родителя: растёт влево или вверх. */
export function atEnd(d: Dock) {
  const r = d.el()?.getBoundingClientRect(), q = d.el()?.parentElement?.getBoundingClientRect();
  if (!r || !q) return false;
  return d.axis === 'x' ? r.left + r.width / 2 > q.left + q.width / 2 : r.top + r.height / 2 > q.top + q.height / 2;
}
/** До такого отступа тень выходит из края карточки, а не из самого места. */
const PAD = 72;
/** Откуда выходит тень: край ближайшей карточки или панели вокруг места, иначе край самого места.
 *  clip — где тень видна, line — край, from и to — начало и конец вдоль него. Всё в координатах экрана. */
export function edgeOf(d: Dock, end: boolean) {
  const el = d.el()!, r = el.getBoundingClientRect(), x = d.axis === 'x';
  let host = el.parentElement, cs: CSSStyleDeclaration | null = null;
  for (; host && host !== document.body; host = host.parentElement) {
    cs = getComputedStyle(host);
    if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0 || cs.overflowY !== 'visible') break;
  }
  const own = x ? (end ? r.right : r.left) : end ? r.bottom : r.top;
  let from = x ? r.top : r.left, to = x ? r.bottom : r.right;
  if (host && host !== document.body && cs) {
    const q = host.getBoundingClientRect();
    const h = { x: q.left + host.clientLeft, y: q.top + host.clientTop, w: host.clientWidth, h: host.clientHeight };
    const line = x ? (end ? h.x + h.w : h.x) : end ? h.y + h.h : h.y;
    const a = x ? h.y : h.x, b = a + (x ? h.h : h.w);
    if (Math.abs(line - own) <= PAD) {
      if (from - a <= PAD) from = a;
      if (b - to <= PAD) to = b;
      return { clip: h, line, from, to, gap: Math.abs(line - own), round: cs.borderRadius };
    }
  }
  return { clip: null, line: own, from, to, gap: 0, round: '0px' };
}
/** Где можно отпустить окно. Считается от края: само место ещё может сжиматься после открепления.
 *  gap — отступ до края карточки, он тоже входит. */
export function zoneOf(d: Dock, end: boolean, gap: number) {
  const r = d.el()!.getBoundingClientRect(), t = Math.max(ZONE, d.empty) + gap;
  const w = d.axis === 'x' ? t : r.width, h = d.axis === 'y' ? t : Math.max(ZONE, r.height);
  return { x: d.axis === 'x' ? (end ? r.right + gap - t : r.left - gap) : r.left, y: d.axis === 'y' ? (end ? r.bottom + gap - t : r.top - gap) : r.top, w, h };
}

const docks = new Map<string, Dock>();
const watchers = new Set<() => void>();
let version = 0;
const changed = () => { version++; Array.from(watchers).forEach(f => f()); };
export const dockRegistry = {
  get: (id?: string) => (id === undefined ? undefined : docks.get(id)),
  all: () => Array.from(docks.values()),
  add(d: Dock) {
    if (docks.has(d.id) && docks.get(d.id) !== d) console.warn(`Parz UI: two ParzWindowDock elements share the id "${d.id}".`);
    docks.set(d.id, d);
    changed();
  },
  remove(d: Dock) {
    if (docks.get(d.id) === d) docks.delete(d.id);
    d.evict?.();
    changed();
  },
  /** Какое-то место занято или освободилось. */
  touch: changed,
  watch(f: () => void) { watchers.add(f); return () => { watchers.delete(f); }; },
  version: () => version
};

/* ---------- какое окно сверху ---------- */
const order: HTMLElement[] = [];
export function toFront(el: HTMLElement) {
  const i = order.indexOf(el);
  if (i >= 0) { if (i === order.length - 1) return; order.splice(i, 1); }
  order.push(el);
  order.forEach((x, k) => { x.style.zIndex = String(900 + Math.min(k, 99)); }); // ниже Parz Dialog и списков Parz Select (1000)
}
export function dropOrder(el: HTMLElement) { const i = order.indexOf(el); if (i >= 0) order.splice(i, 1); }
export const windowCount = () => order.length;

type Movable = HTMLElement & { moveBefore?: (node: Node, before: Node | null) => void };
/** Переносит готовый элемент. moveBefore ничего не сбрасывает; без него сами возвращаем прокрутку, фокус и воспроизведение. */
export function moveNode(node: HTMLElement, parent: HTMLElement) {
  if (node.parentNode === parent) return;
  if (node.isConnected && parent.isConnected && (parent as Movable).moveBefore) {
    try { (parent as Movable).moveBefore!(node, null); return; } catch { /* этот перенос не поддерживается */ }
  }
  const scrolls: [Element, number, number][] = [];
  const playing: HTMLMediaElement[] = [];
  node.querySelectorAll('*').forEach(e => {
    if (e.scrollTop || e.scrollLeft) scrolls.push([e, e.scrollLeft, e.scrollTop]);
    if (e instanceof HTMLMediaElement && !e.paused) playing.push(e);
  });
  const focus = node.contains(document.activeElement) ? document.activeElement as HTMLElement : null;
  parent.appendChild(node);
  scrolls.forEach(([e, l, t]) => { e.scrollLeft = l; e.scrollTop = t; });
  playing.forEach(m => { void m.play().catch(() => { /* браузер не дал продолжить без нажатия */ }); });
  focus?.focus({ preventScroll: true });
}
