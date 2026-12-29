# The AI, handed over on 29 December 2026

From today the catalogue chat does only the catalogue. The AI and the UX are the other Claude's work, with Daniele. This page says where the AI stands. It is information, not an approval: publishing needs Daniele's yes as always.

## Online today

- «Raccontaci il viaggio» and «Cambia qualcosa» are on for everybody. The service uses `@cf/openai/gpt-oss-20b`, and `mistral-small-3.1-24b-instruct` if the first does not answer.
- 20 questions a day per person is our own limit: never go around it, not even for a test.
- Only the pieces of the sentence that the phone did not understand go to the AI. The privacy page says so. Sending the whole sentence would change that promise: Daniele decides, and has not been asked yet.

## Ready

1. **The wheelchair sentence: online since 29 December 2026, nothing left to do.** In `verifica.js`, with its test in `strumenti/prova-pagine.js`.
2. **`claude/ai-coraggio`** (e74f7f9), not online: new instructions for the AI, a check on the words it quotes, a better reading on the phone. Judged on 26 sealed sentences: 17 right before, 17 after. No measurable gain, so it was not recommended to publish.

## The idea in progress: another free model

Cloudflare names `@cf/google/gemma-4-26b-a4b-it` among the models that stay on the free plan (28 July 2026) and recommends it for small jobs (5 November 2026). Price in neurons per million of tokens, read and written: Gemma 9,091 / 27,273; gpt-oss-20b 18,182 / 27,273. No paid plan, ever.

Tried on the catalogue chat's computer, with copies of the models made smaller (Gemma at about 3 bits a number), so the real ones can answer a little differently. File: `strumenti/frasi-modelli-sigillate.json` on `claude/ai-coraggio`, 40 sentences.

| Model, instructions of `claude/ai-coraggio` | Right | Its own answers | Left open but clear |
|---|---|---|---|
| no AI at all | 22 of 40 | | |
| Gemma, short answers | **31 of 40** | 19 right, 6 wrong | 4 |
| gpt-oss-20b, as today | 29 of 40 | 14 right, 3 wrong | 8 |

- Gemma: about 21 neurons a sentence. Every answer is in `40-gemma-istruzioni-di-oggi.txt`. Its worst mistakes are meanings read backwards: tired legs became much effort (4), "no tour buses" became little wild (1).
- Gemma with thinking on: about 5 minutes a sentence on this computer. Stopped, no result.
- These 40 sentences have now been read: good for comparing, no longer for a final judgement.

### Not tried yet

`gemma-2-istruzioni-nuove.patch.md`: Gemma must first say what the person means ("senso"), then what follows for the trip ("vuole"), and only then the number. It is written against exactly those backwards mistakes. It has never been run.

### How to go on

1. On `claude/ai-coraggio`: (the patches end in .md only so that they do not reach the phones) `git apply` of `prova-modello.patch.md` (waits up to 20 minutes for an answer; `*` in the expected values means any answer is fine), then one of the two Gemma patches: 1 only changes the model, 2 also the instructions.
2. Compare the two on `frasi-coraggio.json`, `frasi-coraggio-sigillate.json` and `frasi-modelli-sigillate.json`.
3. When the instructions are final, and only then, open `strumenti/frasi-gemma-sigillate.json`: 60 sentences that no model and no instruction has seen. Before that do not open the file, nor the commit e74f7f9. One run for the chosen Gemma, one for today's model.
4. If Gemma really is better: put it first in `MODELLI`, keep one of today's models as the second, all the tests, Daniele's yes. After publishing check that the service really changed: its builds on `main` have shown a red "failure" before.

Never run the model together with the full tests: a model takes 12 of 16 GB of memory. Count the lines with `"errore"` before trusting a result.

## Today's model on the same 40 sentences

Finished on 29 December 2026, no answer lost to an error. Every answer is in `40-gpt-oss-istruzioni-di-oggi.md`.

- **29 of 40, against 31 for Gemma.** Two sentences are too few to call one better than the other.
- They fail in different ways. gpt-oss leaves things open: 8 times against 4. Gemma answers more and is wrong more: 6 times against 3. A wrong answer is worse than an open one, because the person then gets trips for something they did not say; an open one only means one more question.
- gpt-oss costs about 60 neurons a sentence (measured on the last 10), Gemma about 21.
- So the reason to go to Gemma is the cost, and only if `gemma-2-istruzioni-nuove.patch.md` takes away the meanings read backwards.
