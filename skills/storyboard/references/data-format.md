# data.js format

`data.js` sets `window.STORYBOARD`. The sample in `template/data.js` is a complete, valid example.

## Top level

| Field | Required | Meaning |
|---|---|---|
| `project` | yes | Short id, for example `ep02`. Review comments are stored in the browser under `project` + `round`. |
| `title` | | Shown as the page heading. |
| `round` | yes | Integer. Raise by one each time a revised page goes to the reviewer; this gives the reviewer empty comment boxes. |
| `updated` | | Date shown beside the round. |
| `canvas` | | `{ w, h }` aspect ratio. Default `{ w: 9, h: 16 }`. |
| `cuts` | yes | `[{ id, label, target }]`. One entry per length being compared; `target` in seconds. A single cut is fine. |
| `sections` | yes | `[{ id, title, job }]`. Story sections in order. `job` is the one line saying what the section must achieve. |
| `panels` | yes | In story order. |

## Panel

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | Permanent and unique. Name it after its content (`hook-price`), never after its position. |
| `section` | yes | A section id. |
| `beat` | yes | Short label shown on the timeline strip. |
| `cuts` | | Ids of the cuts this panel is in. Leave out for all cuts. |
| `dur` | yes | Seconds. For a shot panel, `source.out - source.in`. For an unshot one, an estimate. |
| `status` | yes | `shot`, `record` (nothing exists) or `pending` (the voice exists, the picture does not). |
| `framing` | | `close`, `medium`, `wide`, `screen` (screen on top, speaker in a window) or `graphic` (full-frame graphic). Chooses the neutral silhouette. |
| `speech` | | The line as spoken, in the spoken language and scripts. |
| `gloss` | | The meaning in the working language, for readers who do not read `speech`. |
| `subs` | | Subtitle groups, if the automatic split (three words at a time) is wrong. |
| `showSubs` | | `false` where the words themselves are the graphic. |
| `source` | if shot or pending | `{ clip, in, out, checked }`. For `pending`, the clip holding the voice. `checked` is how the cut point was verified: `ear` (a person listened), `words` (a measured word boundary), `silence` (a measured pause), `estimate`. |
| `frame` | | Path to a still from the footage, relative to the page. |
| `focus` | | `{ x, y }`, 0 to 1: where the subject's face is in `frame`. |
| `record` | if record or pending | What to film: framing, delivery, anything the look depends on. |
| `graphic` | | See below. Leave out for a subtitle-only panel. |
| `cut` | | How the panel is entered: `hard cut`, `match cut`, `reframe`... |
| `sound` | | `[{ name, file, at }]`. `file` is relative to the page and makes the button playable; `at` is seconds into the panel. |
| `level` | | 0 to 3: how much happens on screen. Shown as bars, so quiet stretches and peaks are visible down the page. |
| `note` | | Anything the editor must know. |
| `per` | | `{ "<cut id>": { ...fields } }`: fields that differ in one cut, usually `dur` and `source`. |

## Graphic

| Field | Required | Meaning |
|---|---|---|
| `kind` | yes | What it is: `List`, `Big type`, `Screen`, `Chat thread`... |
| `purpose` | yes | Why it is on screen. If you cannot say, remove the graphic. |
| `note` | | How it behaves. |
| `text` | | Words shown inside the neutral box instead of `kind`. |
| `box` | | `[left, top, width, height]`, all four in percent of the frame **width**, where it sits. On 9:16 the frame is 100 wide and 177.8 tall. |
| `at` | | 0 to 1: the point in the panel where it enters. (A fraction, unlike `sound[].at`, which is seconds.) |
| `motion` | | Neutral entrance: `rise`, `fade`, `swing`, `drop`, `pop`. |

`look.js` may read any extra fields you add to a panel or graphic; the neutral page ignores them.

## What the editor needs later

The storyboard is a plan, and the edit needs more than it holds:

- Word-level timings for every spoken line (subtitle groups and graphics are timed to words).
- A named time for every moment a graphic lands on (the word a tick or a title hits).
- Every `estimate` cut point verified.

State in the handover which of these exist.
