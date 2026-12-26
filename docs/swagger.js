const express = require('express');
const spec = require('./openapi');

const router = express.Router();

const html = `<!DOCTYPE html>
<html lang="id" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Moonly API — Dokumentasi</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui.css" />
  <style>
    :root {
      --bg: #faf7fb;
      --surface: rgba(255, 255, 255, 0.88);
      --surface-solid: #ffffff;
      --border: rgba(148, 118, 168, 0.22);
      --text: #1e1b2e;
      --muted: #5e5673;
      --accent: #9b5de5;
      --accent-2: #f15bb5;
      --glow: rgba(155, 93, 229, 0.16);
      --code-bg: #f4eff8;
    }

    html[data-theme="dark"] {
      --bg: #0f0d18;
      --surface: rgba(26, 22, 40, 0.88);
      --surface-solid: #171426;
      --border: rgba(196, 167, 231, 0.2);
      --text: #f3effa;
      --muted: #a99ec2;
      --accent: #c084fc;
      --accent-2: #f472b6;
      --glow: rgba(192, 132, 252, 0.18);
      --code-bg: #221d38;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: var(--text);
      background:
        radial-gradient(900px 420px at 10% -10%, var(--glow), transparent 60%),
        radial-gradient(760px 380px at 90% 0%, rgba(241, 91, 181, 0.12), transparent 58%),
        var(--bg);
      min-height: 100vh;
    }

    .moonly-topbar {
      position: sticky;
      top: 0;
      z-index: 50;
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }

    .moonly-topbar-inner {
      max-width: 1280px;
      margin: 0 auto;
      padding: 14px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .moonly-brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .moonly-logo {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      display: grid;
      place-items: center;
      font-weight: 700;
      font-size: 18px;
      color: #fff;
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      box-shadow: 0 8px 24px var(--glow);
    }

    .moonly-title {
      font-size: 16px;
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1.2;
    }

    .moonly-sub {
      font-size: 12px;
      color: var(--muted);
    }

    .moonly-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .moonly-pill {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      padding: 6px 10px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface-solid);
      color: var(--muted);
    }

    .moonly-btn {
      cursor: pointer;
      border: 1px solid var(--border);
      background: var(--surface-solid);
      color: var(--text);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      padding: 8px 14px;
      border-radius: 10px;
      transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    }

    .moonly-btn:hover {
      transform: translateY(-1px);
      border-color: var(--accent);
      box-shadow: 0 6px 18px var(--glow);
    }

    .moonly-btn-primary {
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      color: #fff;
      border: 0;
    }

    .moonly-wrap {
      max-width: 1280px;
      margin: 24px auto 56px;
      padding: 0 16px;
    }

    .moonly-backdrop {
      position: fixed;
      inset: 0;
      z-index: 90;
      background: rgba(15, 13, 24, 0.45);
      backdrop-filter: blur(4px);
      display: none;
      align-items: flex-start;
      justify-content: center;
      padding: 76px 16px 24px;
    }

    .moonly-backdrop.open {
      display: flex;
    }

    .moonly-modal {
      width: 100%;
      max-width: 780px;
      border-radius: 18px;
      border: 1px solid var(--border);
      background: var(--surface-solid);
      box-shadow: 0 24px 64px rgba(15, 13, 24, 0.28);
      padding: 22px 24px;
    }

    .moonly-modal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 12px;
    }

    .moonly-modal-title {
      margin: 0;
      font-size: 16px;
      font-weight: 700;
    }

    .moonly-tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 14px;
    }

    .moonly-tab {
      cursor: pointer;
      border: 1px solid var(--border);
      background: var(--code-bg);
      color: var(--muted);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      padding: 7px 14px;
      border-radius: 10px;
    }

    .moonly-tab.active {
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      color: #fff;
      border-color: transparent;
    }

    .moonly-hint {
      font-size: 12px;
      color: var(--muted);
      margin: 0 0 14px;
    }

    .moonly-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 12px;
    }

    .moonly-field label {
      display: block;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--muted);
      margin-bottom: 6px;
    }

    .moonly-field input,
    .moonly-field select {
      width: 100%;
      padding: 9px 11px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--surface-solid);
      color: var(--text);
      font-family: inherit;
      font-size: 13px;
    }

    .moonly-preview {
      margin-top: 14px;
      padding: 12px 14px;
      border-radius: 12px;
      background: var(--code-bg);
      border: 1px solid var(--border);
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: var(--text);
      white-space: pre-wrap;
      max-height: 210px;
      overflow: auto;
    }

    .moonly-modal-foot {
      display: flex;
      gap: 10px;
      align-items: center;
      flex-wrap: wrap;
      margin-top: 14px;
    }

    .moonly-status {
      font-size: 12.5px;
      color: var(--muted);
    }

    .swagger-ui {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: var(--text);
    }

    .swagger-ui .topbar,
    .swagger-ui .info .title small {
      display: none;
    }

    .swagger-ui .info {
      margin: 0 0 24px;
      padding: 24px 28px;
      border-radius: 18px;
      border: 1px solid var(--border);
      background: var(--surface);
      backdrop-filter: blur(12px);
    }

    .swagger-ui .info .title {
      font-size: 28px;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 8px;
    }

    .swagger-ui .info p,
    .swagger-ui .info li,
    .swagger-ui .opblock-tag,
    .swagger-ui .opblock .opblock-summary-path,
    .swagger-ui .opblock .opblock-summary-description,
    .swagger-ui .parameter__name,
    .swagger-ui .parameter__type,
    .swagger-ui .tab li,
    .swagger-ui .response-col_status,
    .swagger-ui .response-col_description,
    .swagger-ui table thead tr th,
    .swagger-ui table tbody tr td,
    .swagger-ui .model-title,
    .swagger-ui .prop-name {
      color: var(--text);
    }

    .swagger-ui .scheme-container {
      border-radius: 16px;
      border: 1px solid var(--border);
      background: var(--surface);
      box-shadow: none;
      margin-bottom: 20px;
      padding: 16px 24px;
    }

    .swagger-ui .opblock-tag {
      border-bottom: 1px solid var(--border);
      border-radius: 12px;
      padding: 12px 16px;
      margin: 18px 0 10px;
      background: var(--surface);
    }

    .swagger-ui .opblock {
      border-radius: 14px;
      border: 1px solid var(--border);
      background: var(--surface-solid);
      box-shadow: 0 4px 16px rgba(15, 13, 24, 0.04);
      margin: 0 0 12px;
      overflow: hidden;
    }

    .swagger-ui .opblock .opblock-summary {
      padding: 10px 16px;
      border-bottom: 0;
    }

    .swagger-ui .opblock .opblock-summary-method {
      border-radius: 8px;
      font-family: 'JetBrains Mono', monospace;
      font-weight: 600;
      min-width: 72px;
    }

    .swagger-ui .opblock.opblock-get .opblock-summary-method { background: #0ea5e9; }
    .swagger-ui .opblock.opblock-post .opblock-summary-method { background: #10b981; }
    .swagger-ui .opblock.opblock-put .opblock-summary-method { background: #a855f7; }
    .swagger-ui .opblock.opblock-delete .opblock-summary-method { background: #f43f5e; }

    .swagger-ui .opblock-body pre,
    .swagger-ui code,
    .swagger-ui .highlight-code {
      font-family: 'JetBrains Mono', monospace;
      border-radius: 10px;
    }

    .swagger-ui .btn.authorize {
      border-color: var(--accent);
      color: var(--accent);
      border-radius: 10px;
      background: transparent;
    }

    .swagger-ui .btn.execute {
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      border: 0;
      border-radius: 10px;
    }

    .swagger-ui section.models {
      border-radius: 16px;
      border: 1px solid var(--border);
      background: var(--surface);
      margin-top: 28px;
    }

    html[data-theme="dark"] .swagger-ui .opblock-body,
    html[data-theme="dark"] .swagger-ui .model-box,
    html[data-theme="dark"] .swagger-ui .responses-inner,
    html[data-theme="dark"] .swagger-ui .dialog-ux .modal-dialog {
      background: var(--surface-solid);
      color: var(--text);
    }

    html[data-theme="dark"] .swagger-ui input,
    html[data-theme="dark"] .swagger-ui select,
    html[data-theme="dark"] .swagger-ui textarea {
      background: var(--code-bg);
      color: var(--text);
      border-color: var(--border);
    }
  </style>
</head>
<body>
  <header class="moonly-topbar">
    <div class="moonly-topbar-inner">
      <div class="moonly-brand">
        <div class="moonly-logo">☾</div>
        <div>
          <div class="moonly-title">Moonly API</div>
          <div class="moonly-sub">Pelacak siklus haid &amp; gejala harian</div>
        </div>
      </div>
      <div class="moonly-actions">
        <span class="moonly-pill">OpenAPI 3.0.3</span>
        <button class="moonly-btn moonly-btn-primary" id="openPickerBtn" type="button">Datepicker Siklus &amp; Log</button>
        <a class="moonly-btn" href="/openapi.json" target="_blank" rel="noreferrer" style="text-decoration:none;">JSON Spec</a>
        <button class="moonly-btn" id="themeToggle" type="button">Dark Mode</button>
      </div>
    </div>
  </header>

  <main class="moonly-wrap">
    <div id="swagger-ui"></div>
  </main>

  <div class="moonly-backdrop" id="pickerBackdrop" aria-hidden="true">
    <div class="moonly-modal" role="dialog" aria-modal="true" aria-labelledby="pickerModalTitle">
      <div class="moonly-modal-head">
        <h2 class="moonly-modal-title" id="pickerModalTitle">Simulasi Datepicker</h2>
        <button class="moonly-btn" id="closePickerBtn" type="button">Tutup</button>
      </div>

      <div class="moonly-tabs">
        <button class="moonly-tab active" data-tab="cycle" type="button">Tambah Siklus (POST /cycles)</button>
        <button class="moonly-tab" data-tab="log" type="button">Tambah Log Harian (POST /logs)</button>
      </div>

      <p class="moonly-hint" id="pickerRangeHint"></p>

      <div id="panelCycle">
        <div class="moonly-grid">
          <div class="moonly-field">
            <label for="pkStart">Tanggal Mulai (start_date)</label>
            <input id="pkStart" type="date" />
          </div>
          <div class="moonly-field">
            <label for="pkEnd">Tanggal Selesai (end_date)</label>
            <input id="pkEnd" type="date" />
          </div>
          <div class="moonly-field">
            <label for="pkFlow">Intensitas (flow_intensity)</label>
            <select id="pkFlow">
              <option value="Sedikit">Sedikit</option>
              <option value="Sedang" selected>Sedang</option>
              <option value="Banyak">Banyak</option>
            </select>
          </div>
          <div class="moonly-field">
            <label for="pkNotes">Catatan (notes)</label>
            <input id="pkNotes" type="text" placeholder="Contoh: Siklus normal" />
          </div>
        </div>
      </div>

      <div id="panelLog" style="display:none;">
        <div class="moonly-grid">
          <div class="moonly-field">
            <label for="logDate">Tanggal Log (log_date)</label>
            <input id="logDate" type="date" />
          </div>
          <div class="moonly-field">
            <label for="logMood">Mood (mood)</label>
            <select id="logMood">
              <option value="Senang" selected>Senang</option>
              <option value="Biasa">Biasa</option>
              <option value="Sedih">Sedih</option>
              <option value="Lelah">Lelah</option>
            </select>
          </div>
          <div class="moonly-field">
            <label for="logPain">Tingkat Nyeri (0–10)</label>
            <input id="logPain" type="number" min="0" max="10" value="1" />
          </div>
          <div class="moonly-field">
            <label for="logCramp">Kram (cramp)</label>
            <select id="logCramp">
              <option value="false" selected>false</option>
              <option value="true">true</option>
            </select>
          </div>
          <div class="moonly-field">
            <label for="logSymptoms">ID Gejala (symptom_ids)</label>
            <input id="logSymptoms" type="text" value="2" placeholder="Contoh: 1, 2" />
          </div>
          <div class="moonly-field">
            <label for="logNotes">Catatan (notes)</label>
            <input id="logNotes" type="text" placeholder="Contoh: Hari yang baik" />
          </div>
        </div>
      </div>

      <pre class="moonly-preview" id="pickerPreview"></pre>

      <div class="moonly-modal-foot">
        <button class="moonly-btn moonly-btn-primary" id="applyPickerBtn" type="button">Terapkan ke Body Swagger</button>
        <button class="moonly-btn" id="copyPickerBtn" type="button">Salin JSON</button>
        <span class="moonly-status" id="pickerStatus"></span>
      </div>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui-bundle.js"></script>
  <script>
    const MIN_DATE = '2026-01-01';

    function getLocalTodayISO() {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + d;
    }

    function clampDate(value, minDate, maxDate) {
      if (!value) return '';
      const effectiveMax = maxDate < minDate ? minDate : maxDate;
      if (value < minDate) return minDate;
      if (value > effectiveMax) return effectiveMax;
      return value;
    }

    function parseSymptomIds(raw) {
      return raw
        .split(',')
        .map((v) => Number(v.trim()))
        .filter((n) => Number.isInteger(n) && n > 0);
    }

    const root = document.documentElement;
    const toggleBtn = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('moonly-docs-theme') || 'light';

    function applyTheme(theme) {
      root.setAttribute('data-theme', theme);
      localStorage.setItem('moonly-docs-theme', theme);
      toggleBtn.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
    }

    applyTheme(savedTheme);
    toggleBtn.addEventListener('click', () => {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });

    const backdrop = document.getElementById('pickerBackdrop');
    const openPickerBtn = document.getElementById('openPickerBtn');
    const closePickerBtn = document.getElementById('closePickerBtn');
    const previewEl = document.getElementById('pickerPreview');
    const statusEl = document.getElementById('pickerStatus');
    const hintEl = document.getElementById('pickerRangeHint');
    const panelCycle = document.getElementById('panelCycle');
    const panelLog = document.getElementById('panelLog');
    const tabs = Array.from(document.querySelectorAll('.moonly-tab'));

    const pkStart = document.getElementById('pkStart');
    const pkEnd = document.getElementById('pkEnd');
    const pkFlow = document.getElementById('pkFlow');
    const pkNotes = document.getElementById('pkNotes');

    const logDate = document.getElementById('logDate');
    const logMood = document.getElementById('logMood');
    const logPain = document.getElementById('logPain');
    const logCramp = document.getElementById('logCramp');
    const logSymptoms = document.getElementById('logSymptoms');
    const logNotes = document.getElementById('logNotes');

    let activeTab = 'cycle';

    function syncDateInputs() {
      const today = getLocalTodayISO();
      const effectiveMax = today < MIN_DATE ? MIN_DATE : today;
      hintEl.textContent =
        'Rentang valid: ' + MIN_DATE + ' s.d. ' + effectiveMax + ' (tanggal masa depan dikunci).';

      [pkStart, pkEnd, logDate].forEach((input) => {
        input.min = MIN_DATE;
        input.max = effectiveMax;
        if (!input.dataset.init) {
          input.value = effectiveMax;
          input.dataset.init = '1';
        } else if (input.value) {
          input.value = clampDate(input.value, MIN_DATE, effectiveMax);
        }
      });

      if (pkStart.value && pkEnd.value && pkEnd.value < pkStart.value) {
        pkEnd.value = pkStart.value;
      }
    }

    function getCurrentPayload() {
      syncDateInputs();
      const today = getLocalTodayISO();
      if (activeTab === 'cycle') {
        const start_date = clampDate(pkStart.value, MIN_DATE, today);
        const end_date = clampDate(pkEnd.value, MIN_DATE, today);
        if (!start_date || !end_date) {
          return { ok: false, error: 'Pilih tanggal mulai dan tanggal selesai dulu.' };
        }
        if (end_date < start_date) {
          return { ok: false, error: 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.' };
        }
        return {
          ok: true,
          endpoint: 'POST /cycles',
          payload: {
            start_date,
            end_date,
            flow_intensity: pkFlow.value,
            notes: pkNotes.value.trim() || null
          }
        };
      }

      const dateVal = clampDate(logDate.value, MIN_DATE, today);
      if (!dateVal) {
        return { ok: false, error: 'Pilih tanggal log dulu.' };
      }
      const painNum = Number(logPain.value);
      const pain_level = Number.isFinite(painNum) ? Math.min(10, Math.max(0, Math.trunc(painNum))) : 0;
      return {
        ok: true,
        endpoint: 'POST /logs',
        payload: {
          log_date: dateVal,
          mood: logMood.value,
          pain_level,
          cramp: logCramp.value === 'true',
          notes: logNotes.value.trim() || null,
          symptom_ids: parseSymptomIds(logSymptoms.value)
        }
      };
    }

    function updatePreview() {
      const res = getCurrentPayload();
      if (!res.ok) {
        previewEl.textContent = '// ' + res.error;
        return;
      }
      previewEl.textContent = JSON.stringify(res.payload, null, 2);
    }

    function setActiveTab(tab) {
      activeTab = tab;
      tabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
      panelCycle.style.display = tab === 'cycle' ? '' : 'none';
      panelLog.style.display = tab === 'log' ? '' : 'none';
      statusEl.textContent = '';
      updatePreview();
    }

    tabs.forEach((tab) => tab.addEventListener('click', () => setActiveTab(tab.dataset.tab)));

    [pkStart, pkEnd, logDate].forEach((input) => {
      input.addEventListener('keydown', (e) => {
        const today = getLocalTodayISO();
        const effectiveMax = today < MIN_DATE ? MIN_DATE : today;
        if ((e.key === 'ArrowUp' || e.key === 'PageUp') && input.value && input.value >= effectiveMax) {
          e.preventDefault();
        }
      });
      input.addEventListener('input', () => {
        const today = getLocalTodayISO();
        const effectiveMax = today < MIN_DATE ? MIN_DATE : today;
        if (input.value && input.value > effectiveMax) {
          input.value = effectiveMax;
          statusEl.textContent = 'Tanggal masa depan dikunci ke ' + effectiveMax + '.';
        } else if (input.value && input.value < MIN_DATE) {
          input.value = MIN_DATE;
          statusEl.textContent = 'Batas minimal ' + MIN_DATE + '.';
        }
        updatePreview();
      });
      input.addEventListener('change', () => {
        syncDateInputs();
        updatePreview();
      });
    });

    [pkFlow, pkNotes, logMood, logPain, logCramp, logSymptoms, logNotes].forEach((el) => {
      el.addEventListener('input', updatePreview);
      el.addEventListener('change', updatePreview);
    });

    function findActiveBodyTextarea(method, path) {
      const blocks = Array.from(document.querySelectorAll('.opblock'));
      const target = blocks.find((block) => {
        const m = block.querySelector('.opblock-summary-method')?.textContent?.trim().toUpperCase();
        const p = block.querySelector('.opblock-summary-path')?.textContent?.trim();
        return m === method && p === path;
      });
      if (!target) return null;
      return target.querySelector('textarea.body-param__text, textarea');
    }

    function setReactTextareaValue(textarea, value) {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        'value'
      ).set;
      setter.call(textarea, value);
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      textarea.dispatchEvent(new Event('change', { bubbles: true }));
    }

    document.getElementById('copyPickerBtn').addEventListener('click', async () => {
      const res = getCurrentPayload();
      if (!res.ok) {
        statusEl.textContent = res.error;
        return;
      }
      const json = JSON.stringify(res.payload, null, 2);
      try {
        await navigator.clipboard.writeText(json);
        statusEl.textContent = 'JSON ' + res.endpoint + ' disalin ke clipboard.';
      } catch {
        statusEl.textContent = 'Salin manual dari kotak preview di atas.';
      }
    });

    document.getElementById('applyPickerBtn').addEventListener('click', async () => {
      const res = getCurrentPayload();
      if (!res.ok) {
        statusEl.textContent = res.error;
        return;
      }
      const json = JSON.stringify(res.payload, null, 2);
      const path = activeTab === 'cycle' ? '/cycles' : '/logs';
      const textarea = findActiveBodyTextarea('POST', path);

      if (textarea) {
        setReactTextareaValue(textarea, json);
        statusEl.textContent = 'Berhasil diterapkan ke Request Body ' + res.endpoint + '.';
        return;
      }

      try {
        await navigator.clipboard.writeText(json);
        statusEl.textContent = 'Buka ' + res.endpoint + ' lalu klik "Try it out". JSON sudah disalin ke clipboard.';
      } catch {
        statusEl.textContent = 'Buka ' + res.endpoint + ' lalu klik "Try it out" untuk menempel JSON.';
      }
    });

    function openModal(tabName) {
      if (tabName) setActiveTab(tabName);
      syncDateInputs();
      updatePreview();
      backdrop.classList.add('open');
      backdrop.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
      backdrop.classList.remove('open');
      backdrop.setAttribute('aria-hidden', 'true');
    }

    openPickerBtn.addEventListener('click', () => openModal(activeTab));
    closePickerBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('open')) closeModal();
    });

    window.onload = function () {
      window.ui = SwaggerUIBundle({
        url: '/openapi.json',
        dom_id: '#swagger-ui',
        persistAuthorization: true,
        docExpansion: 'list',
        defaultModelsExpandDepth: 1,
        displayRequestDuration: true,
        filter: true,
        tryItOutEnabled: false
      });
    };
  </script>
</body>
</html>`;

router.get('/openapi.json', (req, res) => res.json(spec));
router.get('/api-docs', (req, res) => res.type('html').send(html));

module.exports = router;