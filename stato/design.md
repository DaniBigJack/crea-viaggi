# Design: the direction

Started on 31 December 2026. Every chat that touches the look reads this first. It is short on purpose.

## What was wrong (measured on a phone, 390 × 844)

| Page | Height | Problem |
|---|---|---|
| Results, five trips | 4.936 px | one card was taller than the screen: nobody could compare |
| A trip, before choosing it | 5.722 px | the days, what people came for, start on the fourth screen, under all the options |
| All the destinations | 8.440 px | 26 equal cards in a column |
| Scopri | 18.097 px | 22 places, all open |
| Info | 4.088 px | one long list, before and during the trip mixed |

And one thing everywhere: the same rounded card with a photo, like any travel site.

## The idea: the road

What only this app has is the road of the trip: real, day by day. So a trip is recognised by **its own road**, drawn small from the real coordinates of where one sleeps: `Cartina.strada(L, w, h)` in `cartina.js`. The Ring Road is a loop, the Baltics a line, a week in Ljubljana one single dot. Dotted orange, as on the map and between the days. Data: `letti(route, D)` in `crea.js`.

- Orange dotted line = the road of the trip, and nothing else. Never as decoration, never invented.
- One bold thing for each page. Around it, quiet.

## Rules

1. **First what people came for.** Options, notes and credits after, or closed.
2. **Say what is different, not what is the same for all.** If all the trips fit the budget, no card says it.
3. **One orange button for each screen:** the next step. The others are quiet (`.btn.sec`, `.btn.ghost`).
4. Same thing, same place, same words on every page. The four facts of a trip: `quattro(o)`.
5. Fonts stay: Montserrat for titles and numbers, Open Sans to read, Caveat only for the name of a place over a photo. No capitals for labels, no small label above every title.
6. Movement only as an answer to a touch, and never with `prefers-reduced-motion`.
7. Colours only from the variables in `app.css`, light and dark. Text at least 4,5 to 1. Things to touch at least 44 px. It works at 320 px wide, with larger text, and on Safari of iOS 15.
8. Nothing disappears: what leaves the top of a page is one touch away. Warnings about safety are never closed.
9. Words: simple Italian, short, no advertising. Every number from the catalogue.
10. **Ask only what is needed for the next step.** The rest waits, closed, with a word that says it can wait (the flights in «Quando partite?»).
11. The same thing is not written twice on one screen: an open day does not repeat its row, a label equal at every stop is not a label.
12. One `app.css` for all the pages: before giving a name to a class, search it. Two chats took the same name three times in one day.

## Where it is applied

Every page, by 31 December 2026: first page, results, a trip before choosing it, destinations, the form, Programma, Mappa, Scopri, Giochi, Info, the poster. The measurements, before and after, are in `stato/app-storia.md`. The work ended in the branches `design-*` and `ux-partenza`, all joined.
