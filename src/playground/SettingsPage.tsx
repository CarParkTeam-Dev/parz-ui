import type { ReactNode } from 'react';
import { ParzAvatar, ParzCheckbox, ParzColorPicker, ParzInput, ParzSelect, ParzSlider, ParzToggle, type ParzDialogTheme } from '../lib';
import type { Profile } from './DialogEditor';
import { useInputLabels } from './InputEditor';
import { useSelectLabels } from './SelectEditor';
import { useT } from './i18n';

export type Settings = { about: string; replies: boolean; news: boolean; sound: boolean; often: string | null; color: string; text: number };
export const S0: Settings = { about: '', replies: true, news: false, sound: true, often: 'now', color: '#7a5cff', text: 16 };
/** Пример для большого окна: страница настроек с разделами. */
export function SettingsPage({ theme, profile: p, onProfile, value: v, onChange }: { theme: ParzDialogTheme; profile: Profile; onProfile: (p: Profile) => void; value: Settings; onChange: (v: Settings) => void }) {
  const t = useT();
  const inputLabels = useInputLabels(), selectLabels = useSelectLabels();
  const set = (x: Partial<Settings>) => onChange({ ...v, ...x });
  const wide = { width: '100%' };
  const part = (name: string, text: string, body: ReactNode) => (
    <section className="dlg-part"><div><h3>{name}</h3><p>{text}</p></div><div className="dlg-part-c">{body}</div></section>
  );
  return (
    <div className={`dlg-page dlg-page--${theme}`}>
      {part(t('О вас'), t('Имя, город и пару слов видят все, кому открыт профиль.'), <>
        <ParzAvatar name={p.name || '?'} size={72} theme={theme} color={v.color} />
        <div className="dlg-two">
          <ParzInput theme={theme} label={t('Имя')} value={p.name} onChange={name => onProfile({ ...p, name })} clearable labels={inputLabels} autoComplete="off" style={wide} />
          <ParzSelect theme={theme} label={t('Город')} value={p.city} onChange={city => onProfile({ ...p, city })} labels={selectLabels} style={wide}
            options={[{ value: 'evn', label: t('Ереван') }, { value: 'gyumri', label: t('Гюмри') }, { value: 'dilijan', label: t('Дилижан') }]} />
        </div>
        <ParzInput theme={theme} multiline label={t('Пара слов о себе')} placeholder={t('Чем вы увлекаетесь?')} value={v.about} onChange={about => set({ about })} maxLength={200} showCount labels={inputLabels} style={wide} />
        <ParzCheckbox checked={p.agree} onChange={agree => onProfile({ ...p, agree })} label={t('Показывать профиль всем')} />
      </>)}
      {part(t('Уведомления'), t('Выберите, о чём и как часто вам сообщать.'), <>
        <ParzToggle checked={v.replies} onChange={replies => set({ replies })} label={t('Ответы на мои сообщения')} />
        <ParzToggle checked={v.news} onChange={news => set({ news })} label={t('Присылать новости')} />
        <ParzToggle checked={v.sound} onChange={sound => set({ sound })} label={t('Звук уведомлений')} />
        <ParzSelect theme={theme} label={t('Как часто')} value={v.often} onChange={often => set({ often })} labels={selectLabels} style={wide}
          options={[{ value: 'now', label: t('Сразу') }, { value: 'day', label: t('Раз в день') }, { value: 'week', label: t('Раз в неделю') }]} />
      </>)}
      {part(t('Оформление'), t('Новый цвет сразу виден на аватаре вверху.'), <>
        <ParzColorPicker theme={theme} mode="popover" label={t('Цвет профиля')} value={v.color} onChange={color => set({ color })} alpha={false} />
        <ParzSlider value={v.text} onChange={text => set({ text })} min={12} max={24} step={1} label={t('Размер текста')} formatValue={x => `${x}px`} />
        <p style={{ fontSize: v.text }}>{t('Так будет выглядеть текст.')}</p>
      </>)}
    </div>
  );
}
