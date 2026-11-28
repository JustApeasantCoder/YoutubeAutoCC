// Shows an "OFF" badge on the toolbar icon while the extension is switched off.

importScripts('settings.js');

async function updateBadge() {
  const { enabled } = await ytaccLoad();
  await chrome.action.setBadgeBackgroundColor({ color: '#5f6368' });
  await chrome.action.setBadgeText({ text: enabled ? '' : 'OFF' });
}

chrome.runtime.onInstalled.addListener(updateBadge);
chrome.runtime.onStartup.addListener(updateBadge);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.enabled) updateBadge();
});
