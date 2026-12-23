# State of the app

Owner: the app chat. Update it before every publication. Rules: `LAVORO.md`.

## Phases

| Phase | What | State |
|---|---|---|
| 0 | The trip app, with southern Albania as example | Online |
| 1 | Catalogue format and validator | Online, now format 2 |
| 2 | Six questions, up to three proposals, no AI | Online |
| 3, part 1 | A proposal and a date become a complete trip, with a link | Online |
| 3, part 2 | Database: private links | **Next** |
| 4 | AI, with cost limits | To do. Scope in the brief (Daniele has it, not in the repository) |
| 5 | Privacy page and final security check | To do |

## How it works

Static site, no framework. `build.ps1` only writes the generated files.

- `loader.js`: theme, then what the address asks for. Nothing = questions; `?v=<id>` = a created trip; `?t=albania-sud` = the example.
- `abbina.js`: from six answers to proposals. Calculations only. Reads only `catalogo/sommario.json`, so the app opens fast with any number of destinations.
- `crea.js`: questions, proposals, preview, "Quando parti?", "I tuoi viaggi".
- `viaggi.js`: the trip's address (`destination.route.date.answers`), the list on this phone, the offline copy.
- `componi.js`: builds the whole trip from the catalogue, on the phone, without AI. Only that destination is read.
- `app.js`: the five screens. `archivio.js`: what the person does, only on their phone. `art.js`: drawings. `esperimenti.js` and `.css`: story book.
- `pwa.js`, `strumenti/sw-modello.js`: install, offline, updates. Cache names start with `creaviaggi-`, because another app on the same site deletes those that start with `viaggi-`.

## Next: phase 3, part 2

- A private link for each trip that cannot be guessed. Today's links hold only route, date and answers. **Links already sent must keep working.**
- The creator can delete the trip for everyone. Automatic deletion after 12 months without being opened.
- Daniele can see the created trips, and the app says so **before** creation: "Daniele può vedere i viaggi creati qui, per migliorarli e aiutarti. Non servono dati personali."
- No account, name, email or phone number.
- A new Firebase project, separate from the one of the other app, created by Daniele with their own Google account. First explain costs and steps, then wait for their ok.
- Database rules are tested: nobody can list trips, read one without its link, or delete another person's.

## Not tested

- A real iPhone (Safari), and the interactive map there.

## Known points

- The app already shows `tip`, `guide`, `pickup` and `entry`, but no real entry has them yet: look at the first ones. `tested` on a route is not shown.
- For phase 5: fonts come from Google and the map from OpenFreeMap. Both must be on the privacy page.

## Requests to the other chat

None.
