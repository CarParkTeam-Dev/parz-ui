import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ParzMenu, AnimoLogo, ParzToggle, ParzCheckbox, ParzSlider, ParzRange, ParzButton, ParzProgress, ParzBadge, ParzVideo, ParzTabs, ParzExpander, ParzDays, ParzAvatar, ParzAvatarGroup, ParzColorPicker, ParzNumberFlow, ParzRuler, ParzTitleTabs, ParzPager, ParzSelect, ParzInput, ParzTooltip, ParzDialog, ParzWindow, ParzCredit, Icon, type TabItem } from '../lib';
import { MenuEditor, Seg } from './App';
import { LogoEditor } from './LogoEditor';
import { ToggleEditor } from './ToggleEditor';
import { CheckboxEditor } from './CheckboxEditor';
import { ButtonEditor } from './ButtonEditor';
import { ProgressEditor } from './ProgressEditor';
import { BadgeEditor } from './BadgeEditor';
import { SliderEditor } from './SliderEditor';
import { TabsEditor } from './TabsEditor';
import { ExpanderEditor } from './ExpanderEditor';
import { DaysEditor } from './DaysEditor';
import { AvatarEditor } from './AvatarEditor';
import { ColorEditor } from './ColorEditor';
import { DialogEditor } from './DialogEditor';
import { WindowEditor, useWindowLabels } from './WindowEditor';
import { TooltipEditor, shareDetails, useTooltipLabels } from './TooltipEditor';
import { InputEditor, useInputLabels } from './InputEditor';
import { SelectEditor, cityOptions, useSelectLabels } from './SelectEditor';
import { NumberFlowEditor } from './NumberFlowEditor';
import { RulerEditor, hhmm } from './RulerEditor';
import { TitleTabsEditor } from './TitleTabsEditor';
import { PagerEditor } from './PagerEditor';
import { VideoEditor, DEMO_CLIP, useVideoLabels, usePoster } from './VideoEditor';
import { Markdown } from './Markdown';
import { ChangelogPage } from './Changelog';
import { UpdateCheck } from './UpdateCheck';
import { ParzBrand, Splash } from './Brand';
import { LANGS, LangCtx, tr, type Lang } from './i18n';
import menuEn from '../../docs/parz-menu.en.md?raw';
import menuRu from '../../docs/parz-menu.ru.md?raw';
import menuHy from '../../docs/parz-menu.hy.md?raw';
import logoEn from '../../docs/animologo.en.md?raw';
import logoRu from '../../docs/animologo.ru.md?raw';
import logoHy from '../../docs/animologo.hy.md?raw';
import toggleEn from '../../docs/parz-toggle.en.md?raw';
import toggleRu from '../../docs/parz-toggle.ru.md?raw';
import toggleHy from '../../docs/parz-toggle.hy.md?raw';
import checkEn from '../../docs/parz-checkbox.en.md?raw';
import checkRu from '../../docs/parz-checkbox.ru.md?raw';
import checkHy from '../../docs/parz-checkbox.hy.md?raw';
import buttonEn from '../../docs/parz-button.en.md?raw';
import buttonRu from '../../docs/parz-button.ru.md?raw';
import buttonHy from '../../docs/parz-button.hy.md?raw';
import progressEn from '../../docs/parz-progress.en.md?raw';
import progressRu from '../../docs/parz-progress.ru.md?raw';
import progressHy from '../../docs/parz-progress.hy.md?raw';
import badgeEn from '../../docs/parz-badge.en.md?raw';
import badgeRu from '../../docs/parz-badge.ru.md?raw';
import badgeHy from '../../docs/parz-badge.hy.md?raw';
import videoEn from '../../docs/parz-video.en.md?raw';
import videoRu from '../../docs/parz-video.ru.md?raw';
import videoHy from '../../docs/parz-video.hy.md?raw';
import sliderEn from '../../docs/parz-slider.en.md?raw';
import sliderRu from '../../docs/parz-slider.ru.md?raw';
import sliderHy from '../../docs/parz-slider.hy.md?raw';
import tabsEn from '../../docs/parz-tabs.en.md?raw';
import tabsRu from '../../docs/parz-tabs.ru.md?raw';
import tabsHy from '../../docs/parz-tabs.hy.md?raw';
import expEn from '../../docs/parz-expander.en.md?raw';
import expRu from '../../docs/parz-expander.ru.md?raw';
import expHy from '../../docs/parz-expander.hy.md?raw';
import daysEn from '../../docs/parz-days.en.md?raw';
import daysRu from '../../docs/parz-days.ru.md?raw';
import daysHy from '../../docs/parz-days.hy.md?raw';
import avatarEn from '../../docs/parz-avatar.en.md?raw';
import avatarRu from '../../docs/parz-avatar.ru.md?raw';
import avatarHy from '../../docs/parz-avatar.hy.md?raw';
import colorEn from '../../docs/parz-color-picker.en.md?raw';
import colorRu from '../../docs/parz-color-picker.ru.md?raw';
import colorHy from '../../docs/parz-color-picker.hy.md?raw';
import flowEn from '../../docs/parz-number-flow.en.md?raw';
import flowRu from '../../docs/parz-number-flow.ru.md?raw';
import flowHy from '../../docs/parz-number-flow.hy.md?raw';
import rulerEn from '../../docs/parz-ruler.en.md?raw';
import rulerRu from '../../docs/parz-ruler.ru.md?raw';
import rulerHy from '../../docs/parz-ruler.hy.md?raw';
import ttEn from '../../docs/parz-title-tabs.en.md?raw';
import ttRu from '../../docs/parz-title-tabs.ru.md?raw';
import ttHy from '../../docs/parz-title-tabs.hy.md?raw';
import pagerEn from '../../docs/parz-pager.en.md?raw';
import pagerRu from '../../docs/parz-pager.ru.md?raw';
import pagerHy from '../../docs/parz-pager.hy.md?raw';
import selectEn from '../../docs/parz-select.en.md?raw';
import selectRu from '../../docs/parz-select.ru.md?raw';
import selectHy from '../../docs/parz-select.hy.md?raw';
import inputEn from '../../docs/parz-input.en.md?raw';
import inputRu from '../../docs/parz-input.ru.md?raw';
import inputHy from '../../docs/parz-input.hy.md?raw';
import tipEn from '../../docs/parz-tooltip.en.md?raw';
import tipRu from '../../docs/parz-tooltip.ru.md?raw';
import tipHy from '../../docs/parz-tooltip.hy.md?raw';
import dlgEn from '../../docs/parz-dialog.en.md?raw';
import dlgRu from '../../docs/parz-dialog.ru.md?raw';
import dlgHy from '../../docs/parz-dialog.hy.md?raw';
import winEn from '../../docs/parz-window.en.md?raw';
import winRu from '../../docs/parz-window.ru.md?raw';
import winHy from '../../docs/parz-window.hy.md?raw';
import changesEn from '../../CHANGELOG.md?raw';
import changesRu from '../../CHANGELOG.ru.md?raw';
import changesHy from '../../CHANGELOG.hy.md?raw';
import pkg from '../../package.json';

type Page = 'home' | 'components' | 'menu' | 'animo' | 'toggle' | 'check' | 'button' | 'progress' | 'badge' | 'video' | 'slider' | 'range' | 'tabs' | 'expander' | 'days' | 'avatar' | 'color' | 'flow' | 'ruler' | 'titletabs' | 'pager' | 'select' | 'input' | 'tooltip' | 'dialog' | 'window' | 'brand' | 'changelog';
type Cmp = 'menu' | 'animo' | 'toggle' | 'check' | 'button' | 'progress' | 'badge' | 'video' | 'slider' | 'range' | 'tabs' | 'expander' | 'days' | 'avatar' | 'color' | 'flow' | 'ruler' | 'titletabs' | 'pager' | 'select' | 'input' | 'tooltip' | 'dialog' | 'window';
const CMP_TITLE: Record<Cmp, string> = { menu: 'Parz Menu', animo: 'AnimoLogo', toggle: 'Parz Toggle', check: 'Parz Checkbox', button: 'Parz Button', progress: 'Parz Progress', badge: 'Parz Badge', video: 'Parz Video', slider: 'Parz Slider', range: 'Parz Range', tabs: 'Parz Tabs', expander: 'Parz Expander', days: 'Parz Days', avatar: 'Parz Avatar', color: 'Parz Color Picker', flow: 'Parz Number Flow', ruler: 'Parz Ruler', titletabs: 'Parz Title Tabs', pager: 'Parz Pager', select: 'Parz Select', input: 'Parz Input', tooltip: 'Parz Tooltip', dialog: 'Parz Dialog', window: 'Parz Window' };
const isCmp = (p: Page): p is Cmp => p in CMP_TITLE;
type View = 'editor' | 'docs';
type Route = { page: Page; view: View };
export type Go = (p: Page, v?: View) => void;
export type { Page, Lang };
const SLUG: Record<Page, string> = { home: '', components: 'components', menu: 'parz-menu', animo: 'animologo', toggle: 'parz-toggle', check: 'parz-checkbox', button: 'parz-button', progress: 'parz-progress', badge: 'parz-badge', video: 'parz-video', slider: 'parz-slider', range: 'parz-range', tabs: 'parz-tabs', expander: 'parz-expander', days: 'parz-days', avatar: 'parz-avatar', color: 'parz-color-picker', flow: 'parz-number-flow', ruler: 'parz-ruler', titletabs: 'parz-title-tabs', pager: 'parz-pager', select: 'parz-select', input: 'parz-input', tooltip: 'parz-tooltip', dialog: 'parz-dialog', window: 'parz-window', brand: 'brand', changelog: 'changelog' };
const DOCS: Record<Cmp, Record<Lang, string>> = {
  menu: { en: menuEn, ru: menuRu, hy: menuHy },
  animo: { en: logoEn, ru: logoRu, hy: logoHy },
  toggle: { en: toggleEn, ru: toggleRu, hy: toggleHy },
  check: { en: checkEn, ru: checkRu, hy: checkHy },
  button: { en: buttonEn, ru: buttonRu, hy: buttonHy },
  progress: { en: progressEn, ru: progressRu, hy: progressHy },
  badge: { en: badgeEn, ru: badgeRu, hy: badgeHy },
  video: { en: videoEn, ru: videoRu, hy: videoHy },
  slider: { en: sliderEn, ru: sliderRu, hy: sliderHy },
  range: { en: sliderEn, ru: sliderRu, hy: sliderHy },
  tabs: { en: tabsEn, ru: tabsRu, hy: tabsHy },
  expander: { en: expEn, ru: expRu, hy: expHy },
  days: { en: daysEn, ru: daysRu, hy: daysHy },
  avatar: { en: avatarEn, ru: avatarRu, hy: avatarHy },
  color: { en: colorEn, ru: colorRu, hy: colorHy },
  flow: { en: flowEn, ru: flowRu, hy: flowHy },
  ruler: { en: rulerEn, ru: rulerRu, hy: rulerHy },
  titletabs: { en: ttEn, ru: ttRu, hy: ttHy },
  pager: { en: pagerEn, ru: pagerRu, hy: pagerHy },
  select: { en: selectEn, ru: selectRu, hy: selectHy },
  input: { en: inputEn, ru: inputRu, hy: inputHy },
  tooltip: { en: tipEn, ru: tipRu, hy: tipHy },
  dialog: { en: dlgEn, ru: dlgRu, hy: dlgHy },
  window: { en: winEn, ru: winRu, hy: winHy }
};
const LANG_KEY = 'ltb-lang';
const WIDE_KEY = 'pz-wide';
/* «широкий просмотр»: сцена редактора занимает всё место справа от настроек; выбор запоминается */
function useWide() {
  const [wide, setWide] = useState(() => { try { return localStorage.getItem(WIDE_KEY) === '1'; } catch { return false; } });
  const setWideKeep = (v: boolean) => { setWide(v); try { localStorage.setItem(WIDE_KEY, v ? '1' : '0'); } catch { /* нет хранилища */ } };
  return { wide, setWideKeep };
}

/* поиск по компонентам: заголовки и слова для поиска на всех трёх языках — находится с любого */
type Hit = { page: Page; view: View; title: string; sub: string; icon: string; words: string };
const INDEX: Omit<Hit, 'sub'>[] = [
  { page: 'components', view: 'editor', title: 'Components', icon: 'grid_view', words: 'components all catalog grid компоненты все каталог կոմպոնենտներ' },
  { page: 'menu', view: 'editor', title: 'Parz Menu', icon: 'menu', words: 'parz menu tabbar navigation nav bar header drop badge меню навигация шапка капля бейдж մենյու նավիգացիա' },
  { page: 'menu', view: 'docs', title: 'Parz Menu', icon: 'description', words: 'parz menu docs props api документация пропсы փաստաթղթեր' },
  { page: 'animo', view: 'editor', title: 'AnimoLogo', icon: 'animation', words: 'animologo logo wordmark animation text логотип анимация надпись լոգո անիմացիա' },
  { page: 'animo', view: 'docs', title: 'AnimoLogo', icon: 'description', words: 'animologo logo docs props документация пропсы փաստաթղթեր' },
  { page: 'toggle', view: 'editor', title: 'Parz Toggle', icon: 'toggle_on', words: 'parz toggle switch slider checkbox on off form переключатель тумблер свитч чекбокс вкл выкл форма անջատիչ փոխարկիչ միացնել անջատել' },
  { page: 'toggle', view: 'docs', title: 'Parz Toggle', icon: 'description', words: 'parz toggle switch docs props api документация пропсы переключатель փաստաթղթեր' },
  { page: 'check', view: 'editor', title: 'Parz Checkbox', icon: 'check_box', words: 'parz checkbox check tick select all indeterminate form agree чекбокс флажок галочка выбрать все согласие форма նշիչ նշել ընտրել բոլորը' },
  { page: 'check', view: 'docs', title: 'Parz Checkbox', icon: 'description', words: 'parz checkbox docs props api документация пропсы чекбокс флажок փաստաթղթեր' },
  { page: 'button', view: 'editor', title: 'Parz Button', icon: 'smart_button', words: 'parz button btn cta submit action click loading ripple icon кнопка нажать отправить загрузка капля иконка կոճակ սեղմել ուղարկել բեռնում' },
  { page: 'button', view: 'docs', title: 'Parz Button', icon: 'description', words: 'parz button docs props api документация пропсы кнопка կոճակ փաստաթղթեր' },
  { page: 'progress', view: 'editor', title: 'Parz Progress', icon: 'progress_activity', words: 'parz progress bar ring loader loading upload percent spinner прогресс полоса кольцо загрузка процент индикатор спиннер առաջընթաց բեռնում տոկոս ցուցիչ' },
  { page: 'progress', view: 'docs', title: 'Parz Progress', icon: 'description', words: 'parz progress docs props api документация пропсы прогресс առաջընթաց փաստաթղթեր' },
  { page: 'badge', view: 'editor', title: 'Parz Badge', icon: 'new_releases', words: 'parz badge tag label chip counter count notification dot new beta status бейдж метка счётчик уведомления точка новое статус пометка պիտակ նշան հաշվիչ ծանուցում կետ նոր' },
  { page: 'badge', view: 'docs', title: 'Parz Badge', icon: 'description', words: 'parz badge docs props api документация пропсы бейдж метка պիտակ փաստաթղթեր' },
  { page: 'video', view: 'editor', title: 'Parz Video', icon: 'smart_display', words: 'parz video player media movie film play pause seek fullscreen volume speed видео плеер фильм ролик смотреть пауза перемотка громкость скорость полный экран տեսանյութ նվագարկիչ ֆիլմ դիտել դադար ոլորում ձայն' },
  { page: 'video', view: 'docs', title: 'Parz Video', icon: 'description', words: 'parz video player docs props api документация пропсы видео плеер տեսանյութ փաստաթղթեր' },
  { page: 'slider', view: 'editor', title: 'Parz Slider', icon: 'linear_scale', words: 'parz slider range input volume value drag ползунок слайдер громкость значение սահիչ ձայն արժեք' },
  { page: 'slider', view: 'docs', title: 'Parz Slider', icon: 'description', words: 'parz slider docs props api документация пропсы ползунок փաստաթղթեր' },
  { page: 'range', view: 'editor', title: 'Parz Range', icon: 'tune', words: 'parz range interval between price filter multi thumbs промежуток диапазон интервал цена фильтр от до несколько միջակայք գին ֆիլտր' },
  { page: 'range', view: 'docs', title: 'Parz Range', icon: 'description', words: 'parz range docs props api документация пропсы промежуток փաստաթղթեր' },
  { page: 'tabs', view: 'editor', title: 'Parz Tabs', icon: 'tab', words: 'parz tabs segmented control switch toggle group radio pill табы вкладки сегменты переключатель выбор ներդիրներ հատվածներ փոխարկիչ' },
  { page: 'tabs', view: 'docs', title: 'Parz Tabs', icon: 'description', words: 'parz tabs segmented docs props api документация пропсы табы вкладки ներդիրներ փաստաթղթեր' },
  { page: 'expander', view: 'editor', title: 'Parz Expander', icon: 'expand_more', words: 'parz expander accordion collapse collapsible details disclosure section faq экспандер аккордеон раскрыть свернуть секция вопросы ծալվող բացել փակել բաժին' },
  { page: 'expander', view: 'docs', title: 'Parz Expander', icon: 'description', words: 'parz expander accordion docs props api документация пропсы экспандер аккордеон ծալվող փաստաթղթեր' },
  { page: 'days', view: 'editor', title: 'Parz Days', icon: 'calendar_month', words: 'parz days date picker calendar day strip week schedule дата день дни календарь лента неделя выбор даты расписание ամսաթիվ օր օրեր օրացույց շաբաթ' },
  { page: 'days', view: 'docs', title: 'Parz Days', icon: 'description', words: 'parz days date docs props api документация пропсы дата календарь ամսաթիվ փաստաթղթեր' },
  { page: 'avatar', view: 'editor', title: 'Parz Avatar', icon: 'account_circle', words: 'parz avatar avatars user profile photo picture initials status online group team stack story ring аватар аватарка пользователь профиль фото инициалы статус в сети группа команда история кольцо ավատար օգտատեր պրոֆիլ լուսանկար սկզբնատառեր կարգավիճակ խումբ թիմ' },
  { page: 'avatar', view: 'docs', title: 'Parz Avatar', icon: 'description', words: 'parz avatar group docs props api документация пропсы аватар группа ավատար փաստաթղթեր' },
  { page: 'color', view: 'editor', title: 'Parz Color Picker', icon: 'palette', words: 'parz color colour picker palette hue saturation alpha opacity hex rgb hsl eyedropper swatch цвет выбор цвета палитра оттенок насыщенность прозрачность пипетка образцы գույն գունապնակ երանգ թափանցիկություն' },
  { page: 'color', view: 'docs', title: 'Parz Color Picker', icon: 'description', words: 'parz color picker docs props api документация пропсы цвет գույն փաստաթղթեր' },
  { page: 'flow', view: 'editor', title: 'Parz Number Flow', icon: 'pin', words: 'parz number flow counter digits animated number ticker odometer price clock timer count число цифры счётчик анимация цены часы таймер թիվ թվանշաններ հաշվիչ գին ժամացույց' },
  { page: 'flow', view: 'docs', title: 'Parz Number Flow', icon: 'description', words: 'parz number flow docs props api документация пропсы число թիվ փաստաթղթեր' },
  { page: 'ruler', view: 'editor', title: 'Parz Ruler', icon: 'straighten', words: 'parz ruler scale ticks slider wheel picker time dial inertia шкала линейка засечки ползунок время выбор инерция սանդղակ քանոն ժամ ընտրիչ' },
  { page: 'titletabs', view: 'editor', title: 'Parz Title Tabs', icon: 'view_carousel', words: 'parz title tabs large titles header lists projects swipe pull to add accent color icon заголовки вкладки списки проекты свайп потянуть добавить цвет значок վերնագրեր ներդիրներ ցուցակներ նախագծեր ավելացնել' },
  { page: 'titletabs', view: 'docs', title: 'Parz Title Tabs', icon: 'description', words: 'parz title tabs docs props api документация пропсы заголовки փաստաթղթեր' },
  { page: 'pager', view: 'editor', title: 'Parz Pager', icon: 'swipe', words: 'parz pager carousel slider slides pages swipe onboarding gallery карусель слайды страницы свайп листать онбординг галерея կարուսել սլայդներ էջեր' },
  { page: 'pager', view: 'docs', title: 'Parz Pager', icon: 'description', words: 'parz pager docs props api документация пропсы карусель փաստաթղթեր' },
  { page: 'ruler', view: 'docs', title: 'Parz Ruler', icon: 'description', words: 'parz ruler docs props api документация пропсы шкала սանդղակ փաստաթղթեր' },
  { page: 'select', view: 'editor', title: 'Parz Select', icon: 'arrow_drop_down_circle', words: 'parz select dropdown combobox picker list options search subselect nested submenu bottom sheet form селект выпадающий список выбор варианты поиск вложенный подменю панель снизу форма ընտրել ընտրություն ցանկ տարբերակներ որոնում ներդրված ձև' },
  { page: 'select', view: 'docs', title: 'Parz Select', icon: 'description', words: 'parz select dropdown docs props api документация пропсы селект выпадающий список ընտրել ցանկ փաստաթղթեր' },
  { page: 'input', view: 'editor', title: 'Parz Input', icon: 'input', words: 'parz input text field textarea password email search number floating label form counter инпут поле ввода текст пароль почта многострочное подпись форма счётчик մուտքագրում դաշտ տեքստ գաղտնաբառ փոստ ձև' },
  { page: 'input', view: 'docs', title: 'Parz Input', icon: 'description', words: 'parz input field docs props api документация пропсы поле ввода դաշտ փաստաթղթեր' },
  { page: 'tooltip', view: 'editor', title: 'Parz Tooltip', icon: 'tooltip', words: 'parz tooltip hint popup bubble hover help long press тултип подсказка всплывающая наведение помощь долгое нажатие հուշում պատուհան օգնություն' },
  { page: 'tooltip', view: 'docs', title: 'Parz Tooltip', icon: 'description', words: 'parz tooltip docs props api документация пропсы подсказка հուշում փաստաթղթեր' },
  { page: 'dialog', view: 'editor', title: 'Parz Dialog', icon: 'web_asset', words: 'parz dialog modal window popup alert confirm prompt bottom sheet drawer диалог модалка модальное окно попап предупреждение подтверждение ввод панель снизу երկխոսություն պատուհան հաստատում նախազգուշացում վահանակ' },
  { page: 'dialog', view: 'docs', title: 'Parz Dialog', icon: 'description', words: 'parz dialog modal docs props api документация пропсы окно модалка պատուհան փաստաթղթեր' },
  { page: 'window', view: 'editor', title: 'Parz Window', icon: 'select_window', words: 'parz window floating draggable resizable dock pin fullscreen panel окно плавающее перетаскивание размер растянуть закрепить весь экран պատուհան տեղափոխել չափ ամրացնել ամբողջ էկրան' },
  { page: 'window', view: 'docs', title: 'Parz Window', icon: 'description', words: 'parz window dock docs props api документация пропсы окно закрепить պատուհան փաստաթղթեր' },
  { page: 'changelog', view: 'editor', title: 'Changelog', icon: 'history', words: 'changelog what is new whats new release releases update version history что нового изменения обновление версия выпуск история ինչ նոր կա փոփոխություններ թարմացում տարբերակ' },
  { page: 'brand', view: 'editor', title: 'Parz UI', icon: 'palette', words: 'parz logos brand svg zip pack логотипы бренд логопак լոգոներ' }
];
function searchHits(q: string, lang: Lang, has: (p: Page) => boolean): Hit[] {
  const w = q.trim().toLowerCase();
  if (!w) return [];
  return INDEX.filter(h => has(h.page) && (h.title + ' ' + h.words).toLowerCase().includes(w))
    .map(h => ({ ...h, sub: tr(lang, h.page === 'brand' ? 'Логотипы' : h.page === 'changelog' ? 'Что нового' : h.page === 'components' ? 'Все компоненты' : h.view === 'docs' ? 'Документация' : 'Редактор') }));
}

function parseHash(): Route {
  const [p0, v] = location.hash.replace(/^#\/?/, '').split('/');
  const p = p0?.replace(/^liqui-/, 'parz-'); // старые адреса #/liqui-* продолжают работать
  const page = (Object.keys(SLUG) as Page[]).find(k => SLUG[k] === p) ?? 'home';
  return { page, view: v === 'docs' ? 'docs' : 'editor' };
}
const rkey = (r: Route) => (isCmp(r.page) ? `${r.page}/${r.view}` : r.page);

/* ---------- переход между страницами: старая уходит → скелетон → новая проявляется ---------- */
const OUT_MS = 190, LOAD_MS = 420;
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function useTransition(route: Route) {
  const [shown, setShown] = useState(route);
  const [phase, setPhase] = useState<'in' | 'out' | 'load'>('in');
  const timers = useRef<number[]>([]);
  useEffect(() => {
    if (rkey(route) === rkey(shown)) return;
    timers.current.forEach(clearTimeout);
    const swap = () => {
      setShown(route);
      document.querySelector('.page')?.scrollTo({ top: 0 });
      window.scrollTo({ top: 0 });
    };
    if (reduced()) { swap(); setPhase('in'); return; }
    setPhase('out');
    timers.current = [
      window.setTimeout(() => { swap(); setPhase('load'); }, OUT_MS),
      window.setTimeout(() => setPhase('in'), OUT_MS + LOAD_MS)
    ];
  }, [rkey(route)]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return { shown, phase };
}

/** Дополнительные страницы полного сайта (главная, логотипы). В публичной площадке их нет:
 *  корень открывает список компонентов, в меню — «Компоненты» и «Изменения». */
export type SiteCtx = { lang: Lang; go: Go; revealed: boolean };
export type SiteExtras = {
  home?: (c: SiteCtx) => ReactNode;
  brand?: (c: SiteCtx) => ReactNode;
  /** Проверка обновлений на странице «Что нового». Нужна в площадке у пользователей; на нашем сайте выключаем — он всегда свежий. */
  updateCheck?: boolean;
  /** Блок в шапке «Что нового» вместо проверки обновлений (на нашем сайте — звезда на GitHub). */
  changelogTop?: (lang: Lang) => ReactNode;
};

export function Site({ extras = {} }: { extras?: SiteExtras }) {
  const has = (p: Page) => (p === 'home' ? !!extras.home : p === 'brand' ? !!extras.brand : true);
  const { wide, setWideKeep } = useWide();
  const norm = (r: Route): Route => (has(r.page) ? r : { page: 'components', view: 'editor' });
  const [lang, setLang] = useState<Lang>(() => {
    try { const v = localStorage.getItem(LANG_KEY); if (v === 'en' || v === 'ru' || v === 'hy') return v; } catch { /* нет хранилища */ }
    return 'en';
  });
  useEffect(() => { document.documentElement.lang = lang; try { localStorage.setItem(LANG_KEY, lang); } catch { /* нет хранилища */ } }, [lang]);
  const t = (k: string, v?: Record<string, string | number>) => tr(lang, k, v);

  const [route, setRoute] = useState(() => norm(parseHash()));
  useEffect(() => {
    const on = () => setRoute(norm(parseHash()));
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const go: Go = (p0, v = 'editor') => {
    const p = has(p0) ? p0 : 'components';
    const h = SLUG[p] ? `#/${SLUG[p]}${v === 'docs' ? '/docs' : ''}` : '#/';
    if (location.hash !== h) location.hash = h; else setRoute({ page: p, view: v });
  };
  const { shown, phase } = useTransition(route);
  // загрузчик — при каждом открытии или перезагрузке сайта, на любой странице; при переходах внутри сайта его нет
  const [splash, setSplash] = useState(true);
  const [revealed, setRevealed] = useState(!splash); // загрузчик ушёл — главная проигрывает свою анимацию заново, уже на виду

  const [query, setQuery] = useState('');
  const hits = useMemo(() => searchHits(query, lang, has), [query, lang]);
  const pick = (h: Hit) => { setQuery(''); go(h.page, h.view); };
  // одна строка на компонент: нажатие ведёт в редактор, кнопка справа — в документацию
  const groups = useMemo(() => {
    const m = new Map<Page, { page: Page; main: Hit; docs?: Hit }>();
    for (const h of hits) {
      const g = m.get(h.page);
      if (!g) m.set(h.page, { page: h.page, main: h, ...(h.view === 'docs' ? { docs: h } : {}) });
      else if (h.view === 'docs') g.docs = h; else { g.main = h; }
    }
    return [...m.values()];
  }, [hits]);
  // список закрывается кликом мимо него и мимо поиска, а также Esc; снова открывается, как только меняется запрос
  const [hitsOpen, setHitsOpen] = useState(true);
  const hitsRef = useRef<HTMLDivElement>(null);
  useEffect(() => { setHitsOpen(true); }, [query]);
  useEffect(() => {
    if (!query.trim()) return;
    const down = (e: PointerEvent) => {
      const el = e.target as Element;
      if (hitsRef.current?.contains(el)) return;
      // нажали в поле поиска — список возвращается; куда угодно ещё — закрывается
      setHitsOpen(!!el.closest?.('.ltb input'));
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setHitsOpen(false); };
    document.addEventListener('pointerdown', down, true); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', down, true); document.removeEventListener('keydown', key); };
  }, [query]);
  const search = {
    searchPlaceholder: t('Поиск компонентов'), searchValue: query, onSearchChange: setQuery,
    onSearch: () => { if (hits[0]) pick(hits[0]); }
  };
  const nextLang = () => setLang(l => LANGS[(LANGS.findIndex(x => x[0] === l) + 1) % LANGS.length][0]);
  const items: TabItem[] = [
    ...(extras.home ? [{ id: 'home', label: t('Главная'), icon: 'ms:home' }] : []),
    { id: 'components', label: t('Компоненты'), icon: 'ms:grid_view', badge: CATALOG.length },
    { id: 'changelog', label: t('Изменения'), icon: 'ms:history' }
  ];
  // меню показывает, куда идём, сразу — капля не ждёт конца перехода
  const navValue = isCmp(route.page) ? 'components' : route.page;

  let view: ReactNode;
  if (phase === 'load') view = <Skeleton route={shown} />;
  else {
    const { page, view: v } = shown;
    view = (
      <div key={rkey(shown)} className={`pz-view${phase === 'out' ? ' is-out' : ' is-in'}`}>
        {page === 'home' && extras.home?.({ lang, go, revealed })}
        {page === 'components' && <ComponentsPage lang={lang} go={go} />}
        {page === 'brand' && extras.brand?.({ lang, go, revealed })}
        {page === 'changelog' && <ChangelogPage lang={lang} source={CHANGES[lang]} install={<InstallCmd lang={lang} cmd={UPDATE} />} beta={IS_BETA ? <BetaInstall lang={lang} /> : undefined} check={extras.updateCheck === false ? extras.changelogTop?.(lang) : <UpdateCheck lang={lang} current={pkg.version} />} footer={<Footer lang={lang} />} official={extras.updateCheck === false} />}
        {isCmp(page) && (
          <div className={`cmp${wide ? ' is-wide' : ''}`}>
            <div className="cmp-bar">
              <div className="cmp-t">
                <button className="cmp-back" onClick={() => go('components')}><span className="material-symbols-rounded" aria-hidden="true">arrow_back</span>{t('Компоненты')}</button>
                <b>{CMP_TITLE[page]}</b>
              </div>
              <div className="cmp-r">
                {v === 'editor' && <ParzToggle className="cmp-wide" size="sm" checked={wide} onChange={setWideKeep} label={t('Широкий просмотр')} />}
                <Seg label={t('Раздел')} value={v} options={[['editor', t('Редактор')], ['docs', t('Документация')]]} onChange={nv => go(page, nv)} />
              </div>
            </div>
            {v === 'editor'
              ? (page === 'menu' ? <MenuEditor lang={lang} /> : page === 'animo' ? <LogoEditor /> : page === 'toggle' ? <ToggleEditor /> : page === 'check' ? <CheckboxEditor /> : page === 'button' ? <ButtonEditor /> : page === 'progress' ? <ProgressEditor /> : page === 'badge' ? <BadgeEditor /> : page === 'video' ? <VideoEditor /> : page === 'tabs' ? <TabsEditor /> : page === 'expander' ? <ExpanderEditor /> : page === 'days' ? <DaysEditor /> : page === 'avatar' ? <AvatarEditor /> : page === 'color' ? <ColorEditor /> : page === 'flow' ? <NumberFlowEditor /> : page === 'ruler' ? <RulerEditor /> : page === 'titletabs' ? <TitleTabsEditor /> : page === 'pager' ? <PagerEditor /> : page === 'select' ? <SelectEditor /> : page === 'input' ? <InputEditor /> : page === 'tooltip' ? <TooltipEditor /> : page === 'dialog' ? <DialogEditor /> : page === 'window' ? <WindowEditor /> : <SliderEditor key={page} kind={page as 'slider' | 'range'} />)
              : <main className="docs page"><Markdown key={lang + page} source={DOCS[page][lang]} /></main>}
          </div>
        )}
      </div>
    );
  }

  return (
    <LangCtx.Provider value={lang}>
      <div className={`site site--${shown.page}`}>
        <ParzMenu
          items={items} value={navValue} onChange={id => go(id as Page)} locale={lang}
          actions={[{ id: 'lang', ariaLabel: `${t('Язык')}: ${lang.toUpperCase()}`, icon: 'ms:translate', badge: lang.toUpperCase() }]}
          onAction={nextLang}
          desktop={{ breakpoint: 900, logo: <ParzBrand onClick={() => go(extras.home ? 'home' : 'components')} />, search: 'expand', searchWidth: 300, searchShortcut: '/', actionsAlign: 'end', ...search }}
          mobileSearch={search}
        />

        {query.trim() && hitsOpen && (
          <div className="pz-hits" ref={hitsRef} role="listbox" aria-label={t('Поиск компонентов')}>
            <div className="pz-hits-sc">
              {groups.length ? groups.map(g => (
                <div key={g.page} className="pz-hit" role="option" aria-selected="false">
                  <button className="pz-hit-main" onMouseDown={e => e.preventDefault()} onClick={() => pick(g.main)}>
                    <span className="pz-hit-ico material-symbols-rounded" aria-hidden="true">{g.main.icon}</span>
                    <span className="pz-hit-t"><b>{g.main.title}</b><small>{g.main.sub}</small></span>
                  </button>
                  {g.docs && <button className="pz-hit-doc" onMouseDown={e => e.preventDefault()} onClick={() => pick(g.docs!)} aria-label={`${g.main.title}: ${t('Документация')}`} title={t('Документация')}>
                    <span className="material-symbols-rounded" aria-hidden="true">description</span>
                  </button>}
                </div>
              )) : <p className="pz-hit-none">{t('Ничего не нашлось')}</p>}
            </div>
          </div>
        )}
        {view}
        {lang === 'hy' && <TranslationNote lang={lang} />}
      </div>
      {splash && <Splash onLeave={() => setRevealed(true)} onDone={() => setSplash(false)} />}
    </LangCtx.Provider>
  );
}

/* ---------- скелетоны: форма будущей страницы, пока она «загружается» ---------- */
function Skeleton({ route }: { route: Route }) {
  const b = (cls: string, k?: number) => <span key={k} className={`sk ${cls}`} />;
  const cmp = isCmp(route.page);
  return (
    <div className="pz-view pz-skel" aria-busy="true" aria-live="polite">
      {cmp && <div className="cmp-bar sk-bar">{b('sk-title')}{b('sk-seg')}</div>}
      {cmp && route.view === 'editor' && (
        <div className="sk-ed">
          <div className="sk-side">{[0, 1, 2, 3, 4, 5, 6].map(i => b(i % 3 === 0 ? 'sk-h' : 'sk-line', i))}</div>
          <div className="sk-stage">{b('sk-seg')}{b('sk-device')}</div>
        </div>
      )}
      {((cmp && route.view === 'docs') || route.page === 'changelog') && (
        <div className="sk-doc">{b('sk-h1')}{[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => b(i === 4 ? 'sk-block' : 'sk-line', i))}</div>
      )}
      {!cmp && route.page !== 'changelog' && (
        <div className="sk-grid-wrap">
          {route.page === 'home' && <div className="sk-hero">{b('sk-logo')}{b('sk-h1')}{b('sk-line sk-c')}</div>}
          {route.page !== 'home' && <div className="sk-head">{b('sk-h1')}{b('sk-line')}</div>}
          <div className={`sk-grid${route.page === 'brand' ? ' sk-grid--3' : ''}`}>
            {Array.from({ length: route.page === 'brand' ? 6 : 2 }, (_, i) => (
              <div key={i} className="sk-card">{b('sk-media')}<div className="sk-card-b">{b('sk-h')}{b('sk-line')}{b('sk-line sk-short')}</div></div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- каталог: из него собираются и главная, и страница Components ---------- */
type Cat = 'nav' | 'forms' | 'windows' | 'feedback' | 'media' | 'brand';
type Entry = { id: Cmp; title: string; cat: Cat; desc: string; tags: string[]; demo: (lang: Lang) => ReactNode };
/* кто поддерживает ParzProvider — у них на карточке метка, в каталоге фильтр */
export const PROVIDER = new Set<Cmp>(['days', 'avatar', 'color', 'flow', 'ruler', 'titletabs', 'pager', 'select', 'input', 'tooltip', 'dialog', 'window']);
/* категории каталога: у каждого компонента одна */
const CATS: [Cat, string][] = [['nav', 'Навигация'], ['forms', 'Формы'], ['windows', 'Окна'], ['feedback', 'Статус'], ['media', 'Медиа'], ['brand', 'Бренд']];
function MenuDemo({ lang }: { lang: Lang }) {
  const t = (k: string) => tr(lang, k);
  const [demo, setDemo] = useState('garage');
  const [panel, setPanel] = useState<string | null>(null);
  return (
    <ParzMenu position="static" locale={lang}
      items={[
        { id: 'garage', label: t('Гараж'), icon: 'ms:directions_car' },
        { id: 'parts', label: t('Запчасти'), icon: 'ms:settings', badge: 2 },
        { id: 'map', label: t('Карта'), icon: 'pin', badge: 'dot' }
      ]}
      value={panel ?? demo} onChange={id => { setPanel(null); setDemo(id); }}
      actions={[{ id: 'notif', ariaLabel: t('Уведомления'), icon: 'bell', badge: 'dot' }, { id: 'profile', ariaLabel: t('Профиль'), avatar: { text: 'A' } }]}
      activeAction={panel} onAction={id => setPanel(p => (p === id ? null : id))} />
  );
}
function ToggleDemo({ lang }: { lang: Lang }) {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  return (
    <div className="card-demo card-demo--toggle">
      <div className="tg-row">
        <ParzToggle size="lg" checked={a} onChange={setA} ariaLabel="Wi-Fi" />
        <ParzToggle size="lg" checked={b} onChange={setB} ariaLabel="Bluetooth" accent="#7aa7ff" />
      </div>
      <small>{tr(lang, 'Нажмите или потяните')}</small>
    </div>
  );
}
function CheckDemo({ lang }: { lang: Lang }) {
  const t = (k: string) => tr(lang, k);
  const [l, setL] = useState([true, false]);
  const all = l.every(Boolean), some = l.some(Boolean);
  return (
    <div className="card-demo card-demo--check">
      <div className="cb-col">
        <ParzCheckbox size="lg" checked={all} indeterminate={some && !all} onChange={v => setL([v, v])} label={t('Выбрать все')} />
        <div className="cb-sub">
          {l.map((v, i) => <ParzCheckbox key={i} checked={v} onChange={nv => setL(x => x.map((y, j) => (j === i ? nv : y)))} label={i ? t('Уведомления') : t('Фильтры')} />)}
        </div>
      </div>
    </div>
  );
}
function ButtonDemo({ lang }: { lang: Lang }) {
  const t = (k: string) => tr(lang, k);
  const [busy, setBusy] = useState(false);
  const tm = useRef(0);
  useEffect(() => () => window.clearTimeout(tm.current), []);
  const go = () => { setBusy(true); tm.current = window.setTimeout(() => setBusy(false), 1500); };
  return (
    <div className="card-demo card-demo--button">
      <div className="bt-row">
        <ParzButton loading={busy} onClick={go} iconEnd="ms:arrow_forward">{t('Отправить')}</ParzButton>
        <ParzButton variant="glass" icon="ms:favorite" iconOnly ariaLabel={t('В избранное')} />
      </div>
      <small>{t('Нажмите')}</small>
    </div>
  );
}
function ProgressDemo({ lang }: { lang: Lang }) {
  const [v, setV] = useState(35);
  useEffect(() => {
    const id = window.setInterval(() => setV(x => (x >= 100 ? 12 : Math.min(100, x + 9 + Math.round(Math.random() * 18)))), 1100);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="card-demo card-demo--progress">
      <div className="pg-card">
        <ParzProgress value={v} label={tr(lang, 'Загрузка файла')} />
        <div className="pg-card-rings"><ParzProgress variant="ring" value={v} accent="#7aa7ff" /><ParzProgress variant="ring" indeterminate ariaLabel={tr(lang, 'Подождите…')} /></div>
      </div>
    </div>
  );
}
function BadgeDemo({ lang }: { lang: Lang }) {
  const [n, setN] = useState(3);
  useEffect(() => {
    const id = window.setInterval(() => setN(x => (x >= 12 ? 0 : x + 1 + Math.round(Math.random() * 3))), 1300);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="card-demo card-demo--badge">
      <div className="bd-card">
        <ParzBadge count={n} ariaLabel={tr(lang, 'Уведомления')}><ParzButton variant="glass" icon="ms:notifications" iconOnly ariaLabel={tr(lang, 'Уведомления')} /></ParzBadge>
        <ParzBadge label={tr(lang, 'Новое')} />
        <ParzBadge label="Beta" variant="soft" color="#7aa7ff" />
        <ParzBadge dot pulse color="#38c172" ariaLabel={tr(lang, 'В сети')} />
      </div>
    </div>
  );
}
function VideoDemo() {
  const labels = useVideoLabels();
  const poster = usePoster();
  return <div className="card-demo card-demo--video"><div className="vd-card"><ParzVideo src={DEMO_CLIP} poster={poster} muted loop radius={14} showSkip={false} previews={false} labels={labels} /></div></div>;
}
function SliderDemo({ lang }: { lang: Lang }) {
  const [v, setV] = useState(64);
  return (
    <div className="card-demo card-demo--slider">
      <div className="sl-demo"><ParzSlider value={v} onChange={setV} size="lg" label={tr(lang, 'Громкость')} formatValue={x => `${x}%`} /></div>
      <small>{tr(lang, 'Потяните бегунок')}</small>
    </div>
  );
}
function RangeDemo({ lang }: { lang: Lang }) {
  const [v, setV] = useState([20, 70]);
  return (
    <div className="card-demo card-demo--range">
      <div className="sl-demo"><ParzRange value={v} onChange={setV} step={5} marks size="lg" accent="#7aa7ff" label={tr(lang, 'Цена')} formatValue={x => `${x * 100} ₽`} /></div>
      <small>{tr(lang, 'Потяните бегунок')}</small>
    </div>
  );
}
function TabsDemo({ lang }: { lang: Lang }) {
  const t = (k: string) => tr(lang, k);
  const [v, setV] = useState('week');
  return (
    <div className="card-demo card-demo--tabs">
      <ParzTabs size="lg" value={v} onChange={setV} ariaLabel={t('Период')} options={[{ value: 'day', label: t('День') }, { value: 'week', label: t('Неделя') }, { value: 'month', label: t('Месяц') }]} />
      <small>{t('Нажмите')}</small>
    </div>
  );
}
function ExpanderDemo({ lang }: { lang: Lang }) {
  const t = (k: string) => tr(lang, k);
  return (
    <div className="card-demo card-demo--expander">
      <div className="ex-card">
        <ParzExpander variant="card" title={t('Доставка')} defaultOpen>{t('Привезём завтра с 10 до 18.')}</ParzExpander>
        <ParzExpander variant="card" title={t('Оплата')}>{t('Картой или наличными при получении.')}</ParzExpander>
      </div>
    </div>
  );
}
const DEMO_TEAM = ['Ani Petrosyan', 'Mark Lee', 'Elena Sokolova', 'David Hakobyan', 'Sara Kim', 'Aram Grigoryan', 'Lina Park'];
function AvatarDemo({ lang }: { lang: Lang }) {
  const t = (k: string) => tr(lang, k);
  const [st, setSt] = useState<'online' | 'away' | 'busy'>('online');
  useEffect(() => { const id = window.setInterval(() => setSt(s => (s === 'online' ? 'away' : s === 'away' ? 'busy' : 'online')), 1800); return () => window.clearInterval(id); }, []);
  return (
    <div className="card-demo card-demo--avatar">
      <ParzAvatar name="Ani Petrosyan" size="lg" status={st} ring ringSpin />
      <ParzAvatarGroup max={4} ariaLabel={t('Команда')}>{DEMO_TEAM.map(n => <ParzAvatar key={n} name={n} />)}</ParzAvatarGroup>
      <small>{t('Наведите на группу')}</small>
    </div>
  );
}
const TT_DEMO = [{ label: 'Today', count: 3, icon: 'ms:star', color: '#e8b923', iconColor: '#2a2205' }, { label: 'Work', count: 2, icon: 'ms:work', color: '#4d9bff' }, { label: 'Ideas', count: 5, icon: 'ms:local_fire_department', color: '#f07a2a' }];
function TitleTabsDemo({ lang }: { lang: Lang }) {
  const [i, setI] = useState(0);
  return <div className="card-demo card-demo--tt"><ParzTitleTabs items={TT_DEMO} index={i} onIndexChange={setI} size="md" ariaLabel={tr(lang, 'Списки')} /><small>{tr(lang, 'Листайте заголовки')}</small></div>;
}
const PAGER_DEMO = [{ a: '#7a5cff', b: '#3b1d8f', icon: 'ms:swipe' }, { a: '#13c2c2', b: '#0a4f6b', icon: 'ms:speed' }, { a: '#f07a2a', b: '#8a2a12', icon: 'ms:waves' }, { a: '#d64fc8', b: '#5a1a6e', icon: 'ms:mouse' }];
function PagerDemo() {
  return (
    <div className="card-demo card-demo--pager">
      <ParzPager effect="scale" pageWidth={220} gap={12} dots loop autoplay={2500}>
        {PAGER_DEMO.map((c, k) => (
          <div key={c.a} className="pgr-card pgr-card--sm" style={{ background: `radial-gradient(120% 90% at 0% 0%, ${c.a}, ${c.b})`, boxShadow: `0 14px 28px -14px ${c.b}, 0 4px 10px -4px rgba(0,0,0,.35)` }}>
            <span className="pgr-card-ic"><Icon icon={c.icon} /></span>
            <span className="pgr-card-n">0{k + 1}</span>
          </div>
        ))}
      </ParzPager>
    </div>
  );
}
function FlowDemo() {
  const [n, setN] = useState(1280);
  useEffect(() => { const id = window.setInterval(() => setN(x => x + Math.round((Math.random() - 0.35) * 400)), 1600); return () => window.clearInterval(id); }, []);
  return <div className="card-demo card-demo--flow"><ParzNumberFlow value={n} /></div>;
}
function RulerDemo({ lang }: { lang: Lang }) {
  const [m, setM] = useState(430);
  return (
    <div className="card-demo card-demo--ruler">
      <ParzRuler value={m} onChange={setM} min={0} max={1430} step={10} formatValue={hhmm} ariaLabel={tr(lang, 'Время')} />
    </div>
  );
}
function ColorDemo({ lang }: { lang: Lang }) {
  const [c, setC] = useState('#7a5cff');
  return (
    <div className="card-demo card-demo--color">
      <ParzColorPicker value={c} onChange={setC} mode="popover" label={tr(lang, 'Цвет')} />
      <small>{tr(lang, 'Нажмите на цвет')}</small>
    </div>
  );
}
function DialogDemo({ lang }: { lang: Lang }) {
  const t = (k: string) => tr(lang, k);
  const [open, setOpen] = useState(false);
  return (
    <div className="card-demo card-demo--dialog">
      <ParzButton onClick={() => setOpen(true)}>{t('Открыть диалог')}</ParzButton>
      <ParzDialog open={open} onOpenChange={setOpen} title={t('Удалить файл?')} role="alertdialog" view={{ narrow: 'sheet', wide: 'window' }} width={400} closeLabel={t('Закрыть')}
        footer={({ close, view }) => <>
          <ParzButton variant="soft" accent="#e8e8ee" fullWidth={view === 'sheet'} onClick={close}>{t('Отмена')}</ParzButton>
          <ParzButton accent="#d92d43" textColor="#fff" fullWidth={view === 'sheet'} onClick={close}>{t('Удалить')}</ParzButton>
        </>}>{t('Вернуть его не получится.')}</ParzDialog>
    </div>
  );
}
function WindowDemo({ lang }: { lang: Lang }) {
  const t = (k: string) => tr(lang, k);
  const labels = useWindowLabels();
  const [open, setOpen] = useState(false);
  return (
    <div className="card-demo card-demo--window">
      <ParzButton onClick={() => setOpen(true)}>{t('Открыть окно')}</ParzButton>
      <ParzWindow open={open} onOpenChange={setOpen} title={t('Заметка к поездке')} labels={labels} dockable={false} narrowView="sheet" defaultState={{ width: 340, height: 220 }}>
        {t('Потяните окно за шапку или за край. Страница под ним продолжает работать.')}
      </ParzWindow>
    </div>
  );
}
function TooltipDemo({ lang }: { lang: Lang }) {
  const labels = useTooltipLabels();
  const t = (k: string) => tr(lang, k);
  return (
    <div className="card-demo card-demo--tooltip">
      <div className="tip-row">
        {([['Сохранить', 'ms:bookmark'], ['Поделиться с друзьями', 'ms:ios_share'], ['Нравится', 'ms:favorite']] as const).map(([k, icon]) => (
          <ParzTooltip key={k} content={t(k)} labels={labels} details={icon === 'ms:ios_share' ? shareDetails(t) : undefined}><ParzButton variant="glass" icon={icon} iconOnly ariaLabel={t(k)} /></ParzTooltip>
        ))}
      </div>
      <small>{t('Наведите или подержите')}</small>
    </div>
  );
}
function InputDemo({ lang }: { lang: Lang }) {
  const labels = useInputLabels();
  return (
    <div className="card-demo card-demo--input">
      <ParzInput label={tr(lang, 'Имя')} labelPosition="floating" icon="ms:person" clearable labels={labels} autoComplete="off" />
      <ParzInput label={tr(lang, 'Пароль')} labelPosition="floating" type="password" icon="ms:lock" labels={labels} autoComplete="new-password" />
    </div>
  );
}
function SelectDemo({ lang }: { lang: Lang }) {
  const [v, setV] = useState<string | null>(null);
  const labels = useSelectLabels();
  return (
    <div className="card-demo card-demo--select">
      <ParzSelect options={cityOptions(k => tr(lang, k))} value={v} onChange={x => setV(x)} placeholder={tr(lang, 'Выберите город')} searchable showPath labels={labels} />
      <small>{tr(lang, 'Нажмите')}</small>
    </div>
  );
}
function DaysDemo({ lang }: { lang: Lang }) {
  const t = (k: string) => tr(lang, k);
  return (
    <div className="card-demo card-demo--days">
      <ParzDays theme="dark" ariaLabel={t('Дата')} locale={lang === 'ru' ? 'ru-RU' : lang === 'hy' ? 'hy-AM' : 'en-US'} />
      <small>{t('Потяните')}</small>
    </div>
  );
}
export const CATALOG: Entry[] = [
  {
    id: 'menu', title: 'Parz Menu', cat: 'nav', tags: ['Navigation', 'Header', 'Search'],
    desc: 'Навигация, где подсветка перетекает каплей, кнопки пружинят, а на компьютере меню становится шапкой с поиском.',
    demo: lang => <div className="card-demo card-demo--menu"><MenuDemo lang={lang} /></div>
  },
  {
    id: 'animo', title: 'AnimoLogo', cat: 'brand', tags: ['Branding', 'Text', 'Motion'],
    desc: 'Живой логотип-надпись: буквы выплывают, ловят волну при наведении и загораются, если их удержать.',
    demo: lang => <div className="card-demo card-demo--logo"><AnimoLogo text="PARZ" size={46} /><small>{tr(lang, 'Наведите или зажмите')}</small></div>
  },
  {
    id: 'toggle', title: 'Parz Toggle', cat: 'forms', tags: ['Forms', 'Switch', 'Motion'],
    desc: 'Переключатель с жидким бегунком: он тянется, сплющивается и мягко перелетает. Можно нажать, потянуть или включить с клавиатуры.',
    demo: lang => <ToggleDemo lang={lang} />
  },
  {
    id: 'check', title: 'Parz Checkbox', cat: 'forms', tags: ['Forms', 'Checkbox', 'Motion'],
    desc: 'Флажок, в котором цвет растекается каплей, а галочка дорисовывается штрихом. Есть «частично выбрано» и состояние ошибки.',
    demo: lang => <CheckDemo lang={lang} />
  },
  {
    id: 'button', title: 'Parz Button', cat: 'forms', tags: ['Forms', 'Button', 'Motion'],
    desc: 'Кнопка, которая мягко поджимается при нажатии, а из точки касания растекается капля. Пять видов, иконки и плавная загрузка.',
    demo: lang => <ButtonDemo lang={lang} />
  },
  {
    id: 'progress', title: 'Parz Progress', cat: 'feedback', tags: ['Feedback', 'Loading', 'Motion'],
    desc: 'Прогресс, который перетекает к новому значению, а не прыгает: полоса или кольцо, режим «неизвестно сколько» и мягкая вспышка на 100%.',
    demo: lang => <ProgressDemo lang={lang} />
  },
  {
    id: 'badge', title: 'Parz Badge', cat: 'feedback', tags: ['Status', 'Counter', 'Motion'],
    desc: 'Метка или счётчик: появляется каплей, цифры перекатываются, а ширина перетекает. Можно поставить отдельно или в угол кнопки, есть точка с пульсом.',
    demo: lang => <BadgeDemo lang={lang} />
  },
  {
    id: 'video', title: 'Parz Video', cat: 'media', tags: ['Media', 'Player', 'Motion'],
    desc: 'Видеоплеер, где панель — жидкое стекло: полоса перемотки течёт плавно, значки перетекают друг в друга, а панель мягко прячется, пока вы смотрите.',
    demo: () => <VideoDemo />
  },
  {
    id: 'slider', title: 'Parz Slider', cat: 'forms', tags: ['Forms', 'Slider', 'Motion'],
    desc: 'Ползунок, у которого бегунок тянется по скорости движения, а заливка догоняет его с мягкой пружиной.',
    demo: lang => <SliderDemo lang={lang} />
  },
  {
    id: 'range', title: 'Parz Range', cat: 'forms', tags: ['Forms', 'Range', 'Filter'],
    desc: 'Ползунок промежутка: от 2 до 5 бегунков на одной дорожке — цена «от и до», часы работы и другие интервалы.',
    demo: lang => <RangeDemo lang={lang} />
  },
  {
    id: 'tabs', title: 'Parz Tabs', cat: 'nav', tags: ['Navigation', 'Segmented', 'Motion'],
    desc: 'Сегментированный переключатель: плашка выбора перетекает к новому пункту каплей — передний край уходит первым, хвост догоняет.',
    demo: lang => <TabsDemo lang={lang} />
  },
  {
    id: 'expander', title: 'Parz Expander', cat: 'nav', tags: ['Layout', 'Accordion', 'Motion'],
    desc: 'Секция, которая плавно раскрывается: высота мягко растекается, содержимое проявляется, стрелка поворачивается с лёгкой пружиной.',
    demo: lang => <ExpanderDemo lang={lang} />
  },
  {
    id: 'days', title: 'Parz Days', cat: 'forms', tags: ['Forms', 'Date', 'Motion'],
    desc: 'Лента дней под неподвижной карточкой: дни едут под ней, как колесо, по инерции, и пружинят на выбранную дату.',
    demo: lang => <DaysDemo lang={lang} />
  },
  {
    id: 'avatar', title: 'Parz Avatar', cat: 'media', tags: ['Profile', 'Group', 'Motion'],
    desc: 'Аватар с фото, инициалами или значком: фото проявляется мягко, статус появляется с пружиной, есть кольцо «историй». Группа стопкой раздвигается при наведении.',
    demo: lang => <AvatarDemo lang={lang} />
  },
  {
    id: 'color', title: 'Parz Color Picker', cat: 'forms', tags: ['Forms', 'Color', 'Motion'],
    desc: 'Выбор цвета с жидким бегунком: на скорости он вытягивается, а при нажатии перелетает пружиной. Оттенок, прозрачность, HEX / RGB / HSL, образцы и пипетка — на странице или во всплывающем окне.',
    demo: lang => <ColorDemo lang={lang} />
  },
  {
    id: 'flow', title: 'Parz Number Flow', cat: 'feedback', tags: ['Numbers', 'Counter', 'Motion'],
    desc: 'Число, где каждая цифра меняется отдельно: старая уезжает с размытием, новая въезжает на пружине. Для счётчиков, цен и часов.',
    demo: () => <FlowDemo />
  },
  {
    id: 'ruler', title: 'Parz Ruler', cat: 'forms', tags: ['Forms', 'Scale', 'Motion'],
    desc: 'Шкала с засечками под неподвижным указателем: тянется пальцем, едет по инерции и пружинит на засечку, а число над ней перелистывается.',
    demo: lang => <RulerDemo lang={lang} />
  },
  {
    id: 'titletabs', title: 'Parz Title Tabs', cat: 'nav', tags: ['Navigation', 'Header', 'Motion'],
    desc: 'Крупные заголовки-вкладки: листаются пальцем, цвет и значок перетекают, а если потянуть за первый — выезжает «Добавить». Вместе с Parz Pager едут за свайпом страниц.',
    demo: lang => <TitleTabsDemo lang={lang} />
  },
  {
    id: 'pager', title: 'Parz Pager', cat: 'media', tags: ['Carousel', 'Swipe', 'Motion'],
    desc: 'Страницы, которые листаются свайпом: едут ровно за пальцем, после броска встают на место пружиной, за краем тянутся с сопротивлением.',
    demo: () => <PagerDemo />
  },
  {
    id: 'select', title: 'Parz Select', cat: 'forms', tags: ['Forms', 'Dropdown', 'Motion'],
    desc: 'Выбор из списка с поиском и вложенными списками. Окно вырастает из поля и всегда целиком на экране, а на телефоне список выезжает снизу.',
    demo: lang => <SelectDemo lang={lang} />
  },
  {
    id: 'input', title: 'Parz Input', cat: 'forms', tags: ['Forms', 'Text', 'Motion'],
    desc: 'Поле ввода, где подпись перетекает наверх, очищенный текст тает волной, а ошибка плавно сменяет подсказку. Есть показ пароля, счётчик и поле на много строк.',
    demo: lang => <InputDemo lang={lang} />
  },
  {
    id: 'tooltip', title: 'Parz Tooltip', cat: 'feedback', tags: ['Hint', 'Hover', 'Motion'],
    desc: 'Подсказка, которая перетекает к соседней кнопке, меняя размер на ходу. У дальней появляется заново пружиной, на телефоне открывается долгим нажатием. По нажатию может вырасти в карточку с копированием и ссылкой.',
    demo: lang => <TooltipDemo lang={lang} />
  },
  {
    id: 'dialog', title: 'Parz Dialog', cat: 'windows', tags: ['Modal', 'Sheet', 'Motion'],
    desc: 'Окно для вопроса или формы: вырастает пружиной из места нажатия или выезжает панелью снизу. Есть замены alert, confirm и prompt.',
    demo: lang => <DialogDemo lang={lang} />
  },
  {
    id: 'window', title: 'Parz Window', cat: 'windows', tags: ['Drag', 'Resize', 'Dock'],
    desc: 'Рабочие окна, одно или несколько: их можно перетаскивать, растягивать, закреплять на странице и открывать на весь экран.',
    demo: lang => <WindowDemo lang={lang} />
  }
];
export function ComponentCard({ e, lang, go, i, reveal }: { e: Entry; lang: Lang; go: Go; i: number; reveal?: boolean }) {
  const t = (k: string) => tr(lang, k);
  return (
    <article className={`card-c${reveal ? ' rv' : ''}`} style={{ '--i': i } as React.CSSProperties}>
      {e.demo(lang)}
      <div className="card-b">
        {PROVIDER.has(e.id) && <span className="card-prov" title={t('Поддерживает ParzProvider: общий пресет движения calm / bouncy / snappy')}>
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 9c1.5 0 1.5-4 3-4s1.5 4 3 4 1.5-4 3-4 1.5 4 3 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          <span>ParzProvider</span>
        </span>}
        <div className="card-tags">{e.tags.map(x => <span key={x}>{x}</span>)}</div>
        <h2>{e.title}</h2>
        <p>{t(e.desc)}</p>
        <div className="card-a"><ParzButton size="sm" accent="#6ee7a0" textColor="#04130a" onClick={() => go(e.id)}>{t('Открыть редактор')}</ParzButton><ParzButton size="sm" variant="outline" accent="#e8e8ee" onClick={() => go(e.id, 'docs')}>{t('Документация')}</ParzButton></div>
      </div>
    </article>
  );
}

export const VERSION = pkg.version;
const CHANGES: Record<Lang, string> = { en: changesEn, ru: changesRu, hy: changesHy };
/* ---------- плашка: армянский перевод сделан ИИ, возможны неточности. Сворачивается в кружок, но не исчезает ---------- */
const NOTE_KEY = 'pz-hy-note';
function TranslationNote({ lang }: { lang: Lang }) {
  const t = (k: string) => tr(lang, k);
  const [open, setOpen] = useState(() => { try { return localStorage.getItem(NOTE_KEY) !== 'min'; } catch { return true; } });
  const toggle = (v: boolean) => { setOpen(v); try { localStorage.setItem(NOTE_KEY, v ? 'open' : 'min'); } catch { /* нет хранилища */ } };
  return (
    <aside className={`pz-note${open ? ' is-open' : ''}`} role="note" aria-label={t('О переводе')}>
      <button className="pz-note-dot" onClick={() => toggle(true)} aria-label={t('О переводе')} aria-expanded={open} tabIndex={open ? -1 : 0}>
        <span className="material-symbols-rounded" aria-hidden="true">translate</span>
      </button>
      <div className="pz-note-body" aria-hidden={!open}>
        <span className="pz-note-ic" aria-hidden="true"><span className="material-symbols-rounded">translate</span></span>
        <div>
          <b>{t('О переводе')}</b>
          <p>{t('Армянская версия документации может содержать ошибки перевода — некоторые термины не имеют точного перевода.')}</p>
          <p className="pz-note-ai"><span className="material-symbols-rounded" aria-hidden="true">auto_awesome</span>{t('Перевод сгенерирован с помощью CarPark AI NEO')}</p>
        </div>
        <button className="pz-note-x" onClick={() => toggle(false)} aria-label={t('Свернуть')} tabIndex={open ? 0 : -1}>
          <span className="material-symbols-rounded" aria-hidden="true">close</span>
        </button>
      </div>
    </aside>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  return (
    <footer className="pz-foot">
      <span><b>Parz UI</b> © 2026 CarPark Team &amp; Dev.CarPark</span>
      <span className="pz-foot-r">
        <a href="#/changelog">{tr(lang, 'Что нового')}</a>
        <span className="pz-foot-c"><ParzCredit prefix={tr(lang, 'Компоненты от')} /> <a href="#/changelog">v{pkg.version}</a></span>
      </span>
    </footer>
  );
}

const INSTALL = 'npm install @carparkteam/parz-ui';
const UPDATE = 'npm update @carparkteam/parz-ui';
const BETA_CMD = 'npm install @carparkteam/parz-ui@next';
/** Сейчас пробная версия (1.3.0-beta.0 и т. п.) — показываем, как её поставить. */
export const IS_BETA = pkg.version.includes('-');

/** Блок «Попробовать бету»: команда с меткой next и подсказка, что обычная установка даёт стабильную версию. */
export function BetaInstall({ lang }: { lang: Lang }) {
  const t = (k: string, v?: Record<string, string | number>) => tr(lang, k, v);
  return (
    <div className="pz-beta">
      <div className="pz-beta-h"><span className="pz-beta-tag">Beta</span><b>{t('Попробуйте {v} уже сейчас', { v: pkg.version })}</b></div>
      <InstallCmd lang={lang} cmd={BETA_CMD} />
      <p>{t('Обычная установка по-прежнему ставит стабильную версию. Вернуться на неё:')} <code>npm install @carparkteam/parz-ui@latest</code></p>
    </div>
  );
}

/** Команда установки с переключателем «Стабильная / Бета» (пока есть пробная версия). */
export function InstallSwitch({ lang, onChannel }: { lang: Lang; onChannel?: (ch: 'stable' | 'beta') => void }) {
  const [ch, setChState] = useState<'stable' | 'beta'>('stable');
  const setCh = (v: 'stable' | 'beta') => { setChState(v); onChannel?.(v); };
  if (!IS_BETA) return <InstallCmd lang={lang} />;
  return (
    <div className="pz-inst">
      <ParzTabs size="sm" value={ch} onChange={setCh} ariaLabel={tr(lang, 'Версия для установки')}
        options={[{ value: 'stable', label: tr(lang, 'Стабильная') }, { value: 'beta', label: `Beta ${pkg.version.split('-')[0]}` }]} />
      <InstallCmd lang={lang} cmd={ch === 'beta' ? BETA_CMD : INSTALL} />
      {/* пояснение раскрывается и сворачивается плавно */}
      <div className={`pz-inst-note-w${ch === 'beta' ? ' is-on' : ''}`} aria-hidden={ch !== 'beta'}>
        <p className="pz-inst-note">{tr(lang, 'Пробная версия с пятью новыми компонентами: Window, Dialog, Tooltip, Input и Select. Обычная установка по-прежнему ставит стабильную.')}</p>
      </div>
    </div>
  );
}
export function InstallCmd({ lang, cmd = INSTALL }: { lang: Lang; cmd?: string }) {
  const [copied, setCopied] = useState(false);
  const t = useRef(0);
  const copy = async () => {
    // сначала мгновенное копирование прямо в момент клика, если не вышло — через Clipboard API
    const ta = document.createElement('textarea');
    ta.value = cmd; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* нет поддержки */ }
    ta.remove();
    if (!ok) { try { await navigator.clipboard.writeText(cmd); } catch { return; /* буфер недоступен */ } }
    setCopied(true); window.clearTimeout(t.current); t.current = window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="hero-cmd">
      {/* команда перетекает кусками при смене версии; рамка плавно меняет ширину */}
      <code><span aria-hidden="true">$</span> <ParzNumberFlow value={cmd} tabular={false} blur={4} words="chunks" /></code>
      <button onClick={copy} className={copied ? 'is-done' : ''} aria-label={tr(lang, 'Скопировать')}>
        <span className="material-symbols-rounded" aria-hidden="true">{copied ? 'check' : 'content_copy'}</span>
        <span className="hero-cmd-l">{copied ? tr(lang, 'Скопировано') : tr(lang, 'Скопировать')}</span>
      </button>
    </div>
  );
}

function ComponentsPage({ lang, go }: { lang: Lang; go: Go }) {
  const t = (k: string, v?: Record<string, string | number>) => tr(lang, k, v);
  const [cat, setCat] = useState<'all' | Cat>('all');
  // каталог записан по порядку выхода: «Новые» — с конца
  const [sort, setSort] = useState<'new' | 'old'>('new');
  const [prov, setProv] = useState(false);
  const cats = CATS.filter(([c]) => CATALOG.some(e => e.cat === c));
  const base = prov ? CATALOG.filter(e => PROVIDER.has(e.id)) : CATALOG;
  const byCat = cat === 'all' ? base : base.filter(e => e.cat === cat);
  const list = sort === 'new' ? [...byCat].reverse() : byCat;
  return (
    <main className="page comps">
      <section className="brand-h brand-h--wide">
        <h1>{t('Компоненты')}</h1>
        <p>{t('Все компоненты Parz UI. Потрогайте живое превью, откройте редактор, настройте под себя и скопируйте код.')}</p>
        <div className="comps-bar">
          <span className="comps-n">{t('{n} компонента', { n: list.length })}</span>
          <Seg label={t('Категория')} value={cat} onChange={setCat} options={[['all', t('Все'), base.length] as const, ...cats.map(([c, l]) => [c, t(l), base.filter(e => e.cat === c).length] as const)]
            .map(([c, l, n]) => [c, <span className="seg-n" key={c}>{l}<ParzBadge count={n} size="sm" variant={c === cat ? 'solid' : 'soft'} color={c === cat ? '#111114' : '#9a9aa6'} ariaLabel={String(n)} /></span>] as ['all' | Cat, ReactNode])} />
          <div className="comps-sort">
            <ParzToggle checked={prov} onChange={setProv} label="ParzProvider" size="sm" />
            <ParzTabs size="sm" ariaLabel={t('Сортировка')} value={sort} onChange={setSort} options={[{ value: 'new', label: t('Новые') }, { value: 'old', label: t('Старые') }]} />
          </div>
        </div>
      </section>
      <section key={`${cat}-${sort}-${prov}`} className="cards cards--grid cards--all" aria-label={t('Компоненты')}>
        {list.map((e, i) => <ComponentCard key={e.id} e={e} lang={lang} go={go} i={i} />)}
        {cat === 'all' && !prov && <article className="card-soon" style={{ '--i': list.length } as React.CSSProperties}>
          <span className="material-symbols-rounded" aria-hidden="true">auto_awesome</span>
          <b>{t('Скоро новые компоненты')}</b>
          <p>{t('Мы собираем следующие детали интерфейса — они появятся здесь.')}</p>
        </article>}
      </section>
      <Footer lang={lang} />
    </main>
  );
}
