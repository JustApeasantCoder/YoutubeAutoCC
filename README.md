# YouTube Auto CC

A small Brave (Chromium) extension that turns on YouTube captions automatically for every video, **including auto-generated captions**.

## Install in Brave

1. Open `brave://extensions` in the address bar.
2. Turn on **Developer mode** (top-right switch).
3. Click **Load unpacked** and pick this folder (`C:\@My APPs\YoutubeAutoCC`).
4. Reload any YouTube tabs that were already open.

To see the toolbar button, click Brave's puzzle-piece Extensions icon and pin **YouTube Auto CC**.

## Settings

Click the toolbar button to open the popup. Changes apply right away, including to the video you're watching.

| Setting | What it does | Default |
| --- | --- | --- |
| On/off switch | Pauses the extension. Captions you already have on stay on. The toolbar icon shows **OFF** while paused. | On |
| Auto-generated captions | When off, only human-made captions are used. Videos with only auto-generated captions are left alone. | On |
| Shorts | Turn captions on for Shorts too. | On |
| Caption language | Show captions in this language when the video has them. Human-made captions are preferred over auto-generated ones. **YouTube's choice** uses whatever YouTube picks. | YouTube's choice |
| Translate if missing | When the video has no captions in your language, show YouTube's auto-translation into it instead. | Off |

## How it behaves

- Each time a video starts playing, captions are switched on once. If the video only has auto-generated captions, those are used (unless you turned that off).
- If you change captions yourself (the CC button, the `c` key, or the gear menu), the extension leaves that video alone. The next video, or opening the same video again later, gets captions again.
- Videos with no captions at all are left alone.
- It does nothing while an ad is playing. After an ad before the video, captions come on when the real video starts.
- Works on normal watch pages and Shorts. It also runs inside YouTube players embedded on other sites.

After editing any file, click the reload icon on the extension's card in `brave://extensions`, then reload YouTube.

## Files

- `manifest.json`: extension setup (Manifest V3).
- `content.js`: the caption logic. It runs inside the YouTube page so it can use YouTube's own player controls.
- `bridge.js`: passes your settings to `content.js`, which can't read extension storage from inside the page.
- `settings.js`: the setting names and defaults, shared by the other scripts.
- `popup.html`, `popup.css`, `popup.js`: the toolbar popup.
- `background.js`: shows the **OFF** badge on the toolbar icon.
- `icons/`: toolbar icons.
