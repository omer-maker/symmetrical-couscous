import { getApp, getApps, initializeApp } from 'https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js';
import {
  getDatabase,
  get,
  limitToLast,
  onValue,
  orderByChild,
  push,
  query,
  ref,
  serverTimestamp,
  set,
} from 'https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js';

const FIREBASE_CONFIG = {
  projectId: 'website-control-5413a',
  databaseURL: 'https://website-control-5413a-default-rtdb.asia-southeast1.firebasedatabase.app',
};

let firebaseApp = null;
let firebaseDB = null;
let firebaseReady = false;
let firebaseError = null;
let firebaseReadCount = 0;
let lastUpdateTime = null;
const sensorListeners = new Map();

function updateFirebaseUI(status) {
  const statusEl = document.getElementById('firebase-status');
  const dotEl = document.getElementById('firebase-conn-dot');
  const statusMap = {
    connected: ['badge-green', 'Live', 'online'],
    offline: ['badge-red', 'Disconnected', 'offline'],
    connecting: ['badge-orange', 'Connecting…', 'warning'],
    error: ['badge-red', 'Error', 'offline'],
  };
  const [badgeClass, label, dotClass] = statusMap[status] || statusMap.connecting;

  if (statusEl) {
    statusEl.innerHTML = `<span class="badge ${badgeClass}"><span class="badge-dot"></span> ${label}</span>`;
  }
  if (dotEl) dotEl.className = `status-dot ${dotClass}`;
}

async function initFirebase() {
  if (firebaseReady) return true;

  updateFirebaseUI('connecting');
  try {
    if (!FIREBASE_CONFIG.databaseURL) {
      throw new Error('Firebase Realtime Database URL is not configured.');
    }

    firebaseApp = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);
    firebaseDB = getDatabase(firebaseApp);
    firebaseReady = true;
    firebaseError = null;
    updateFirebaseUI('connected');
    return true;
  } catch (error) {
    firebaseError = error;
    console.error('[Firebase] Initialization failed:', error);
    updateFirebaseUI('error');
    return false;
  }
}

function listenToSensor(path, callback) {
  if (!firebaseReady || !firebaseDB) {
    console.error('[Firebase] Cannot subscribe before initialization.');
    return () => {};
  }
  if (typeof callback !== 'function') {
    throw new TypeError('A telemetry listener callback is required.');
  }

  sensorListeners.get(path)?.();
  const unsubscribe = onValue(ref(firebaseDB, path), snapshot => {
    firebaseReadCount++;
    lastUpdateTime = new Date();
    updateFirebaseStats();
    callback(snapshot.val());
  }, error => {
    firebaseError = error;
    console.error(`[Firebase] Realtime listener failed for ${path}:`, error);
    updateFirebaseUI('error');
  });
  sensorListeners.set(path, unsubscribe);
  return unsubscribe;
}

function removeAllListeners() {
  sensorListeners.forEach(unsubscribe => unsubscribe());
  sensorListeners.clear();
}

async function readSensorOnce(path) {
  if (!firebaseReady || !firebaseDB) return null;
  try {
    const snapshot = await get(ref(firebaseDB, path));
    firebaseReadCount++;
    lastUpdateTime = new Date();
    updateFirebaseStats();
    return snapshot.val();
  } catch (error) {
    firebaseError = error;
    console.error(`[Firebase] Read failed for ${path}:`, error);
    return null;
  }
}

async function writeToFirebase(path, data) {
  if (!firebaseReady || !firebaseDB) return false;
  try {
    await set(ref(firebaseDB, path), {
      ...data,
      timestamp: serverTimestamp(),
    });
    return true;
  } catch (error) {
    firebaseError = error;
    console.error(`[Firebase] Write failed for ${path}:`, error);
    return false;
  }
}

async function pushToFirebase(path, data) {
  if (!firebaseReady || !firebaseDB) return null;
  try {
    const pushedRef = await push(ref(firebaseDB, path), {
      ...data,
      timestamp: serverTimestamp(),
    });
    return pushedRef.key;
  } catch (error) {
    firebaseError = error;
    console.error(`[Firebase] Push failed for ${path}:`, error);
    return null;
  }
}

async function getSensorHistory(path, limit = 50) {
  if (!firebaseReady || !firebaseDB) return [];
  try {
    const historyQuery = query(ref(firebaseDB, path), orderByChild('timestamp'), limitToLast(limit));
    const snapshot = await get(historyQuery);
    const records = [];
    snapshot.forEach(child => {
      const value = child.val();
      records.push({
        id: child.key,
        ...(value && typeof value === 'object' ? value : {}),
      });
    });
    return records.reverse();
  } catch (error) {
    firebaseError = error;
    console.error(`[Firebase] History read failed for ${path}:`, error);
    return [];
  }
}

async function exportCSV() {
  const records = await getSensorHistory('hydrogen_monitor/history', 1000);
  if (records.length === 0) return false;

  const headers = ['timestamp', 'mq8_h2', 'mq5_gas', 'flame_on', 'motion_detected', 'state', 'alert_reason'];
  const rows = records.map(record => headers.map(header => {
    const value = record[header] ?? '';
    return `"${String(value).replace(/"/g, '""')}"`;
  }).join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `hydrogen_data_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
  return true;
}

function updateFirebaseStats() {
  const readsEl = document.getElementById('fb-read-count');
  if (readsEl) readsEl.textContent = firebaseReadCount.toLocaleString();

  const updateEl = document.getElementById('fb-last-update');
  if (updateEl && lastUpdateTime) updateEl.textContent = lastUpdateTime.toLocaleTimeString();
}

window.SGH_Firebase = {
  init: initFirebase,
  listen: listenToSensor,
  read: readSensorOnce,
  write: writeToFirebase,
  push: pushToFirebase,
  getHistory: getSensorHistory,
  exportCSV,
  removeAllListeners,
  isReady: () => firebaseReady,
  getError: () => firebaseError,
  getReadCount: () => firebaseReadCount,
};
