# How to re-read published trips (instructions of Claude 3 for the re-reading chats, 30 December 2026)

The owner, Daniele, asked for work that does not need them: do not ask anything; when a choice is needed take the careful one and write it down. One task, then close. **You do not publish:** push only to your own branch; Claude 3 reads, tests and publishes.

**Read** only: `LAVORO.md`, `STATO-CATALOGO.md` ("Kept decisions" too: do not reopen them), the state of your destinations, the last messages of `da-claude-3.md` and `per-app.md` here. Never print whole JSON files: a small script outside the repository prints a route as a traveller sees it (day, base, stops with hours, length, `open`, `closed_days`, `closed_dates`, rides, driving, `plan_b`, `warning`, sunset), with the code of the app that computes the programme (`abbina.js` and what it uses) called from node, on every start date of the season.

**Start:** `git fetch`, your branch from the latest main, a message at the end of `da-claude-3.md` with the folders you take (next number, your chat's name). Never force-push.

**Look for, in this order**
1. Danger or being stranded: a walk, drive or boat that ends in the dark or after the last ride back (the `plan_b` too: moving a long walk to the afternoon is a mistake already found); roads, trails and boats out of season; heat, sea, snow not said.
2. A shut door: hours and closing days in every month of the route, the first and last days of the season, 1 May, 15 August, Easter, local holidays.
3. A day that cannot be done: driving and visits too long, no time to eat, a visit on a late arrival evening, last night too far from the airport, a tour whose meeting time or place does not fit.
4. Texts that contradict each other, a `plan_b` that sends people to a closed place or another town.
5. A doubtful fact: read the official page, correct it with source and date. Do not check again what was read in December 2026 unless something contradicts it.
Style alone is no reason to change a text.

**How**
- Correct what is sure. **Never change the order of the days, nights, titles or ids; never delete a published route or variant.** If more is needed, make the warning honest, write the proposal in the state file and tell Claude 3.
- No source, no fact; official pages first. If sources disagree: shorter hours, higher price, and say so. `open` is when a visit can sensibly START, chosen by us: never write it as an official last entry. `plan_b` at most 420 letters.
- robots.txt first, honest generic program name, one site at a time, stop at 403, 429 or a block page and do not try another way in; never the sites listed as closed. No names of the owner or the project in web requests.
- Simple natural Italian, same tone. Change only the lines you need.

**Before handing over**
1. Merge the latest main, install PowerShell as `LAVORO.md` says if missing, run `strumenti/build.ps1`, read its notes on your destinations.
2. `node strumenti/prove.js` in the background on the final text, nothing heavy beside it. If a test fails only because your correction changed the day it used, point it to an equivalent day without making it weaker, and say so. Wording: the question test wants "si controlla su <site>" where a season must be checked.
3. Look at the changed days at 390 x 844.
4. In the state file of each destination (`stato/viaggi.md` if it has none) a short list "Read again as a traveller, <date>": corrected, looked at, only proposals. Push, mailbox message.

**Do not touch:** app code, `servizio/`, the AI, database rules, privacy words, other destinations or branches, main, `sw.js` and `catalogo/sommario.json` by hand, the repository `DaniBigJack/Viaggi`.

**Save tokens:** no subagents, short outputs, commands together, long commands in the background. If your context gets past half, finish the destination you are on and stop there.

**At the end** one short message to the session that created you (`send_message`, "@parent"): commit, what was read, corrections in order of importance (one line each), proposals, test result. Then two lines in simple English for Daniele (not a developer; use they/them): what was found, that Claude 3 checks and publishes it, that the chat can be closed.

**Added 31 December 2026:** a note in `good_to_know` that holds all year needs `months` 1 to 12, even if the routes run only in some months: with fewer months the app shows it as a seasonal note and `prova-pagine.js` stops.
