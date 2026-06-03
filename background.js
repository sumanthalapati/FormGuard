/**
 * FormGuard - background.js
 * Service worker: handles install events and message forwarding.
 */

chrome.runtime.onInstalled.addListener((details) => {
  console.log(`FormGuard installed (reason: ${details.reason})`);
});

chrome.runtime.onMessage.addListener((_message, _sender, _sendResponse) => {
  return false;
});
