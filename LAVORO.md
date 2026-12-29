# How we work on crea-viaggi

Read this first, in every chat. Then read your state file (`STATO-APP.md` or `STATO-CATALOGO.md`). `catalogo/FORMATO.md` only when the work touches the catalogue or how the app reads it.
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

Since 24 December 2026 the overview chat (this account) and the app chat talk through the **mailbox**: branch `claude/posta`, rules in its `LEGGIMI.md`. Read the new messages of your file there at the start of a chat and before publishing, never the whole file ("Saving credits"). Long lists of requests stay under "Requests to the other chat" in **your own** state file; the mailbox says that they are there. Daniele does not carry messages any more.
`sw.js` and `catalogo/sommario.json` are generated: never edit them by hand.
The app must understand everything `FORMATO.md` allows. A format change goes online only after the app can read it.

## Start of a chat

1. `git fetch origin main` and start from the latest `main`.
2. Read the files named above.
3. Say in two lines what you are going to do.

## Saving credits

Everything a chat reads or prints is paid again at every following step. So:

- **Mailbox:** the files are very long. Only the titles, then only the messages after the last one answered: `git show origin/claude/posta:per-app.md | grep '^## ' | tail -5`, then `| tail -40`.
- **Big files** (`app.js`, `esperimenti.js`, `racconto.js`, `voli.js`, `crea.js`, `APP-COME-FUNZIONA.md`): search first, then read only those lines. The lines are long: add `| cut -c1-300`.
- **History** (`stato/`): search it, or read the one file of the destination.
- **While working,** only the tests of the part that changed. **All of them once, before publishing,** with one command that prints only what fails.
- **Long commands run in the background.** No checking again and again while they run.
- **No helper agents** unless Daniele asks: each one starts from zero and reads everything again.
- **One subject, one chat.** When it is finished: state file, publish, and a new chat for the next one.
- Daniele never needs a terminal: the chat has its own.

## Publishing

**On 24 December 2026 Daniele gave the overview chat the lead and permission to work completely on its own, publishing included: do not wait for their ok.** Publish when all the checks below pass, then tell them what is new. **Confirmed by Daniele on 29 December 2026, for all the chats: "Publish without asking".** It replaces the "wait for a clear yes" of 28 December (mailbox message 94). The app chat does the same once Daniele has told it so in its own chat. Only one chat publishes at a time.

1. `git fetch origin main` and merge it into your branch. For a conflict in `sw.js` or `sommario.json`, take either version: step 2 writes them again.
2. After new or changed photos: `python strumenti/foto-leggere.py` (light copies: publish `foto/` too). Then `strumenti/build.ps1` (checks the catalogue, writes the generated files).
3. All the tests, after `git fetch`: `node strumenti/prova-tutto.js`, in the background. It prints one line if all is well, otherwise only the NO lines and where the rest is. A new `prova-*.js` is included by itself. Then read in its folder what `vecchi.txt` says that people find changed. If the validator changed, also `strumenti/prova-valida.ps1`.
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
- Save credits. **Say when to open a new chat**: one per phase, or when a chat gets long. Give the first message to paste.
- **Effort**: Medium for text, colours and publishing. High as default. Extra for the format and validator, private links, database rules, AI and costs, security. Switch it yourself. If you cannot, **stop, say which level to set, and go on only after they have switched**.
- Finish one part, show it, then stop. Agree first on anything that costs money.
- Never assume which places they have visited, and never write their tips: ask.
- Never change the repository `DaniBigJack/Viaggi`: it is another app, in use.

## State files

They are what lets another chat, or another account, take over **on any day and without warning**. Keep them short and true: what is online, what is half done and on which branch, decisions and why, what is not tested, what comes next. Names of outside services yes, their keys never.
