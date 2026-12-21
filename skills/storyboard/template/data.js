/* Storyboard data. Replace this sample with the real video; keep the shape.
   Field reference: ../references/data-format.md (in the skill folder).
   This sample is an idea-only start: nothing is shot, so every panel is a placeholder. */
window.STORYBOARD = {
  project: "sample",            // short id; comments are stored under project + round
  title: "Sample: the weekly meal plan",
  round: 1,                     // raise by one each time a revised page goes to the reviewer
  updated: "2026-01-01",
  canvas: { w: 9, h: 16 },
  cuts: [
    { id: "60", label: "60 s cut", target: 60 },
    { id: "90", label: "90 s cut", target: 90 }
  ],
  sections: [
    { id: "hook", title: "Hook", job: "Stop the scroll with the argument everyone has" },
    { id: "problem", title: "Problem", job: "Make the cost of the argument felt" },
    { id: "build", title: "Build", job: "Show the agent doing the real thing once" },
    { id: "payoff", title: "Payoff", job: "Proof, then the verdict" }
  ],
  panels: [
    {
      id: "hook-question", section: "hook", beat: "Hook", dur: 3.0, status: "record", framing: "close", level: 3,
      speech: "هناكل إيه النهارده؟", gloss: "What are we eating today?",
      record: "To camera, tight, tired delivery. Leave a beat of silence before the line.",
      graphic: { kind: "Big type", note: "one word, huge, behind the speaker's head", purpose: "catch attention in the first second", box: [8, 18, 84, 26], at: 0.15, motion: "pop" },
      showSubs: false, cut: "cold open", sound: [{ name: "impact", file: "sfx/impact.ogg", at: 0.2 }]
    },
    {
      id: "problem-argue", section: "problem", beat: "Problem", dur: 6.0, status: "record", framing: "medium", level: 0,
      speech: "كل يوم نفس السؤال ونفس الخناقة", gloss: "Every day the same question and the same argument",
      record: "To camera at the desk, same framing for the whole problem section.",
      cut: "hard cut"
    },
    {
      id: "problem-count", section: "problem", beat: "Problem", cuts: ["90"], dur: 5.0, status: "record", framing: "medium", level: 1,
      speech: "يعني سبع خناقات في الأسبوع", gloss: "That is seven arguments a week",
      record: "Same set-up, counting on fingers.",
      graphic: { kind: "Counter", note: "runs 1 to 7 beside the speaker", purpose: "visualise how often it happens", box: [56, 22, 34, 22], at: 0.3, motion: "rise" },
      cut: "cut on the word", sound: [{ name: "tick", file: "sfx/tick.ogg", at: 1.5 }]
    },
    {
      id: "build-ask", section: "build", beat: "Ask", dur: 7.0, status: "record", framing: "screen", level: 2,
      speech: "قلتله يعملنا meal plan للأسبوع", gloss: "I told it to make us a meal plan for the week",
      record: "Screen recording of the real message being sent, plus the voice.",
      graphic: { kind: "Screen", note: "the chat, full top; the speaker sits in a window below", purpose: "show the real thing, not a claim", box: [0, 0, 100, 84], at: 0.1, motion: "fade" },
      cut: "reframe", sound: [{ name: "whoosh", file: "sfx/whoosh.ogg", at: 3.0 }]
    },
    {
      id: "payoff-plan", section: "payoff", beat: "Result", dur: 6.0, status: "record", framing: "screen", level: 2,
      speech: "وبعتلي الأسبوع كله", gloss: "And it sent me the whole week",
      record: "Screen recording of the real reply.",
      graphic: { kind: "Screen", note: "the reply, full top", purpose: "show the real thing, not a claim", box: [0, 0, 100, 84], at: 0.1, motion: "fade" },
      cut: "hard cut", sound: [{ name: "notification (not chosen yet)", at: 0.3 }]
    },
    {
      id: "payoff-verdict", section: "payoff", beat: "Verdict", dur: 5.0, status: "record", framing: "wide", level: 1,
      speech: "إيه رأيك؟", gloss: "What do you think?",
      record: "Two-shot with the second person, natural light. Their answer is the last thing in the video.",
      cut: "hard cut, end"
    }
  ]
};
