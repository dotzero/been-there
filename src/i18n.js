import isoCountries from 'i18n-iso-countries';
import enCountries from 'i18n-iso-countries/langs/en.json';
import ruCountries from 'i18n-iso-countries/langs/ru.json';

isoCountries.registerLocale(enCountries);
isoCountries.registerLocale(ruCountries);

export function getPageTitle(count) {
  if (count === 0) return 'Been There — Map the Countries You’ve Visited';

  return `Been to ${count} ${count === 1 ? 'Country' : 'Countries'} and Counting`;
}

export const MESSAGES = {
  en: {
    countriesButton: 'Countries',
    mapActions: 'Map actions',
    copyLink: 'Copy link',
    copied: 'Link copied',
    copyFailed: 'Copy failed',
    exportPng: 'Export PNG',
    preparing: 'Preparing...',
    exported: 'Exported',
    exportFailed: 'Export failed',
    mapLoading: 'Loading map...',
    mapError: 'Mapbox map failed to load',
    mapboxTokenMissing: 'Add MAPBOX_TOKEN to .env to use Mapbox',
    webglUnavailable: 'WebGL is unavailable, Mapbox cannot be used',
    mapStageLabel: 'Been There world map',
    mapLabel: 'World map',
    modalTitle: 'Visited countries',
    modalSummary: (selected, total) => `${selected} of ${total} selected`,
    close: 'Close',
    searchPlaceholder: 'Search country or ISO code',
    noCountriesFound: 'No countries found',
    clear: 'Clear all',
    selectAll: 'Select all countries',
    languageLabel: 'Switch language',
    styleToggleLabel: 'Switch day/night mode',
    globeToggleLabel: 'Switch to globe view',
    flatToggleLabel: 'Switch to flat map',
    collapseToolbar: 'Hide toolbar',
    expandToolbar: 'Show toolbar',
  },
  ru: {
    countriesButton: 'Страны',
    mapActions: 'Действия с картой',
    copyLink: 'Скопировать ссылку',
    copied: 'Ссылка скопирована',
    copyFailed: 'Не удалось скопировать',
    exportPng: 'Экспорт PNG',
    preparing: 'Готовлю...',
    exported: 'Экспортировано',
    exportFailed: 'Не удалось экспортировать',
    mapLoading: 'Загружаю карту...',
    mapError: 'Не удалось загрузить карту Mapbox',
    mapboxTokenMissing: 'Добавьте MAPBOX_TOKEN в .env, чтобы использовать Mapbox',
    webglUnavailable: 'WebGL недоступен, Mapbox нельзя использовать',
    mapStageLabel: 'Карта мира с посещенными странами',
    mapLabel: 'Карта мира',
    modalTitle: 'Посещенные страны',
    modalSummary: (selected, total) => `Выбрано ${selected} из ${total}`,
    close: 'Закрыть',
    searchPlaceholder: 'Поиск страны или ISO-кода',
    noCountriesFound: 'Страны не найдены',
    clear: 'Очистить все',
    selectAll: 'Выбрать все страны',
    languageLabel: 'Сменить язык',
    styleToggleLabel: 'Сменить режим день/ночь',
    globeToggleLabel: 'Переключить на глобус',
    flatToggleLabel: 'Переключить на плоскую карту',
    collapseToolbar: 'Скрыть панель',
    expandToolbar: 'Показать панель',
  },
};

export function getCountryName(country, language) {
  return isoCountries.getName(country.code, language) ?? country.name;
}
