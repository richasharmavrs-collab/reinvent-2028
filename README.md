# REINVENT 2028 — release 2.0

A private, offline-first phone app with three connected trackers: the 60-day career sprint, daily fitness habits, and a long-term reading library.

## Updating an installed copy (recommended)
1. Open your existing app and choose Settings → Export my data. Keep the JSON backup safe.
2. Extract this ZIP. Replace the application files in your **existing** GitHub Pages repository with all files in this release, keeping them at the same existing site path. Commit/publish. Do not delete your existing browser storage or uninstall the old app.
3. Wait for the deployment, reopen the same HTTPS link online, refresh, then close and reopen the installed app. The header should say PRIVATE · V2. The service worker updates the offline cache. If still showing the old version, refresh again online after the new deployment is live.
4. Your unchanged task checkmarks, career day records, notes and existing start date are carried forward from the same browser/origin. Where a career task changed, its old checkmark is archived; affected days may reopen rather than falsely crediting a new task. Old third-niche scores and Week 4 reviews are archived under Settings. Earlier checklists are visible in Journal.
5. If using a different browser/device/site URL, go to Settings → Import backup and select the JSON exported from v1. Import replaces current records.

## First-time install
A Progressive Web App requires an HTTPS host (or localhost for testing). Opening index.html as a file may work as a preview but does not provide installation/offline caching.
- Create a GitHub Pages repository, upload all files in this ZIP to its root, and enable Pages deployment from main / root.
- Open the published URL on your phone. On Android Chrome, choose Install app or Add to Home screen; on iPhone Safari, choose Share → Add to Home Screen.
- Set your sprint start date and your separate personal goals start date in Settings.
- This ZIP is not an APK or a signed native iOS application. Hosting is not performed by this package.

## Daily use
- Today opens on the correct calendar-based career day and displays the current day's exercise, walk and reading goals.
- Tick completed career tasks and enter notes, wins, blockers and adjustments. Notes save while typing. Closing the career day is separate from personal habits; unchecked career tasks remain visible in Insights.
- Insights automatically recalculates as you open/refresh it: due and total tasks, overdue work, weekly progress, actual habit trends and recent reflections. Its summaries are deterministic statistics and reflection excerpts, not AI analysis.
- Habits: record 15 minutes of exercise, 15 minutes of walking, and a 20-page reading goal. Pick a past tracking date to update it. The monthly calendar and rolling 12-month history count only elapsed tracking days. An unrecorded day is not proof that an activity did not happen.
- Reading: add each book (title, optional author, optional total pages and already-read pages). Select the date/book and log actual pages read. If logged daily pages total 20+, the reading habit automatically ticks. Alternatively tick the goal manually; manual goal completion does not invent page counts. Save updates the selected book/date entry instead of duplicating it.
- Mark finished when you really finish a book; the currently selected reading date is recorded as the finish date. You can reopen a book if marked accidentally. Year-end review shows logged pages by book, books finished that year and reading-goal days. Pages already read before tracking affect overall book progress but not annual logged totals.
- Career sprint runs for exactly 60 days, including an 11-day decision phase. Fitness and reading continue independently beyond Day 60 and July 2028.
- Weekly Reviews and Niches are preserved. Investment Mastery, Venture Capital & Wealth Creation replaces business intelligence (including affected tasks, reviews and scores). Investment exercises are hypothetical educational exercises, not recommendations or guarantees of returns.

## Your privacy & backups
All records are localStorage on your phone/browser; no account, server, analytics or cloud sync is needed. Clearing browser data, changing the host URL, uninstalling a web app or switching browsers may erase or separate progress. Export a JSON backup from Settings regularly and before app updates. CSV export includes day-level habit checks and book-specific reading entries; use JSON for complete restoration. When more than one book is logged for a date, the CSV repeats that date's habit and total-page fields—deduplicate by date for daily totals. Import replaces current data after confirmation.

## Files
- index.html, style.css, app.js, plan.js
- manifest.webmanifest, sw.js, icon.svg, icon-192.png, icon-512.png
- README.md (these instructions)
