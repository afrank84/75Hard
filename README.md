# 75Hard

- 75hard-7f0.pages.dev

## Daily tracker

Serve the root over HTTPS or run `python3 -m http.server 8000` and visit localhost:8000.
The first visit starts Day 1 in local time. Change the start date in Settings.
Select previous days to correct entries. All six checks complete a day.
A missed day breaks the streak. Restart is manual to protect your history.
Old Markdown logs remain separate since a file alone does not verify completion.
Export a backup before clearing browser data or restarting. Offline use requires
one successful online load over HTTPS or localhost. Increment the cache version
in sw.js when changing assets.

## Two players

Both columns track the displayed date. Select a name for its calendar and settings. Rename each player in Settings.
Completed days determine the leader, then current streak. Equal scores tie.
Each person can restart separately. Backups cover the selected player.

## Two phones on Cloudflare Pages

1. Create a D1 database and run schema.sql in its SQL console.
2. Bind it as DB under Pages Functions. Deploy the repository root with
   Pages Functions enabled. No build command or secrets are required.
3. From the first phone choose Settings → Copy shared link. Open that link
   on the other phone before logging progress there. Select your own name.
   Both people can see and edit both profiles. Anyone else with the link
   can do the same. Keep it out of public posts.
4. Changes sync on edits and every 15 seconds while visible. Reopen the
   link to reconnect after clearing storage. Unrelated links create separate
   boards. Use Cloudflare rate limits for the API on a public deployment.

Run node --test tests/*.mjs on Node 24 for SQLite tests.
