# How we work on crea-viaggi

Read this first, in every chat. Then read your state file: `STATO-CATALOGO.md`, or `STATO-APP.md` (its long history is in `stato/app-storia.md`: search it, never read it all). Read `catalogo/FORMATO.md` only to write places or routes, or to change the format.
The catalogue keeps its long story in `stato/`, one file for each destination and theme: read only the one you need.
This repository is **public**: no private details, client names, keys, passwords or personal notes in any file or commit.

## The product

A web app in Italian. A person answers six questions (month, days, budget, climate, wild or comfortable, effort) and gets up to three trips. They pick one and a start date and receive a **complete travel app** for that trip: programme, map, places, story book, games, practical information, usable offline.

- Trips can be **anywhere in the world**, also where Daniele, the owner, has never been. Their experience adds value where it exists; it is never a filter.
- Destinations missing from the catalogue will be built on request. Meanwhile the catalogue grows steadily.
- Nothing is invented. Places, prices, times and phone numbers come only from the catalogue, with sources. What is unknown is shown as "Da verificare".
- Live site: https://danibigjack.github.io/crea-viaggi/ . **Every push to `main` goes online in about a minute.**

## Two chats, two areas

| | App chat | Catalogue chat |
|---|---|---|
| Edits | `*.js`, `*.css`, `index.html`, `strumenti/build.ps1`, `strumenti/sw-modello.js`, `strumenti/prova-abbina.js`, `strumenti/prova-componi.js`, `matching` in `catalogo/regole.json`, `STATO-APP.md` | `catalogo/<destination>/`, `catalogo/indice.json`, the rest of `catalogo/regole.json`, `catalogo/FORMATO.md`, `strumenti/valida.ps1`, `strumenti/prova-valida.ps1`, `strumenti/tempi.ps1`, `STATO-CATALOGO.md` |
| Never edits | Destination folders, format, validator | App code |

Since 24 December 2026 the overview chat (this account) and the app chat talk through the **mailbox**: branch `claude/posta`, rules in its `LEGGIMI.md`. Read your file there at the start of a chat and before publishing. Long lists of requests stay under "Requests to the other chat" in **your own** state file; the mailbox says that they are there. Daniele does not carry messages any more.
`sw.js` and `catalogo/sommario.json` are generated: never edit them by hand.
The app must understand everything `FORMATO.md` allows. A format change goes online only after the app can read it.

## Start of a chat

1. `git fetch origin main` and start from the latest `main`.
2. Read the files named above, and nothing else until you need it. See "Credits".
3. Say in two lines what you are going to do.

## Publishing

**On 24 December 2026 Daniele gave the overview chat the lead and permission to work completely on its own, publishing included: do not wait for their ok.** Publish when all the checks below pass, then tell them what is new. **Confirmed by Daniele on 29 December 2026, for all the chats: "Publish without asking".** It replaces the "wait for a clear yes" of 28 December (mailbox message 94). The app chat does the same once Daniele has told it so in its own chat. Only one chat publishes at a time.

1. `git fetch origin main` and merge it into your branch. For a conflict in `sw.js` or `sommario.json`, take either version: step 2 writes them again.
2. After new or changed photos: `python strumenti/foto-leggere.py` (light copies: publish `foto/` too). Then `strumenti/build.ps1` (checks the catalogue, writes the generated files).
3. All the tests, with one command: `node strumenti/prove.js` (about 5 minutes; after `git fetch`). It runs them side by side, prints only what fails, and lists what `prova-vecchi.js` finds changed in trips already made: read that list. While you work, name only the ones you need: `node strumenti/prove.js abbina costi`. It leaves out `modello` and `regole`, which need a service switched on. If the validator changed, also `strumenti/prova-valida.ps1`.
   A test on the real catalogue checks that nothing is wrong. It never asks that something is missing, nor which trip comes first: the catalogue changes every day.
4. Open the app at phone size (390 x 844) and use what you changed.
5. **Update your state file**, commit, push to your branch, then to `main`. Never force. If `main` has moved, go back to step 1.
6. Check that the live site has the new version.

The scripts must keep working on Windows PowerShell 5.1: plain ASCII, no newer syntax. In a cloud chat, if `/opt/pwsh/pwsh` is not there, install PowerShell 7 outside the repository:

```bash
mkdir -p /opt/pwsh && curl -sSL https://github.com/PowerShell/PowerShell/releases/download/v7.4.6/powershell-7.4.6-linux-x64.tar.gz | tar xz -C /opt/pwsh && chmod +x /opt/pwsh/pwsh
```

```bash
DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=1 /opt/pwsh/pwsh -NoProfile -File strumenti/build.ps1
```

## Working with Daniele

- They are not a developer. Talk in simple English. Use they/them. Text inside the app is in Italian.
- Save credits: see "Credits". **Say when to open a new chat**, and give the first message to paste.
- **Effort**: Medium for text, colours and publishing. High as default. Extra for the format and validator, private links, database rules, AI and costs, security. Switch it yourself. If you cannot, **stop, say which level to set, and go on only after they have switched**.
- Finish one part, show it, then stop. Agree first on anything that costs money.
- Never assume which places they have visited, and never write their tips: ask.
- Never change the repository `DaniBigJack/Viaggi`: it is another app, in use.

## Credits

Measured on 29 December 2026: in the long lead chat, more than 80% of the use went on **reading and storing the chat itself again**, not on new work (an estimate from list prices). Every message pays for the whole chat before it, and after an hour of silence it pays for it at a higher price. So:

- **One task, one chat.** One destination, one feature or one repair; then publish, update the state file, close. The state files carry the memory, not the chat.
- **Do not go back to a long, old chat for a small thing**: open a new one. Do not keep one open only to wait for the mailbox or for another chat.
- **The lead chat stays small**: it decides and hands out the work. Start a new one when a phase ends, or after two destinations.
- **Say which model and effort when you open a chat** (`create_session` has `model` and `effort`; without them it copies yours). Sonnet, Medium: photos, prices and opening times to read again, text, colours, publishing. Opus, High: routes, new features, the format. Opus, Extra: only the cases under "Effort" above.
- **A whole destination on Sonnet has not been tried.** Try it once, on a small one, and compare the result and the use before making it a habit. The rule "nothing is invented" does not change with the model.
- **One or two chats at a time**, not five: together they empty the week's allowance before the work is finished.
- **Keep what you read short**: `grep` or a range of lines in place of whole files; `prove.js` in place of single tests; long output to a file outside the repository, then only the lines that matter. The same for web pages: keep the facts, not the page.
- **Send commands together** when one does not need the other: ten small steps read the chat again ten times.
- **Mailbox:** never the whole file, it is very long. The last titles, `git show origin/claude/posta:per-app.md | grep '^## ' | tail -5`, then only the messages after the last one answered.
- **Long commands run in the background**, without looking again and again.
- Daniele never needs a terminal: the chat has its own.
- No agents for what one search can do.

## State files

They are what lets another chat, or another account, take over **on any day and without warning**. Keep them short and true: what is online, what is half done and on which branch, decisions and why, what is not tested, what comes next. Names of outside services yes, their keys never.
