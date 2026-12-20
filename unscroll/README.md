# Unscroll

**The social app that ends.** A mobile-first, installable PWA that keeps the parts of a
social app worth having — messages, stories and posts from people you follow — and removes
the parts built to hold your attention.

## What it does

- **No infinite scroll.** Posts arrive in explicit batches of 6, only when you tap
  *Show more*. When the list runs out it shows a **“You’re all caught up”** card. There is
  no scroll listener, no autoload, no next page hiding below the fold.
- **Only people you follow.** Feed, stories and inbox are all filtered by your following
  list. Unfollow someone in **You → Following** and they disappear from everything; nothing
  recommended ever takes their place.
- **Stories don’t roll.** Tap a story, it plays for ~5 seconds, then stops at its own end.
  It never auto-advances into the next person. Seen stories fade to grey.
- **Messages from your circle only**, with a composer, unread badges and a typing
  indicator (replies are canned demo lines).
- **No tracking, no accounts.** All content is fictional demo data in `data.js`; your
  likes, saves, follows and messages live in `localStorage` on your device.
- **Installable.** `manifest.webmanifest` + `sw.js` + PNG icons (192/512/maskable/180).
  The service worker precaches the app shell so the app opens offline; `beforeinstallprompt`
  is captured for the in-app install button, with an iOS Share-sheet hint as fallback.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App shell: view container, tab bar, story viewer, overlays, onboarding |
| `styles.css` | Design system (dark, mobile-first, safe-area aware, reduced-motion support) |
| `app.js` | State, hash router, views, story viewer, sheets, install/SW wiring |
| `data.js` | Demo accounts, stories, posts, conversations (all fictional) |
| `manifest.webmanifest` | PWA manifest (standalone, portrait, shortcuts) |
| `sw.js` | Service worker: precache shell, network-first navigations, cache-first assets |
| `icons/` | PNG icons generated with ImageMagick |

## House rules

- Content loads in batches you ask for; the end of the list is a feature, not a bug.
- If you add a feature, it must not scroll itself, autoplay, or pull in strangers.
- Everything stays local. No network calls, no analytics, no real Instagram API.
- Reduce motion (`prefers-reduced-motion` or the in-app toggle) disables story auto-advance.

## Run it

It’s a static folder — open `index.html` via any static host, e.g.:

```sh
python3 -m http.server 8000
# → http://localhost:8000/unscroll/
```

To install it, serve it over HTTPS (GitHub Pages is fine) and use the in-app
**Install Unscroll** row, or the browser’s Add-to-Home-Screen.
