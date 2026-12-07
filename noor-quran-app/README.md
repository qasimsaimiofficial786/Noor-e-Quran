# Noor al-Quran: run it on your computer

A free Quran app (Urdu and English translation, tafsir, hadith, Namaz guide). The app is a static website, so no database or login server is needed. A small Node server (no extra packages) serves it on your machine.

## Run it (3 steps)
1. Install **Node.js** (the LTS version) from https://nodejs.org. This also installs `npm`.
2. Open a terminal in this folder and run: `npm install` (it finishes at once, because there are no packages to download).
3. Run: `npm start`, then open **http://localhost:3013** in Chrome or Edge.

To use another port: `PORT=4000 npm start` (Windows PowerShell: `$env:PORT=4000; npm start`).

## Install it as an app
On http://localhost:3013 the browser treats the site as secure, so an **install icon** appears at the right end of the address bar in Chrome and Edge (also under the menu: Install Noor al-Quran). The app also shows an **Install app** tile at the top of its Menu page. On iPhone use Safari: Share, then Add to Home Screen.
For phones, put the site online on an https address (see `docs/PUBLISH.md`). Plain http addresses on your Wi-Fi network cannot be installed.

## What is in this folder
- `public/`: the website.
  - `index.html`: the landing page for search engines and new visitors.
  - `app.html`: the app itself (Quran, Hadith, Namaz guide, Quranic Gems, Tasbih, prayer times and more).
  - `share.html`: a share page with a QR code, a copy-link box and buttons for WhatsApp, Telegram, Facebook, X, Email and SMS. The app has the same page under Menu, Share this app.
  - `about.html`, `privacy.html`, `terms.html`, `contact.html`, `404.html`, `offline.html`.
  - `manifest.webmanifest`, `sw.js`, icons: install and offline support.
  - `qr.js`, `share-ui.js`, `share.css`: the share page code (the QR code is made on the device, nothing is sent anywhere).
- `server.js`: the Node server (compression, caching, security headers, a custom 404 page, `/healthz`).
- `scripts/`: `npm test` checks the site, `npm run seo -- https://your-domain.com` adds canonical, social and structured data tags and creates the sitemap, `npm run indexnow` notifies search engines.
- `docs/PUBLISH.md`: how to publish (Vercel and others). `docs/SEO-KIT.md`: the search and AI-visibility plan.
- `vercel.json`: settings for Vercel.

## What is new in this version
- A Tasbih counter on the Home page, linked to the full Tasbih screen so the count is the same in both places.
- A Share this app page (Menu, Share this app) and a public `share.html`.
- Ayah of the day and Hadith of the day were removed from Home.
- The colours of the app are a little deeper, and the web pages use the same green and cream look.
- Save and Share buttons on every question in Quranic Gems.

## Notes
- Optional offline data: the app can load Quran data from a `public/data/` folder if you add one. Without it, the app downloads the Quran from the Al Quran Cloud service when you first read, and keeps it for offline use.
- Bookmarks, notes and chat history stay in the browser on the user's device. Ask Noor searches app material locally, then can search Wikipedia when online. No OpenAI key or AI backend is used. Online search phrases go directly from the browser to Wikipedia.
- Ask Noor returns source-linked encyclopedia results when local app content has no match. It is not a general AI and cannot guarantee an answer to every question. Confirm religious rulings with a qualified scholar.
- Before a public launch, read the checklist at the top of `docs/PUBLISH.md` (scholar review, legal review, third-party terms).
