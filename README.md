# QALA — интерактивный прототип

Полноценный адаптивный интерфейс на Next.js для презентации платформы QALA.

## Карты

В этой версии Google Maps полностью удалён.

Используется:
- **MapLibre GL JS** — интерактивный WebGL-рендерер карты;
- **OpenFreeMap** — бесплатные векторные тайлы и стили;
- **OpenStreetMap** — картографические данные.

**API-ключ, регистрация, Google Cloud и `.env.local` не нужны.**

Карта работает сразу после запуска проекта при наличии интернет-соединения.

На карте реализованы:
- карта Астаны;
- светлая карта на главном экране;
- тёмная карта в ситуационном центре;
- кликабельные аварии;
- кликабельные экипажи A-07 / A-12 / A-04;
- popup-карточки;
- маршрут выбранной бригады;
- zoom-контролы;
- легенда;
- адаптивность.

## Запуск

```bash
npm install
npm run dev
```

Открыть: http://localhost:3000

На Windows можно запустить `start-windows.bat`.

## Fix: safe MapLibre unmount cleanup

This build includes a lifecycle fix for page navigation/unmounting. Route layers and sources are only removed while the MapLibre instance is still alive, the map ref is nulled before `map.remove()`, pending timers are cancelled, and delayed resize calls are guarded. This prevents `Cannot read properties of undefined (reading 'getLayer')` when leaving a page with a map.
