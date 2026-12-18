import React from 'react';
import Download from 'lucide-react/dist/esm/icons/download';
import ChevronDown from 'lucide-react/dist/esm/icons/chevron-down';
import ChevronUp from 'lucide-react/dist/esm/icons/chevron-up';
import Earth from 'lucide-react/dist/esm/icons/earth';
import Languages from 'lucide-react/dist/esm/icons/languages';
import ListChecks from 'lucide-react/dist/esm/icons/list-checks';
import LinkIcon from 'lucide-react/dist/esm/icons/link';
import MapIcon from 'lucide-react/dist/esm/icons/map';
import Moon from 'lucide-react/dist/esm/icons/moon';
import Search from 'lucide-react/dist/esm/icons/search';
import Sun from 'lucide-react/dist/esm/icons/sun';
import X from 'lucide-react/dist/esm/icons/x';
import { COUNTRIES } from './countries.js';
import { MESSAGES, getCountryName, getPageTitle } from './i18n.js';
import { exportMapPng } from './mapExport.js';
import {
  addMapboxAttribution,
  addVisitedLayers,
  applyMapLabelTheme,
  applyMapProjection,
  canUseMapbox,
  createMapboxMap,
  getMapboxStyleUrl,
  getMapboxUnavailableReason,
  syncMapZoomToViewport,
  updateVisitedLayers,
} from './mapboxMap.js';
import { parseStateFromUrl, writeStateToUrl } from './urlState.js';

export function App() {
  const [initialUrlState] = React.useState(parseStateFromUrl);
  const [visited, setVisited] = React.useState(initialUrlState.visited);
  const [language, setLanguage] = React.useState(initialUrlState.language);
  const [languageExplicit, setLanguageExplicit] = React.useState(initialUrlState.languageExplicit);
  const [mapStyle, setMapStyle] = React.useState(initialUrlState.mapStyle);
  const [mapStyleExplicit, setMapStyleExplicit] = React.useState(initialUrlState.mapStyleExplicit);
  const [mapProjection, setMapProjection] = React.useState(initialUrlState.mapProjection);
  const [mapProjectionExplicit, setMapProjectionExplicit] = React.useState(initialUrlState.mapProjectionExplicit);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [isToolbarCollapsed, setIsToolbarCollapsed] = React.useState(true);
  const [copyStatus, setCopyStatus] = React.useState('');
  const [exportStatus, setExportStatus] = React.useState('');
  const [mapError, setMapError] = React.useState(getMapboxUnavailableReason);
  const [mapLoading, setMapLoading] = React.useState(canUseMapbox);
  const mapboxRef = React.useRef(null);
  const mapboxContainerRef = React.useRef(null);
  const activeMapStyleRef = React.useRef(null);
  const mapStyleRef = React.useRef(mapStyle);
  const mapProjectionRef = React.useRef(mapProjection);
  const visitedRef = React.useRef(visited);
  const modalRef = React.useRef(null);
  const modalReturnFocusRef = React.useRef(null);

  React.useEffect(() => {
    if (!isModalOpen) {
      return undefined;
    }

    modalRef.current?.focus();
    return () => modalReturnFocusRef.current?.focus();
  }, [isModalOpen]);

  React.useEffect(() => {
    writeStateToUrl(
      visited,
      language,
      languageExplicit,
      mapStyle,
      mapStyleExplicit,
      mapProjection,
      mapProjectionExplicit,
    );
  }, [language, languageExplicit, mapProjection, mapProjectionExplicit, mapStyle, mapStyleExplicit, visited]);

  React.useEffect(() => {
    if (!copyStatus && !exportStatus) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setCopyStatus('');
      setExportStatus('');
    }, 3000);

    return () => window.clearTimeout(timeoutId);
  }, [copyStatus, exportStatus]);

  React.useEffect(() => {
    document.title = getPageTitle(visited.size);
  }, [visited.size]);

  React.useEffect(() => {
    visitedRef.current = visited;
  }, [visited]);

  React.useEffect(() => {
    mapStyleRef.current = mapStyle;
  }, [mapStyle]);

  React.useEffect(() => {
    mapProjectionRef.current = mapProjection;
  }, [mapProjection]);

  React.useEffect(() => {
    if (!canUseMapbox() || !mapboxContainerRef.current) {
      return undefined;
    }

    setMapError('');
    setMapLoading(true);

    const map = createMapboxMap(
      mapboxContainerRef.current,
      mapStyleRef.current,
      mapProjectionRef.current,
    );

    mapboxRef.current = map;
    activeMapStyleRef.current = mapStyleRef.current;
    addMapboxAttribution(map);

    const syncViewport = () => {
      map.resize();
      syncMapZoomToViewport(map, mapboxContainerRef.current);
    };
    const resizeObserver = new ResizeObserver(syncViewport);

    resizeObserver.observe(mapboxContainerRef.current);
    window.visualViewport?.addEventListener('resize', syncViewport);

    const onLoad = () => {
      syncMapZoomToViewport(map, mapboxContainerRef.current);
      applyMapProjection(map, mapProjectionRef.current);
      applyMapLabelTheme(map, mapStyleRef.current);
      addVisitedLayers(map, visitedRef.current);
      map.once('idle', () => setMapLoading(false));
    };
    const onError = () => {
      setMapLoading(false);
      setMapError('mapError');
    };

    map.on('load', onLoad);
    map.on('error', onError);

    return () => {
      resizeObserver.disconnect();
      window.visualViewport?.removeEventListener('resize', syncViewport);
      mapboxRef.current = null;
      activeMapStyleRef.current = null;
      map.remove();
    };
  }, []);

  React.useEffect(() => {
    const map = mapboxRef.current;

    if (!map || activeMapStyleRef.current === mapStyle) {
      return;
    }

    activeMapStyleRef.current = mapStyle;
    setMapLoading(true);
    map.setStyle(getMapboxStyleUrl(mapStyle));
    map.once('style.load', () => {
      applyMapProjection(map, mapProjectionRef.current);
      applyMapLabelTheme(map, mapStyle);
      addVisitedLayers(map, visitedRef.current);
      updateVisitedLayers(map, visitedRef.current);
      map.once('idle', () => setMapLoading(false));
    });
  }, [mapStyle]);

  React.useEffect(() => {
    const map = mapboxRef.current;

    if (!map || !map.loaded()) {
      return;
    }

    applyMapProjection(map, mapProjection);
  }, [mapProjection]);

  React.useEffect(() => {
    const map = mapboxRef.current;

    if (!map) {
      return;
    }

    updateVisitedLayers(map, visited);
  }, [visited]);

  React.useEffect(() => {
    const onPopState = () => {
      const nextState = parseStateFromUrl();
      setVisited(nextState.visited);
      setLanguage(nextState.language);
      setLanguageExplicit(nextState.languageExplicit);
      setMapStyle(nextState.mapStyle);
      setMapStyleExplicit(nextState.mapStyleExplicit);
      setMapProjection(nextState.mapProjection);
      setMapProjectionExplicit(nextState.mapProjectionExplicit);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const messages = MESSAGES[language];
  const normalizedQuery = query.trim().toLowerCase();
  const localizedCountries = React.useMemo(() => {
    return COUNTRIES
      .map((country) => ({
        ...country,
        displayName: getCountryName(country, language),
      }))
      .sort((a, b) => a.displayName.localeCompare(b.displayName, language));
  }, [language]);

  const filteredCountries = React.useMemo(() => {
    if (!normalizedQuery) {
      return localizedCountries;
    }

    return localizedCountries.filter((country) => {
      return (
        country.displayName.toLowerCase().includes(normalizedQuery) ||
        country.name.toLowerCase().includes(normalizedQuery) ||
        country.code.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [localizedCountries, normalizedQuery]);

  const toggleCountry = (code) => {
    setVisited((current) => {
      const next = new Set(current);

      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }

      return next;
    });
  };

  const openCountries = () => {
    modalReturnFocusRef.current = document.activeElement;
    setQuery('');
    setIsModalOpen(true);
  };

  const handleModalKeyDown = (event) => {
    if (event.key === 'Escape') {
      setIsModalOpen(false);
      return;
    }

    if (event.key !== 'Tab') {
      return;
    }

    const focusable = modalRef.current?.querySelectorAll('button:not([disabled]), input:not([disabled])');
    if (!focusable?.length) {
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === modalRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const toggleAllCountries = () => {
    setVisited((current) => {
      if (current.size === COUNTRIES.length) {
        return new Set();
      }

      return new Set(COUNTRIES.map((country) => country.code));
    });
  };

  const copyShareLink = async () => {
    setCopyStatus('');
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyStatus(messages.copied);
    } catch {
      setCopyStatus(messages.copyFailed);
    }
  };

  const toggleLanguage = () => {
    setLanguage((current) => (current === 'en' ? 'ru' : 'en'));
    setLanguageExplicit(true);
  };

  const toggleMapStyle = () => {
    setMapStyle((current) => (current === 'standard' ? 'dark' : 'standard'));
    setMapStyleExplicit(true);
  };

  const toggleMapProjection = () => {
    setMapProjection((current) => (current === 'globe' ? 'flat' : 'globe'));
    setMapProjectionExplicit(true);
  };

  const exportPng = async () => {
    if (!mapboxRef.current) {
      return;
    }

    setExportStatus(messages.preparing);

    try {
      await exportMapPng(mapboxRef.current);
      setExportStatus(messages.exported);
    } catch {
      setExportStatus(messages.exportFailed);
    }
  };

  const projectionToggleLabel = mapProjection === 'globe'
    ? messages.flatToggleLabel
    : messages.globeToggleLabel;
  const shouldRenderMapbox = canUseMapbox();

  return (
    <main className={`app-shell${mapStyle === 'dark' ? ' app-shell--dark' : ''}`}>
      <section className="map-stage" aria-label={messages.mapStageLabel}>
        {shouldRenderMapbox && (
          <div ref={mapboxContainerRef} className="mapbox-map" role="img" aria-label={messages.mapLabel} />
        )}

        {mapLoading && !mapError && (
          <div className="map-loading" role="status" aria-live="polite">
            <span className="map-loading__spinner" aria-hidden="true" />
            <span>{messages.mapLoading}</span>
          </div>
        )}
        {mapError && <div className="map-error" role="alert">{messages[mapError]}</div>}
      </section>

      <img className="app-logo" src="/logo.png" alt="Been There" />

      <div className="toolbar" role="toolbar" aria-label={messages.mapActions}>
        <button
          type="button"
          className="toolbar-primary"
          onClick={openCountries}
          aria-label={`${messages.countriesButton}: ${visited.size}`}
          title={messages.countriesButton}
        >
          <ListChecks aria-hidden="true" />
          <span>{messages.countriesButton}</span>
          <span className="toolbar-count" aria-hidden="true">{visited.size}</span>
        </button>
        <button
          type="button"
          className="toolbar-toggle"
          onClick={() => setIsToolbarCollapsed((current) => !current)}
          aria-label={isToolbarCollapsed ? messages.expandToolbar : messages.collapseToolbar}
          aria-expanded={!isToolbarCollapsed}
          aria-controls="map-actions"
          title={isToolbarCollapsed ? messages.expandToolbar : messages.collapseToolbar}
        >
          {isToolbarCollapsed ? <ChevronDown aria-hidden="true" /> : <ChevronUp aria-hidden="true" />}
        </button>
        {!isToolbarCollapsed && (
          <div className="toolbar-actions" id="map-actions">
            <button
              type="button"
              className="toolbar-button"
              onClick={toggleMapProjection}
              aria-label={projectionToggleLabel}
              title={projectionToggleLabel}
            >
              {mapProjection === 'globe' ? <MapIcon aria-hidden="true" /> : <Earth aria-hidden="true" />}
            </button>
            <button
              type="button"
              className="toolbar-button"
              onClick={copyShareLink}
              aria-label={messages.copyLink}
              title={messages.copyLink}
            >
              <LinkIcon aria-hidden="true" />
            </button>
            <button
              type="button"
              className="toolbar-button"
              onClick={exportPng}
              aria-label={messages.exportPng}
              title={messages.exportPng}
            >
              <Download aria-hidden="true" />
            </button>
            <button
              type="button"
              className="toolbar-button toolbar-button--text"
              onClick={toggleLanguage}
              aria-label={messages.languageLabel}
              title={messages.languageLabel}
            >
              <Languages aria-hidden="true" />
              <span>{language.toUpperCase()}</span>
            </button>
            <button
              type="button"
              className="toolbar-button"
              onClick={toggleMapStyle}
              aria-label={messages.styleToggleLabel}
              title={messages.styleToggleLabel}
            >
              {mapStyle === 'dark' ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
            </button>
          </div>
        )}
      </div>

      {(copyStatus || exportStatus) && (
        <div className="status" role="status">
          {[copyStatus, exportStatus].filter(Boolean).join(' · ')}
        </div>
      )}

      {isModalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setIsModalOpen(false)}>
          <section
            ref={modalRef}
            className={`country-modal${normalizedQuery ? ' country-modal--filtered' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="countries-title"
            tabIndex={-1}
            onMouseDown={(event) => event.stopPropagation()}
            onKeyDown={handleModalKeyDown}
          >
            <header className="modal-header">
              <div>
                <h1 id="countries-title">{messages.modalTitle}</h1>
                <p>{messages.modalSummary(visited.size, COUNTRIES.length)}</p>
              </div>
              <button type="button" className="icon-button" aria-label={messages.close} onClick={() => setIsModalOpen(false)}>
                <X aria-hidden="true" />
              </button>
            </header>

            <div className="modal-tools">
              <div className="search-field">
                <Search aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={messages.searchPlaceholder}
                  aria-label={messages.searchPlaceholder}
                />
              </div>
              <button type="button" onClick={toggleAllCountries}>
                {visited.size === COUNTRIES.length ? messages.clear : messages.selectAll}
              </button>
            </div>

            <div className="country-list">
              {filteredCountries.length === 0 && (
                <p className="country-empty">{messages.noCountriesFound}</p>
              )}
              {filteredCountries.map((country) => (
                <label key={country.code} className={`country-row${visited.has(country.code) ? ' country-row--selected' : ''}`}>
                  <input
                    type="checkbox"
                    checked={visited.has(country.code)}
                    onChange={() => toggleCountry(country.code)}
                  />
                  <span>{country.displayName}</span>
                  <small>{country.code}</small>
                </label>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
