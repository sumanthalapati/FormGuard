/**
 * FormGuard - content.js
 * Runs on every page. Handles auto-save, restore, status, and clear logic.
 */

(function () {
  'use strict';

  const SAVE_INTERVAL_MS = 5000;
  const INDEX_KEY = 'formguard_index';

  function getStorageKey() {
    try {
      return 'formguard_' + btoa(window.location.href).substring(0, 20);
    } catch {
      return 'formguard_' + encodeURIComponent(window.location.href).substring(0, 20);
    }
  }

  function getFieldLabel(el) {
    if (el.id) {
      const label = document.querySelector(`label[for="${el.id}"]`);
      if (label) return label.textContent.trim();
    }
    const parentLabel = el.closest('label');
    if (parentLabel) return parentLabel.textContent.trim();
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
    const labelledById = el.getAttribute('aria-labelledby');
    if (labelledById) {
      const labelEl = document.getElementById(labelledById);
      if (labelEl) return labelEl.textContent.trim();
    }
    return '';
  }

  function collectFields() {
    const fields = [];
    document.querySelectorAll('input, textarea, select').forEach((el) => {
      const type = (el.type || '').toLowerCase();
      if (type === 'password' || type === 'hidden') return;

      let value = '';
      if (el.tagName === 'SELECT') {
        value = el.value;
      } else if (type === 'checkbox' || type === 'radio') {
        value = el.checked ? 'true' : 'false';
      } else {
        value = el.value || '';
      }

      fields.push({
        id: el.id || '',
        name: el.name || '',
        type: type || el.tagName.toLowerCase(),
        value,
        placeholder: el.placeholder || '',
        label: getFieldLabel(el),
      });
    });
    return fields;
  }

  async function saveFormData() {
    const fields = collectFields();
    const nonEmpty = fields.filter((f) => {
      if (f.type === 'checkbox' || f.type === 'radio') return f.value === 'true';
      return f.value.trim() !== '';
    });
    if (nonEmpty.length === 0) return;

    const key = getStorageKey();
    const url = window.location.href;
    const savedAt = Date.now();

    await chrome.storage.local.set({ [key]: { url, savedAt, fields } });

    const result = await chrome.storage.local.get(INDEX_KEY);
    let index = result[INDEX_KEY] || [];
    const existingIdx = index.findIndex((e) => e.key === key);
    const entry = { url, savedAt, fieldCount: nonEmpty.length, key };
    if (existingIdx >= 0) index[existingIdx] = entry;
    else index.push(entry);
    await chrome.storage.local.set({ [INDEX_KEY]: index });
  }

  async function restoreFormData() {
    const key = getStorageKey();
    const result = await chrome.storage.local.get(key);
    const data = result[key];
    if (!data || !data.fields) return 0;

    let restoredCount = 0;
    data.fields.forEach((saved) => {
      let el = null;
      if (saved.id) el = document.getElementById(saved.id);
      if (!el && saved.name) el = document.querySelector(`[name="${CSS.escape(saved.name)}"]`);
      if (!el && saved.placeholder)
        el = document.querySelector(`[placeholder="${CSS.escape(saved.placeholder)}"]`);
      if (!el) return;

      const type = (el.type || '').toLowerCase();
      if (type === 'password' || type === 'hidden') return;

      if (type === 'checkbox' || type === 'radio') {
        el.checked = saved.value === 'true';
      } else {
        el.value = saved.value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }

      const prevOutline = el.style.outline;
      el.style.transition = 'outline 0.3s ease';
      el.style.outline = '2px solid #22c55e';
      setTimeout(() => { el.style.outline = prevOutline; }, 2000);
      restoredCount++;
    });
    return restoredCount;
  }

  async function getStatus() {
    const key = getStorageKey();
    const result = await chrome.storage.local.get(key);
    const data = result[key];
    if (!data) return { hasSavedData: false, savedAt: null, fieldCount: 0 };

    const nonEmpty = (data.fields || []).filter((f) => {
      if (f.type === 'checkbox' || f.type === 'radio') return f.value === 'true';
      return f.value && f.value.trim() !== '';
    });
    return { hasSavedData: nonEmpty.length > 0, savedAt: data.savedAt, fieldCount: nonEmpty.length };
  }

  async function clearSavedData() {
    const key = getStorageKey();
    await chrome.storage.local.remove(key);
    const result = await chrome.storage.local.get(INDEX_KEY);
    let index = result[INDEX_KEY] || [];
    index = index.filter((e) => e.key !== key);
    await chrome.storage.local.set({ [INDEX_KEY]: index });
  }

  // Watch for dynamically added fields
  new MutationObserver(() => {}).observe(document.body, { childList: true, subtree: true });

  // Auto-save every 5 seconds
  setInterval(saveFormData, SAVE_INTERVAL_MS);
  window.addEventListener('load', saveFormData);

  // Message listener
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.action === 'getStatus') {
      getStatus().then(sendResponse);
      return true;
    }
    if (message.action === 'restore') {
      restoreFormData().then((restored) => sendResponse({ restored }));
      return true;
    }
    if (message.action === 'clear') {
      clearSavedData().then(() => sendResponse({ cleared: true }));
      return true;
    }
  });
})();
