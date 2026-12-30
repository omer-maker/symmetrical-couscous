/* ============================================================
   Smart Green Hydrogen – dashboard.js
   Real-time Dashboard Controller (Firebase telemetry)
   Listens to /hydrogen_monitor/telemetry on Firebase RTDB
   ============================================================ */

'use strict';

// ── Judging Mode Flag (hides Test Alarm & Connect controls) ───
const JUDGING_MODE = true;

// ── Firmware Safety Thresholds (12-bit ADC: 0–4095) ──────────
const THRESHOLDS = {
  mq8_h2:  { warning: 2800, danger: 3600 },
  mq5_gas: { warning: 1400, danger: 2400 },
};

const MAX_ADC = 4095;
const STALE_TIMEOUT_MS = 3000;

// ── Dashboard State ──────────────────────────────────────────
const dashState = {
  lastData:        null,
  lastTelemetryAt: 0,
  liveFirebase:    false,
  currentState:    'SAFE',
  currentReason:   'NONE',
  alarmLog:        [],
  updateCount:     0,
  alarmsToday:     0,
  maxH2:           0,
  maxGas:          0,
  startTime:       Date.now(),
  historyTable:    [],
  lastHistoryAt:   0,
};

// ── DOM Helpers ──────────────────────────────────────────────
function el(id) { return document.getElementById(id); }
function setText(id, val) { const e = el(id); if (e) e.textContent = val; }
function setHTML(id, val) { const e = el(id); if (e) e.innerHTML = val; }

// ── Status Classification ────────────────────────────────────
function asBool(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') {
    return ['1', 'true', 'yes', 'on'].includes(value.trim().toLowerCase());
  }
  return false;
}

function finiteNumber(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function classifySensor(name, value) {
  const t = THRESHOLDS[name];
  if (!t) return 'safe';
  if (value >= t.danger)  return 'danger';
  if (value >= t.warning) return 'warning';
  return 'safe';
}

// ── Normalize Incoming Telemetry ─────────────────────────────
function normalizeTelemetry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const mq8_h2          = finiteNumber(raw.mq8_h2 ?? raw.h2, 0);
  const mq5_gas         = finiteNumber(raw.mq5_gas ?? raw.gas, 0);
  const flame_on        = asBool(raw.flame_on ?? raw.flame ?? false);
  const motion_detected = asBool(raw.motion_detected ?? raw.motion ?? false);
  const mq8_slope       = finiteNumber(raw.mq8_slope, 0);
  const mq5_slope       = finiteNumber(raw.mq5_slope, 0);
  const eta_mq8_sec     = finiteNumber(raw.eta_mq8_sec, -1);
  const eta_mq5_sec     = finiteNumber(raw.eta_mq5_sec, -1);
  const predictive_risk = asBool(raw.predictive_risk ?? false);
  const uptime_ms       = finiteNumber(raw.uptime_ms, finiteNumber(raw.uptime, 0) * 1000);
  const wifiValue       = raw.wifi ?? raw.rssi;
  const wifi            = finiteNumber(wifiValue, null);

  // Derive state & alert_reason if firmware didn't include them explicitly
  const reasons = [];
  let derivedState = 'SAFE';

  if (flame_on) {
    reasons.push('FLAME_DETECTED');
    derivedState = 'DANGER';
  }
  if (mq8_h2 >= THRESHOLDS.mq8_h2.danger) {
    reasons.push('MQ8_H2_DANGER');
    derivedState = 'DANGER';
  } else if (mq8_h2 >= THRESHOLDS.mq8_h2.warning) {
    reasons.push('MQ8_H2_WARNING');
    if (derivedState !== 'DANGER') derivedState = 'WARNING';
  }

  if (mq5_gas >= THRESHOLDS.mq5_gas.danger) {
    reasons.push('MQ5_GAS_DANGER');
    derivedState = 'DANGER';
  } else if (mq5_gas >= THRESHOLDS.mq5_gas.warning) {
    reasons.push('MQ5_GAS_WARNING');
    if (derivedState !== 'DANGER') derivedState = 'WARNING';
  }

  if (predictive_risk && derivedState === 'SAFE') {
    reasons.push('PREDICTIVE_RISK');
    derivedState = 'PREDICTED';
  }

  let state = typeof raw.state === 'string' && raw.state.trim()
    ? raw.state.trim().toUpperCase()
    : derivedState;
  if (!['SAFE', 'PREDICTED', 'WARNING', 'DANGER'].includes(state)) state = derivedState;
  const stateSeverity = { SAFE: 0, PREDICTED: 1, WARNING: 2, DANGER: 3 };
  if (stateSeverity[derivedState] > stateSeverity[state]) state = derivedState;
  if (flame_on) state = 'DANGER';
  if (predictive_risk && state === 'SAFE') state = 'PREDICTED';
  const explicitReason = typeof raw.alert_reason === 'string'
    ? raw.alert_reason.trim().slice(0, 160)
    : '';
  let alert_reason = explicitReason && explicitReason.toUpperCase() !== 'NONE'
    ? explicitReason
    : (reasons.length ? reasons.join(' | ') : 'NONE');
  if (state === 'SAFE' && (!explicitReason || explicitReason.toUpperCase() === 'NONE')) {
    alert_reason = 'NONE';
  }

  return {
    mq8_h2,
    mq5_gas,
    flame_on,
    motion_detected,
    mq8_slope,
    mq5_slope,
    eta_mq8_sec,
    eta_mq5_sec,
    predictive_risk,
    uptime_ms,
    wifi,
    state,
    alert_reason,
    source: typeof raw.source === 'string' ? raw.source : 'firebase',
  };
}

// ── Update Sensor Cards ──────────────────────────────────────
function updateSensorCards(data) {
  if (!data) return;

  // ── mq8_h2 Card ──
  const h2Class = classifySensor('mq8_h2', data.mq8_h2);
  setHTML('h2-value', `${data.mq8_h2}<span class="sensor-unit">ADC</span>`);
  updateStatusBadge('h2-status', h2Class);
  updateProgressBar('h2-bar', (data.mq8_h2 / MAX_ADC) * 100, h2Class);
  updateGaugeSVG('h2-gauge', data.mq8_h2, MAX_ADC, h2Class);

  // ── mq5_gas Card ──
  const gasClass = classifySensor('mq5_gas', data.mq5_gas);
  setHTML('gas-value', `${data.mq5_gas}<span class="sensor-unit">ADC</span>`);
  updateStatusBadge('gas-status', gasClass);
  updateProgressBar('gas-bar', (data.mq5_gas / MAX_ADC) * 100, gasClass);
  updateGaugeSVG('gas-gauge', data.mq5_gas, MAX_ADC, gasClass);

  // ── motion_detected Card ──
  setText('motion-value', data.motion_detected ? 'Detected' : 'Clear');
  const motionBadge = el('motion-status');
  if (motionBadge) {
    motionBadge.textContent = data.motion_detected ? 'Motion Active' : 'No Motion';
    motionBadge.className = `sensor-status ${data.motion_detected ? 'warning' : 'safe'}`;
  }
  updateProgressBar('motion-bar', data.motion_detected ? 100 : 0, data.motion_detected ? 'warning' : 'safe');

  // ── flame_on Card ──
  setText('flame-value', data.flame_on ? '🔥 YES' : '✅ NO');
  updateStatusBadge('flame-status', data.flame_on ? 'danger' : 'safe');
  updateProgressBar('flame-bar', data.flame_on ? 100 : 0, data.flame_on ? 'danger' : 'safe');
  el('flame-card')?.classList.toggle('danger-card', data.flame_on);

  // ── WiFi Card ──
  if (Number.isFinite(data.wifi)) {
    const wifiPct = window.SGH_ESP32?.rssiToPercent(data.wifi) || 0;
    setHTML('wifi-value', `${data.wifi}<span class="sensor-unit">dBm</span>`);
    setText('wifi-pct', wifiPct + '%');
    updateProgressBar('wifi-bar', wifiPct, wifiPct > 60 ? 'safe' : wifiPct > 30 ? 'warning' : 'danger');
  } else {
    setText('wifi-value', 'Not reported');
    setText('wifi-pct', '--');
    updateProgressBar('wifi-bar', 0, 'safe');
  }

  // ── Quick Stats (Session Maximums) ──
  if (data.mq8_h2 > dashState.maxH2) {
    dashState.maxH2 = data.mq8_h2;
    setText('stat-max-h2', `${dashState.maxH2} ADC`);
  }
  if (data.mq5_gas > dashState.maxGas) {
    dashState.maxGas = data.mq5_gas;
    setText('stat-max-gas', `${dashState.maxGas} ADC`);
  }

  // ── Early Risk Prediction Card ──
  updatePredictionCard(data);

  // ── Diagnostic Banner, State Transitions & Alarms ──
  updateDiagnosticsAndAlarms(data);
}

// ── Early Risk Prediction Card Helpers ───────────────────────
function formatSlope(slope) {
  const val = Number(slope || 0);
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toFixed(1)} units/s`;
}

function formatEta(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '—';
  const rounded = Math.round(sec);
  if (rounded >= 60) {
    const mins = Math.floor(rounded / 60);
    const rem = rounded % 60;
    return `${mins}m ${rem}s`;
  }
  return `${rounded}s`;
}

function updatePredictionCard(data) {
  const card = el('prediction-card');
  const state = data.predictive_risk && data.state === 'SAFE' ? 'PREDICTED' : data.state;
  const isRisk = state !== 'SAFE';
  if (card) card.classList.toggle('risk-active', isRisk);

  const riskBadge = el('pred-risk-badge');
  if (riskBadge) {
    const badgeClass = {
      DANGER: 'badge-red',
      WARNING: 'badge-orange',
      PREDICTED: 'badge-amber pulse',
      SAFE: 'badge-green',
    }[state] || 'badge-green';
    const label = state === 'SAFE' ? 'Stable' : state;
    riskBadge.innerHTML = `<span class="badge ${badgeClass}"><span class="badge-dot"></span> ${label}</span>`;
  }

  setText('pred-alert-reason', data.state === 'SAFE' && !isRisk ? 'NONE' : (data.alert_reason || 'NONE'));
  setText('pred-predictive-risk', data.predictive_risk ? 'Yes' : 'No');
  setText('pred-mq8-slope', formatSlope(data.mq8_slope));
  setText('pred-mq8-eta', formatEta(data.eta_mq8_sec));
  setText('pred-mq5-slope', formatSlope(data.mq5_slope));
  setText('pred-mq5-eta', formatEta(data.eta_mq5_sec));
}

// ── Progress Bar Update ──────────────────────────────────────
function updateProgressBar(barId, pctValue, status) {
  const bar = el(barId);
  if (!bar) return;
  const pct = Math.min(100, Math.max(0, pctValue || 0));
  bar.style.width = pct + '%';
  bar.className = 'progress-fill';
  if (status === 'danger')  bar.classList.add('danger');
  if (status === 'warning') bar.classList.add('warning');
}

// ── Status Badge Update ──────────────────────────────────────
function updateStatusBadge(badgeId, status) {
  const badge = el(badgeId);
  if (!badge) return;
  const labels = { safe: 'Safe ✓', warning: 'Warning ⚠', danger: 'DANGER ✗', offline: 'Offline' };
  badge.textContent = labels[status] || status;
  badge.className = `sensor-status ${status}`;
}

// ── SVG Gauge Update ─────────────────────────────────────────
function updateGaugeSVG(gaugeId, value, max, status) {
  const gauge = el(gaugeId);
  if (!gauge) return;
  const fill  = gauge.querySelector('.gauge-fill');
  const text  = gauge.querySelector('.gauge-val');
  if (!fill) return;

  const r    = 37;
  const circ = 2 * Math.PI * r;
  const pct  = Math.min(1, Math.max(0, (value || 0) / max));
  const offset = circ * (1 - pct);

  fill.setAttribute('stroke-dasharray', circ);
  fill.setAttribute('stroke-dashoffset', offset);

  const colorMap = { safe: '#00c853', warning: '#ff9800', danger: '#f44336' };
  fill.setAttribute('stroke', colorMap[status] || '#00c853');
  if (text) text.textContent = Math.round(value || 0);
}

// ── Diagnostic Banner, Transition Log & Immediate Alerts ─────
function updateDiagnosticsAndAlarms(data) {
  const state = data.state;
  const reason = state === 'SAFE' ? 'NONE' : (data.alert_reason || 'UNKNOWN');
  const reasonDisplay = state === 'SAFE' ? 'NONE / Normal' : reason;
  const stateChanged = dashState.currentState !== state;

  // Update Diagnostic Banner
  const banner = el('diagnostic-banner');
  const icon = el('diagnostic-icon');
  setText('diagnostic-state', state);
  setText('diagnostic-reason', reasonDisplay);
  setText('diagnostic-timestamp', new Date().toLocaleTimeString());

  if (banner) {
    banner.className = 'alert ' + (
      state === 'DANGER'
        ? 'alert-danger'
        : state === 'WARNING'
          ? 'alert-warning'
          : state === 'PREDICTED'
            ? 'alert-predicted'
            : 'alert-success'
    );
  }
  if (icon) {
    icon.className = 'fas ' + (
      state === 'DANGER'
        ? 'fa-triangle-exclamation'
        : state === 'WARNING'
          ? 'fa-circle-exclamation'
          : state === 'PREDICTED'
            ? 'fa-chart-line'
            : 'fa-shield-halved'
    );
  }
  setText('diagnostic-detail',
    state === 'DANGER'
      ? `Critical threshold exceeded (${reasonDisplay}) — inspect hardware immediately!`
      : state === 'WARNING'
        ? `Elevated reading detected (${reasonDisplay}) — monitoring closely.`
        : state === 'PREDICTED'
          ? `Early hazard trend detected (${reasonDisplay}) — rising toward threshold.`
          : 'All telemetry within safe firmware thresholds.'
  );
  setText('diagnostic-predictive-risk', data.predictive_risk ? 'Yes' : 'No');
  setText('diagnostic-mq8-slope', formatSlope(data.mq8_slope));
  setText('diagnostic-mq5-slope', formatSlope(data.mq5_slope));
  setText('diagnostic-eta-mq8', formatEta(data.eta_mq8_sec));
  setText('diagnostic-eta-mq5', formatEta(data.eta_mq5_sec));

  // Update Status Bar Badges
  updateSystemStatus(state);
  const reasonBadge = el('alert-reason-badge');
  if (reasonBadge) {
    const cls = state === 'DANGER'
      ? 'badge-red'
      : state === 'WARNING'
        ? 'badge-orange'
        : state === 'PREDICTED'
          ? 'badge-amber'
          : 'badge-green';
    const badge = document.createElement('span');
    badge.className = `badge ${cls}`;
    badge.textContent = reasonDisplay;
    reasonBadge.replaceChildren(badge);
  }

  // Record State / Alert Reason Transitions
  if (stateChanged || dashState.currentReason !== reason) {
    const prev = `${dashState.currentState} (${dashState.currentReason})`;
    const next = `${state} (${reason})`;
    dashState.currentState = state;
    dashState.currentReason = reason;
    const logType = state === 'DANGER' ? 'danger' : state === 'WARNING' ? 'warning' : state === 'PREDICTED' ? 'predicted' : 'info';
    addAlarmLog(`${prev} → ${next}`, logType);
    if (state === 'DANGER') {
      dashState.alarmsToday++;
      setText('stat-alarms-today', dashState.alarmsToday);
    }
  }

  if (stateChanged && state !== 'SAFE') {
    playAlarmSound();
    if (state === 'DANGER') triggerEmergency(reasonDisplay);
  } else if (stateChanged && state === 'SAFE') {
    clearEmergency();
  }
}

// ── Emergency Alarm ───────────────────────────────────────────
function triggerEmergency(reasonText) {
  const overlay = el('emergency-overlay');
  if (overlay) {
    overlay.classList.add('show');
    const msgEl = overlay.querySelector('.emergency-msg');
    if (msgEl) msgEl.textContent = `DANGER: ${reasonText}`;
  }
  document.body.style.animation = 'emergencyFlash 0.5s ease 2';
}

function clearEmergency() {
  const overlay = el('emergency-overlay');
  if (overlay) overlay.classList.remove('show');
  document.body.style.animation = '';
}

document.addEventListener('DOMContentLoaded', () => {
  el('emergency-dismiss')?.addEventListener('click', () => {
    clearEmergency();
  });
  el('btn-clear-alarms')?.addEventListener('click', () => {
    dashState.alarmLog = [];
    renderAlarmLog();
  });
});

// ── Alarm Sound ───────────────────────────────────────────────
let audioCtx = null;
function playAlarmSound() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const playTone = () => {
      const osc  = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      osc.frequency.setValueAtTime(440, audioCtx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
      gain.gain.setValueAtTime(0, audioCtx.currentTime + 0.4);
      osc.start(audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + 0.4);
    };
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().then(playTone).catch(error => {
        console.warn('[Dashboard] Alarm audio could not start:', error);
      });
    } else {
      playTone();
    }
  } catch (e) {
    console.warn('[Dashboard] Alarm audio unavailable:', e);
  }
}

// ── State & Alert Transition Log ──────────────────────────────
function addAlarmLog(message, type = 'info') {
  const now = new Date().toLocaleTimeString();
  dashState.alarmLog.unshift({ time: now, message, type });
  if (dashState.alarmLog.length > 30) dashState.alarmLog.pop();
  renderAlarmLog();
}

function renderAlarmLog() {
  const list = el('alarm-list');
  if (!list) return;

  if (dashState.alarmLog.length === 0) {
    list.innerHTML = '<div class="alarm-item"><i class="fas fa-circle-info" style="color:var(--text-muted)"></i> No alarm transitions yet</div>';
    return;
  }

  list.innerHTML = dashState.alarmLog.slice(0, 8).map(a => {
    const color = a.type === 'danger' ? 'var(--danger)' : a.type === 'warning' ? 'var(--warning)' : a.type === 'predicted' ? '#f59e0b' : 'var(--primary)';
    const icon  = a.type === 'info' ? 'fa-circle-info' : a.type === 'predicted' ? 'fa-chart-line' : 'fa-triangle-exclamation';
    return `
      <div class="alarm-item ${a.type === 'danger' ? 'active' : ''}">
        <i class="fas ${icon}" style="color:${color}"></i>
        <span>${escapeHTML(a.message)}</span>
        <span class="alarm-time">${a.time}</span>
      </div>
    `;
  }).join('');
}

// ── System Status Display ─────────────────────────────────────
function updateSystemStatus(state) {
  const el2 = el('system-status');
  const dot = el('system-conn-dot');
  if (!el2) return;
  if (state === 'WAITING') {
    el2.innerHTML = '<span class="badge badge-orange"><span class="badge-dot"></span> Waiting for ESP32 stream</span>';
    if (dot) dot.className = 'status-dot warning';
  } else if (state === 'DANGER') {
    el2.innerHTML = '<span class="badge badge-red"><span class="badge-dot"></span> DANGER</span>';
    if (dot) dot.className = 'status-dot danger';
  } else if (state === 'WARNING') {
    el2.innerHTML = '<span class="badge badge-orange"><span class="badge-dot"></span> WARNING</span>';
    if (dot) dot.className = 'status-dot warning';
  } else if (state === 'PREDICTED') {
    el2.innerHTML = '<span class="badge badge-amber pulse"><span class="badge-dot"></span> PREDICTED</span>';
    if (dot) dot.className = 'status-dot predicted';
  } else {
    el2.innerHTML = '<span class="badge badge-green"><span class="badge-dot"></span> SAFE</span>';
    if (dot) dot.className = 'status-dot online';
  }

  const cardState = {
    WAITING: ['Waiting', 'Waiting for ESP32 stream', 'warning', 0],
    SAFE: ['OK', 'All Normal', 'safe', 100],
    PREDICTED: ['PREDICTED', 'Early risk detected', 'warning', 50],
    WARNING: ['Warning', 'Elevated reading', 'warning', 70],
    DANGER: ['DANGER', 'Immediate attention required', 'danger', 100],
  }[state] || ['Waiting', 'Waiting for ESP32 stream', 'warning', 0];
  setText('system-value', cardState[0]);
  const cardStatus = el('system-card-status');
  if (cardStatus) {
    cardStatus.textContent = cardState[1];
    cardStatus.className = `sensor-status ${cardState[2]}`;
  }
  updateProgressBar('system-bar', cardState[3], cardState[2]);
}

// ── History Table (rate-limited independently from alerts) ───
function addHistoryRow(data) {
  const now = Date.now();
  if (now - dashState.lastHistoryAt < 1000 && dashState.historyTable.length > 0) return;
  dashState.lastHistoryAt = now;

  dashState.historyTable.unshift({
    time:    new Date().toLocaleTimeString(),
    mq8_h2:  data.mq8_h2,
    mq5_gas: data.mq5_gas,
    flame:   data.flame_on ? 'YES' : 'No',
    motion:  data.motion_detected ? 'YES' : 'No',
    state:   data.state,
    reason:  data.state === 'SAFE' ? 'NONE' : data.alert_reason,
  });
  if (dashState.historyTable.length > 100) dashState.historyTable.pop();
  renderHistoryTable();
}

function renderHistoryTable() {
  const tbody = el('history-tbody');
  if (!tbody) return;
  tbody.innerHTML = dashState.historyTable.slice(0, 15).map(r => {
    const stateBadge = r.state === 'DANGER'
      ? '<span class="badge badge-red">DANGER</span>'
      : r.state === 'WARNING'
        ? '<span class="badge badge-orange">WARNING</span>'
        : r.state === 'PREDICTED'
          ? '<span class="badge badge-amber">PREDICTED</span>'
          : '<span class="badge badge-green">SAFE</span>';
    return `
      <tr class="fade-row">
        <td>${r.time}</td>
        <td>${r.mq8_h2}</td>
        <td>${r.mq5_gas}</td>
        <td>${r.flame === 'YES' ? '<span class="badge badge-red">YES</span>' : '<span class="badge badge-green">No</span>'}</td>
        <td>${r.motion === 'YES' ? '<span class="badge badge-orange">YES</span>' : '<span class="badge badge-green">No</span>'}</td>
        <td>${stateBadge}</td>
        <td style="font-family:'Courier New',monospace;font-size:0.8rem;">${escapeHTML(r.reason)}</td>
      </tr>
    `;
  }).join('');
}

// ── Stale / Disconnected Watchdog (> 3s) ──────────────────────
// This timer only ages the last received event; telemetry itself is listener-driven.
function setESP32FreshnessStatus(status) {
  const state = {
    waiting: ['badge-orange', 'Waiting for ESP32 stream', 'warning'],
    live: ['badge-green', 'Live', 'online'],
    stale: ['badge-red', 'Stale', 'offline'],
  }[status] || ['badge-orange', 'Waiting for ESP32 stream', 'warning'];
  const [badgeClass, label, dotClass] = state;
  ['esp32-status', 'esp32-card-status'].forEach(id => {
    const badge = el(id);
    if (badge) {
      badge.innerHTML = `<span class="badge ${badgeClass}"><span class="badge-dot"></span> ${label}</span>`;
    }
  });
  const dot = el('esp32-conn-dot');
  if (dot) dot.className = `status-dot ${dotClass}`;
}

function startFreshnessWatchdog() {
  setInterval(() => {
    const badgeEl = el('telemetry-freshness');
    if (!badgeEl) return;
    if (!dashState.lastTelemetryAt) {
      badgeEl.innerHTML = '<span class="badge badge-orange"><span class="badge-dot"></span> Waiting for ESP32 stream</span>';
      setText('telemetry-age', 'Waiting for ESP32 stream');
      setESP32FreshnessStatus('waiting');
      return;
    }
    const ageMs = Date.now() - dashState.lastTelemetryAt;
    setText('telemetry-age', `${ageMs} ms ago`);
    if (ageMs > STALE_TIMEOUT_MS) {
      badgeEl.innerHTML = '<span class="badge badge-red"><span class="badge-dot"></span> Stale / Disconnected</span>';
      setESP32FreshnessStatus('stale');
    } else {
      badgeEl.innerHTML = '<span class="badge badge-green"><span class="badge-dot"></span> Live</span>';
      setESP32FreshnessStatus('live');
    }
  }, 100);
}

// ── Live Clock ────────────────────────────────────────────────
function startClock() {
  const clockEl = el('current-time');
  if (!clockEl) return;
  const update = () => {
    clockEl.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };
  update();
  setInterval(update, 1000);
}

// ── Update Counter ────────────────────────────────────────────
function incrementUpdateCount() {
  dashState.updateCount++;
  setText('update-count', dashState.updateCount);
}

// ── Main Data Handler ─────────────────────────────────────────
function handleNewData(raw) {
  const data = normalizeTelemetry(raw);
  if (!data) return;

  dashState.lastData = data;
  dashState.lastTelemetryAt = Date.now();
  setESP32FreshnessStatus('live');

  const freshEl = el('telemetry-freshness');
  if (freshEl) {
    freshEl.innerHTML = '<span class="badge badge-green"><span class="badge-dot"></span> Live</span>';
  }
  setText('telemetry-age', '0 ms ago');

  updateSensorCards(data);
  addHistoryRow(data);
  incrementUpdateCount();

  if (window.SGH_ChartModule) {
    window.SGH_ChartModule.update(data);
  }

  const uptimeEl = el('esp32-uptime');
  if (uptimeEl && window.SGH_ESP32) {
    uptimeEl.textContent = window.SGH_ESP32.formatUptime(data.uptime_ms || 0);
  }

  if (window.SGH_ESP32) {
    window.SGH_ESP32.updateWifiDisplay?.(data.wifi);
  }
}

// ── Initialize Dashboard ──────────────────────────────────────
async function initDashboard() {
  setESP32FreshnessStatus('waiting');
  startClock();
  startFreshnessWatchdog();
  renderAlarmLog();
  renderHistoryTable();
  updateSystemStatus('WAITING');

  setTimeout(() => {
    if (window.SGH_ChartModule) {
      window.SGH_ChartModule.init();
    }
  }, 200);

  // Initialize Firebase listener on /hydrogen_monitor/telemetry
  if (window.SGH_Firebase) {
    const ready = await window.SGH_Firebase.init();
    if (ready) {
      window.SGH_Firebase.listen('hydrogen_monitor/telemetry', data => {
        if (data) {
          if (!dashState.liveFirebase) {
            dashState.liveFirebase = true;
            window.SGH_ESP32?.stopPolling();
            window.SGH_ESP32?.setFirebaseLive?.();
          }
          handleNewData({ ...data, source: 'firebase' });
        }
      });
    }
  }

  // Judging uses Firebase telemetry only. Simulated readings stay off
  // so the status badge never falls back to a demo stream.
  if (!JUDGING_MODE && window.SGH_ESP32) {
    window.SGH_ESP32.startPolling(data => {
      if (!dashState.liveFirebase) handleNewData(data);
    });
  }

  setText('update-count', '0');
}

// ── Export CSV & Controls ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  if (JUDGING_MODE) {
    const testAlarmBtn = el('btn-test-alarm');
    const connectBtn   = el('btn-connect-esp32');
    const ipInput      = el('esp32-ip-input');
    if (testAlarmBtn) testAlarmBtn.style.display = 'none';
    if (connectBtn)   connectBtn.style.display   = 'none';
    if (ipInput)      ipInput.style.display      = 'none';
  }

  el('export-csv')?.addEventListener('click', async () => {
    if (window.SGH_Firebase && window.SGH_Firebase.isReady()) {
      const exported = await window.SGH_Firebase.exportCSV();
      if (exported) return;
    }
    if (!dashState.historyTable.length) {
      window.SGH_Main?.showToast('No data to export yet', 'warning');
      return;
    }
    const headers = ['Time', 'mq8_h2', 'mq5_gas', 'Flame', 'Motion', 'State', 'Alert Reason'];
    const rows = dashState.historyTable.map(r =>
      [r.time, r.mq8_h2, r.mq5_gas, r.flame, r.motion, r.state, `"${r.reason}"`].join(',')
    );
    const csv  = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a    = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(blob),
      download: `sgh-telemetry-${Date.now()}.csv`
    });
    a.click();
    URL.revokeObjectURL(a.href);
    window.SGH_Main?.showToast('CSV exported successfully', 'success');
  });

  el('btn-test-alarm')?.addEventListener('click', () => {
    handleNewData({
      mq8_h2: 3350,
      mq5_gas: 1650,
      flame_on: false,
      motion_detected: true,
      uptime_ms: Date.now() - dashState.startTime,
      state: 'DANGER',
      alert_reason: 'MQ8_H2_DANGER | MQ5_GAS_WARNING',
      source: 'test'
    });
  });

  document.querySelectorAll('.chart-time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.chart-time-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.SGH_ChartModule?.setWindow?.(btn.textContent.trim().toLowerCase());
    });
  });

  el('btn-connect-esp32')?.addEventListener('click', () => {
    const ipInput = el('esp32-ip-input');
    const btn = el('btn-connect-esp32');
    const esp = window.SGH_ESP32;
    if (!esp) return;
    const state = esp.getState();
    const newLive = !state.liveMode;
    const ip = ipInput?.value.trim();
    if (newLive && !ip) {
      window.SGH_Main?.showToast('Enter an ESP32 IP address first.', 'warning');
      return;
    }
    esp.setLiveMode?.(newLive, ip);
    if (btn) btn.textContent = newLive ? 'Demo' : 'Connect';
    window.SGH_Main?.showToast(
      newLive ? `Polling ESP32 at ${ip}...` : 'Switched to Standby Mode',
      newLive ? 'info' : 'warning'
    );
  });

  el('btn-restart')?.addEventListener('click', () => window.SGH_ESP32?.restart());
  el('btn-reconnect')?.addEventListener('click', () => window.SGH_ESP32?.reconnect());
});

document.addEventListener('DOMContentLoaded', initDashboard);
