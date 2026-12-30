/* ============================================================
   Smart Green Hydrogen – esp32.js
   ESP32 Communication, Status & Control
   ============================================================ */

// ── ESP32 Configuration ──────────────────────────────────────
const ESP32_CONFIG = {
  ip:          '',
  port:        80,
  pollInterval: 250,    // Optional local HTTP mode only; RTDB telemetry uses onValue.
  timeout:     5000,    // Request timeout in ms
};

// ── ESP32 State ──────────────────────────────────────────────
let esp32State = {
  connected:    false,
  liveMode:     false,
  ipAddress:    ESP32_CONFIG.ip,
  macAddress:   '--:--:--:--:--:--',
  wifiStrength: 0,
  wifiSSID:     '---',
  uptime:       0,
  firmware:     '1.0.0',
  freeHeap:     0,
  lastSeen:     null,
  pollTimer:    null,
  lastCallback: null,
};

// ── Simulated Demo Data ──────────────────────────────────────
// Used when ESP32 is not connected (for demonstration)
function generateDemoData() {
  const time   = Date.now() / 1000;
  const mq8_h2  = Math.round(Math.max(200, Math.min(4095, 1100 + 350 * Math.sin(time / 12) + Math.random() * 120)));
  const mq5_gas = Math.round(Math.max(150, Math.min(4095, 750  + 220 * Math.cos(time / 8)  + Math.random() * 90)));
  const wifi    = -50 + Math.round(Math.random() * 15 - 7);
  const flame_on = false;
  const motion_detected = Math.random() < 0.15;

  return {
    mq8_h2,
    mq5_gas,
    flame_on,
    motion_detected,
    mq8_slope: 0,
    mq5_slope: 0,
    eta_mq8_sec: -1,
    eta_mq5_sec: -1,
    predictive_risk: false,
    wifi,
    uptime_ms: Date.now() - startTime,
    state:     'SAFE',
    alert_reason: 'NONE',
    timestamp: Date.now(),
    source:    'demo'
  };
}

const startTime = Date.now();

// ── Fetch sensor data from ESP32 ─────────────────────────────
async function fetchESP32Data() {
  if (!esp32State.liveMode) {
    esp32State.connected = false;
    updateESP32UI(false);
    return generateDemoData();
  }

  const url = `http://${esp32State.ipAddress}:${ESP32_CONFIG.port}/sensors`;

  try {
    const controller = new AbortController();
    const timeoutId  = setTimeout(() => controller.abort(), ESP32_CONFIG.timeout);

    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: { 'Accept': 'application/json' }
    });

    clearTimeout(timeoutId);

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data       = await response.json();
    esp32State.connected = true;
    esp32State.lastSeen  = new Date();

    updateESP32UI(true);
    return { ...data, source: 'esp32' };

  } catch (err) {
    // Silently fall back to demo data
    if (esp32State.connected) {
      console.warn('[ESP32] Disconnected, switching to standby mode');
    }
    esp32State.connected = false;
    updateESP32UI(false);
    return generateDemoData();
  }
}

// ── Fetch ESP32 system info ──────────────────────────────────
async function fetchESP32Info() {
  if (!esp32State.connected) {
    // Return fake info for demo
    return {
      ip:        ESP32_CONFIG.ip,
      mac:       'AA:BB:CC:DD:EE:FF',
      ssid:      'SchoolNetwork',
      rssi:      -55,
      firmware:  '1.0.0',
      uptime:    Math.floor((Date.now() - startTime) / 1000),
      freeHeap:  120000,
    };
  }

  try {
    const resp = await fetch(`http://${esp32State.ipAddress}/info`, {
      signal: AbortSignal.timeout(ESP32_CONFIG.timeout)
    });
    return await resp.json();
  } catch {
    return null;
  }
}

// ── Send restart command to ESP32 ────────────────────────────
async function restartESP32() {
  if (!esp32State.connected) {
    showToast('ESP32 is not connected locally (standby mode)', 'warning');
    return;
  }
  try {
    await fetch(`http://${esp32State.ipAddress}/restart`, { method: 'POST' });
    showToast('Restart command sent to ESP32', 'success');
    esp32State.connected = false;
    updateESP32UI(false);
    // Try to reconnect after 5 seconds
    setTimeout(() => startESP32Polling(esp32State.lastCallback), 5000);
  } catch (err) {
    showToast('Failed to send restart command', 'danger');
  }
}

// ── Send reconnect WiFi command ──────────────────────────────
async function reconnectESP32WiFi() {
  if (!esp32State.connected) {
    showToast('ESP32 is not connected locally (standby mode)', 'warning');
    return;
  }
  try {
    await fetch(`http://${esp32State.ipAddress}/reconnect`, { method: 'POST' });
    showToast('WiFi reconnect command sent', 'success');
  } catch (err) {
    showToast('Failed to send reconnect command', 'danger');
  }
}

// ── Update ESP32 UI elements ─────────────────────────────────
function updateESP32UI(connected) {
  const badgeHTML = connected
    ? '<span class="badge badge-green"><span class="badge-dot"></span> Live</span>'
    : '<span class="badge badge-orange"><span class="badge-dot"></span> Standby</span>';

  ['esp32-status', 'esp32-card-status'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = badgeHTML;
  });

  const ipEl = document.getElementById('esp32-ip');
  if (ipEl) ipEl.textContent = esp32State.ipAddress || 'Not reported';

  const macEl = document.getElementById('esp32-mac');
  if (macEl) macEl.textContent = connected ? esp32State.macAddress : 'Firebase RTDB';

  const connDot = document.getElementById('esp32-conn-dot');
  if (connDot) {
    connDot.className = 'status-dot ' + (connected ? 'online' : 'warning');
  }
}

function setFirebaseLive() {
  const badgeHTML = '<span class="badge badge-green"><span class="badge-dot"></span> Live</span>';
  ['esp32-status', 'esp32-card-status'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = badgeHTML;
  });
  const connDot = document.getElementById('esp32-conn-dot');
  if (connDot) connDot.className = 'status-dot online';
  const ssidEl = document.getElementById('esp32-ssid');
  if (ssidEl) ssidEl.textContent = 'Firebase RTDB';
  const macEl = document.getElementById('esp32-mac');
  if (macEl) macEl.textContent = 'website-control-5413a';
}

// ── Update WiFi signal display ───────────────────────────────
function updateWifiDisplay(rssi) {
  const bars = document.querySelectorAll('.wifi-bar');
  const wifiEl = document.getElementById('wifi-value');
  const wifiPct = document.getElementById('wifi-pct');
  const rssiEl = document.getElementById('esp32-rssi');

  if (!Number.isFinite(rssi)) {
    bars.forEach(bar => bar.classList.remove('active'));
    if (wifiEl) wifiEl.textContent = 'Not reported';
    if (wifiPct) wifiPct.textContent = '--';
    if (rssiEl) rssiEl.textContent = 'Not reported';
    return;
  }

  const strength = rssiToPercent(rssi);
  const level    = rssiToLevel(rssi);

  bars.forEach((bar, i) => {
    bar.classList.toggle('active', i < level);
  });

  if (wifiEl) wifiEl.textContent = rssi + ' dBm';
  if (wifiPct) wifiPct.textContent = strength + '%';
  if (rssiEl) rssiEl.textContent = rssi + ' dBm';
}

function rssiToPercent(rssi) {
  if (!rssi || rssi === 0) return 0;
  const pct = Math.min(100, Math.max(0, 2 * (rssi + 100)));
  return Math.round(pct);
}

function rssiToLevel(rssi) {
  if (rssi >= -55) return 4;
  if (rssi >= -65) return 3;
  if (rssi >= -75) return 2;
  if (rssi >= -85) return 1;
  return 0;
}

// ── Format uptime (ms -> hh:mm:ss) ───────────────────────────
function formatUptime(ms) {
  const totalSec = Math.max(0, Math.floor((ms || 0) / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

// ── Start polling ESP32 ──────────────────────────────────────
function startESP32Polling(callback) {
  if (callback) esp32State.lastCallback = callback;
  const cb = esp32State.lastCallback;

  // Stop any existing poll
  if (esp32State.pollTimer) {
    clearInterval(esp32State.pollTimer);
  }

  // Poll immediately then on interval
  const poll = async () => {
    const data = await fetchESP32Data();
    if (cb) cb(data);
  };

  poll();
  esp32State.pollTimer = setInterval(poll, ESP32_CONFIG.pollInterval);
  return esp32State.pollTimer;
}

function setLiveMode(enabled, ip) {
  esp32State.liveMode = !!enabled;
  if (ip) esp32State.ipAddress = ip;
  if (esp32State.lastCallback) {
    startESP32Polling(esp32State.lastCallback);
  }
}

// ── Stop polling ─────────────────────────────────────────────
function stopESP32Polling() {
  if (esp32State.pollTimer) {
    clearInterval(esp32State.pollTimer);
    esp32State.pollTimer = null;
  }
}

// ── Simple toast notification ────────────────────────────────
function showToast(message, type = 'info') {
  // Check if toasts are handled by main.js
  if (window.SGH_Main && window.SGH_Main.showToast) {
    window.SGH_Main.showToast(message, type);
    return;
  }
  // Fallback
  const toast = document.createElement('div');
  toast.style.cssText = `
    position:fixed;bottom:5rem;left:50%;transform:translateX(-50%);
    background:#0d1b2a;color:#fff;padding:0.6rem 1.2rem;border-radius:8px;
    z-index:9999;font-size:0.85rem;box-shadow:0 4px 16px rgba(0,0,0,0.3);
  `;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ── Export ───────────────────────────────────────────────────
window.SGH_ESP32 = {
  fetchData:         fetchESP32Data,
  fetchInfo:         fetchESP32Info,
  restart:           restartESP32,
  reconnect:         reconnectESP32WiFi,
  startPolling:      startESP32Polling,
  setFirebaseLive:   setFirebaseLive,
  stopPolling:       stopESP32Polling,
  setLiveMode,
  updateWifiDisplay,
  getState:          () => esp32State,
  genDemo:           generateDemoData,
  rssiToPercent,
  rssiToLevel,
  formatUptime,
};
