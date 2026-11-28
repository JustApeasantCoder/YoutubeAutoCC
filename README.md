# YouTube Auto CC

A small Brave (Chromium) extension that turns on YouTube captions automatically for every video, **including auto-generated captions**.

## Install in Brave

1. Open `brave://extensions` in the address bar.
2. Turn on **Developer mode** (top-right switch).
3. Click **Load unpacked** and pick this folder (`C:\@My APPs\YoutubeAutoCC`).
4. Reload any YouTube tabs that were already open.

## How it behaves

- Each time a video starts playing, captions are switched on once. If the video only has auto-generated captions, those are used.
- If you change captions yourself (the CC button, the `c` key, or the gear menu), the extension leaves that video alone. The next video, or opening the same video again later, gets captions again.
- Videos with no captions at all are left alone.
- It does nothing while an ad is playing. After an ad before the video, captions come on when the real video starts.
- Works on normal watch pages and Shorts. It also runs inside YouTube players embedded on other sites.
- If YouTube's default choice doesn't take, the extension picks a track itself. It prefers your browser's language, and human-made captions over auto-generated ones.

To pause it, switch it off on `brave://extensions`. After editing `content.js`, click the reload icon on the extension's card, then reload YouTube.

## Files

- `manifest.json`: extension setup (Manifest V3).
- `content.js`: the logic. It runs inside the YouTube page so it can use YouTube's own player controls.
- `icons/`: toolbar icons.
