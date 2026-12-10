import {
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALES,
  type Locale,
  type LocaleMeta,
  type UiStrings,
} from '@/lib/i18n/types';
import { UI_STRINGS } from '@/lib/i18n/ui';
import {
  CHARACTER_LOCALIZED,
  CONSTELLATION_NAMES,
  FLOWER_NAMES,
  PERIOD_LABELS,
  SEASON_LABELS,
  WEATHER_LABELS,
  getLocalizedLandmark,
} from '@/lib/i18n/entities';
import {
  getOfficialLinkLabelLocalized,
  getPhotoCaptionLocalized,
} from '@/lib/i18n/media';
import type { DayPeriodId } from '@/lib/timeOfDay';
import type { SeasonId } from '@/lib/constellations';
import type { WeatherCondition } from '@/lib/weather';
import type { FlowerSpeciesId } from '@/lib/flowers';
import type { GreetCharacterId } from '@/lib/greetSchedule';

export {
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALES,
  getLocalizedLandmark,
  getOfficialLinkLabelLocalized,
  getPhotoCaptionLocalized,
  type Locale,
  type LocaleMeta,
  type UiStrings,
};

const VALID_LOCALE_SET = new Set<string>(SUPPORTED_LOCALES.map((l) => l.id));

export function isSupportedLocale(value: unknown): value is Locale {
  return typeof value === 'string' && VALID_LOCALE_SET.has(value);
}

export function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'zh-TW';
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isSupportedLocale(saved)) return saved;
  } catch {
    // ignore storage errors
  }

  const navLang = (navigator.language || '').toLowerCase();
  if (navLang.startsWith('ja')) return 'ja';
  if (navLang.startsWith('ko')) return 'ko';
  if (navLang.startsWith('es')) return 'es';
  if (navLang.startsWith('de')) return 'de';
  if (navLang.startsWith('en')) return 'en';
  if (navLang.startsWith('zh')) return 'zh-TW';
  return 'zh-TW';
}

export function getLocaleMeta(locale: Locale): LocaleMeta {
  return (
    SUPPORTED_LOCALES.find((l) => l.id === locale) ?? SUPPORTED_LOCALES[0]
  );
}

export function getUi(locale: Locale): UiStrings {
  return UI_STRINGS[locale] ?? UI_STRINGS['zh-TW'];
}

export function getPeriodLabelLocalized(
  locale: Locale,
  period: DayPeriodId
): string {
  return PERIOD_LABELS[locale]?.[period] ?? PERIOD_LABELS['zh-TW'][period];
}

export function getSeasonLocalized(
  locale: Locale,
  season: SeasonId
): { name: string; months: string } {
  return SEASON_LABELS[locale]?.[season] ?? SEASON_LABELS['zh-TW'][season];
}

export function getWeatherLocalized(
  locale: Locale,
  condition: WeatherCondition
): { label: string; desc: string } {
  return (
    WEATHER_LABELS[locale]?.[condition] ?? WEATHER_LABELS['zh-TW'][condition]
  );
}

export function getFlowerNameLocalized(
  locale: Locale,
  id: FlowerSpeciesId
): string {
  return FLOWER_NAMES[locale]?.[id] ?? FLOWER_NAMES['zh-TW'][id];
}

export function getConstellationNameLocalized(
  locale: Locale,
  id: string,
  fallback = id
): string {
  return (
    CONSTELLATION_NAMES[locale]?.[id] ??
    CONSTELLATION_NAMES['zh-TW'][id] ??
    fallback
  );
}

export function getCharacterLocalized(
  locale: Locale,
  id: string,
  fallbackName = ''
): { name: string; greeting: string } {
  const charId = id as GreetCharacterId;
  return (
    CHARACTER_LOCALIZED[locale]?.[charId] ??
    CHARACTER_LOCALIZED['zh-TW'][charId] ?? {
      name: fallbackName || id,
      greeting: '',
    }
  );
}
