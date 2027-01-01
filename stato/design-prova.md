# Test with fresh eyes (31 December 2026)

**These are seven simulated people, not real users.** One chat played them, one touch at a time,
deciding from screenshots. Phone 390 x 844, Chromium, local server, service workers blocked,
commit `5b0264f`. Never the live site. «Crea il mio viaggio» was never touched.

Limits of this test: every non-GET request was blocked, so the AI that reads a sentence never
answered; the weather service was blocked too. No real phone, no Safari, no real share sheet
(it was replaced, to see what it receives). Touches and screens are approximate.

## Results

| Who and task | Done | Touches | Screens scrolled | Where they stopped |
|---|---|---|---|---|
| 1. Two friends: May, no licence, choose and send | Yes, with effort | 11 (+1 friend) | ~8 | «Manda a chi viene con te» |
| 2. Mother, two children: total for four first | Yes, late | 12 | ~6 | «4.000 € per 4 persone, senza il volo» |
| 3. Man of 68: calm, by train, no writing | Partly | 9 | ~4 | A trip whose text says «Due treni comodi» |
| 4. Iceland in July: which one | Yes, with effort | 4 | ~7 | List of 8 trips |
| 5. One long sentence | Yes | 4 | ~2 | Five trips |
| 6. Day 2, in the car: next, bed, help | Yes | 0, 0, 1 (SOS) | 0, 1, 0 | Emergency sheet |
| 7. Evening before: what to book | Partly | 1 | ~3 | List of 22 things with January deadlines |

## Problems, the worst first

**1. The evening before, the booking list talks as if it were January.** (Info, Prenotare; 7)
On 2 July 2027: «Subito: il consiglio è di farlo entro il 9 gennaio», and the same for 11, 12, 13
January. Mývatn (8 July) is first; tomorrow night's bed (Eldborg) is fifth. The car, needed
tomorrow, is near the bottom under «Quando avete i voli».
Proposal: when an advised date is past, drop it and order by the day needed: flights, car,
tonight, tomorrow. Say «il momento consigliato è passato: meglio farlo presto».

**2. The total for the whole group is far down.** (Results and trip page; 2)
No question asks how many travel. Cards and the top of the trip say «a testa», «in due». The
stepper «In quanti siete?» is in «Gli ultimi dettagli», ~5 screens down. Children are never asked.
The total leaves out the flight and two activities with no price.
Proposal: a people stepper beside the price at the top of the trip page: «per 4: circa … €».

**3. The sentence box cuts at 300 characters and says nothing.** (First page; 5)
The end of the sentence («…a mia cognata») was never written. No counter, no message; the next
page quoted «forse lo lascia».
Proposal: a much higher limit, or a counter that appears near the end.

**4. Larger text changes nothing.** (All pages seen; 3)
With the browser default font at 21 px instead of 16, the first page looked identical: body text
stayed 16 px; the details on result cards are 13 px. `stato/design.md` rule 7 asks for larger
text to work. Not verified on a real phone.
Proposal: font sizes in `rem`, then look again at 320 px wide.

**5. «No licence» is hidden.** (Results; 1)
The six questions never ask about driving. The five results included a «Serve l'auto» trip.
The switch «Solo viaggi senza auto» is good but sits inside the closed «Auto e gusti».
Proposal: show that switch open, above the first card.

**6. No way to ask for a train.** (Results; 3)
«Senza auto» has a bus icon; cards do not say train or bus. «Due treni comodi» shows only after
opening a trip, in the description.
Proposal: on the card say «In treno», «In autobus» or both, from the catalogue.

**7. The Iceland list does not help to choose.** (All destinations, Iceland; 4)
8 trips on ~7 screens: no comparison, no road drawing, no places where one sleeps, so the cards
differ by title, days and price only. July, chosen just before, is not shown.
Proposal: the same card as the results (road and overnight places), plus «Confronta».

**8. Choosing between two and sending.** (Results, trip page; 1)
The table compares all five: the fourth column is cut, the fifth is off screen, nothing says to
swipe. The send button is only inside a trip, below the description.
Proposal: keep the first column fixed and show a cut edge; allow comparing two ticked trips.

**9. «Prezzo da verificare: …» reads as «the price is wrong».** (Result cards; 1, 2, 3)
Followed by a place name («Il cimitero di Pęksowy Brzyzek», «In barca tra balene e delfini»), in
red-orange with «!». I did not know if I should worry.
Proposal: «Non contato nel prezzo: …», in quiet grey.

**10. «Adesso» stays on a stop that is over.** (Programma; 6)
At 14:00 «Adesso» was Djúpalónssandur, 12:30, «circa 1 h». Kirkjufell, 15:30, was not marked.
Proposal: after start plus length, mark the following stop «Prossima».

**11. Small things.**
- The friend who gets a link and touches «Tutte le proposte» reads «5 viaggi adatti a te», with
  answers they never gave. Proposal: «Le proposte di chi ti ha scritto».
- «Rispondi a quella che manca» is pale grey and looks disabled, but it is the next step.
- Without the AI, «lei vuole vedere cose vecchie» was not understood (it could mean «Città e storia»).

## What works well and must not be touched

- The first page: a box for words, or six questions with big buttons, one at a time. No writing
  needed to get five trips.
- The answers as chips above the results, each one tappable to change it.
- «Controlla se abbiamo capito»: each answer with the words it came from, what was not
  understood, «il cane: questo non si può ancora chiedere», and an honest line when the AI is off.
- The switch «Solo viaggi senza auto», «Per chi non guida».
- «In quanti siete?»: the total changes at once and lists what is left out.
- The sent link opens straight on that trip, with price and «Senza auto».
- Inside the trip on day 2: «Oggi, giorno 2 di 11», times and «Naviga» on the first screen,
  «Stanotte» with «Naviga» one screen below.
- SOS: one touch, 112, road information, share position, «Portami lì», consulate with number.
- The evening before: «Si arriva domani. Da prenotare o controllare: 22 cose» on the first screen.
- «Tutte le mete»: month plus search finds Iceland in three touches.
