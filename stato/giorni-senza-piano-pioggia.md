# Outdoor days without a rainy-day plan about the weather

Measured on 30 December 2026 for «Domani piove» (swap a rainy tomorrow with one of the next 3 days), which was **not built**. Do not measure it again unless the catalogue changes a lot.
- How: 142 routes, one 2027 date for each of their months = 958 trips. Two whole days that start and end in the same beds; bookings, closings, light, sleep and effort respected.
- Result: a useful swap (first day mostly outdoors, the other mostly not) in 40 trips, 4.2%; the line to build was 25%. Looser limits: 16.9%, and 26.4% only by also dropping every rule except the same bed.
- Why no swap: of 2,798 mostly outdoor days, 72% have no day with the same beds in the next 3, and 23% only one that is mostly outdoors too.
- What helps more: a `plan_b` for rain. 614 of those 2,798 days have none that the app recognises as about the weather (`delTempo()` in `app.js`). In 11 the written one is fine and only a closing day took it away. The others, counted once and not once a month, are **94 days in 50 routes**: 46 had no `plan_b`, 48 had one about something else: tiredness, heat, a closed road, a full boat.

"Mostly outdoors": at least 2 hours, and 60% of the visit time, in places outdoors by category, `weather`, difficulty 3 or more, or a walk of 3 km or more; not under a roof (museums, caves, mines). It is a rule, not a reading of every place. After the day: its main outdoor stop (the longest that is not optional). First and last days and variants are not counted.

**Since 30 December 2026 all 94 days have a `plan_b` for rain: the list is finished.** How it went: first the facts already in the catalogue (a visit moved to the next free half day, a stop already marked `optional`), then one place indoors read on its own page. The words "piogg", "piov", "vento", "maltempo" are what `delTempo()` recognises. New routes need theirs when they are written.
