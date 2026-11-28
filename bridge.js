// Passes the extension's settings to content.js.
//
// content.js runs in the page's own JavaScript context (so it can use
// YouTube's player API), and from there it can't read extension storage.
// This script runs in the extension's isolated context, reads the settings
// and writes them as JSON to <html data-yt-auto-cc="...">, which both
// contexts can see. It rewrites the attribute whenever a setting changes.

(() => {
  const publish = (settings) => {
    document.documentElement.dataset.ytAutoCc = JSON.stringify(settings);
  };
  const refresh = () => ytaccLoad().then(publish, () => {});

  refresh();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync') refresh();
  });
})();
