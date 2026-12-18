# Design

How anything Augur shows looks: pages, READMEs, diagrams, illustrations. The style comes from the illustrations in [`assets/`](assets/): a Roman augur drawn in loose charcoal on cream paper, with flat fills of clay, sage and sky. A page should look like it belongs next to them.

Apply it with the project skill `augur-design` ([`.claude/skills/augur-design/SKILL.md`](.claude/skills/augur-design/SKILL.md)).

Out of scope: the office in `office-app/`, which keeps its own pixel-art look.

## Principles

1. **Paper, not screen.** A warm cream background, ink-coloured text, no pure white or pure black.
2. **Three colours, used flat.** Clay, sage and sky, as in the drawings. No gradients, no shadows, no glass.
3. **Line carries the form.** A 1.5 px ink-coloured stroke draws a card or a step; fills are quiet.
4. **Clay means "look here".** One accent per screen area: the next step, a recommendation, what is new.
5. **Information first.** The owner must find what an agent is doing before anything pretty (PRODUCT principle 8).
6. **Works at 400 px.** Everything reflows to one column; nothing needs a horizontal scroll except code.

## Colour

Primitives. The fill colours were sampled from `assets/augur.jpg` and `assets/memoria.jpg`; the text colours are darker steps of the same hues.

| Token | Hex | Use |
|---|---|---|
| `paper-50` | `#fffdf7` | Surface: cards, panels |
| `paper-100` | `#f6f2e7` | Page background |
| `paper-200` | `#ede6d4` | Sunk areas, code |
| `paper-300` | `#d9cfb8` | Hairlines, borders |
| `charcoal-900` | `#2e2a26` | Text, strokes |
| `charcoal-600` | `#665d54` | Secondary text |
| `charcoal-300` | `#b0a796` | Secondary text on night |
| `night-900` | `#1d1a17` | Dark background |
| `night-800` | `#27231f` | Dark surface |
| `night-600` | `#3a342e` | Dark borders |
| `clay-300` | `#e3906c` | Accent on dark |
| `clay-400` | `#d58666` | Accent fill (the toga) |
| `clay-700` | `#a24a28` | Accent text and links on light |
| `sage-300` | `#a9b98e` | OK on dark |
| `sage-400` | `#94a482` | OK fill (the hill) |
| `sage-700` | `#556a45` | OK text on light |
| `sky-200` | `#c1d2d9` | Info fill (the sky) |
| `sky-300` | `#a9c4cf` | Info on dark |
| `sky-700` | `#46697a` | Info text on light |
| `wax-400` | `#bd9467` | Wax tablet; decoration only |

Semantic tokens: use these in code, not the primitives.

| Token | Light | Dark |
|---|---|---|
| `--bg` | `paper-100` | `night-900` |
| `--surface` | `paper-50` | `night-800` |
| `--sunk` | `paper-200` | `#151310` |
| `--line` | `paper-300` | `night-600` |
| `--ink` | `charcoal-900` | `#efe8d8` |
| `--ink-soft` | `charcoal-600` | `charcoal-300` |
| `--accent` | `clay-700` | `clay-300` |
| `--ok` | `sage-700` | `sage-300` |
| `--info` | `sky-700` | `sky-300` |

Contrast, measured with the WCAG formula: every text token is at least 4.5:1 on `paper-100`, `paper-50`, `night-900` and `night-800`. The lowest is `clay-700` on `paper-200` at 4.76:1. The fills (`clay-400`, `sage-400`, `sky-200`) are not for text on paper. Dark text on them is fine: `charcoal-900` on `clay-400` is 5.04:1.

Meaning is fixed: clay = the step to take, a recommendation, a proposal; sage = passes, done, Scriptorium; sky = a hook, information. Never red for "fail": use clay with a word.

## Type

| Role | Font | Size |
|---|---|---|
| Display | Fraunces 600 | `clamp(40px, 7vw, 72px)` |
| Heading | Fraunces 600 | `clamp(28px, 4vw, 40px)` |
| Title | Fraunces 500 | 20 px |
| Body | Inter 400 | 16 px, line height 1.6, at most 68 characters a line |
| Label | Inter 600 | 12 px, uppercase, letter spacing 0.12em, `--accent` |
| Code | JetBrains Mono 400 | 13 to 14 px |

Fallbacks: `Georgia, serif`; `system-ui, sans-serif`; `ui-monospace, monospace`.

## Space, radius, stroke

- Space: 4, 8, 12, 16, 24, 32, 48, 72 px (`--s1` to `--s8`).
- Radius: 4 px (chips, code), 10 px (cards), 18 px (images). Pills are fully round.
- Stroke: 1.5 px for cards and images, 2 px for a step in a flow. Dashed clay stroke marks something proposed, not yet built.

## Components

- **Card:** `--surface`, 1.5 px `--line` border, 10 px radius, 24 px padding (16 px under 560 px).
- **Chip:** a pill with a 1 px border. Plain for a skill or an agent; `--info` border for a hook; `--ok` border for Scriptorium; dashed `--accent` for a proposal.
- **Step:** a card with a 2 px ink stroke, a clay label (`PASO 1`), a Fraunces title and rows for skill, hooks and Scriptorium.
- **Recommendation:** a 3 px clay left border, starting with a bold clay "Recomiendo".
- **Dark band:** a section on `charcoal-900` with light text, to break a long page. At most one in three sections.

Flows and diagrams are HTML (a grid of steps), not a wide SVG: they must reflow on a phone. Use SVG only for a drawing that has no reading order.

## Illustration

Each plugin has one picture, 1280×640, in `assets/<plugin>.jpg`.

- Hand-drawn editorial style, loose charcoal-pencil lines, plain warm cream background.
- Flat fills in only clay orange, sage green and pale blue.
- The same augur: short grey hair, cream tunic, clay-orange toga over one shoulder, a curved wooden staff (lituus).
- The left third is empty, for a title laid over it.
- One idea per picture. No text, letters, logos, frames, 3D or gradients.
- When an image model is given a reference image, say "a NEW scene; use the attached image only for style and character", or it copies the reference.

## Voice

- Short and checkable: the command and its output, not adjectives.
- One idea per sentence. Name a thing the same way every time.
- Spanish for the owner's pages; English for code, commits and repo docs.

## CSS

```css
:root {
  --paper-50:#fffdf7; --paper-100:#f6f2e7; --paper-200:#ede6d4; --paper-300:#d9cfb8;
  --charcoal-900:#2e2a26; --charcoal-600:#665d54; --charcoal-300:#b0a796;
  --night-900:#1d1a17; --night-800:#27231f; --night-600:#3a342e;
  --clay-300:#e3906c; --clay-400:#d58666; --clay-700:#a24a28;
  --sage-300:#a9b98e; --sage-400:#94a482; --sage-700:#556a45;
  --sky-200:#c1d2d9; --sky-300:#a9c4cf; --sky-700:#46697a; --wax-400:#bd9467;

  color-scheme: light dark;
  --bg:       light-dark(var(--paper-100), var(--night-900));
  --surface:  light-dark(var(--paper-50), var(--night-800));
  --sunk:     light-dark(var(--paper-200), #151310);
  --line:     light-dark(var(--paper-300), var(--night-600));
  --ink:      light-dark(var(--charcoal-900), #efe8d8);
  --ink-soft: light-dark(var(--charcoal-600), var(--charcoal-300));
  --accent:   light-dark(var(--clay-700), var(--clay-300));
  --ok:       light-dark(var(--sage-700), var(--sage-300));
  --info:     light-dark(var(--sky-700), var(--sky-300));

  --font-display: Fraunces, Georgia, serif;
  --font-body: Inter, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
  --s1:4px; --s2:8px; --s3:12px; --s4:16px; --s5:24px; --s6:32px; --s7:48px; --s8:72px;
  --r-sm:4px; --r-md:10px; --r-lg:18px; --stroke-w:1.5px;
}
```

Fonts: `https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=JetBrains+Mono&display=swap`.
