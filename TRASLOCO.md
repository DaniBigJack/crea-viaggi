# Two things that are ready and switched off

The move to another address, and the pages that Google can find. Both wait for the day when Daniele buys their own name, decided on 25 December 2026 for when the app is finished: see "What only Daniele can do" in `STATO-APP.md`. Nobody needs this file before that day.

## If the app moves to another address

**Ready since the night of 24 December 2026, switched off.** Decided on 25 December 2026: the new address is a name of Daniele's own, bought when the app is finished; until then the app stays on GitHub, without a step in between. It must happen before the app sells trips or earns commissions.

Why: the rules of GitHub Pages say that it may not be used to run an online business or a site mainly for sales ("GitHub Pages limits", docs.github.com). A free app without commissions is another thing; one that sells trips or earns commissions should not stay there. A second good reason: the app shares its address with the other app of Daniele (`danibigjack.github.io/Viaggi/`), and pages of the same address can read what the other keeps on the phone. That repository is never touched.

The plan: **a name of Daniele's own** (a `.it` costs about 11 euros a year), with the files on **Firebase Hosting**, in the project that already has the database. With a name of their own the host can change again and nobody notices. Free part: 10 GB of files and 360 MB of transfer a day, then $0.026 and $0.15 per GB, with no spending cap (firebase.google.com/pricing, 24 December 2026). Measured that day: about 1 MB for the first page with the app saved, 1 to 2.5 MB more for a trip with all its photos, almost nothing afterwards; so some 100 new people a day are free. Not good: Netlify's free plan (every publication costs credits, about 20 a month), Vercel's (not for business). Cloudflare is free without a limit, but its static files do not answer to requests for a piece of a file, which Safari needs for the music of the book.

**How trips survive** (all tried by `prova-trasloco.js`)

- The browser ties what it saves to an address: list of trips, creators' keys, ticks, stamps, copies for offline use. So the old address keeps a **small page** (`strumenti/vecchio-indirizzo/`) that opens the new one with the same `?v=` and `#creatore=`, and hands over what the phone had.
- It travels in the link after `#trasloco=`, compressed: what is after `#` is never sent to a server. `trasloco.js` packs and unpacks, `loader.js` loads it only for these links and cleans the address first, because the keys are in there. Like the personal link, it stays in the history of that person's own browser.
- **On `github.io` these links do nothing** (`TRASLOCO` in `loader.js`), so today nothing of this can be used on the live site. If the new address were ever another `github.io` one, change that line.
- Such a link can be written by anybody: only known keys with simple values are accepted, and nothing that is already there changes. Tried with some 800 links with wrong values in every place: no page breaks. The same pack is opened once, so what somebody deletes does not come back.
- **The last `sw.js` of the old address** replaces the app's one like any update. It shows the small page if the new address answers within four seconds; if not, it opens the old saved copy, so who is travelling without network still has the programme.
- Icon on the Home screen: it goes on working through the small page, which explains how to change it. On iPhone the new icon starts without ticks and stamps, and the page says so.
- "Salva il tuo link" appears again on purpose: the personal link has the new address.
- What the phone had at the old address stays there too, also after "Togli da questo telefono" in the new one: nobody can clear it from outside. At the new address the privacy page says it (`GITHUB` in `privacy.js`).
- The privacy page names GitHub or Firebase by itself, from the address where it is opened. **Daniele has not yet said yes to the words for Firebase** (`GITHUB` in `privacy.js`); when they do, change its date too.

**Traps**

- **Never set a custom domain in the GitHub Pages settings, never delete, rename or hide this repository, never remove `sw.js` from the old address.** Tried: with a redirect or without `sw.js`, a phone that has the app stays on its old copy for ever, and its trips and keys never arrive.
- The small page stays for as long as links are around: a trip lives 12 months after it was last opened.

**The order of the move.** D = Daniele, the others the app chat.

1. D: the address, the yes to the words of the privacy page.
2. D: in Google Cloud Shell (shell.cloud.google.com, account of the project), paste the block below. It lets this repository, only from `main`, publish the site: no key to keep. It prints a line that starts with `projects/`.
3. D: in GitHub, Settings, Secrets and variables, Actions, Variables: `ACCESSO_GOOGLE` = that line, `SITO_NUOVO` = `si`. From now on every push to `main` goes to both places. In Firebase, Hosting, "Release storage settings": keep 10 versions, because every publication counts 86 MB.
4. Run the action "Nuovo indirizzo" and try the app on the free address of the project (`trip-planner-dani.web.app`, or the site named in `firebase` of `sito.json`): `?daniele`, a trip created and deleted, the music of the book on a real iPhone.
5. D: Firebase, Hosting, "Add custom domain", and the lines it asks for in the settings of the name. Authentication, Settings, Authorized domains: add it, for `?daniele`. If the web key was limited to the address of the site, add it there too.
6. `strumenti/sito.json`: `indirizzo` = the new one, `vecchio` = `https://danibigjack.github.io/crea-viaggi/`. Build, all the tests, publish. The AI of «Cambia qualcosa» answers only the address in `ORIGINE` of `servizio/parole/worker.js`: from step 3, when two addresses are alive, it must accept both; until then the new one has only the simple words.
7. `node strumenti/pubblica.js`, then put the content of `strumenti/uscita/vecchio/` alone in a new branch `vecchio-indirizzo`.
8. D: GitHub, Settings, Pages, Branch: `vecchio-indirizzo`, Save. **This is the move.** To go back, choose `main` again: tried, the app is there again at the second opening.
9. Open an old link on a phone that had the app. Then the address in `LAVORO.md`, in the texts and in the partner accounts, and the pages for Google.

```bash
P=trip-planner-dani; R=DaniBigJack/crea-viaggi; S=pubblica-sito@$P.iam.gserviceaccount.com; gcloud config set project $P
gcloud services enable iamcredentials.googleapis.com sts.googleapis.com firebasehosting.googleapis.com
gcloud iam service-accounts create pubblica-sito --display-name="Pubblica il sito"
gcloud projects add-iam-policy-binding $P --member="serviceAccount:$S" --role=roles/firebasehosting.admin --condition=None
gcloud iam workload-identity-pools create github --location=global
gcloud iam workload-identity-pools providers create-oidc crea-viaggi --location=global --workload-identity-pool=github --issuer-uri=https://token.actions.githubusercontent.com --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" --attribute-condition="assertion.repository=='$R' && assertion.ref=='refs/heads/main'"
N=$(gcloud projects describe $P --format='value(projectNumber)')/locations/global/workloadIdentityPools/github
gcloud iam service-accounts add-iam-policy-binding $S --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/$N/attribute.repository/$R"
echo "projects/$N/providers/crea-viaggi"
```

**The files.** `strumenti/pubblica.js` writes two folders in `strumenti/uscita/` (not in GitHub): `sito/` for Firebase, with only the files of the app (no `.md`, no `strumenti/`) and the headers, and `vecchio/` for the old address. `.github/workflows/pubblica.yml` publishes the first one; it does nothing without `SITO_NUOVO`.

**Tests.** `node strumenti/prova-trasloco.js` (15 seconds, Playwright): 27 of 27, from an address of this computer to another. Run it when `trasloco.js`, `loader.js`, `viaggi.js`, `pwa.js` or `sw-modello.js` change. Tried also in WebKitGTK, the engine of Safari, with a link of 50,000 letters; and the folder for Firebase in its simulator (addresses, headers, missing pages) and with `prova-pagine.js`.

**Not tried:** a real iPhone, also from the icon; the real Firebase Hosting, so the block above, the action and the music; `?daniele` at the new address.

**Files of the tickets and photos of the diary do not move** (2 January 2027): `trasloco.js` carries only localStorage, and photos and PDFs are in IndexedDB (`crea-viaggi-file`). On the new address a ticket keeps its words and code and says that the file is missing. Before a move: carry them too, or say it in the notice.

## Pages for Google

Asked by the overview chat (point 5 of its list), done on 24 December 2026. **Ready and switched off: nothing of this is online.** It waits for Daniele's own name, bought when the app is finished.

Why: the app is one page that asks questions, so Google has nothing to read, and `index.html` has `noindex` on purpose: the private trips (`?v=`) use the same file. The pages for Google are separate, in `viaggi/`: one list, one page for each destination, one for each route. On 25 December 2026: 60.

**How it works**

- `strumenti/pagine.js` writes them from the catalogue, with the same calculations as the app (`abbina.js`, `componi.js`, `costi.js`, `voli.js`): days, map, months with temperature and cost, where to sleep, what to book, photos with author and licence, sources. A price that is missing is said to be missing. Nothing is written by hand and there are no invented words. `build.ps1` runs it, so a new destination gets its pages by itself.
- `strumenti/pagine.css`: their style, the colours of `app.css`. The pages have no JavaScript and call nobody outside. Letter sizes are in `rem`, so they follow the size chosen in the browser.
- To see them while they are off: `node strumenti/pagine.js --guarda`, then `http://localhost:8124/viaggi/`. It writes nothing.
- The orange button opens `#apri-<route>` in the app: `apri()` in `crea.js` shows that trip also to somebody who has not answered the questions (`risposte()` in `abbina.js` gives answers that fit the route, any month). Answers already given stay if they fit; if not, "Rimetti com'era" brings them back.
- `sw.js` answers every page of the site with the app. One line in `strumenti/sw-modello.js` leaves `viaggi/` to the network. **That line must be online some days before the pages**, or a phone that has the old `sw.js` shows a broken page. It can go online now: it changes nothing else.
- `strumenti/prova-google.js` (half a minute, Playwright) tries everything in memory, also while the pages are off: links, titles, photo credits, the address, 390, 320 and 1280 px, text at 200%, every button, a phone that already has the app. **Run it before every publication once the pages are on.** axe finds nothing on the pages, light and dark.

**The address is in one place,** `strumenti/sito.json`:

| Key | What |
|---|---|
| `indirizzo` | The full address of the site, with `/` at the end. `sitemap.xml`, the pages and the picture of the messages in `index.html` follow it |
| `pagine` | `true` writes `viaggi/`, `sitemap.xml` and, only if the site is at the root of its address, `robots.txt`. `false` deletes them |
| `google` | The name of the file that Search Console gives ("HTML file" method), or empty |

After a change: `node strumenti/pagine.js`, then `build.ps1`. Never edit `viaggi/` by hand.

**To switch them on**

1. Daniele buys the name ("If the app moves to another address"). Better before than after: Google needs weeks to follow a change.
2. The line of the service worker has been online for some days.
3. `indirizzo` and `pagine` in `sito.json`, build, all the tests, publish.
4. Daniele signs in to Google Search Console and adds the site; the file name goes in `google`, publish again, then give Search Console `sitemap.xml`. In a folder such as `/crea-viaggi/` Google does not read `robots.txt`: not a problem, without one everything may be read.

**Only Daniele can decide**

- The address, and the day the pages go online.
- One more sentence in the privacy page: the pages have links to the sources, which are other sites. Today it names only the authors of the photos, Viaggiare Sicuri and MET Norway.
- Whether the pages say how the texts were made. Google suggests thinking about it when texts are written with automatic help ("Creating helpful content", developers.google.com, read on 24 December 2026). Daniele has not visited many of these places, and the pages already say so.

**What to expect.** Google does not promise to show a page. It can treat many pages made from a template as spam if they do not help the reader ("Spam policies", same site): so each page is a whole trip, not a door to the app. If a new destination has little text, it is better to wait before giving it pages.

**Not tried:** a real iPhone, Google's own test of the data in the pages (it needs a public address), and how Google shows them.
