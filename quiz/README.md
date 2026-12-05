# Visitor planner quiz: the engine

A short quiz that helps a visitor to the Langeberg decide **where to base themselves, which Wine Valley Safari tour suits them, and what a 1 to 7 day trip could look like**.

This folder is the part of the quiz that is plain JavaScript and testable:

| File | What it is |
|---|---|
| `model.json` | The questions: eight openers (base town, season, who is coming, accommodation, interests, wine attitude, pace, budget) and the follow-up questions that appear only when relevant (for example, no wine-tasting questions for under-18s or an alcohol-free group). |
| `engine-v2.js` | Deterministic logic: `activeQuestions`, `cleanAnswers` (drops answers to questions that no longer apply when the visitor goes back and changes something), `recommend` (tour and stay suggestions with a reason) and `itinerary(answers, days)`. No AI service and no live availability: the results say so. |
| `tests/engine.test.js` | Five tests (`node --test quiz/tests/`). |

Rules built into the engine: under-18 and alcohol-free visitors are never pointed to a wine tasting; the itinerary is labelled indicative, not a reservation; day counts outside 1 to 7 are refused.

**Not included:** the Wix page glue (an iframe plus Velo code that unlocks results only after a visitor has submitted their email in a native Wix form), the illustrated front end and the photo set. The quiz page ran as an unpublished draft on the Wine Valley Safari 2 Wix Studio site.
