---
name: storyboard
description: Use when planning what a video will look like before it is edited or filmed - starting from an idea, a script or raw footage; agreeing a visual style or motion graphics; building, reviewing or revising a storyboard; working out what still has to be recorded; or when pasted text starts with "Storyboard review:".
---

# Storyboard

Plan a video together with the user until both hold the same picture of the final product, whether or not any footage exists. The output is a plan people agree on. It is never an edit: do not cut, grade or render video here.

## What gets produced

| File | Where | What it is |
|---|---|---|
| `STYLE.md` | project root | The user's style, in their words, with dated changes. Outlives every video. |
| `storyboard/data.js` | video folder | Every panel of every cut. The single source for the page. |
| `storyboard/index.html`, `storyboard.js`, `storyboard.css` | video folder | The page. Copied unchanged from `template/`. Neutral: carries no look. |
| `storyboard/style.html` | video folder | Style sheet: a few key moments, animated, for agreeing a look. Only when the look is new or changing. |
| `storyboard/look.js` | video folder | Draws panels in the agreed look. Written from the approved style sheet. |
| `DECISIONS.md` | video folder | What was decided and why, so the plan survives the session. |

Start a video by copying `template/` to `<video folder>/storyboard/` and replacing the sample in `data.js`.

## Order of work

Each step ends with the user's agreement before the next begins. If the user says to go ahead and make the calls, do steps 1 to 3 in one go and show the neutral storyboard with your assumptions listed; the style question in step 4 is still theirs to answer.

1. **Read what exists.** `STYLE.md`, the project glossary or context file, earlier videos' `DECISIONS.md`, saved memories. Then establish the inputs: what exists (idea, script, footage), aspect ratio, target length or lengths, spoken language and which words stay in another script.
2. **Beats.** Sections of the story, each with a one-line job, in order. No timings yet. From an idea: write the beats and draft lines with the user. From a script: split it. From footage: catalogue and transcribe it first (on this machine only, unless the user has said footage may leave it), then pick lines.
3. **Neutral storyboard.** Fill `data.js` and show the page with no look applied. Grey shapes show framing, dashed boxes show where a graphic goes and why. This is where story, order, pacing and the recording list get agreed.
4. **Style.**
   - If `STYLE.md` exists: use it. Design only the moments it does not cover: `style.html` then holds just those, each in two or three variants beside one settled layout for comparison. If nothing is new, skip `style.html`. If a new moment pulls against a settled principle, say so and recommend the version that keeps the principle.
   - If it does not: ask the user how they want to start (references they like, a description of the feel, or two or three directions proposed for them to choose from). Do not pick for them.
   - Build `style.html` with four to six key moments from the beats, animated, on real frames where footage exists and on placeholders where it does not. Revise until agreed.
   - Write or update `STYLE.md` (see below).
5. **Look.** Write `look.js` from the approved style sheet and show the storyboard again, now in the look. Where the look needs a panel to run longer or shorter, change `dur` and list each change in the round report. See `references/look.md`.
6. **Lock.** Record decisions in `DECISIONS.md`: length, story order, what is still to record, what is open, each with its date and reason. Hand over with the recording list (the "To record" table at the foot of the page) and everything still unverified.

Open the page in the user's browser yourself (`open` on macOS, `start` on Windows, `xdg-open` on Linux) and give the path too; it opens straight from disk. Do the same for `style.html`. Files only you read (`STYLE.md`, `DECISIONS.md`, `data.js`) stay as they are; anything the user must read or choose is a page you open for them. Publish it anywhere only if the user has agreed that stills from the footage may leave the machine.

Story comes before style because a graphic needs a reason, and the reason comes from the story. Style comes before the final storyboard because the look changes panel lengths.

## Panels

Every panel in `data.js` carries the fields in `references/data-format.md`. Three are easy to leave out and the page reports each as a problem:

- **`graphic.purpose`**: why this graphic exists. No purpose, no graphic: the panel carries a subtitle only.
- **`record`** on any panel that is not shot: what to film, the framing, the delivery. A `pending` panel (voice recorded, picture missing) carries both `record` and the voice's `source`.
- **`source.checked`** on any shot panel: how the cut point was verified (`ear`, `words`, `silence`, `estimate`).

Panel ids are permanent. Never renumber or reuse one: review comments are tied to them.

Unshot panels are placeholders. They show framing, the graphic entering and the subtitle stepping through, so the user sees the timing before filming. When the footage arrives, set `status`, `source`, `frame` and the real `dur`; the id, the graphic and everything agreed about the panel stay.

Sounds: pick real files (the `sound-effects` skill has a library), copy the chosen ones into `storyboard/sfx/` and set `sound[].file` so the page can play them.

## Review rounds

The user reviews on the page: a comment box on each panel, overall notes at the end, and one button that copies everything as text starting `Storyboard review:`.

When that text arrives:

1. Restate each comment in one line. If two conflict, ask about that one conflict.
2. Apply all of them in one pass. A comment that reverses a choice of yours wins without argument.
3. A comment about style ("from now on", or anything that would apply to the next video too) also goes into `STYLE.md`: a dated line under Changes, and the section it affects.
4. Raise `round` in `data.js` by one and set `updated`. Do this every time the page goes back to the user after a change, at any step; it gives them empty comment boxes.
5. Check the page (below), then send the round report.

Once the user has seen a page, change nothing on your own initiative. Collect ideas and put them in the report as proposals.

### Round report

Every round, in this order. Keep all five headings; write "none" under an empty one, except Not verified, which is never empty:

1. **Changed**: one line per comment, with the panel id.
2. **Not done**: any comment only partly applied, and why.
3. **Proposals**: changes you would make but have not.
4. **Not verified**: everything you could not check. Always present. Typical entries: cut points not heard, animation not watched playing, sound not heard, lengths of unshot panels are estimates.
5. **One question**, with your recommendation, if something blocks the next step.

## Checking the page

Run from the video's `storyboard/` folder. `<skill>` is this skill's folder.

```bash
# data problems (missing purpose, duplicate ids, unshot panels with nothing to record)
node -e "global.window={};require('./data.js');console.log(require('./storyboard.js').problems(window.STORYBOARD))"
# screenshots: everything at rest, then every frame frozen early and late in its loop
bash <skill>/scripts/shoot.sh . <a scratch folder>
```

Look at the screenshots before showing the user anything. `?still=1` shows frames at rest, `?t=0.1` and `?t=0.9` freeze every loop at that point, `?cut=<id>` picks the cut.

## STYLE.md

One file at the project root, shared by every video in it. Sections: Principles, Type, Colour, Subtitles, Layouts (one entry per recurring moment), Sound, Not used, Reference, Changes. Give sizes as numbers (percent of frame width) so "a bit bigger" has something to start from. Where a saved memory and this file disagree, the newer dated entry wins; bring the other into line.

- Record the user's own words for what they want and what they rejected.
- Every style correction adds a dated line under Changes saying what changed and what it replaced. Then update the section it affects.
- A rejection is as valuable as an approval: record it under Not used with the reason.
- Later videos read this file first and do not re-open settled points.

## Common mistakes

| Mistake | Instead |
|---|---|
| Choosing a look because the user is busy | Ask how they want to start. A storyboard built on a rejected look is redone from scratch. |
| Designing graphics before the beats exist | Beats first. Each graphic names its purpose. |
| A graphic on every panel | Most panels carry a subtitle only. A few are elaborate. |
| Altering how the footage looks to make text readable | Leave footage as shot. Solve readability in the type. |
| Editing between rounds without being asked | Propose in the round report. |
| Renumbering panels after a reorder | Ids are permanent; only the displayed number changes. |
| Reporting a round with no "Not verified" | It is always there. If truly nothing, say what you checked and how. |
| Copying an earlier video's `look.js` into a different kind of video | A look belongs to its project. Start a new project neutral. |
