# Publishing Noor al-Quran

The website is static, with an optional Node endpoint for Ask Noor AI. Quran reading and local Ask Noor search work without the endpoint. To use AI, deploy to a host that runs the included Node function and set its OpenAI API key as a private environment variable.

## 0. How the site is arranged
- `index.html` is a fast static landing page for search engines and new visitors. It has an **Open the app** button.
- `app.html` is the app itself (not indexed on purpose). Installed copies start here.
- `share.html` is the share page. `about.html`, `privacy.html`, `terms.html`, `contact.html`, `404.html`, `offline.html` are the other pages.
- `SEO-KIT.md` explains the search and AI-visibility plan. After you know your address run `npm run seo -- https://your-domain.com` (needs Node), deploy, then run `npm run indexnow`.

## 1. Before you publish (please read)
- [ ] **Scholar review.** The Namaz guide (Arabic texts and steps), the Quranic Gems questions and the hadith topics have not been certified by a scholar. The app says so on its About Gems content note and on the legal pages. When a scholar has reviewed them, update the wording in `terms.html`, `about.html` and the in-app notice.
- [ ] **Legal review.** `privacy.html` and `terms.html` describe how the app works today. A lawyer should review them, add your legal name, and add the governing law that applies to you.
- [ ] **Third-party terms.** Check the terms of the services the app uses and make sure public use and attribution are allowed: Al Quran Cloud (api.alquran.cloud), Islamic Network CDN (cdn.islamic.network) and the hadith data set served by jsDelivr (cdn.jsdelivr.net). The in-app Credits section lists the sources.
- [ ] **Version.** The app shows version 2.3, build 94 in its Settings. Change `VER` near the top of the script in `index.html` if you want a different number.
- [ ] **Contact.** The feedback email is set to qasimsaimiofficial@gmail.com in the app and on the pages.

## 2a. Host it on Vercel (recommended for you)
1. Import the repository into Vercel, or install Node.js and run `npx vercel` in this folder.
2. Use the included `vercel.json` configuration. It serves the `public/` folder and deploys `api/chat.js` as the `/api/chat` Node function.
3. Run `npx vercel --prod` to publish. Vercel gives you an https address that ends in `.vercel.app`. You can add your own domain in the Vercel dashboard.
4. In Vercel Project Settings → Environment Variables, set `OPENAI_API_KEY` and optionally `OPENAI_MODEL`, then redeploy. Never put the key in public files or source control. Without it, Ask Noor AI stays unavailable but local search still works.
`vercel.json` already sets the security headers (including HTTPS-only for a year), stops the app and `sw.js` from being cached too long, and sets the right type for the manifest.

### The Install app option
- **Android and desktop Chrome or Edge:** once the site is on https, the browser shows an install icon in the address bar, and the app shows an **Install app** tile at the top of the Menu page.
- **iPhone and iPad:** Safari has no install button. The same tile shows the steps: Share, then Add to Home Screen.
- The tile hides itself once the app is installed.
- If the icon does not appear, open the site in a fresh tab, reload once so the service worker installs, and check that `/manifest.webmanifest` and `/sw.js` open without errors.

## 2b. Other hosts
- **Netlify:** open app.netlify.com/drop and drag this folder in. HTTPS is automatic. Security headers need extra setup on this host, so Vercel is the better fit.
- **Cloudflare Pages:** create a project, choose direct upload and upload the folder. Security headers need extra setup on this host.
- **GitHub Pages:** put the folder contents in a repository, then Settings, Pages, deploy from the main branch. `.nojekyll` is included. The security headers in `vercel.json` do not apply here.
A custom domain is optional. HTTPS is required for installing the app and for offline mode.

## 3. After it is live
1. Open the site on an Android phone in Chrome and an iPhone in Safari. Check that Add to Home Screen works.
2. Turn on airplane mode and reopen the app. Pages you have opened and any downloaded books must still work.
3. Open `/privacy.html`, `/terms.html`, `/about.html` and `/contact.html`. Open a wrong address to see `404.html`.
4. Test Send feedback, Share, bookmarks and Reset in Settings.
5. Add a sitemap if you want search engines to find the pages. It needs your final domain, so create `sitemap.xml` after you choose it.

## 4. Google Play (optional)
You can wrap the live site as an Android app with PWABuilder (pwabuilder.com) or Bubblewrap. You will need:
- The live HTTPS address, plus the signing key and a `/.well-known/assetlinks.json` file that PWABuilder generates for you.
- A privacy policy address: use your `privacy.html` address.
- The Data safety form. The app has no accounts, ads or analytics, and keeps data on the device. It uses location, microphone and notifications only when you use those features.
- A content rating and a short description.
Apple's App Store needs a Mac and more work. Installing from Safari is the simpler route for iPhone users.

## 5. Files
- `scripts/set-domain.js`, `scripts/indexnow.js`, `public/seo/jsonld.template.json`, `SEO-KIT.md`: search setup.
- `vercel.json`: headers for Vercel. A Content Security Policy is set in report-only mode: test the app, then change `Content-Security-Policy-Report-Only` to `Content-Security-Policy` in `vercel.json` to enforce it.
- `about.html`, `privacy.html`, `terms.html`, `contact.html`, `404.html`, `offline.html`, `legal.css`: the pages.
- `manifest.webmanifest`, `sw.js`, `icon-*.png`, `apple-touch-icon.png`, `favicon.png`, `og-image.png`: install, offline and sharing files.
- `robots.txt`, `.nojekyll`: hosting files.

When you change the app, edit `index.html` and change the version number inside `sw.js` (`const V="noor-v1"`) so phones fetch the new copy.
