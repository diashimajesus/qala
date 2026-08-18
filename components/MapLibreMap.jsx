'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

const ASTANA_CENTER = [71.4149, 51.1327];
const LIGHT_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
const DARK_STYLE = 'https://tiles.openfreemap.org/styles/dark';

function severityColor(severity) {
  if (severity === 'Критический' || severity === 'Высокий') return '#E43D48';
  if (severity === 'Решён' || severity === 'Решена') return '#16A866';
  return '#F09A2D';
}

function fallbackCoords(index, type = 'incident') {
  const incidentPoints = [
    [71.4206, 51.1642],
    [71.4358, 51.1582],
    [71.4444, 51.1208],
    [71.4273, 51.1059],
    [71.3864, 51.1362],
  ];
  const crewPoints = [
    [71.3990, 51.1502],
    [71.3717, 51.1282],
    [71.4615, 51.1103],
  ];
  const arr = type === 'crew' ? crewPoints : incidentPoints;
  return arr[index % arr.length];
}

function normalizeCoords(coords, fallback) {
  if (!coords) return fallback;
  if (Array.isArray(coords)) return coords;
  if (typeof coords.lng === 'number' && typeof coords.lat === 'number') return [coords.lng, coords.lat];
  return fallback;
}

function incidentMarkerElement(incident, selected, compact) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `qala-map-incident-marker${selected ? ' selected' : ''}`;
  el.style.setProperty('--marker-color', severityColor(incident.severity));
  el.style.width = selected ? '40px' : compact ? '29px' : '34px';
  el.style.height = selected ? '40px' : compact ? '29px' : '34px';
  el.setAttribute('aria-label', `${incident.title} — ${incident.address}`);
  el.title = `${incident.title} — ${incident.address}`;
  el.textContent = incident.severity === 'Решён' || incident.severity === 'Решена' ? '✓' : '!';
  return el;
}

function crewMarkerElement(crew, selected, statusColor, compact) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `qala-map-crew-marker${selected ? ' selected' : ''}`;
  el.style.setProperty('--crew-color', '#2F80ED');
  el.style.setProperty('--status-color', statusColor);
  el.setAttribute('aria-label', `${crew.id} — ${crew.name}`);
  el.title = `${crew.id} — ${crew.name}`;
  el.innerHTML = `<span class="qala-map-crew-dot"></span><strong>${crew.id}</strong>${compact ? '' : `<small>${crew.status}</small>`}`;
  return el;
}

export default function MapLibreMap({
  incidents = [],
  crews = [],
  selectedIncident,
  selectedCrew,
  onSelectIncident,
  onSelectCrew,
  compact = false,
  dark = false,
  showLegend = true,
  className = ''
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const maplibreRef = useRef(null);
  const markersRef = useRef([]);
  const destroyedRef = useRef(false);
  const [status, setStatus] = useState('loading');
  const [mapReady, setMapReady] = useState(false);

  const selectedCrewData = useMemo(
    () => crews.find(c => c.id === selectedCrew),
    [crews, selectedCrew]
  );

  useEffect(() => {
    let cancelled = false;
    let loadTimer = null;

    // A fresh lifecycle starts whenever the map mode changes.
    destroyedRef.current = false;
    setMapReady(false);
    setStatus('loading');

    async function init() {
      if (!containerRef.current || mapRef.current) return;
      try {
        const module = await import('maplibre-gl');
        if (cancelled || !containerRef.current) return;
        const maplibregl = module.default || module;
        maplibreRef.current = maplibregl;

        const map = new maplibregl.Map({
          container: containerRef.current,
          style: dark ? DARK_STYLE : LIGHT_STYLE,
          center: ASTANA_CENTER,
          zoom: compact ? 11.3 : 12.2,
          minZoom: 8,
          maxZoom: 18,
          attributionControl: false,
          cooperativeGestures: false,
          dragRotate: false,
          pitchWithRotate: false
        });

        mapRef.current = map;
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
        map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');

        loadTimer = window.setTimeout(() => {
          if (cancelled || destroyedRef.current || mapRef.current !== map) return;
          try {
            if (!map.loaded()) setStatus('error');
          } catch {
            // The map may already be in the middle of disposal.
          }
        }, 15000);

        map.once('load', () => {
          if (loadTimer) window.clearTimeout(loadTimer);
          if (cancelled || destroyedRef.current || mapRef.current !== map) return;
          setMapReady(true);
          setStatus('ready');
        });
      } catch (error) {
        if (!cancelled && !destroyedRef.current) setStatus('error');
      }
    }

    init();
    return () => {
      cancelled = true;
      destroyedRef.current = true;
      if (loadTimer) window.clearTimeout(loadTimer);

      markersRef.current.forEach(marker => {
        try { marker.remove(); } catch {}
      });
      markersRef.current = [];

      // Null the ref BEFORE map.remove(). Other effect cleanups can now
      // detect that the instance is no longer safe to touch.
      const map = mapRef.current;
      mapRef.current = null;
      maplibreRef.current = null;
      if (map) {
        try { map.remove(); } catch {}
      }
    };
  }, [compact, dark]);

  useEffect(() => {
    const map = mapRef.current;
    const maplibregl = maplibreRef.current;
    if (!map || !maplibregl || !mapReady) return;

    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    incidents.forEach((incident, index) => {
      const position = normalizeCoords(incident.coords, fallbackCoords(index, 'incident'));
      const selected = selectedIncident === incident.id;
      const el = incidentMarkerElement(incident, selected, compact);
      el.addEventListener('click', event => {
        event.stopPropagation();
        onSelectIncident?.(incident.id);
      });

      const popup = new maplibregl.Popup({ offset: 22, closeButton: false, className: 'qala-map-popup' })
        .setHTML(`<div><strong>${incident.title}</strong><span>${incident.address}</span><em style="color:${severityColor(incident.severity)}">${incident.severity}</em></div>`);

      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat(position)
        .setPopup(popup)
        .addTo(map);
      markersRef.current.push(marker);
    });

    const crewStatusColor = status => status === 'На линии' ? '#20B96B' : status === 'На объекте' ? '#6C63FF' : '#8D99AE';
    crews.forEach((crew, index) => {
      const position = normalizeCoords(crew.coords, fallbackCoords(index, 'crew'));
      const selected = selectedCrew === crew.id;
      const el = crewMarkerElement(crew, selected, crewStatusColor(crew.status), compact);
      el.addEventListener('click', event => {
        event.stopPropagation();
        onSelectCrew?.(crew.id);
      });

      const popup = new maplibregl.Popup({ offset: 24, closeButton: false, className: 'qala-map-popup' })
        .setHTML(`<div><strong>Экипаж ${crew.id}</strong><span>${crew.name}</span><em>${crew.status}${crew.eta ? ` • ${crew.eta}` : ''}</em></div>`);

      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat(position)
        .setPopup(popup)
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [incidents, crews, selectedIncident, selectedCrew, compact, mapReady, onSelectIncident, onSelectCrew]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || compact) return;

    const sourceId = 'qala-active-route';
    const outlineId = 'qala-active-route-outline';
    const lineId = 'qala-active-route-line';

    function cleanup() {
      // React may run this cleanup after the map instance itself was disposed.
      // In MapLibre, calling getLayer() after map.remove() throws because
      // the internal style object has already been cleared.
      if (destroyedRef.current || mapRef.current !== map) return;
      try {
        if (map.getLayer(lineId)) map.removeLayer(lineId);
        if (map.getLayer(outlineId)) map.removeLayer(outlineId);
        if (map.getSource(sourceId)) map.removeSource(sourceId);
      } catch {
        // Disposal can race with React passive-effect cleanup in development.
      }
    }

    cleanup();
    if (!selectedCrewData?.route) return cleanup;

    const crewIndex = crews.findIndex(c => c.id === selectedCrewData.id);
    const start = normalizeCoords(selectedCrewData.coords, fallbackCoords(Math.max(0, crewIndex), 'crew'));
    const target = incidents.find(i => i.crew === selectedCrewData.id) || incidents[0];
    if (!target) return cleanup;
    const targetIndex = incidents.findIndex(i => i.id === target.id);
    const end = normalizeCoords(target.coords, fallbackCoords(Math.max(0, targetIndex), 'incident'));
    const mid = [
      (start[0] + end[0]) / 2 - 0.008,
      (start[1] + end[1]) / 2 + 0.006
    ];

    map.addSource(sourceId, {
      type: 'geojson',
      data: {
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates: [start, mid, end] }
      }
    });
    map.addLayer({
      id: outlineId,
      type: 'line',
      source: sourceId,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#ffffff', 'line-width': 9, 'line-opacity': 0.96 }
    });
    map.addLayer({
      id: lineId,
      type: 'line',
      source: sourceId,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#00B8D9', 'line-width': 5, 'line-opacity': 1 }
    });

    return cleanup;
  }, [selectedCrewData, selectedCrew, incidents, crews, compact, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || compact) return;
    let coords = null;
    if (selectedCrew) {
      const idx = crews.findIndex(c => c.id === selectedCrew);
      const crew = crews[idx];
      if (crew) coords = normalizeCoords(crew.coords, fallbackCoords(Math.max(0, idx), 'crew'));
    } else if (selectedIncident) {
      const idx = incidents.findIndex(i => i.id === selectedIncident);
      const incident = incidents[idx];
      if (incident) coords = normalizeCoords(incident.coords, fallbackCoords(Math.max(0, idx), 'incident'));
    }
    if (!coords) return;
    const timer = window.setTimeout(() => {
      if (destroyedRef.current || mapRef.current !== map) return;
      try { map.easeTo({ center: coords, zoom: Math.max(map.getZoom(), 12.6), duration: 650 }); } catch {}
    }, 40);
    return () => window.clearTimeout(timer);
  }, [selectedIncident, selectedCrew, incidents, crews, compact, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const timer = window.setTimeout(() => {
      if (destroyedRef.current || mapRef.current !== map) return;
      try { map.resize(); } catch {}
    }, 50);
    return () => window.clearTimeout(timer);
  }, [mapReady]);

  return (
    <div className={`qala-map-shell ${compact ? 'qala-map-compact' : ''} ${dark ? 'qala-map-dark' : ''} ${className}`}>
      <div ref={containerRef} className="qala-map-canvas" />
      {status === 'loading' && <div className="qala-map-state">Загрузка карты Астаны…</div>}
      {status === 'error' && (
        <div className="qala-map-state qala-map-error">
          <div><strong>Карта временно недоступна</strong><span>Для карты не нужен API-ключ. Проверь интернет-соединение.</span></div>
        </div>
      )}
      {showLegend && status === 'ready' && (
        <div className="qala-map-legend" aria-label="Легенда карты">
          <span><i className="legend-pin red" />Критический</span>
          <span><i className="legend-pin orange" />Средний</span>
          <span><i className="legend-pin green" />Решён</span>
          {!compact && <span><i className="legend-crew" />Экипаж</span>}
          {!compact && <span><i className="legend-route" />Маршрут</span>}
        </div>
      )}
      {status === 'ready' && <div className="qala-map-provider">OpenStreetMap • OpenFreeMap</div>}
    </div>
  );
}
