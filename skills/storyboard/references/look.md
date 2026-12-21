# Writing a look

The page in `template/` is neutral. A project's look lives in `look.js` beside `data.js`, written only after the style sheet is approved. Delete `look.js` and the page is neutral again.

## The style sheet comes first

`style.html` is a free-form page: four to six key moments from the beats, each a looping animation in a frame of the video's aspect ratio, each with one line saying what the graphic is for. No kit, no shared renderer: explore freely. Give it a still mode (a `?still=1` parameter that shows every loop at rest) so it can be checked by screenshot.

Build on real frames where footage exists. Where it does not, use a plain stand-in for the person and say so on the page.

Only what the user approves there goes into `look.js`.

## look.js

```js
window.STORYBOARD_LOOK = {
  name: "project look",
  css: `/* rules for what draw() returns; everything inside a frame sized in cqw */`,
  // Return the inside of the frame as HTML, or null to leave this panel neutral.
  draw(panel, api) {
    if (panel.graphic && panel.graphic.kind === "List") return `...`;
    return null;
  },
  // Optional. Called on every animation step with f from 0 to 1 through the panel's loop.
  update(frameEl, f, panel, api) {}
};
```

`api` gives `esc(text)`, `chunks(panel)` (subtitle groups), `silhouette(framing)` (the neutral stand-in, for unshot panels) and `frameHeight` (frame height in cqw; the width is 100).

Rules:

- Size everything in `cqw` so a frame looks the same at any column width.
- Draw unshot panels in the look too, over the silhouette: the user should see the planned graphic before filming.
- The frame element gets the class `on` once the graphic's entry point is reached. Use it for simple entrances; use `update` for anything timed more finely.
- Handle `?still=1`: `update` is called once with `f = 1`.
- Return `null` for anything the style sheet did not cover. A neutral panel is honest; an improvised one is not.

## What counts as approved

A layout is approved if the user agreed it on a style sheet or it is described under Layouts in `STYLE.md`. Draw those. Anything else returns `null`.
