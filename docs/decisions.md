# Decisions

The author's rulings on the book. These override the plan (`docs/plan.md`) where they differ. Add new rulings here with a date. When a ruling replaces an older one, update the entry instead of adding a contradicting one.

## Ownership and review

- The author of the lecture and slides, 최지훈 (GitHub doodle0), owns the project. Their calls on content, notation and analysis are final, and slide analyses are ground truth. Publishing permission is settled.
- Review happens on the fly: the author reads the live book and reports what to fix, including wrong changes in tune-based examples. Don't block work on a review queue. (2026-10-15)
- Ask the author before important decisions instead of silently picking.

## Audience

- Prerequisites: intervals, chord construction, Roman numerals, basic progressions, the ii-V-I and the blues form. Ch.1 reviews them only to align terms; don't expand them into lessons or flag them as gaps. (2026-10-15)
- Song forms (AABA, ABAC) and pentatonics aren't formal prerequisites, but readers are implied to know them. Mention them freely without teaching them. (2026-10-15)
- The basic meaning of a tension (9, 11, 13 on top of a 7th chord) is a prerequisite, and the word 텐션 may be used from ch.1 on (2026-12-13). Altered tensions are *not* assumed and are taught before use.

## Content

- Ch.1 teaches *how a ii-V-I is voiced*; the rootless A/B section stays in ch.1. Keep the word "기피음" out of it (2026-10-15). "텐션" is allowed where the notes are 9 or 13 (2026-12-13).
- Chapters 8–10 (workflow, practice, reference) are tentative; the author is deciding whether to keep them. No new work on them until then. (2026-10-15)
- Line cliché is not taught. It slipped in from a side note in the lecture; remove it from the reference table. (2026-10-15)
- *Out of the Past* is dropped everywhere: it was a class assignment and is obscure on the scene. (2026-10-15)
- The *Fly Me to the Moon* melodic-minor bebop choice over A-7 and D-7 is intended. The written assignment is replaced by the One-beat-early diminished A/B demo (original line), one sentence explaining the melodic-minor choice, and a short "직접 해 보기" note. (2026-10-15)
- No rhythm-changes section. (2026-10-15)
- The tonicization meter (bar-count slider) is dropped. Its replacement is a home-tone probe: over a tonicizing passage the reader sounds the old or the new tonic and hears which one feels like rest. (2026-10-15)
- Mode Brightness keeps its generic vamps; no per-mode jazz settings. (2026-10-15)
- The *Misty* deceptive A/B keeps its extra "V → vi" version. (2026-10-15)
- Ch.1 may show chord symbols with 9/13 (D-9, G13). (2026-10-15)
- Voice: direct address is preferred, but "강의자는…" passages are often the author's own opinions, so they're handled case by case, never rewritten in bulk. (2026-10-15)
- Guide §5 is split into ch.5 "스탠다드의 문법" and ch.6 "집으로 가는 다른 길"; the book has 10 chapters, and the `.svx` files are the master copy.

## Notation

- Multiple tensions in a chord symbol are separated by commas: G7(♭9, ♭13), CΔ7(9, ♯11, 13). `format.ts` emits this; prose, JSON and tension-list table cells follow it. Scale formulas and chord-tone lists stay space-separated (1 3 5 ♭7). (2026-10-14)
- A plain V7 that resolves to a minor chord is voiced with ♭9 and ♭13 by default; the symbol stays as written. Written tensions override this. (2026-10-18)
- Shell and rootless voicings keep their 3rd and 7th at G3 or above in every key, as low as that allows; the register is measured by the lowest non-root note, not the bass. The floor and the aim are separate settings. In C, A·B·A rootless starts on F4 (D-9: F4 A4 C5 E5), and the author accepts that height. (2026-12-13)
- "음도" means scale degree (e.g. "남은 음도 2 4 6"); it is not a typo. (2026-10-14)

## Design

- The "jazz club poster" look: warm cream paper, bold Blue Note-ish blocks (mustard, tomato, teal, ink), chunky rounded cards with hard offset shadows; dark mode is a smoky club. Playful, never flat, corporate or technical. (2026-10-13)
- Pick a card by its teaching purpose, not by how many progressions it holds. `DeviceAB` is for A/B: one change, hear the difference. `ListenCard` is for hearing forms side by side with the chords in view (ch.1 major vs minor ii-V). A custom widget is justified when the interaction itself teaches, like the hold button and tritone keys in Why V7 pulls. The inline `<Hear>` pill can look like an aside, so a card is used where the sound is central. (2026-12-12)
- 🎲 다른 예시 means literally another example: it always moves to the next one in order and wraps to the first. It is not a style switch. Examples that are lessons of their own (the Home Journey trips: classical cadence, jazz ii-V-I, jazz turnaround) are shown as tabs so none reads as secondary; within a tab, 🎲 다른 예시 gives the same trip in other styles. (2026-12-12)
- Ch.1 ii-V-I explorers: the shell card keeps A / B / A·B·A / B·A·B; the four-note card keeps only the two alternations and gets a 3·7만 / 4음 toggle (3rd and 7th alone, not the shell with its root, which made the card too tall), which replaces the plan's separate guide-tone line widget. The prose defines a rootless voicing; widget summaries say only what the widget teaches. (2026-12-13)
- No "들어봤어요" checkmark: the button at the end of each chapter and the ✓ count on the home page are removed. (2026-12-13)
- A/B cards (`DeviceAB`) open on version A unless the page sets `start`. The ch.5 device cards set `start="B"`, so they open on the device; the others, ch.1 included, open on A. (2026-12-12)

## Copyright

- Short real melody excerpts of standards (4–16 bars, as the lesson needs) are allowed, even when entered by AI or from memory, as long as the author reviews them. No lyrics, no full heads, no downloads. This loosens the plan's original rule. (2026-10-13)

## Hosting and repo

- GitHub Pages at https://doodle0.github.io/jazz-harmony-book/ (repo doodle0/jazz-harmony-book, base path set in CI).
- Source documents (`docs/reference/`) stay out of git. Everything else in `docs/` is committed. (2026-10-15)
