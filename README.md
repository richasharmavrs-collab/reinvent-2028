# REINVENT 2028 — installable offline-first app

## What's included
- 60-day daily task plan across eight weeks
- Task checkboxes, daily notes and day closure/reopening
- Daily journal/history
- Eight weekly review forms
- Three-niche scorecard
- Local autosave, JSON export and import backup
- PWA manifest and service worker for install/offline use

## Important privacy and storage note
Progress is stored in the browser's localStorage on this device/browser. It is not uploaded to a server and there is no account or cloud sync. Clearing browser data, using a different browser, or changing devices will not automatically move your progress. Use **Settings → Export my data** regularly.

## Install on your phone
A Progressive Web App must be served from HTTPS (or localhost). It cannot be installed by opening the HTML file directly.

### Easiest route: GitHub Pages
1. Create a GitHub account if you don't already have one.
2. Create a new public repository, e.g. `reinvent-2028`.
3. Upload `index.html`, `manifest.webmanifest`, `sw.js`, and `icon.svg` to the repository root.
4. In repository Settings → Pages, choose deploy from the `main` branch and `/ (root)`.
5. Wait for GitHub Pages to publish the HTTPS site.
6. Open the published URL on your phone:
   - Android/Chrome: browser menu → **Install app** or **Add to Home screen**.
   - iPhone/Safari: Share → **Add to Home Screen**.
7. Open the installed app. Set your sprint start date in Settings if you want a date other than today.

## Using the app
- Open **Today**, tick off tasks and save notes.
- Tap **Close this day** when finished. You can reopen a day later.
- Use **Weekly reviews** to reflect on each week's work.
- Use **Niche scorecard** to rate the three options as you gather evidence.
- Export a JSON backup regularly.

## Notes
- The programme starts on the date set in Settings; Day 1 is that date.
- The schedule is a structured daily breakdown of the 60-day plan. Tasks can be edited in the source if desired.
- The app works offline after its first successful load from the HTTPS site.
