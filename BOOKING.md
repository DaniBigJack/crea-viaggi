# "Vedi su Booking.com": ready and switched off

A second button under each place to sleep, below Google Hotels, which stays as it is. It opens Booking.com with the place, the nights and the number of people, passing through Stay22, which can pay Daniele a commission. Built on 25 December 2026, asked by the overview chat (mailbox, message 57). **Off: nobody sees it, nothing is asked of Stay22, the privacy page does not speak of it.** No account exists.

## Switching it on: three steps for Daniele

1. **Get the yes on the texts.** Show a lawyer "The words" and "Questions" below. The app must already be on your own address (`TRASLOCO.md`).
2. **Open the Stay22 account yourself**, with the new address of the app, and send the chat your affiliate number ("AID"). It is public, not a password: never send the password.
3. **Write "Switch on Booking.com" to the app chat.** When it says it is online, tap one button on your phone and check the place, the nights and the number of people.

To switch it off again, write "Switch off Booking.com": phones follow within minutes of the next opening.

**What the chat does at step 3**, all in one publication:

1. Compare the address in `config.js` with a link made by the "Link Generator" of the account. If they differ, the one of the account is right.
2. `config.js`, row `booking`: the number in `numero`, then `attivo: true`. With only one of the two there is no button.
3. `privacy.js`: the sentences below, with the lawyer's changes, and the date at the end of the page. `partner.js`, `NOTA`: the sentence on the commission, if it changed.
4. Two tests stop on purpose until they are changed: in `prova-componi` the lines "Booking.com: spento…" and "…acceso solo quello che non dà commissioni"; in `prova-pagine` the page "Booking.com spento, com'è online". A third one, "ogni ricerca accesa è nella pagina della privacy", stops if step 3 was forgotten.
5. `STATO-APP.md` and chapter 12 of `APP-COME-FUNZIONA.md`.

## How it works

- One row, `booking` of `PARTNER` in `config.js`; `partner.js` makes the link, `lettoHTML` in `app.js` shows it. Same stays, dates and people as the Google button, so no button where the catalogue has no words to search (Suðursveit), nor where a hotel is already saved.
- The link carries the affiliate number, the position of the town (from the catalogue, not the phone's), the two dates, the number of people, Italian and euros. Nothing else: no name, no code of the trip, no `campaign`. `rel="sponsored noopener noreferrer"`: Stay22 does not receive the page people come from either.
- Everybody counts as an adult, because the app does not ask for ages: the words near the button say to add the children there.
- Nothing is loaded before the tap. The security rule in `index.html` does not name Stay22 or Booking.com, so the page could not even do it by mistake.
- Not in the PDF: it goes to other people, away from the privacy page.
- The tests use a made-up number and stop the request inside the computer. **Never open these links from a chat or a test:** Stay22 counts every tap, and its terms do not allow using its tools to check how they work.

**Where few places were found** (`pochi`): there the button also says "Qui potreste trovare poche strutture: guardate anche Google Hotel." Counted on 25 December 2026 for one weekend and two people, fewer than 5 within 10 km. It is a hint for that weekend, not a fact about the town.

| Destination | Places |
|---|---|
| Iceland (11) | Húnavellir, Kerlingarfjöll, Eldborg, Barðaströnd, Sauðárkrókur, Varmahlíð, Búðardalur, Borðeyri, Egilsstaðir, Suðursveit, Vík |
| New Zealand (5) | Aoraki, Punakaiki, Kaikōura, Franz Josef, near Christchurch airport |
| Western Norway (3) | Flåm, near Sola airport, near Flesland airport |
| Finnish Lapland (3) | Inari, Äkäslompolo, near Ivalo airport |
| Northern Norway (2) | Senja, Stokmarknes |
| Yucatán (2) | Uxmal, Conhuás |
| Morocco (1), Japan (1) | Boumalne Dadès, Kii-Tanabe |

Kraków, Zakopane, the Turkish coast and every later destination were not counted: no sentence there.

## What Stay22 asks, read on its pages on 25 December 2026

| | A plain link (this button) | The map inside the app (not built) |
|---|---|---|
| Their terms | The site gives "all required notices" and gets "all necessary consents" ([terms](https://www.stay22.com/terms) of 11 November 2025, sections 8 and 9). They do not say which | The same words: the terms make no difference |
| Their manual | Nothing on privacy, cookies or how to call the link ([links](https://www.stay22.com/allezdocumentation), [parameters](https://dev.stay22.com/docs/allez/parameters)) | Nothing either |
| When something leaves the phone | Only after the tap | As soon as the page opens |
| Cookies | None from our page. After the tap, Stay22 and Booking.com are the sites people are on | Set inside our page |
| So, in our reading | A clear line next to the button and on the privacy page. Consent: see below | Consent before it loads |

**Is consent needed for a plain link? Not settled.** The European data protection authorities say that a link with a partner's number, made to pay a commission, falls under the same rule as cookies, and that this does not always mean asking for consent: it depends on the case ([EDPB guidelines 2/2023](https://www.edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf), points 49 to 51 and 56). Here the number is the same for everybody and says nothing about the person, and nothing leaves before a tap on a button that says where it goes. The French authority asks for consent for the trackers that count commissions ([CNIL, question 13](https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/FAQ)): those are set after the tap, on the other sites. The lawyer decides; if they want it, the words are ready below.

**What Stay22 receives** ([privacy policy](https://www.stay22.com/privacy) of 11 November 2025, sections 3, 6 and 9): address on the internet, browser, type of phone, system, time zone and region; from Booking.com, whether people booked, the price, the date, how many people and how many nights. It works also with companies in the United States and in Europe, and names no fixed time after which it deletes. **What Daniele can see** ([its manual](https://dev.stay22.com/llms-full.txt), list of the bookings): the name of the hotel, the town, the nights, the country and type of device of who booked, the commission. No field with a name, an email or a phone number.

## The words (draft: they wait for the lawyer)

**Next to the button** (`NOTA` in `partner.js`, used by every link with a commission):

> Se prenotate da qui, Daniele può ricevere una commissione.

To add, only once Stay22 or Booking.com has written it: "Per voi il prezzo non cambia." No page that we could open says it.

**Privacy page, "I link che apri tu"**, after the line on Google Hotel:

```js
  P.booking.attivo && P.booking.numero && '<b>Vedi su Booking.com</b> passa da Stay22, un\'azienda del Canada, e apre Booking.com con il posto dove dormire, le notti e in quanti siete. Stay22 registra il passaggio: vede il tuo indirizzo IP, il tipo di telefono e di browser, il fuso orario e la regione. Se prenoti, Booking.com gli dice quando, per quante notti, in quanti e a che prezzo, così Daniele può ricevere una commissione. Daniele vede l\'alloggio, le notti, il Paese da cui hai prenotato e la commissione, non il tuo nome.',
```

**Same page, the line with the rules of Google and WhatsApp**, at the end. The address of Booking.com has to be tried on a phone first, because it cannot be opened from a cloud chat:

```js
${P.booking.attivo && P.booking.numero ? ` Quelle di Stay22: ${fuori('https://www.stay22.com/privacy', 'Privacy di Stay22, in inglese')}. Quelle di Booking.com: ${fuori('https://www.booking.com/content/privacy.it.html', 'Informativa sulla privacy')}.` : ''}
```

**Same page, "Perché usiamo questi dati"**, after the companies of the United States:

```js
${P.booking.attivo && P.booking.numero ? ' Stay22 è in Canada e lavora anche con aziende degli Stati Uniti. Booking.com è nei Paesi Bassi.' : ''}
```

**Consent, only if the lawyer asks for it.** A small sheet at every tap; the answer is not saved, so nothing new stays on the phone:

> **Aprire Booking.com?**
> Il link passa da Stay22, che registra che arrivi da questa app: così Daniele può ricevere una commissione. Se non vuoi, usa «Cerca dove dormire»: da lì non riceve niente.
> [Apri Booking.com] [No, grazie]

## Questions

For the lawyer:

1. Is the line next to the button enough, or must it say "pubblicità" or "link affiliato"?
2. Is a notice enough for a plain link, or is the sheet above needed?
3. Stay22 says that it collects these data "on behalf of" the sites, and that it sends to the site whoever asks for their own data. Is Daniele responsible for them too, and is a contract on the data needed? None of the pages we read has one.
4. Daniele also sees the trips that are created, with dates and places: a booking could be matched with a trip. Is the sentence "non il tuo nome" enough?
5. Is Canada fine as it is? The European Commission accepts it for companies under the federal law (PIPEDA), and Stay22 is in Québec.

For Stay22, when the account is opened: do travellers pay the same price as without the link, and is there a contract on the data for European sites?
