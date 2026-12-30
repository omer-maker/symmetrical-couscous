import './firebase.js';

const FRESHNESS_TIMEOUT_MS = 3000;
const badge = document.getElementById('badge-esp32');

if (badge) {
  let telemetryState = 'waiting';
  let staleTimer;

  const renderStatus = () => {
    const language = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    const key = telemetryState === 'live'
      ? 'hero_badge_2'
      : `hero_badge_2_${telemetryState}`;
    const fallback = {
      en: { waiting: 'ESP32: Waiting', live: 'ESP32 Connected', stale: 'ESP32: Stale' },
      ar: { waiting: 'ESP32: في انتظار البيانات', live: 'ESP32 متصل', stale: 'بيانات ESP32 قديمة' },
    };

    badge.textContent = window.SGH_Lang?.t(key) || fallback[language][telemetryState];
    badge.dataset.telemetryState = telemetryState;
    badge.closest('.hero-badge')?.setAttribute('data-telemetry-state', telemetryState);
  };

  const setTelemetryState = state => {
    telemetryState = state;
    renderStatus();
  };

  renderStatus();
  new MutationObserver(renderStatus).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['dir', 'lang'],
  });

  const startTelemetryListener = async () => {
    const firebase = window.SGH_Firebase;
    if (!firebase || !(await firebase.init())) {
      setTelemetryState('stale');
      return;
    }

    const markStale = () => setTelemetryState('stale');
    staleTimer = setTimeout(markStale, FRESHNESS_TIMEOUT_MS);
    firebase.listen('hydrogen_monitor/telemetry', telemetry => {
      if (!telemetry || typeof telemetry !== 'object') {
        clearTimeout(staleTimer);
        markStale();
        return;
      }

      clearTimeout(staleTimer);
      setTelemetryState('live');
      staleTimer = setTimeout(markStale, FRESHNESS_TIMEOUT_MS);
    });
  };

  startTelemetryListener();
}
