/* ============================================================
   Smart Green Hydrogen – charts.js
   Chart.js Live Graphs for Dashboard
   ============================================================ */

// ── Chart Registry ───────────────────────────────────────────
const SGH_Charts = {};

// ── Chart Defaults ───────────────────────────────────────────
function setChartDefaults() {
  if (typeof Chart === 'undefined') return;

  Chart.defaults.font.family = "'Poppins', 'Cairo', sans-serif";
  Chart.defaults.font.size   = 12;
  Chart.defaults.color       = getComputedStyle(document.documentElement)
    .getPropertyValue('--text-muted').trim() || '#6c757d';
  Chart.defaults.plugins.tooltip.backgroundColor = '#0d1b2a';
  Chart.defaults.plugins.tooltip.titleColor      = '#ffffff';
  Chart.defaults.plugins.tooltip.bodyColor       = '#adb5bd';
  Chart.defaults.plugins.tooltip.borderColor     = 'rgba(0,200,83,0.3)';
  Chart.defaults.plugins.tooltip.borderWidth     = 1;
  Chart.defaults.plugins.tooltip.cornerRadius    = 8;
  Chart.defaults.plugins.tooltip.padding         = 10;
  Chart.defaults.animation.duration              = 600;
}

// ── Color Palette ────────────────────────────────────────────
const COLORS = {
  green:  { line: '#00c853', fill: 'rgba(0,200,83,0.12)' },
  blue:   { line: '#1565c0', fill: 'rgba(21,101,192,0.12)' },
  orange: { line: '#ff9800', fill: 'rgba(255,152,0,0.12)' },
  red:    { line: '#f44336', fill: 'rgba(244,67,54,0.12)' },
  teal:   { line: '#00bcd4', fill: 'rgba(0,188,212,0.12)' },
  purple: { line: '#9c27b0', fill: 'rgba(156,39,176,0.12)' },
};

// ── History Buffer ───────────────────────────────────────────
let maxHistoryPoints = 30; // Default 30 data points (Live: 15, 1m: 30, 5m: 60)
const statusCounts = { safe: 0, warning: 0, alert: 0 };
const CHART_REDRAW_MS = 500;
let lastChartRedraw = 0;

const historyBuffer = {
  labels:  [],
  mq8_h2:  [],
  mq5_gas: [],
};

function addToHistory(data) {
  const label = new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  historyBuffer.labels.push(label);
  historyBuffer.mq8_h2.push(data.mq8_h2 ?? 0);
  historyBuffer.mq5_gas.push(data.mq5_gas ?? 0);

  while (historyBuffer.labels.length > maxHistoryPoints) {
    historyBuffer.labels.shift();
    historyBuffer.mq8_h2.shift();
    historyBuffer.mq5_gas.shift();
  }
}

function setChartWindow(windowKey) {
  if (windowKey === 'live') maxHistoryPoints = 15;
  else if (windowKey === '1m') maxHistoryPoints = 30;
  else if (windowKey === '5m') maxHistoryPoints = 60;
}

// ── Create Line Chart (main historical) ─────────────────────
function createMainLineChart(canvasId) {
  const ctx = document.getElementById(canvasId);
  if (!ctx || typeof Chart === 'undefined') return null;

  const chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: [...historyBuffer.labels],
      datasets: [
        {
          label: 'mq8_h2 (ADC)',
          data:  [...historyBuffer.mq8_h2],
          borderColor: COLORS.green.line,
          backgroundColor: COLORS.green.fill,
          borderWidth: 2,
          fill: true,
          tension: 0.35,
          pointRadius: 2,
          pointHoverRadius: 5,
          pointBackgroundColor: COLORS.green.line,
        },
        {
          label: 'mq5_gas (ADC)',
          data:  [...historyBuffer.mq5_gas],
          borderColor: COLORS.orange.line,
          backgroundColor: COLORS.orange.fill,
          borderWidth: 2,
          fill: true,
          tension: 0.35,
          pointRadius: 2,
          pointHoverRadius: 5,
          pointBackgroundColor: COLORS.orange.line,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 300 },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'top',
          labels: { usePointStyle: true, padding: 16, boxWidth: 8 }
        },
        tooltip: { mode: 'index', intersect: false }
      },
      scales: {
        x: {
          grid: { color: 'rgba(128,128,128,0.08)', drawBorder: false },
          ticks: { maxTicksLimit: 8, maxRotation: 0 }
        },
        y: {
          beginAtZero: true,
          max: 4095,
          grid: { color: 'rgba(128,128,128,0.08)', drawBorder: false },
          ticks: { callback: v => v }
        }
      }
    }
  });

  SGH_Charts.mainLine = chart;
  return chart;
}

// ── Create H2 Gauge Doughnut ─────────────────────────────────
function createH2Doughnut(canvasId) {
  const ctx = document.getElementById(canvasId);
  if (!ctx || typeof Chart === 'undefined') return null;

  const chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['mq8_h2', 'Remaining'],
      datasets: [{
        data: [0, 4095],
        backgroundColor: [COLORS.green.line, 'rgba(128,128,128,0.1)'],
        borderWidth: 0,
        circumference: 270,
        rotation: -135,
        hoverOffset: 4,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '78%',
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false }
      }
    }
  });

  SGH_Charts.h2Doughnut = chart;
  return chart;
}

// ── Create Status Pie Chart ───────────────────────────────────
function createStatusPie(canvasId) {
  const ctx = document.getElementById(canvasId);
  if (!ctx || typeof Chart === 'undefined') return null;

  const chart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['Safe Readings', 'Warnings', 'Alerts'],
      datasets: [{
        data: [85, 10, 5],
        backgroundColor: [COLORS.green.line, COLORS.orange.line, COLORS.red.line],
        borderWidth: 2,
        borderColor: getComputedStyle(document.documentElement)
          .getPropertyValue('--bg-card').trim() || '#ffffff',
        hoverOffset: 6,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { usePointStyle: true, padding: 12, boxWidth: 8 }
        }
      }
    }
  });

  SGH_Charts.statusPie = chart;
  return chart;
}

// ── Update all charts; safety events bypass steady-state redraw throttling ──
function updateAllCharts(data) {
  if (!data) return;
  addToHistory(data);

  // Count actual reading state
  const state = (data.state || '').toUpperCase();
  const h2 = data.mq8_h2 ?? 0;
  const gas = data.mq5_gas ?? 0;
  if (state === 'DANGER' || data.flame_on || h2 >= 3600 || gas >= 2400) {
    statusCounts.alert++;
  } else if (state === 'WARNING' || state === 'PREDICTED' || data.predictive_risk || h2 >= 2800 || gas >= 1400) {
    statusCounts.warning++;
  } else {
    statusCounts.safe++;
  }

  const urgent = ['PREDICTED', 'WARNING', 'DANGER'].includes(state) || data.flame_on;
  const now = performance.now();
  if (!urgent && now - lastChartRedraw < CHART_REDRAW_MS) return;
  lastChartRedraw = now;

  // Update main line chart
  if (SGH_Charts.mainLine) {
    const ch = SGH_Charts.mainLine;
    ch.data.labels = [...historyBuffer.labels];
    ch.data.datasets[0].data = [...historyBuffer.mq8_h2];
    ch.data.datasets[1].data = [...historyBuffer.mq5_gas];
    ch.update('none');
  }

  // Update H2 doughnut (0-4095 ADC)
  if (SGH_Charts.h2Doughnut) {
    const val = Math.min(4095, Math.max(0, h2));
    SGH_Charts.h2Doughnut.data.datasets[0].data = [val, 4095 - val];
    SGH_Charts.h2Doughnut.update('none');
  }

  // Update status pie using real session reading counts
  if (SGH_Charts.statusPie) {
    SGH_Charts.statusPie.data.datasets[0].data = [
      statusCounts.safe,
      statusCounts.warning,
      statusCounts.alert,
    ];
    SGH_Charts.statusPie.update('none');
  }
}

// ── Update chart theme when dark/light mode changes ──────────
function updateChartTheme() {
  const textColor = getComputedStyle(document.documentElement)
    .getPropertyValue('--text-muted').trim() || '#6c757d';
  const gridColor = 'rgba(128,128,128,0.08)';

  Object.values(SGH_Charts).forEach(chart => {
    if (!chart) return;
    if (chart.options.scales) {
      Object.values(chart.options.scales).forEach(scale => {
        if (scale.grid) scale.grid.color = gridColor;
        if (scale.ticks) scale.ticks.color = textColor;
      });
    }
    if (chart.options.plugins?.legend?.labels) {
      chart.options.plugins.legend.labels.color = textColor;
    }
    if (chart.config.type === 'pie') {
      const cardBg = getComputedStyle(document.documentElement)
        .getPropertyValue('--bg-card').trim() || '#ffffff';
      chart.data.datasets.forEach(ds => { ds.borderColor = cardBg; });
    }
    chart.update();
  });
}

// ── Initialize all charts ─────────────────────────────────────
function initCharts() {
  if (typeof Chart === 'undefined') {
    console.warn('[Charts] Chart.js not loaded');
    return;
  }
  setChartDefaults();
  createMainLineChart('main-line-chart');
  createH2Doughnut('h2-doughnut-chart');
  createStatusPie('status-pie-chart');
}

// ── Listen for theme changes ──────────────────────────────────
document.addEventListener('themeChanged', updateChartTheme);

// ── Export ───────────────────────────────────────────────────
window.SGH_ChartModule = {
  init:        initCharts,
  update:      updateAllCharts,
  updateTheme: updateChartTheme,
  setWindow:   setChartWindow,
  charts:      SGH_Charts,
  history:     historyBuffer,
};
