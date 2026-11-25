# SysDraw Hinglish Story Guide

How we write the **Hinglish Story** tab for each topic: what the research says, the template, the style rules, the recurring cast, and a checklist. Every story sits next to the **Standard** definition, never in place of it.

---

## 1. What the research says (and what we do about it)

| Finding | Source | What we do |
|---|---|---|
| Concrete, course-relevant stories raise attention and make material feel organised and connected, which raises "cognitive interest". | "Storytelling in the Classroom" (231 students, 2021)\*, [doi.org/10.1080/08934215.2020.1856901](https://doi.org/10.1080/08934215.2020.1856901) | Every story is about one concrete incident at a fictional startup, not a general essay. |
| Across 36 studies, science narrative texts help most on **delayed** recall and transfer, and when the topic is hard or less interesting. Immediate recall is often a tie with expository text. | Narrating science: a theoretical review, *Journal of Research in Science Teaching*\*, [doi.org/10.1002/tea.21851](https://doi.org/10.1002/tea.21851) | Story is for memory and intuition; the Standard tab stays for precise definitions. Both tabs are one click apart. |
| A curiosity (information) gap motivates reading and improves memory a week later, **but** a surprise with no resolution does not sustain interest. The gap must be closed. | Singh & Manjaly, "Using Curiosity to Improve Learning Outcomes in Schools", *SAGE Open* (2022)\*, [journals.sagepub.com/doi/full/10.1177/21582440211069392](https://journals.sagepub.com/doi/full/10.1177/21582440211069392); curiosity and long-term memory, *Experimental Psychology* (2019)\*, [econtent.hogrefe.com/doi/10.1027/1618-3169/a000455](https://econtent.hogrefe.com/doi/10.1027/1618-3169/a000455) | Each story opens with a concrete problem/open question (**hook**) and the same story resolves it before the end. |
| Analogies helped an OS-processes class score ~11% higher (hospital analogy, Indian university, n=119), but other CS studies show analogies help mainly novices and can be weaker than worked examples for students with more prior knowledge. | Saxena, Singh & Gupta, *Mathematics* (2023), [mdpi.com/2227-7390/11/15/3340](https://www.mdpi.com/2227-7390/11/15/3340); ChiQat-Tutor study, SIGCSE 2016\*, [doi.org/10.1145/2839509.2844637](https://doi.org/10.1145/2839509.2844637); upper-division analogies, SIGCSE 2024\*, [dl.acm.org/doi/10.1145/3626253.3635506](https://dl.acm.org/doi/10.1145/3626253.3635506) | Analogy is never left implicit: every story ends with an explicit **Kya seekha** table (story element → technical term) and a **"Analogy kahan tootti hai"** line naming where the analogy stops being true. A worked mini-example (numbers, before/after) sits inside the story. |
| Retrieval practice beats re-reading for retention after 2 days and 1 week, even without feedback; students wrongly feel re-reading works better. | Roediger & Karpicke, "Test-Enhanced Learning", *Psychological Science* (2006), [PDF](https://learninglab.psych.purdue.edu/downloads/2006/2006_Roediger_Karpicke_PsychSci.pdf) | Each story ends with one **quick check** question; the answer is hidden until the learner picks an option (in print, the answers sit in an answer key at the end of each Part). |
| Hinglish usually uses Hindi as the grammatical frame with English words (mostly nouns and noun phrases) embedded; usage is growing on social media. | Bali et al., "I am borrowing ya mixing?", Microsoft Research India, CodeSwitch workshop 2014, [aclanthology.org/W14-3914.pdf](https://aclanthology.org/W14-3914.pdf); Sengupta et al., *Humanities & Social Sciences Communications* (2024), [nature.com/articles/s41599-024-03058-6](https://www.nature.com/articles/s41599-024-03058-6) | Hindi sentence frame in Roman script, technical terms always in English (and **bold** the first time). |
| A Hinglish version of a programming problem was understood as well as the English one by Hindi-preferring students (no loss in comprehension). | Bilingual problem specs in intro programming, COMPUTE 2023\*, [dl.acm.org/doi/fullHtml/10.1145/3627217.3627237](https://dl.acm.org/doi/fullHtml/10.1145/3627217.3627237) | Hinglish is safe to use for teaching, as long as the English technical vocabulary is kept (learners need it for interviews and docs). |
| Adults read non-fiction silently at ~238 wpm (fiction ~260); second-language readers are slower. | Brysbaert, *Journal of Memory and Language* (2019), [doi.org/10.1016/j.jml.2019.104047](https://doi.org/10.1016/j.jml.2019.104047) | We estimate reading time at **200 wpm** (Roman-script Hinglish is slower to read than English). 250–400 words ≈ 2 minutes. |
| Most web users scan. Chunking (short paragraphs, 50–75 character lines, clear headings, bold keywords, a summary) makes text easier to scan, understand and remember; one user "read the entire article" because it was well chunked. | NN/g, "How Chunking Helps Content Processing", [nngroup.com/articles/chunking](https://www.nngroup.com/articles/chunking/) | 4–5 short paragraphs, ~68ch column, bold terms, a one-line takeaway, a visible progress bar. |
| Cliffhangers raise arousal; one experiment (N=133) found they did **not** raise enjoyment or intention to continue, while a 2023 reading study (N=475) found they raised desire to read the next part. | Wirz et al., *Psychology of Popular Media* (2022), [PDF](https://sonar.rero.ch/documents/319990/files/2022_Wirz_Role.pdf); *Media Psychology* (2023)\*, [doi.org/10.1080/15213269.2023.2219456](https://doi.org/10.1080/15213269.2023.2219456) | The story itself always **resolves**. The cliffhanger lives only in a short **next-topic teaser** after the takeaway, with a one-click button. |

\* Read through the abstract or published summary only; the others were read in full or in substantial part.

**Default tab decision.** Narratives help most for delayed recall and for learners new to a topic, and analogies help novices more than experts. Most people opening a topic in SysDraw are meeting it for the first time, so the reader opens on **Hinglish Story** when a story exists and the learner has not chosen yet. Once they pick a tab, we remember it (`readMode` in the app's localStorage namespace). Topics without a story always open on Standard.

---

## 2. Story template, format v3 (≈250–400 words, ~2 min)

Every story in `data/stories.json` uses this shape and sets `"format": 3`. `node scripts/build-stories.js` rejects a story that misses a field or breaks one of the rules in `scripts/lib/story-lint.js` (v1 and v2 stories are no longer accepted).

**The rule behind v3: nothing before the Pause gives the fix away.** The reader meets the problem, sees the symptom, sees the measurement, and is asked what they would do, before any analogy, concept name or fix appears. Only then come the real cause, the analogy, the fix and the trade-off.

**Beat order (fixed):** Problem → hook → **Symptom** → **Measure** → **Pause** → **Cause** → **Analogy / Idea** → **Fix** → **Trade-off** → scoreboard + diagram → Kya seekha → where the analogy breaks → takeaway → quick check → teaser.

| Part | Field | Budget | Purpose |
|---|---|---|---|
| Title | `title` | 3–7 words | A desi, specific image ("Samosa ke 6 orders"). Must not name the concept. |
| Frame | `frame.problem` | ≤ 20 words | The only line above the hook: the general question the story answers, not the scene ("**Problem:** Achanak bheed aaye aur saara bojh ek hi machine pe gire, toh baaki capacity kaam kaise aaye?"). It must not retell the hook or re-ask the hook's closing question (at most 2 shared content words, at most 1 shared word pair such as "phir bhi" or "link mein", no shared 3-word phrase, and under 60% of its words found in the hook), and gives no idea or hint of the fix. (`frame.idea` is rejected.) |
| Hook | `hook` | 30–50 words | A concrete problem with stakes, ending on an open question. No definitions yet. |
| Symptom | `beats.symptom` | 20–150 words | What users and Riya see: errors, complaints, timings, with numbers. |
| Measure | `beats.measure` | 20–150 words | What she checks (log, graph, trace, count, profile) and the new number that pins it down. It must add information the Symptom did not have: **no number may appear in both beats**, and the two beats may not reuse phrasing (3-gram Jaccard ≤ 0.12). |
| Pause | `pause` | ≤ 30 words, ends with `?` | "Pause: what would you do?" Ask the exact decision Riya faces, in the reader's terms, as an **open** question ("Data kahan rakhoge taaki koi bhi server jawab de sake?"). Never either/or ("Rewrite karoge, ya pehle dekhoge…?" hands over the answer as one of two options), never a list of fixes ("Kya inline karoge, kya defer?"), and at most 2 long words (5+ letters) shared with the Fix. Do not name the concept or the fix. In the web reader everything from Cause onward stays hidden behind **Fix dikhao**; the PDF prints a pause box with "Think for ten seconds, then read on." |
| Cause | `beats.cause` | 20–80 words | The **real technical root cause** in plain words: what in the system makes the measured number bad (one server holding sessions in memory, a query without an index, N+1 calls). No analogy here. |
| Analogy / Idea | `beats.analogy` | 20–150 words | The everyday picture (tapri, dabbawala, local train, kirana) and Naina di naming the concept, with key terms in **bold**. Must mention Naina di and bold at least one term. |
| Fix | `beats.fix` | 20–150 words | The change, with before → after numbers that match the scoreboard. |
| Trade-off | `beats.tradeoff` | 20–150 words | The cost, a realistic mistake and its fix. |
| Scoreboard | `scoreboard` | 2–4 rows of `[metric, before, after]` | The numbers from the story as a small table ("Orders/hr", "1,200", "6,000"). Before and after must differ and match the prose. |
| Diagram | `diagram` | `before` and `after`, 2–7 nodes each | `{"before":{"nodes":[[id,label,kind]],"edges":[[from,to]]},"after":{…}}`. `kind` is one of `client`, `edge`, `compute`, `data`, `security`, `queue`, `warn` (`warn` = the broken or overloaded part, drawn dashed). Labels ≤ 24 characters, English tech terms. Rendered as SVG in the reader and the PDF. Edges flow left to right. |
| Kya seekha | `kyaSeekha` | 3–5 rows | `[story element, technical term, one-line meaning]`. Makes the analogy explicit. |
| Where the analogy breaks | `limits` | 1 sentence | Prevents a wrong mental model. |
| Takeaway | `takeaway` | ≤ 25 words | One sentence a learner can repeat in an interview. |
| Quick check | `check` | `q`, exactly 3 `options`, `answer`, `why`, `whyNot` | `whyNot` has one entry per option: `""` for the right one, and a one-line (≤ 25 words) reason for each wrong one. Write the right answer in any position: the build reorders options so answers spread evenly across A/B/C. Never refer to an option by letter. **Length is not a clue:** across all stories the right option may be the longest in at most 40% of checks (and the shortest in at most 40%); aim for a third each. Trim the right answer to its core, and give wrong options the same kind of plausible detail (a reason, a number, a mechanism) while keeping them clearly wrong. The app reveals the answer on click; the PDF prints only the question and options, with a pointer to the answer key at the end of the Part. |
| Teaser | `teaser` | ≤ 35 words + `next` id | Open loop to the next topic (prefer one that also has a story). |

Word count = hook + the six beats (250–400). `readMinutes` = ceil(all words incl. frame, pause, mapping and check / 200), computed by `scripts/build-stories.js`.

### What the validator checks (`scripts/lib/story-lint.js`)

| Rule | How it is checked |
|---|---|
| Beat order | `beats` keys must be exactly `symptom, measure, cause, analogy, fix, tradeoff`, in that order. |
| No idea in the frame | `frame` may only contain `problem`. |
| No fix before the Pause | The fix terms (every **bold** term in the Fix beat, plus the concept's title) must not appear in the title, frame, hook, Symptom, Measure or Pause. No 4-word phrase from the Fix (ignoring phrases with digits) may appear before the Pause. |
| Cause is technical | The Cause beat may not contain analogy words (tapri, Bablu, Raju, chai, dabbawala, …). |
| Analogy names the idea | The Analogy / Idea beat mentions Naina di and bolds at least one term. |
| Symptom ≠ Measure | No shared number tokens (0, 1 and labels like p99, HTTP/2, 4G are ignored) and 3-gram Jaccard ≤ 0.12. |
| Open Pause | Rejects an either/or Pause (a future-tense verb such as *karoge, badhaoge, rakhoge* followed by *ya*), and a Pause that shares more than 2 long words (5+ letters, Hinglish function words ignored) with the Fix. |
| Problem ≠ hook | `frame.problem` may share at most 2 content words (4+ letters) with the hook, at most 1 adjacent word pair, no 3-word phrase, and less than 60% of its words (3+ letters). |
| Quiz length cue | `scripts/lib/quiz.js` `lengthBias`: the build fails if the right option is the longest (ties count) in more than 40% of quick checks, or the shortest in more than 40%. |
| Budgets | Cause 20–80 words, other beats 20–150, hook + beats 250–400, Pause ≤ 30 words ending in `?`. |

### Example (shape only)

```json
{
  "id": "load-balancer", "format": 3,
  "title": "Diwali sale aur ek akela server",
  "frame": {"problem": "Achanak bheed aaye aur saara bojh ek hi machine pe gire, toh baaki capacity kaam kaise aaye?"},
  "hook": "Raat 8 baje … Jawab mila neeche chai ki tapri pe.",
  "beats": {"symptom": "…", "measure": "…", "cause": "…", "analogy": "…", "fix": "…", "tradeoff": "…"},
  "pause": "Teen server chal rahe hain par saara traffic ek pe ja raha hai. Aap kya karoge?",
  "scoreboard": [["Response time", "4 s", "400 ms"], ["Servers doing work", "1 of 3", "3 of 3"]],
  "diagram": {
    "before": {"nodes": [["u","Users","client"],["s1","Server 1","warn"]], "edges": [["u","s1"]]},
    "after":  {"nodes": [["u","Users","client"],["lb","Load balancer","edge"],["s1","Server 1","compute"],["s2","Server 2","compute"],["s3","Server 3","compute"]],
               "edges": [["u","lb"],["lb","s1"],["lb","s2"],["lb","s3"]]}
  },
  "kyaSeekha": [["Gate pe khada Raju","Load balancer","Har request ko ek healthy server pe bhejta hai"], …],
  "limits": "…", "takeaway": "…",
  "check": {"q": "…", "options": ["…","…","…"], "answer": 1, "why": "…", "whyNot": ["Crash hua server request ka jawab hi nahi dega.", "", "Baaki do server healthy hain, site band karne ki zarurat nahi."]},
  "teaser": {"text": "…", "next": "caching"}
}
```

Here the Symptom gives what users see ("4 s", "'Server busy'"), the Measure gives what the dashboard shows that the Symptom did not ("Server 1 CPU 98%, Server 2 and 3 at 3%"), the Cause says why ("DNS mein sirf Server 1 ka IP hai, toh saari requests usi pe"), and only then does the Analogy bring in Raju at the gate and Naina di saying "Yeh hai **load balancer**".

### Mini-analogy (topics without a story yet)

Every topic that has no full story yet (and is not a duplicate in `data/topic-overlap.json`) has a three-line **mini-analogy** in `data/mini-analogies.json`: `"id": ["line 1", "line 2", "line 3"]`, each line ≤ 30 words, same cast and voice, Roman-script Hinglish with English tech terms. Line 1 sets the everyday scene, line 2 maps it to the concept (bold the term), line 3 gives the catch or trade-off. The reader and the PDF show it instead of "coming soon". When you write the full story, leave the mini-analogy in the file; the build hides it once a story exists.

### JavaScript snippets (optional, per concept)

`data/snippets.json` holds a 10–15 line runnable JavaScript snippet for concepts where code genuinely helps (debounce, throttle, rate limiter, retry with backoff, circuit breaker, LRU cache, consistent hashing, event-loop ordering, memoization, …). Each snippet must run in plain Node with no imports and `console.log` its result; `node tests/snippets.test.js` executes every one. Do not add snippets to topics where code does not help (CAP theorem, ADRs).

## 3. Style rules

1. **Roman script only.** No Devanagari. Spell the way people text: *hai, nahi, kyunki, matlab, toh, bhi*.
2. **Hindi frame, English tech.** Technical terms stay in English and are **bolded** the first time: load balancer, cache hit, shard key, hydration, INP. Never translate them ("bhaar santulak" is out).
3. **Short sentences.** One idea per sentence. Each beat ≤ 150 words; split long beats into short sentences.
4. **Real numbers.** Every story has a before/after: 300ms → 5ms, 6 requests → 1.
5. **Technically correct first.** The story must agree with the Standard tab (summary, trade-offs). If the analogy needs a lie to work, pick another analogy.
6. **Everyday India, no brands or real people.** Chai tapri, dabbawala, Mumbai/Pune local, railway parcel counter, kirana diary, shaadi buffet, cricket, Diwali sale. No company, product, celebrity or creator names. Generic tech names that are the concept itself (Redis, HTTPS) are fine.
7. **One spelling per word.** Use the spellings in the list below; `scripts/build-stories.js` rejects the variants.

   | Use | Not |
   |---|---|
   | mehenga, mehengi, mehenge | mehnga, mehngi, mehnge |
   | sambhal, sambhalna, sambhalta | sambhaal, sambhaalna |
   | dhoondh, dhoondhna, dhoondho | dhoond, dhundh, dhundhna |
8. **Respectful humour.** Jokes on situations, not on people, regions, accents or jobs. Adults only as helpers (no child workers).
9. **Resolve the hook.** The problem in the hook is solved before the takeaway.
10. **One mistake per story.** Show a realistic wrong turn and its fix; this is where trade-offs live.
11. **Teaser is the only cliffhanger** and always has a button to the next topic.

---

## 4. Recurring cast (original)

- **Riya** — junior developer at *Kulhad Labs*, a small fictional Pune startup that runs a food/chai ordering app. Curious, ships fast, makes the realistic mistake in each story. The learner's stand-in.
- **Naina di** — senior engineer and Riya's mentor. Calm, says "Yeh hai …" and names the concept, then the trade-off. Turns the analogy into correct vocabulary.
- **Bablu bhaiya** — runs the chai tapri downstairs (with his helper **Raju**). Street-smart; his tapri solves the same problem the system has. Source of most analogies.

Using the same three people across the 200 unique topics builds familiarity and lets later stories reference earlier ones ("yaad hai patila?").

---

## 5. Reader UI cues (built into the app)

- Full-screen reader with a **Standard | Hinglish Story** switch; the choice is remembered.
- Reading progress bar at the top, "⏱ 2 min" estimate before the hook.
- Hook shown as a large card; story in a ~68ch column at 18px; key terms bold.
- **Kya seekha?** mapping table, **Analogy kahan tootti hai** note, **Takeaway** box.
- One-line **Problem** frame above the hook (no idea, no hint); beats labelled Symptom → Measure, then the **Pause: what would you do?** box.
- **Fix dikhao** reveals everything from the Cause onward: Cause → Analogy / Idea → Fix → Trade-off, then the scoreboard and diagram. The PDF prints the same order with a pause box.
- Before/after **scoreboard** table and **before → after diagram**.
- Quick check with options labelled A/B/C; answer revealed on click with the *why* and a *why not* for each wrong option. In the PDF the check shows no answer, only "check the answer key: page N"; the key at the end of Part I and Part II has the answer, the why and the why-nots, and points back to the story.
- Topics without a story show their **mini-analogy** and a "Full story coming soon" note.
- Teaser card with **Agli kahani →**, plus Prev/Next within the module and Back to guide.

---

## 6. Checklist (before a story ships)

- [ ] Concept id exists in `data/concepts.json` or `data/frontend-concepts.json`, and is **not** a `dup` in `data/topic-overlap.json` (those 15 cards reuse the canonical topic's story; `build-stories.js` rejects a new one).
- [ ] `"format": 3` with `frame.problem` only, six beats in order (symptom, measure, cause, analogy, fix, tradeoff), pause, scoreboard, diagram and `whyNot` (`node scripts/build-stories.js` checks all of them).
- [ ] Nothing before the Pause names the concept or the fix, or hints at it.
- [ ] The Problem line is the general question, not a retelling of the hook.
- [ ] The Pause is open-ended: no "X karoge ya Y", no list of fixes, and it does not echo the Fix.
- [ ] Measure adds a new number and new information; no number is repeated from the Symptom.
- [ ] Cause is the real technical root cause, not the analogy.
- [ ] Hook + beats = 250–400 words.
- [ ] Hook has stakes and an open question; story resolves it.
- [ ] Analogy from everyday Indian life; no brands, real people or creator names.
- [ ] Every technical term in English; first use in **bold**.
- [ ] Before/after numbers present.
- [ ] One realistic mistake + fix (trade-off).
- [ ] Facts match the Standard tab (summary + trade-offs); a second engineer has read it.
- [ ] 3–5 Kya seekha rows; `limits` names where the analogy breaks.
- [ ] Takeaway ≤ 25 words.
- [ ] Quick check: 3 options of similar length (the right one is not reliably the longest or shortest), one clearly right, `why` explains it, `whyNot` explains each wrong option in one line.
- [ ] Scoreboard numbers and diagram match the prose.
- [ ] Teaser ≤ 35 words, `next` points to a real topic (ideally with a story).
