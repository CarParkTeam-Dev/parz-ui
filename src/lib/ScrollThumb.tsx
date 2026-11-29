import { useEffect, useLayoutEffect, useRef, type PointerEvent as RPointerEvent, type RefObject } from 'react';
import './ScrollThumb.css';

const MIN = 28;

/** Внутренняя часть Parz UI: свой бегунок прокрутки вместо системного. Прокрутка остаётся настоящей (колесо, палец, клавиатура),
 *  бегунок только показывает место, вытягивается на скорости и тянется мышью.
 *  Ставится сразу после прокручиваемого элемента, в том же позиционированном родителе. */
export function ScrollThumb({ target, squish }: { target: RefObject<HTMLElement | null>; squish: number }) {
  const track = useRef<HTMLDivElement>(null), thumb = useRef<HTMLDivElement>(null);
  const m = useRef({ max: 0, room: 0, top: 0, timer: 0 });

  const update = () => {
    const t = target.current, tr = track.current, th = thumb.current;
    if (!t || !tr || !th) return;
    tr.style.setProperty('--_t', `${t.offsetTop}px`);
    const max = t.scrollHeight - t.clientHeight, len = tr.clientHeight;
    const on = max > 1 && len > MIN && getComputedStyle(t).overflowY !== 'hidden';
    tr.classList.toggle('is-on', on);
    if (!on) return;
    const raw = t.scrollTop / max, k = Math.min(1, Math.max(0, raw));
    const over = Math.abs(raw - k) * max; // за краем (iPhone) бегунок поджимается
    const h = Math.max(10, Math.max(MIN, (len * t.clientHeight) / t.scrollHeight) - over);
    m.current.max = max; m.current.room = len - h;
    th.style.height = `${h}px`;
    th.style.transform = `translateY(${k * (len - h)}px)`;
    th.style.transformOrigin = `50% ${k * 100}%`; // вытягивается, не выходя за дорожку
  };
  const ref = useRef(update);
  ref.current = update;

  useLayoutEffect(() => { ref.current(); });
  useEffect(() => {
    const t = target.current, tr = track.current, th = thumb.current;
    if (!t || !tr || !th) return;
    const s = m.current;
    s.top = t.scrollTop;
    const scroll = () => {
      const v = Math.abs(t.scrollTop - s.top);
      s.top = t.scrollTop;
      ref.current();
      tr.classList.add('is-moving');
      th.style.scale = `1 ${1 + Math.min(0.22, v / 160) * squish}`;
      clearTimeout(s.timer);
      s.timer = window.setTimeout(() => { tr.classList.remove('is-moving'); th.style.scale = '1 1'; }, 120);
    };
    t.addEventListener('scroll', scroll, { passive: true });
    const ro = new ResizeObserver(() => ref.current());
    ro.observe(t);
    if (t.firstElementChild) ro.observe(t.firstElementChild);
    return () => { t.removeEventListener('scroll', scroll); ro.disconnect(); clearTimeout(s.timer); };
  }, [target, squish]);

  const drag = useRef<{ id: number; y: number; top: number } | null>(null);
  const down = (e: RPointerEvent) => {
    const t = target.current;
    if (!t || e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, y: e.clientY, top: t.scrollTop };
    track.current?.classList.add('is-drag');
  };
  const move = (e: RPointerEvent) => {
    const d = drag.current, t = target.current;
    if (!d || !t || d.id !== e.pointerId || m.current.room <= 0) return;
    t.scrollTop = d.top + ((e.clientY - d.y) / m.current.room) * m.current.max;
  };
  const up = () => { drag.current = null; track.current?.classList.remove('is-drag'); };

  return (
    <div ref={track} className="pz-scr" aria-hidden="true">
      <div ref={thumb} className="pz-scr-t" onMouseDown={e => e.preventDefault() /* фокус остаётся в поле */} onClick={e => e.stopPropagation()}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} />
    </div>
  );
}
