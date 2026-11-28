// YouTube Auto CC
// Runs in the page's own JavaScript context ("world": "MAIN" in manifest.json)
// so it can talk to YouTube's player API directly.
//
// Each time a video loads, it turns captions on once, including auto-generated
// ("asr") tracks. If you change captions yourself (CC button, the "c" key or
// a player menu), it leaves that video alone. The next video gets captions again.

(() => {
  'use strict';

  const PLAYER_SELECTORS = ['#movie_player', '#shorts-player'];
  const POLL_MS = 500;    // how often to check the players
  const RETRY_MS = 1500;  // wait between attempts on the same video
  const MAX_TRIES = 4;    // give up on a video after this many attempts

  // Player states where the real video is loaded: 1 playing, 2 paused,
  // 3 buffering. -1 (unstarted), 5 (cued) and 0 (ended) are skipped, so
  // nothing happens before playback, or in the gap right after an ad.
  const ACTIVE_STATES = new Set([1, 2, 3]);

  // player element id -> { key, start, tries, last, done }
  const perPlayer = new Map();

  // When the user last touched caption controls themselves.
  let lastUserCaptionAction = 0;

  const safe = (fn, fallback) => {
    try { return fn(); } catch { return fallback; }
  };

  // A fresh id for every load of a video. The playback nonce (cpn) changes
  // when the same video is opened again, but not on seek, pause or quality.
  function playbackKey(player) {
    const data = safe(() => player.getVideoData(), null);
    if (!data || !data.video_id) return null;
    return { videoId: data.video_id, key: `${data.video_id}:${data.cpn || ''}` };
  }

  // Caption tracks listed in the video's own data. Empty array = no captions.
  // Returns null while the data for this video hasn't loaded yet.
  function listedTracks(player, videoId) {
    const resp = safe(() => player.getPlayerResponse(), null);
    if (!resp || safe(() => resp.videoDetails.videoId) !== videoId) return null;
    const tracks = safe(() => resp.captions.playerCaptionsTracklistRenderer.captionTracks, []);
    return Array.isArray(tracks) ? tracks : [];
  }

  function captionsAreOn(player) {
    if (typeof player.isSubtitlesOn === 'function') {
      return !!safe(() => player.isSubtitlesOn(), false);
    }
    const btn = player.querySelector('.ytp-subtitles-button');
    return btn ? btn.getAttribute('aria-pressed') === 'true' : false;
  }

  function adIsPlaying(player) {
    return player.classList.contains('ad-showing') || player.classList.contains('ad-interrupting');
  }

  // Prefer the browser's language, human-made over auto-generated.
  function pickTrack(tracks) {
    const lang = (navigator.language || 'en').toLowerCase().split('-')[0];
    const sameLang = (t) => (t.languageCode || '').toLowerCase().split('-')[0] === lang;
    const isAuto = (t) => t.kind === 'asr';
    return (
      tracks.find((t) => sameLang(t) && !isAuto(t)) ||
      tracks.find(sameLang) ||
      tracks.find((t) => !isAuto(t)) ||
      tracks[0]
    );
  }

  function turnOn(player, attempt, tracks) {
    if (attempt === 0) {
      // Same as pressing the CC button: YouTube picks its default track,
      // auto-generated included. Safe to call when captions are already on.
      if (typeof player.toggleSubtitlesOn === 'function') {
        safe(() => player.toggleSubtitlesOn());
        return;
      }
      const btn = player.querySelector('.ytp-subtitles-button');
      if (btn && btn.getAttribute('aria-pressed') === 'false') btn.click();
      return;
    }

    // Fallback: choose a track explicitly. Language + kind is enough for
    // YouTube to find it, auto-generated ones included.
    safe(() => player.loadModule('captions'));
    const track = pickTrack(tracks);
    if (track) {
      safe(() => player.setOption('captions', 'track', {
        languageCode: track.languageCode,
        kind: track.kind || '',
      }));
    }
  }

  function check(player) {
    const id = playbackKey(player);
    if (!id) return;

    let s = perPlayer.get(player.id);
    if (!s || s.key !== id.key) {
      s = { key: id.key, start: Date.now(), tries: 0, last: 0, done: false };
      perPlayer.set(player.id, s);
    }
    if (s.done) return;

    // The user changed captions on this video: never override that.
    if (lastUserCaptionAction >= s.start) {
      s.done = true;
      return;
    }

    if (adIsPlaying(player)) return;
    if (!ACTIVE_STATES.has(safe(() => player.getPlayerState(), -1))) return;

    const tracks = listedTracks(player, id.videoId);
    if (tracks === null) return;               // video data not ready yet
    if (tracks.length === 0 || captionsAreOn(player)) {
      s.done = true;                           // nothing to do, or finished
      return;
    }

    const now = Date.now();
    if (now - s.last < RETRY_MS) return;       // give the last attempt time
    if (s.tries >= MAX_TRIES) {
      s.done = true;                           // give up on this video
      return;
    }
    turnOn(player, s.tries, tracks);
    s.tries += 1;
    s.last = now;
  }

  function tick() {
    for (const sel of PLAYER_SELECTORS) {
      const player = document.querySelector(sel);
      if (player && typeof player.getVideoData === 'function') check(player);
    }
  }

  // Notice the user's own caption changes. Capture phase, so YouTube's
  // handlers can't hide the event from us. Only real (trusted) input counts.
  const CAPTION_CONTROLS = [
    '.ytp-subtitles-button',         // CC button on normal and embedded players
    '.ytp-settings-menu',            // gear menu, including Subtitles/CC
    'ytm-closed-captioning-button',  // CC button on Shorts
  ].join(',');

  document.addEventListener('click', (e) => {
    if (e.isTrusted && e.target instanceof Element && e.target.closest(CAPTION_CONTROLS)) {
      lastUserCaptionAction = Date.now();
    }
  }, true);

  document.addEventListener('keydown', (e) => {
    if (!e.isTrusted || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key !== 'c' && e.key !== 'C') return;
    const t = e.target;
    if (t instanceof HTMLElement && (t.isContentEditable || t.closest('input, textarea, select'))) return;
    lastUserCaptionAction = Date.now();
  }, true);

  setInterval(tick, POLL_MS);
  document.addEventListener('yt-navigate-finish', tick);
  tick();
})();
