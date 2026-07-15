# MBR2 Sponsorship Management — installable app package

This folder is a complete, installable web app (PWA). It contains:

```
index.html          the dashboard itself (unchanged logic, now a full installable app)
manifest.json        tells phones/computers how to install it (name, icon, colors)
service-worker.js    lets the app open even with no signal
icons/                app icons (regular, maskable, Apple touch icon, favicons)
```

Keep all of these files and folders together, in the same relative positions — `index.html` links to `./manifest.json`, `./service-worker.js`, and `./icons/…` by relative path.

## 1. Put it online

Installing to a phone requires the app to be served over **HTTPS** (browsers block service workers and install prompts on plain `http://`, though `file://` opening still works for basic use — see below). The simplest option, matching how your other tools are hosted:

1. Create (or reuse) a GitHub repository.
2. Upload this whole folder's contents to the repo root (or to a `/docs` folder — either works).
3. In the repo, go to **Settings → Pages**, set the source to that folder, and save.
4. GitHub gives you a URL like `https://your-username.github.io/your-repo/` — that's your install link.

## 2. Install on a phone

**Android (Chrome):**
Open the link above → tap the **⋮** menu → **Install app** (or tap the gold **📲 Install app** button that appears in the sidebar). It'll appear on the home screen and app drawer like any other app, opening full-screen with no browser bar.

**iPhone/iPad (Safari):**
Open the link above in Safari → tap the **Share** icon → **Add to Home Screen** → **Add**. iOS doesn't show an automatic install prompt, so this manual step is required.

## 3. Install on a computer

**Chrome / Edge (Windows, Mac, Linux, ChromeOS):**
Open the link → click the **install icon** in the address bar (or the **📲 Install app** button in the sidebar) → **Install**. It opens in its own window and gets a taskbar/dock/Start-menu icon like a native app.

## Notes

- The **📲 Install app** button in the sidebar only appears once the browser decides the app is installable (usually after the page has loaded once over HTTPS) — this is normal browser behavior, not a bug.
- Signing in, viewing already-loaded data, and using QR codes in App Hub work offline; anything that reads or writes the shared database (RC records, correspondence, etc.) still needs a connection, same as before.
- If you update `index.html` later, bump `CACHE_VERSION` at the top of `service-worker.js` (e.g. `mbr2-shell-v1` → `mbr2-shell-v2`) so installed copies pick up the change instead of serving a stale cached version.
