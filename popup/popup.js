/**
 * FormGuard - popup.js
 */

function timeAgo(timestamp) {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min${minutes !== 1 ? 's' : ''} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours !== 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days !== 1 ? 's' : ''} ago`;
}

function setStatus(hasSavedData, savedAt, fieldCount) {
  const statusIcon = document.getElementById('statusIcon');
  const statusText = document.getElementById('statusText');
  const restoreBtn = document.getElementById('restoreBtn');
  const clearLink = document.getElementById('clearLink');

  if (hasSavedData) {
    statusIcon.textContent = '✅';
    statusText.textContent = `Form saved — ${fieldCount} field${fieldCount !== 1 ? 's' : ''} — ${timeAgo(savedAt)}`;
    restoreBtn.disabled = false;
    clearLink.style.display = 'block';
  } else {
    statusIcon.textContent = '⏳';
    statusText.textContent = 'Watching for forms…';
    restoreBtn.disabled = true;
    clearLink.style.display = 'none';
  }
}

function showFeedback(message, isError = false) {
  const feedback = document.getElementById('feedback');
  feedback.textContent = message;
  feedback.style.color = isError ? '#ef4444' : '#22c55e';
  feedback.style.display = 'block';
  setTimeout(() => { feedback.style.display = 'none'; }, 3000);
}

function showUnavailable() {
  document.getElementById('statusIcon').textContent = '⚠️';
  document.getElementById('statusText').textContent = 'Not available on this page';
  document.getElementById('restoreBtn').disabled = true;
  document.getElementById('clearLink').style.display = 'none';
}

document.addEventListener('DOMContentLoaded', async () => {
  let activeTabId = null;

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id ||
        tab.url?.startsWith('chrome://') ||
        tab.url?.startsWith('edge://') ||
        tab.url?.startsWith('about:')) {
      showUnavailable();
      return;
    }
    activeTabId = tab.id;
  } catch {
    showUnavailable();
    return;
  }

  async function refreshStatus() {
    try {
      const response = await chrome.tabs.sendMessage(activeTabId, { action: 'getStatus' });
      if (!response) { showUnavailable(); return; }
      setStatus(response.hasSavedData, response.savedAt, response.fieldCount);
    } catch {
      showUnavailable();
    }
  }

  await refreshStatus();

  document.getElementById('restoreBtn').addEventListener('click', async () => {
    try {
      const response = await chrome.tabs.sendMessage(activeTabId, { action: 'restore' });
      if (response && typeof response.restored === 'number') {
        showFeedback(`✅ Restored ${response.restored} field${response.restored !== 1 ? 's' : ''}!`);
      } else {
        showFeedback('Nothing to restore.', true);
      }
    } catch {
      showFeedback('Could not restore — try reloading the page.', true);
    }
  });

  document.getElementById('clearLink').addEventListener('click', async (e) => {
    e.preventDefault();
    if (!confirm('Clear all saved form data for this page?')) return;
    try {
      await chrome.tabs.sendMessage(activeTabId, { action: 'clear' });
      showFeedback('Saved data cleared.');
      await refreshStatus();
    } catch {
      showFeedback('Could not clear data.', true);
    }
  });
});
