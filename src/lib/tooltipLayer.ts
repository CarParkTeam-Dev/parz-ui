import type { ParzMotionSpec } from './ParzProvider';

/** Внутренняя часть Parz Tooltip: одна подсказка на всю страницу.
 *  По нажатию она же вырастает в карточку и остаётся, пока её не закроют.
 *  К соседнему элементу она перетекает, у дальнего гаснет и появляется заново пружиной. */
export type TipSide = 'top' | 'bottom' | 'left' | 'right';
export interface TipOptions {
  side: TipSide; offset: number; delay: number; hideDelay: number; flowRadius: number; arrow: boolean;
  theme: 'dark' | 'light'; background?: string; color?: string; spec: ParzMotionSpec; easing: string; ms: number;
}
export interface TipOwner {
  anchor: () => Element | null;
  /** Содержимое этой подсказки внутри общего пузырька. */
  node: () => HTMLElement | null;
  options: () => TipOptions;
  /** Показать содержимое: rich — карточку, иначе короткую подсказку; flow — пузырёк перетекает, содержимое сменяется плавно. Потом вызвать tipLayer.place. */
  mount: (flow: boolean, rich: boolean) => void;
  /** Убрать содержимое; flow — растворить сразу, иначе оно уходит вместе с пузырьком. */
  release: (flow: boolean) => void;
}

const EDGE = 8, TAIL = 14, WARM = 400, FAR = 130;
type Box = { x: number; y: number; w: number; h: number };
const KEYS = ['x', 'y', 'w', 'h'] as const;
const zero = (): Box => ({ x: 0, y: 0, w: 0, h: 0 });
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const OPPOSITE: Record<TipSide, TipSide> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

function screen() {
  const v = window.visualViewport;
  const l = v?.offsetLeft ?? 0, t = v?.offsetTop ?? 0;
  return { l, t, r: l + Math.min(v?.width ?? Infinity, document.documentElement.clientWidth), b: t + (v?.height ?? window.innerHeight) };
}
/** Расстояние между краями двух элементов. */
function gap(a: DOMRect, b: DOMRect) {
  return Math.hypot(Math.max(0, b.left - a.right, a.left - b.right), Math.max(0, b.top - a.bottom, a.top - b.bottom));
}

let host: HTMLElement | null = null, pop: HTMLElement, body: HTMLElement, tail: HTMLElement;
let cur: TipOwner | null = null, pending: TipOwner | null = null;
let pinned: TipOwner | null = null; // чья карточка открыта: пока она есть, наведение ничего не меняет
let shown = false, snap = true, warm = -Infinity, side: TipSide = 'top';
let openT = 0, hideT = 0, farT = 0, raf = 0, last = 0;
let rect: DOMRect | null = null;
let pos = zero(), vel = zero(), to = zero();

function ensure() {
  if (host?.isConnected) return;
  host = document.createElement('div');
  host.className = 'pz-tip';
  host.innerHTML = '<div class="pz-tip-p"><i class="pz-tip-t"></i><div class="pz-tip-b"></div></div>';
  pop = host.firstElementChild as HTMLElement;
  tail = pop.firstElementChild as HTMLElement;
  body = pop.lastElementChild as HTMLElement;
  document.body.appendChild(host);
}

/** Где должен стоять пузырёк. */
function aim(o: TipOwner, a: DOMRect, keepSide: boolean) {
  const n = o.node(), p = o.options();
  if (!n) return;
  const s = screen(), w = n.offsetWidth, h = n.offsetHeight, off = p.offset;
  const room: Record<TipSide, number> = { top: a.top - s.t, bottom: s.b - a.bottom, left: a.left - s.l, right: s.r - a.right };
  const need = (x: TipSide) => (x === 'top' || x === 'bottom' ? h : w) + off + EDGE;
  if (!keepSide || room[side] < need(side)) {
    // нужная сторона → противоположная → любая, где помещается → где просторнее
    const order: TipSide[] = [p.side, OPPOSITE[p.side], 'top', 'bottom', 'right', 'left'];
    side = order.find(x => room[x] >= need(x)) ?? order.reduce((x, y) => (room[y] - need(y) > room[x] - need(x) ? y : x));
  }
  const cx = a.left + a.width / 2, cy = a.top + a.height / 2;
  const x = side === 'left' ? a.left - off - w : side === 'right' ? a.right + off : cx - w / 2;
  const y = side === 'top' ? a.top - off - h : side === 'bottom' ? a.bottom + off : cy - h / 2;
  to = { w, h, x: clamp(x, s.l + EDGE, Math.max(s.l + EDGE, s.r - EDGE - w)), y: clamp(y, s.t + EDGE, Math.max(s.t + EDGE, s.b - EDGE - h)) };
}

function paint() {
  if (!cur || !rect || !host) return;
  const { spec, arrow } = cur.options(), s = screen();
  const w = Math.max(16, pos.w), h = Math.max(16, pos.h);
  // на скорости вытягивается по движению и чуть худеет поперёк
  const ax = Math.min(0.2, Math.abs(vel.x) / 5200) * spec.squish, ay = Math.min(0.2, Math.abs(vel.y) / 5200) * spec.squish;
  const sx = 1 + ax - ay * 0.55, sy = 1 + ay - ax * 0.55;
  // ни перелёт пружины, ни растяжение не выводят пузырёк за экран
  const mx = EDGE + Math.max(0, sx - 1) * w / 2, my = EDGE + Math.max(0, sy - 1) * h / 2;
  const x = clamp(pos.x, s.l + mx, Math.max(s.l + mx, s.r - mx - w)), y = clamp(pos.y, s.t + my, Math.max(s.t + my, s.b - my - h));
  host.style.transform = `translate(${x}px,${y}px) scale(${sx},${sy})`;
  host.style.width = `${w}px`; host.style.height = `${h}px`;
  // хвостик смотрит на элемент; на лету упирается в край и тянется к цели
  const tx = clamp(rect.left + rect.width / 2 - x, Math.min(TAIL, w / 2), Math.max(w / 2, w - TAIL));
  const ty = clamp(rect.top + rect.height / 2 - y, Math.min(TAIL, h / 2), Math.max(h / 2, h - TAIL));
  const ox = side === 'left' ? w : side === 'right' ? 0 : tx, oy = side === 'top' ? h : side === 'bottom' ? 0 : ty;
  // если пузырёк прижало к экрану и он накрыл элемент, хвостику показывать не на что
  const apart = side === 'top' ? y + h <= rect.top : side === 'bottom' ? y >= rect.bottom : side === 'left' ? x + w <= rect.left : x >= rect.right;
  tail.style.transform = `translate(${ox}px,${oy}px) rotate(45deg) scale(${arrow && apart ? 1 : 0})`;
  pop.style.transformOrigin = `${ox}px ${oy}px`;
}

function frame(now: number) {
  raf = 0;
  if (!cur || !shown) return;
  const a = cur.anchor();
  const r = a?.isConnected ? a.getBoundingClientRect() : null, s = screen();
  if (!r || (!r.width && !r.height) || r.bottom < s.t || r.top > s.b || r.right < s.l || r.left > s.r) { hide(); return; }
  if (rect) {
    // страница прокрутилась — едем вместе с элементом сразу, без отставания
    const dx = r.left - rect.left, dy = r.top - rect.top;
    pos.x += dx; pos.y += dy;
  }
  rect = r;
  aim(cur, r, true);
  const { spec } = cur.options();
  if (reduced()) { pos = { ...to }; vel = zero(); } else {
    let t = Math.min(0.05, Math.max(0, (now - last) / 1000));
    while (t > 0) {
      const dt = Math.min(t, 1 / 240);
      for (const k of KEYS) {
        // размер меняется быстрее места: длинный текст не ждёт, пока пузырёк вырастет
        const f = k === 'w' || k === 'h' ? 1.5 : 1;
        vel[k] += (-spec.stiffness * f * f * (pos[k] - to[k]) - spec.damping * f * vel[k]) * dt;
        pos[k] += vel[k] * dt;
      }
      t -= dt;
    }
    if (KEYS.every(k => Math.abs(pos[k] - to[k]) < 0.1 && Math.abs(vel[k]) < 2)) { pos = { ...to }; vel = zero(); }
  }
  last = now;
  paint();
  raf = requestAnimationFrame(frame);
}

const onKey = (e: KeyboardEvent) => {
  if (e.key !== 'Escape') return;
  // в карточке открыт список или окно (Parz Select, Color Picker…) — Esc сначала закрывает их
  if (pinned && body.querySelector('[aria-haspopup][aria-expanded="true"]')) return;
  if (pinned) e.stopPropagation(); // закрываем только карточку, а не окно, в котором она открыта
  hide();
};
let inside: Event | null = null; // нажатие внутри карточки или окна, которое открыл компонент из неё
const onDown = (e: PointerEvent) => {
  const t = e.target as Element;
  if (cur?.anchor()?.contains(t) || host?.contains(t)) return;
  if (pinned && t.closest?.('[data-pz-details]')) return; // у этого элемента своя карточка — открытая перетечёт к нему
  if (pinned) {
    // окна компонентов лежат в body, отдельно от карточки. Их узнаёт React — ждём, пока он обработает нажатие
    const was = pinned;
    setTimeout(() => { if (inside !== e && pinned === was) hide(); });
    return;
  }
  hide();
};
function listen(on: boolean) {
  const f = on ? 'addEventListener' : 'removeEventListener';
  document[f]('keydown', onKey as EventListener, true);
  document[f]('pointerdown', onDown as EventListener, true);
}

function stopTimers() { clearTimeout(openT); clearTimeout(hideT); clearTimeout(farT); pending = null; }

function hide() {
  stopTimers();
  const was = cur;
  if (shown) warm = performance.now();
  cur = null; pinned = null; shown = false;
  cancelAnimationFrame(raf); raf = 0;
  host?.classList.remove('is-on', 'is-pinned');
  listen(false);
  was?.release(false);
}

function open(o: TipOwner, rich = false) {
  if (cur === o && rich && pinned !== o && shown) {
    // короткая подсказка вырастает в карточку
    stopTimers();
    pinned = o; snap = false;
    o.mount(true, true);
    return;
  }
  if (cur === o && (!rich || pinned === o)) { clearTimeout(hideT); return; }
  stopTimers();
  const a = o.anchor()?.getBoundingClientRect();
  if (!a) return;
  ensure();
  const prev = cur;
  if (prev && shown) {
    if (rect && gap(rect, a) <= o.options().flowRadius) {
      prev.release(true);
      cur = o; pinned = rich ? o : null; snap = false;
      rect = a; // иначе кадр до появления содержимого примет смену элемента за прокрутку и сдвинет пузырёк
      o.mount(true, rich);
      return;
    }
    // далеко: гаснет на месте, а у нового элемента появляется заново
    hide();
    pending = o;
    farT = window.setTimeout(() => { pending = null; open(o, rich); }, FAR);
    return;
  }
  prev?.release(false);
  // последняя в body: видна поверх открытых панелей, а окна компонентов из карточки появятся уже над ней
  if (host !== document.body.lastElementChild) document.body.appendChild(host!);
  cur = o; pinned = rich ? o : null; snap = true;
  o.mount(false, rich);
}

export const tipLayer = {
  /** Куда порталом кладётся содержимое. */
  body: () => { ensure(); return body; },
  isOpen: (o: TipOwner) => cur === o,
  /** Это нажатие внутри карточки — не закрывать её. */
  touchInside(e: Event) { inside = e; },
  isPinned: (o: TipOwner) => pinned === o,
  /** Открыть карточку. */
  pin: (o: TipOwner) => open(o, true),
  /** Навели или перешли с клавиатуры. now — без задержки. */
  enter(o: TipOwner, now = false) {
    if (pinned) return;
    if (cur === o) { stopTimers(); return; }
    if (pending === o && !now) return;
    stopTimers();
    if (now || (cur && shown) || performance.now() - warm < WARM) { open(o); return; }
    pending = o;
    openT = window.setTimeout(() => { pending = null; open(o); }, o.options().delay);
  },
  /** Ушли с элемента. Короткая пауза — вдруг курсор уже на соседнем. */
  leave(o: TipOwner, after = o.options().hideDelay) {
    if (pending === o) { clearTimeout(openT); clearTimeout(farT); pending = null; }
    if (cur === o && pinned !== o) { clearTimeout(hideT); hideT = window.setTimeout(hide, after); }
  },
  close(o: TipOwner) {
    if (pending === o) stopTimers();
    if (cur === o) hide();
  },
  /** Содержимое появилось или изменилось — ставим пузырёк. */
  place(o: TipOwner) {
    const a = o.anchor();
    if (cur !== o || !host || !a || !o.node()) return;
    const p = o.options();
    host.classList.toggle('pz-tip--light', p.theme === 'light');
    host.classList.toggle('is-pinned', pinned === o);
    const css: [string, string | undefined][] = [['--pz-tip-ease', p.easing], ['--pz-tip-dur', `${p.ms}ms`], ['--pz-tip-bg', p.background], ['--pz-tip-fg', p.color]];
    for (const [k, v] of css) if (v) host.style.setProperty(k, v); else host.style.removeProperty(k);
    rect = a.getBoundingClientRect();
    aim(o, rect, shown && !snap);
    // прежнее содержимое могло ещё не убраться — в новом пузырьке его быть не должно
    if (snap) for (const c of Array.from(body.children) as HTMLElement[]) if (c !== o.node()) c.style.visibility = 'hidden';
    if (snap || reduced()) {
      pos = { ...to }; vel = zero();
      // чем больше пузырёк, тем меньше размах: перелёт пружины остаётся в отступе от края экрана
      host.style.setProperty('--pz-tip-s0', String(Math.max(0.6, 1 - 78 / Math.max(to.w, to.h, 1))));
      paint();
      void host.offsetWidth; // фиксируем закрытый вид — от него и пойдёт пружина
    }
    snap = false;
    if (!shown) { shown = true; listen(true); host.classList.add('is-on'); }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
};
