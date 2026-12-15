# Reviewing Quiz Studio

Start with [the evaluation rubric](js/rubric.js). Each line describes one input. In `["fit", "Quiz fit"]`, the first value is the saved key and the second is what reviewers see. A third value supplies choices. Without it the form uses 1–5.

| What you want to inspect | Where to look |
| --- | --- |
| Question text, answer, distractors and explanation | [Geography](data/geography.js) — search for GEO-01-1 |
| Title, quiz and individual question ratings | [Rubric](js/rubric.js) |
| How the quiz moves between steps | [Session](js/session.js) — start at resumeQuiz |
| How a rating becomes a saved value | [Form](js/form.js) |
| Search, progress, nominations and analytics | [Catalogue](js/catalog.js) |
| Saving on this device and exporting JSON | [Storage](js/storage.js) |
| Fonts, colours and mobile layout | [Styles](styles.css) |
| Page structure and script load order | [Entry page](index.html) |

## Trace a review

1. Open a quiz. The title rating comes first.
2. Select an answer. The app records the time and asks how you chose it before showing the explanation.
3. Rate the round, then review the questions one by one.
4. A golden nomination is a personal flag. It does not mean a second reviewer has approved the item.

## Check a change

Download the full repository and unzip it. Open index.html alongside its folders. No build step is needed. Try a quiz, refresh midway and check that Resume returns to your next step. Nominate a question and check Golden bank and Export reviews.

The public site saves each profile separately in this browser under studio.review.v2. The optional checkbox assigns old studio.geo.v1 reviews to one profile. The name picker is for convenience and provides no access control. Different devices and origins have separate storage. Keep quiz IDs, question order and saved keys stable for existing reviews. Export before changing content. Treat question data as trusted code and never commit secrets or personal reviews.

The [database setup](supabase/setup.sql), [seed](supabase/seed.sql) and [database checks](tests/check.mjs) are separate from the browser preview. If you change the browser question bank, update the seed separately before deploying the database.

## Comparing tastes

[Food and Drink](data/food.js) and [Science and Nature](data/science.js) each contain five matched rounds. Use [Analytics](js/insights.js) to compare recall, clues, explanation, comparison and application. Two ratings on one question count as two ratings and one distinct item. Each saved editorial verdict counts even in a partly reviewed round. The combined view includes both local profiles, so avoid opening it until you have both played. The database seed is still geography only.

## Shared sync (optional)

Run only [pair.sql](supabase/pair.sql) in the project SQL editor. Keep the generated pairing_code private. Running it again invalidates the previous code and preserves shared data. This flow is independent of the older setup.sql and seed.sql prototype. Content stays in the website and review records reference its stable IDs.

Enter the code on a trusted device, then select a profile. Open each profile containing earlier reviews once to sync it. Wait for the saved status before switching. Reload to pick up changes from another device. After a connection failure reload and select the same profile to retry. Export the local review before resolving a conflict if you want a portable backup.

Anyone with the code can read and change both profiles. It is stored in browser storage shared with other pages on this origin. Forget code removes it from this browser only. Local review copies remain. Avoid storing sensitive notes.
