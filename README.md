# Make videos with AI

A step-by-step guide to make a vertical video from your own clips with **Claude** or **ChatGPT (Codex)**, plus the **storyboard** skill that the guide uses. No code knowledge needed.

- **Guide:** https://walidzein.github.io/make-videos-with-ai/ (asks for Arabic or English)
- **Arabic:** https://walidzein.github.io/make-videos-with-ai/ar/
- **English:** https://walidzein.github.io/make-videos-with-ai/en/

دليل خطوة بخطوة تعمل بيه فيديو من الكليبات بتاعتك بالـ AI، ومعاه الـ storyboard skill.

## The storyboard skill

`skills/storyboard` plans a video with you before anything is edited: the story beats, a style sheet with options to choose from, and a storyboard page with one frame per line. Every decision goes into `DECISIONS.md`, and your style goes into `STYLE.md` so the next video starts from it.

### Install

Easiest: open your video folder in Claude Code or Codex and send:

> Install the storyboard skill from https://github.com/WalidZein/make-videos-with-ai in this folder only.

Or with the [skills CLI](https://github.com/vercel-labs/skills):

```bash
npx skills add WalidZein/make-videos-with-ai
```

Or copy `skills/storyboard` into `.claude/skills/` (Claude Code) or `.agents/skills/` (Codex) in your project.

The skill's scripts need Node.js and Google Chrome. They are bash scripts; on Windows, use Git Bash or WSL.

## What is in this repo

| Path | What it is |
|---|---|
| `skills/storyboard/` | The skill: `SKILL.md`, references, the storyboard page template and scripts |
| `docs/` | The guide, served by GitHub Pages (`index.html` chooses the language, `ar/` Arabic, `en/` English) |

## Licence

Code and skill: MIT. The sounds in the template are CC0 (see `skills/storyboard/template/sfx/CREDITS.md`). The screenshots and video stills in `docs/assets/img` are not covered by the MIT licence.
