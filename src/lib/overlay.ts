import { useEffect, useState } from 'react';

/* Внутренняя часть Parz UI: общее для Parz Dialog и Parz Select. */

let locks = 0;
let was = ['', ''];
/** Останавливает прокрутку страницы и возвращает функцию «отпустить». Блокировки считаются вместе:
 *  страница оживёт, только когда закроется последнее окно, в каком бы порядке их ни закрывали. */
export function lockScroll() {
  const s = document.documentElement.style;
  if (locks++ === 0) {
    was = [s.overflow, s.paddingRight];
    const bar = window.innerWidth - document.documentElement.clientWidth;
    s.overflow = 'hidden';
    if (bar > 0) s.paddingRight = `${bar}px`; // вместо пропавшей полосы прокрутки — страница не сдвигается
  }
  let done = false;
  return () => {
    if (done) return;
    done = true;
    if (--locks === 0) [s.overflow, s.paddingRight] = was;
  };
}

/** Экран не шире width px. */
export function useNarrow(width: number) {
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
