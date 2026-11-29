import { useEffect, useLayoutEffect, useRef, type PointerEvent as RPointerEvent, type RefObject } from 'react';
import './ScrollThumb.css';

const MIN = 28;

/** Внутренняя часть Parz UI: свой бегунок прокрутки вместо системного. Прокрутка остаётся настоящей (колесо, палец, клавиатура),
 *  бегунок только показывает место, вытягивается на скорости и тянется мышью.
 *  Ставится сразу после прокручиваемого элемента, в том же позиционированном родителе. */
export function ScrollThumb({ target, squish }: { target: RefObject<HTMLElement | null>; squish: number }) {
  const track = useRef<HTMLDivElement>(null), thumb = useRef<HTMLDivElement>(null);
  const m = useRef({ max: 0, room: 0, top: 0, timer: 0, view: 0, full: 0, len: 0, on: false, h: 0, sc: 1 });

  /** Размеры меряем, только когда они меняются. При прокрутке двигаем бегунок без новых измерений:
   *  чтение размеров сразу после записи стилей заставляло бы браузер пересчитывать страницу ещё раз в том же кадре. */
  const update = () => {
    const t = target.current, tr = track.current;
    if (!t || !tr) return;
    const s = m.current, y = t.offsetTop;
    s.view = t.clientHeight; s.full = t.scrollHeight; s.max = s.full - s.view;
    const still = getComputedStyle(t).overflowY === 'hidden';
    tr.style.setProperty('--_t', `${y}px`);
    s.len = tr.clientHeight;
    s.on = s.max > 1 && s.len > MIN && !still;
    tr.classList.toggle('is-on', s.on);
    place();
  };
  const place = () => {
    const t = target.current, tr = track.current, th = thumb.current;
    if (!t || !tr || !th) return;
    const s = m.current, top = t.scrollTop;
    // за каким краем есть ещё содержимое: ParzDialog и ParzWindow затеняют этот край. Меняется только на границах, а не в каждом кадре
    tr.parentElement?.toggleAttribute('data-pz-up', s.max > 1 && top > 2);
    tr.parentElement?.toggleAttribute('data-pz-down', s.max > 1 && s.max - top > 2);
    if (!s.on) return;
    const raw = top / s.max, k = Math.min(1, Math.max(0, raw));
    const over = Math.abs(raw - k) * s.max; // за краем (iPhone) бегунок поджимается
    const h = Math.max(10, Math.max(MIN, (s.len * s.view) / s.full) - over);
    s.room = s.len - h;
    if (h !== s.h) { s.h = h; th.style.height = `${h}px`; }
    th.style.transform = `translateY(${k * s.room}px)`;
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
    // содержимое в одной обёртке — об изменении её размера скажет ResizeObserver. Иначе (textarea, список) меряем каждый раз
    // Работаем прямо в событии scroll: оно и так приходит раз за кадр. В requestAnimationFrame чтение scrollTop
    // заставило бы браузер ещё раз пересчитать стили, если на странице идут анимации
    const scroll = () => {
      const v = Math.abs(t.scrollTop - s.top);
      s.top = t.scrollTop;
      if (t.childElementCount === 1 && t.tagName !== 'TEXTAREA') place(); else ref.current();
      tr.classList.add('is-moving');
      // во время прокрутки растяжение сглаживаем сами, без перехода: он начинался бы заново в каждом кадре
      s.sc += (1 + Math.min(0.22, v / 160) * squish - s.sc) * 0.35;
      th.style.scale = `1 ${s.sc.toFixed(3)}`;
      clearTimeout(s.timer);
      s.timer = window.setTimeout(() => { tr.classList.remove('is-moving'); s.sc = 1; th.style.scale = '1 1'; }, 120);
    };
    t.addEventListener('scroll', scroll, { passive: true });
    const ro = new ResizeObserver(() => ref.current());
    ro.observe(t);
    if (t.firstElementChild) ro.observe(t.firstElementChild);
    return () => { t.removeEventListener('scroll', scroll); ro.disconnect(); clearTimeout(s.timer); };
  }, [target, squish]); // eslint-disable-line react-hooks/exhaustive-deps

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
