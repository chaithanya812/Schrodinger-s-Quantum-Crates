# LedgerMind Learning Workbook

An interactive study tool for the LedgerMind agent architecture. Built for interview prep.

## How to open it

Double-click **`index.html`**. That's it.

No build step, no `npm install`, no server. It runs from `file://` and works fully offline —
zero network requests of any kind.

## What's here

14 pages, 13 numbered sections plus Cram Mode.

| Page | Section | What's interactive |
|---|---|---|
| `index.html` | 1 · Start Here | Rehearse the 90-second story one sentence at a time |
| `modes.html` | 2 · Two Modes | Toggle the diagram between Agent and Simple control flow |
| `loop.html` | 3 · The Agent Loop ★ | **Six-round loop simulator** — step/play/reset, live grid + transcript, guardrails-off replay |
| `guardrails.html` | 4 · The Guardrail Stack ★ | Eight expandable cards, each with verified source code |
| `breakit.html` | 5 · Break It | Eight switches; turn a guardrail off and see the exact wrong number it prevents |
| `filemap.html` | 6 · File Map | Filterable repo tree with per-file detail panels |
| `bugs.html` | 7 · The Bugs | Symptom first — diagnose it before revealing the cause |
| `limits.html` | 8 · Honest Limits | Trace three error types through the verifier and see which get caught |
| `cos.html` | 9 · How COS Works ★ | Request builder · tier cascade simulator · precision/recall slider |
| `compare.html` | 10 · COS Comparison | Eight collapsible rows with honest "where mine is weaker" notes |
| `gap.html` | 11 · The Gap ★ | Two-panel demonstrator + the argument revealed step by step |
| `cards.html` | 12 · Concept Cards | 26 flashcards, Got it / Again, progress saved |
| `quiz.html` | 13 · Self-Test | 18 questions, per-question why, retry-wrong-only |
| `cram.html` | ⚡ Cram Mode | One screen of pure recall. Hide-answers toggle. Print-friendly |

★ = the four that matter most in an interview.

## Keyboard

`j` / `k` next / previous section · `/` focus filter · `Space` flip flashcard ·
`→` step the loop simulator · `t` toggle theme · `?` shortcuts · `Esc` close panels

## Persistence

Everything (theme, section completion, flashcard progress, quiz scores, sandbox switches) is
stored under the single localStorage key `ledgermind-learn`. Clear that key to reset.

## Accuracy

Every code snippet is quoted verbatim from this repo at the cited `file:line-range`, verified
programmatically. Nothing is paraphrased. Where a doc in the repo contradicts the code, the code
wins and the drift is called out on the page.

## Files

```
learn/
├── index.html … cram.html      14 pages
└── assets/
    ├── base.css                design tokens, layout, print, responsive
    ├── shell.js                store, nav, theme, progress, keyboard
    ├── highlight.js            JS/TS + Python tokenizer, code blocks
    ├── exp.js                  accessible expand/collapse
    ├── loopsim.js              §3 agent loop simulator
    ├── sandbox.js              §5 break-it sandbox
    ├── filetree.js             §6 file tree
    ├── cos.js                  §9 request builder, tiers, precision/recall
    ├── cards.js                §12 flashcards
    └── quiz.js                 §13 self-test
```
