# 🛡️ FormGuard

**Never lose form data again.** FormGuard is a Chrome/Edge browser extension that silently auto-saves everything you type in web forms — and restores it all with a single click.

## What It Does

- **Auto-saves every 5 seconds** — captures all visible form fields as you type
- **One-click restore** — if your page refreshes or session expires, click the icon and get everything back
- **100% local** — all data lives in your browser's local storage; nothing is ever sent to a server

## Why It Exists

You know the feeling: 20 minutes filling out a government form, a long job application, or a detailed support ticket — and then the session times out. The page refreshes. Everything is gone.

FormGuard exists to make that impossible. It works silently in the background on every page, saving your progress automatically.

## Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (toggle in the top-right corner)
4. Click **Load unpacked** and select the `FormGuard` folder

> **Edge users:** Go to `edge://extensions` and follow the same steps.

## How It Works

- **Auto-save** — scans all `input`, `textarea`, and `select` elements every 5 seconds. Password and hidden fields are excluded.
- **One-click restore** — matches saved values back to fields by `id`, then `name`, then `placeholder`. Restored fields flash green to confirm.
- **Local only** — no network requests, no backend, no account required.

## Privacy

- No data ever leaves your device
- Password and hidden fields are never saved
- You can clear saved data for any page at any time

## Roadmap

- [ ] Firefox support
- [ ] Per-field save indicator
- [ ] Export / import saved data
- [ ] Domain blocklist

## Contributing

Open an issue first, then submit a pull request.

## License

MIT
