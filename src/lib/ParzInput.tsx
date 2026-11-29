import { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type ChangeEvent, type CSSProperties, type InputHTMLAttributes, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { Glyph, hasIcon, type IconSpec } from './Icon';
import { ParzNumberFlow } from './ParzNumberFlow';
import { parzSpringCss, useParzMotion, type ParzMotionPreset } from './ParzProvider';
import { ScrollThumb } from './ScrollThumb';
import './ParzInput.css';

export type ParzInputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';
export type ParzInputSize = 'sm' | 'md' | 'lg';
export type ParzInputTheme = 'dark' | 'light';
/** 'top' — подпись над полем; 'floating' — внутри поля, при вводе уходит наверх. */
export type ParzInputLabelPosition = 'top' | 'floating';
export type ParzInputElement = HTMLInputElement | HTMLTextAreaElement;

/** Подписи кнопок для экранных дикторов. */
export interface ParzInputLabels { clear: string; showPassword: string; hidePassword: string }
const LABELS: ParzInputLabels = { clear: 'Clear', showPassword: 'Show password', hidePassword: 'Hide password' };

/** Значки кнопок и галочки — каждый можно заменить. Форматы те же, что у icon. */
export interface ParzInputIcons {
  clear: IconSpec;
  /** Пароль скрыт, по нажатию покажется. */
  show: IconSpec;
  /** Пароль виден, по нажатию скроется. */
  hide: IconSpec;
  /** Галочка при success. */
  success: IconSpec;
  /** Замок при readOnly. */
  readOnly: IconSpec;
}

type Native = Omit<InputHTMLAttributes<ParzInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'size' | 'prefix' | 'children'>;

/** Parz UI · Parz Input — поле ввода: подпись перетекает наверх, подсказка плавно сменяется ошибкой.
 *  Обычные атрибуты поля (autoComplete, inputMode, maxLength, required, onBlur…) передаются самому полю. */
export interface ParzInputProps extends Native {
  /** Текст (управляемый режим). */
  value?: string;
  /** Начальный текст (неуправляемый режим). */
  defaultValue?: string;
  /** Каждое изменение, в том числе очистка кнопкой. */
  onChange?: (value: string, event: ChangeEvent<ParzInputElement>) => void;
  /** По умолчанию 'text'. При multiline не действует. */
  type?: ParzInputType;
  /** Многострочное поле: растёт вместе с текстом. По умолчанию false. */
  multiline?: boolean;
  /** Сколько строк видно сразу при multiline. По умолчанию 3. */
  rows?: number;
  /** До скольких строк растёт, дальше прокручивается. По умолчанию 8, если не задан maxHeight. */
  maxRows?: number;
  /** Наибольшая высота многострочного поля, px. Если задан и maxRows, действует меньший предел. */
  maxHeight?: number;
  /** Подпись поля. */
  label?: string;
  /** По умолчанию 'top'. */
  labelPosition?: ParzInputLabelPosition;
  /** Подсказка под полем. */
  hint?: string;
  /** Текст ошибки: заменяет подсказку, поле вздрагивает. */
  error?: string;
  /** Всё верно: рисуется галочка. При ошибке не показывается. */
  success?: boolean;
  /** Счётчик символов; с maxLength — «12 / 50». По умолчанию false. */
  showCount?: boolean;
  /** Кнопка очистки, когда в поле есть текст. По умолчанию false. */
  clearable?: boolean;
  /** Кнопка «показать пароль» при type="password". По умолчанию true. */
  revealable?: boolean;
  /** Значок слева: <svg> или любой элемент, адрес картинки, 'ms:mail', 'mi:mail' или встроенный. */
  icon?: IconSpec;
  /** Значок справа. */
  iconEnd?: IconSpec;
  /** Текст или элемент перед вводом: '+374', 'https://'. */
  prefix?: ReactNode;
  /** Текст или элемент после ввода: '֏', 'кг'. */
  suffix?: ReactNode;
  size?: ParzInputSize;
  theme?: ParzInputTheme;
  /** Цвет рамки при вводе, подписи и галочки. По умолчанию '#6ee7a0', в светлой теме '#12804a'. */
  accent?: string;
  /** Пресет движения. По умолчанию из ParzProvider. */
  motion?: ParzMotionPreset;
  labels?: Partial<ParzInputLabels>;
  icons?: Partial<ParzInputIcons>;
  /** Имя для экранных дикторов, если нет label. */
  ariaLabel?: string;
  /** На корневом элементе. */
  className?: string;
  /** На корневом элементе. Ширина по умолчанию 280px. */
  style?: CSSProperties;
}

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const ParzInput = forwardRef<ParzInputElement, ParzInputProps>(function ParzInput({
  value, defaultValue = '', onChange, type = 'text', multiline = false, rows = 3, maxRows, maxHeight, label, labelPosition = 'top', hint, error, success = false,
  showCount = false, clearable = false, revealable = true, icon, iconEnd, prefix, suffix, size = 'md', theme = 'dark', accent, motion, labels, icons,
  ariaLabel, className, style, id: idProp, placeholder, 'aria-describedby': described, ...rest
}, ref) {
  const spec = useParzMotion(motion);
  const { easing, ms } = parzSpringCss(spec);
  const L = { ...LABELS, ...labels };
  const uid = useId(), id = idProp ?? uid, noteId = `${uid}-note`;
  const el = useRef<ParzInputElement | null>(null), field = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => el.current!, [multiline]);

  const [inner, setInner] = useState(defaultValue);
  const text = value ?? inner;
  const change = (e: ChangeEvent<ParzInputElement>) => {
    if (value === undefined) setInner(e.target.value);
    if (e.target.value) setGone(null); // начали печатать — уходящий текст не мешает новому
    onChange?.(e.target.value, e);
  };
  // сброс формы возвращает начальный текст
  useEffect(() => {
    const form = el.current?.form;
    if (!form || value !== undefined) return;
    const on = (e: Event) => { if (!e.defaultPrevented) setInner(defaultValue); };
    form.addEventListener('reset', on);
    return () => form.removeEventListener('reset', on);
  }, [value === undefined, defaultValue, multiline]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- пароль ---------- */
  const password = type === 'password' && !multiline;
  const [seen, setSeen] = useState(false);
  const visible = password && revealable && seen;
  const caret = useRef<[number, number] | null>(null);
  const reveal = () => {
    const x = el.current as HTMLInputElement;
    caret.current = document.activeElement === x ? [x.selectionStart ?? 0, x.selectionEnd ?? 0] : null;
    setSeen(!visible);
    if (!reduced()) x.animate([{ filter: 'blur(5px)', opacity: 0.3 }, { filter: 'blur(0)', opacity: 1 }], { duration: 320, easing: 'ease-out' });
  };
  useLayoutEffect(() => {
    // при смене типа поля браузер переставляет курсор — возвращаем на место
    if (caret.current) (el.current as HTMLInputElement).setSelectionRange(...caret.current);
    caret.current = null;
  }, [visible]);

  /* ---------- очистка: старый текст тает волной, а само поле сразу пустое ---------- */
  const [gone, setGone] = useState<{ k: number; text: string; x: number; y: number; w: number; edges: string } | null>(null);
  const gk = useRef(0);
  const clear = () => {
    const x = el.current;
    if (!x) return;
    if (!reduced()) {
      const k = ++gk.current;
      // копия стоит точно на месте текста: та же прокрутка, ширина и затенение краёв; вместо пароля — точки
      setGone({
        k, text: password && !visible ? '•'.repeat(text.length) : text, x: x.scrollLeft, y: x.scrollTop, w: x.clientWidth,
        edges: ['is-fade-a', 'is-fade-b'].filter(c => x.classList.contains(c)).join(' ')
      });
      window.setTimeout(() => setGone(g => (g && g.k === k ? null : g)), 560);
    }
    // настоящее событие input: onChange получает то же, что при вводе с клавиатуры
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(x), 'value')!.set!.call(x, '');
    x.dispatchEvent(new Event('input', { bubbles: true }));
    x.focus({ preventScroll: true });
  };

  /* ---------- многострочное поле растёт вместе с текстом ---------- */
  const grow = (smooth: boolean) => {
    const x = el.current;
    if (!multiline || !x) return;
    const cs = getComputedStyle(x), line = parseFloat(cs.lineHeight), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const was = x.offsetHeight, top = x.scrollTop;
    x.style.transition = 'none'; x.style.height = '0px';
    const full = x.scrollHeight;
    const byRows = maxRows !== undefined || maxHeight === undefined ? Math.max(rows, maxRows ?? 8) * line + pad : Infinity;
    const max = Math.max(line + pad, Math.min(byRows, maxHeight ?? Infinity)); // одна строка видна всегда
    const h = Math.floor(Math.min(max, Math.max(rows * line + pad, full)));
    x.style.overflowY = full > max + 1 ? 'auto' : 'hidden';
    x.style.height = `${smooth && was ? was : h}px`;
    // растёт быстро, вслед за вводом; сжимается мягче, и чем больше путь, тем дольше
    x.style.setProperty('--_hd', h < was ? `${Math.min(0.75, 0.46 + (was - h) / 800)}s` : '.32s');
    x.style.setProperty('--_he', h < was ? 'cubic-bezier(.5,0,.12,1)' : 'var(--pz-in-soft)');
    void x.offsetHeight;
    x.style.transition = ''; x.style.height = `${h}px`;
    x.scrollTop = top;
  };
  const growRef = useRef(grow);
  growRef.current = grow;
  const ready = useRef(false);
  useLayoutEffect(() => { growRef.current(ready.current); ready.current = true; }, [text, rows, maxRows, maxHeight, multiline, size, labelPosition]);
  useEffect(() => {
    const x = el.current;
    if (!multiline || !x) return;
    let w = x.clientWidth;
    const ro = new ResizeObserver(() => { if (x.clientWidth !== w) { w = x.clientWidth; growRef.current(true); } });
    ro.observe(x);
    document.fonts?.ready.then(() => { if (x.isConnected) growRef.current(false); }); // шрифт страницы мог загрузиться позже
    return () => ro.disconnect();
  }, [multiline]);

  /* ---------- края текста мягко тают там, где за ними есть ещё текст ---------- */
  const fade = () => {
    const x = el.current;
    if (!x) return;
    const max = multiline ? x.scrollHeight - x.clientHeight : x.scrollWidth - x.clientWidth;
    const at = multiline ? x.scrollTop : x.scrollLeft;
    // справа налево scrollLeft идёт от 0 в минус
    const before = !multiline && getComputedStyle(x).direction === 'rtl' ? max + at : at;
    const can = max > 2 && !(multiline && x.style.overflowY === 'hidden');
    x.classList.toggle('is-fade-a', can && before > 2);
    x.classList.toggle('is-fade-b', can && max - before > 2);
  };
  const fadeRef = useRef(fade);
  fadeRef.current = fade;
  useLayoutEffect(() => { fadeRef.current(); });
  useEffect(() => {
    const x = el.current;
    if (!x) return;
    // однострочное поле браузер двигает сам, не всегда сообщает об этом событием scroll и может сделать это
    // с задержкой (после потери фокуса текст возвращается к началу) — сверяемся сразу и ещё дважды чуть позже
    let timers: number[] = [];
    const soon = () => {
      timers.forEach(clearTimeout);
      fadeRef.current();
      timers = [40, 220].map(ms => window.setTimeout(() => fadeRef.current(), ms));
    };
    const sel = () => { if (document.activeElement === x) soon(); };
    const events = ['scroll', 'focus', 'blur', 'keydown', 'keyup', 'pointermove', 'pointerup'];
    events.forEach(n => x.addEventListener(n, soon, { passive: true }));
    document.addEventListener('selectionchange', sel);
    let w = x.clientWidth;
    const ro = new ResizeObserver(() => {
      // поле стало уже (например, появилась галочка), а курсор в конце — оставляем его на виду
      if (!multiline && x.clientWidth < w && document.activeElement === x && (x.selectionStart ?? x.value.length) === x.value.length) {
        x.scrollLeft = getComputedStyle(x).direction === 'rtl' ? -x.scrollWidth : x.scrollWidth;
      }
      w = x.clientWidth;
      soon();
    });
    ro.observe(x);
    return () => {
      timers.forEach(clearTimeout);
      events.forEach(n => x.removeEventListener(n, soon));
      document.removeEventListener('selectionchange', sel);
      ro.disconnect();
    };
  }, [multiline]);

  /* ---------- жидкое нажатие и дрожание при ошибке ---------- */
  const [drop, setDrop] = useState<{ k: number; x: number; y: number } | null>(null);
  const dk = useRef(0);
  const down = (e: RPointerEvent<HTMLDivElement>) => {
    const x = el.current, t = e.target as HTMLElement;
    if (!x || e.button !== 0 || rest.disabled || !e.currentTarget.contains(t) || t.closest('button,a')) return;
    if (document.activeElement !== x && !rest.readOnly && !reduced()) {
      const r = e.currentTarget.getBoundingClientRect(), k = ++dk.current, s = Math.max(0.35, spec.squish);
      setDrop({ k, x: e.clientX - r.left, y: e.clientY - r.top });
      window.setTimeout(() => setDrop(d => (d && d.k === k ? null : d)), 700);
      field.current?.animate([
        { scale: '1 1' }, { scale: `${1 - 0.008 * s} ${1 - 0.05 * s}`, offset: 0.18 }, { scale: `${1 + 0.008 * s} ${1 - 0.02 * s}`, offset: 0.4 },
        { scale: `1 ${1 + 0.02 * s}`, offset: 0.62 }, { scale: '1 1' }
      ], { duration: Math.max(520, Math.min(900, ms)), easing: 'ease-out' });
    }
    // значок, префикс и пустое место тоже ставят курсор; интерактивные элементы внутри prefix / suffix не трогаем
    if (t !== x && !t.closest('input,select,textarea,label,[tabindex]')) x.focus({ preventScroll: true });
  };
  const bad = !!error, wasBad = useRef(bad);
  useEffect(() => {
    if (bad && !wasBad.current && !reduced()) {
      const a = 3 + 4 * spec.squish;
      field.current?.animate([0, -a, a * 0.8, -a * 0.5, a * 0.25, 0].map(x => ({ translate: `${x}px 0` })), { duration: 460, easing: 'ease-out' });
    }
    wasBad.current = bad;
  }, [bad]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- строка под полем: место раскрывается плавно, уходящий текст держим до конца ---------- */
  const note = error || hint || '';
  const [kept, setKept] = useState({ text: note, bad });
  if (note && (kept.text !== note || kept.bad !== bad)) setKept({ text: note, bad });

  const floating = labelPosition === 'floating' && !!label;
  const affix = prefix != null || suffix != null;
  const off = !!rest.disabled, locked = off || !!rest.readOnly;
  const lead = icon === undefined && type === 'search' && !multiline
    ? <svg className="pz-in-svg" viewBox="0 0 20 20"><circle cx="9" cy="9" r="5.5" /><path d="M13.2 13.2 17 17" /></svg>
    : hasIcon(icon) ? <Glyph icon={icon} /> : null;
  const own = (i: IconSpec | undefined, base: ReactNode) => (hasIcon(i) ? <span className="pz-in-own" aria-hidden="true"><Glyph icon={i} /></span> : base);
  const vars = { '--pz-in-ease': easing, '--pz-in-dur': `${ms}ms`, ...(accent ? { '--pz-in-accent': accent } : null) } as CSSProperties;

  const common = {
    ...rest, id, value: text, onChange: change, className: 'pz-in-c',
    // по пустому placeholder CSS понимает, что поле пустое (и замечает автозаполнение раньше React)
    placeholder: placeholder || ' ',
    'aria-label': label ? undefined : rest['aria-label'] ?? ariaLabel ?? placeholder,
    'aria-invalid': bad || rest['aria-invalid'],
    'aria-describedby': [described, note && noteId].filter(Boolean).join(' ') || undefined
  };
  const req = rest.required ? <span aria-hidden="true"> *</span> : null;

  return (
    <div style={{ ...vars, ...style }} className={['pz-in', `pz-in--${theme}`, `pz-in--${size}`, floating && 'pz-in--float', floating && affix && 'is-up', multiline && 'pz-in--multi', gone && 'is-clearing',
      bad && 'is-error', off && 'is-disabled', !off && rest.readOnly && 'is-readonly', className].filter(Boolean).join(' ')}>
      {label && !floating && <label className="pz-in-label" htmlFor={id}>{label}{req}</label>}
      <div ref={field} className="pz-in-field" onPointerDown={down}
        onMouseDown={e => { if (e.currentTarget.contains(e.target as Node) && !(e.target as HTMLElement).closest('button,a,input,select,textarea,label,[tabindex]')) e.preventDefault(); /* фокус не уходит из поля */ }}>
        <span className="pz-in-drops" aria-hidden="true">{drop && <i key={drop.k} style={{ left: drop.x, top: drop.y }} />}</span>
        {lead && <span className="pz-in-ic" aria-hidden="true">{lead}</span>}
        {prefix != null && <span className="pz-in-affix">{prefix}</span>}
        <div className="pz-in-box">
          {multiline
            ? <textarea {...(common as object)} ref={x => { el.current = x; }} rows={rows} />
            : <input {...common} {...(visible ? { spellCheck: false, autoCapitalize: 'off', autoCorrect: 'off' } : null)} ref={x => { el.current = x; }} type={visible ? 'text' : type} />}
          {multiline && <ScrollThumb target={el} squish={spec.squish} />}
          {floating && <label className="pz-in-fl" htmlFor={id}><span>{label}{req}</span></label>}
          {gone && (
            <span key={gone.k} className="pz-in-gone" aria-hidden="true">
              <span className={`pz-in-gone-e ${gone.edges}`}>
                <span className="pz-in-gone-t" style={{ transform: `translate(${-gone.x}px,${-gone.y}px)`, width: multiline ? gone.w : undefined }}>{gone.text}</span>
              </span>
            </span>
          )}
        </div>
        {suffix != null && <span className="pz-in-affix">{suffix}</span>}
        {/* место под крестик есть всегда: ширина текста не меняется, строки не переносятся заново */}
        {clearable && !locked && (
          <button type="button" className={`pz-in-b pz-in-x${text !== '' ? ' is-on' : ''}`} disabled={text === ''} aria-label={L.clear} title={L.clear} onMouseDown={e => e.preventDefault()} onClick={clear}>
            {own(icons?.clear, <svg className="pz-in-svg" viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9" /></svg>)}
          </button>
        )}
        {password && revealable && (
          <button type="button" className={`pz-in-b pz-in-eye${visible ? ' is-on' : ''}`} disabled={off} aria-label={visible ? L.hidePassword : L.showPassword} title={visible ? L.hidePassword : L.showPassword}
            aria-controls={id} onMouseDown={e => e.preventDefault()} onClick={reveal}>
            {own(visible ? icons?.hide : icons?.show,
              <svg className="pz-in-svg" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5z" /><circle cx="10" cy="10" r="2.3" /><path className="pz-in-slash" pathLength={1} d="M4 16.5 16 3.5" /></svg>)}
          </button>
        )}
        {success && !bad && <span className="pz-in-ic pz-in-ok" aria-hidden="true">{own(icons?.success, <svg className="pz-in-svg" viewBox="0 0 20 20"><path pathLength={1} d="M4.5 10.5 8.3 14.3 15.8 6" /></svg>)}</span>}
        {rest.readOnly && !off && (
          <span className="pz-in-ic pz-in-lock" aria-hidden="true">
            {own(icons?.readOnly, <svg className="pz-in-svg" viewBox="0 0 20 20"><rect x="4.5" y="9" width="11" height="7.5" rx="2.2" /><path d="M7 9V6.5a3 3 0 0 1 6 0V9" /></svg>)}
          </span>
        )}
        {hasIcon(iconEnd) && <span className="pz-in-ic" aria-hidden="true"><Glyph icon={iconEnd} /></span>}
      </div>
      <div className={`pz-in-foot${note || showCount ? ' is-open' : ''}`}>
        <div className="pz-in-foot-c">
          <div className="pz-in-note" id={noteId} aria-live="polite">
            {(note || kept.text) && <span key={`${kept.bad}${kept.text}`} className={kept.bad ? 'is-bad' : undefined} aria-hidden={!note || undefined} style={note ? undefined : { opacity: 0 }}>{kept.text}</span>}
          </div>
          {showCount && (
            <span className="pz-in-count" aria-hidden="true">
              <ParzNumberFlow value={text.length} motion={motion} blur={2} />{rest.maxLength !== undefined && rest.maxLength >= 0 && <> / {rest.maxLength}</>}
            </span>
          )}
        </div>
      </div>
    </div>
  );
});
