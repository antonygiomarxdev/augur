---
name: augur-design
description: Apply Augur's visual language (cream paper, charcoal line, clay, sage and sky; Fraunces and Inter) to anything this repo shows - an HTML page or artifact, a README section, a diagram, a plugin illustration prompt. Use in this repo whenever you make or restyle something visual for Augur. Not for office-app/, which keeps its pixel-art look.
---

# Augur design

The rules and the tokens live in `DESIGN.md` at the repo root. Read it first; this skill is the checklist.

## Make

1. **Copy the CSS block** from `DESIGN.md` § CSS. Use the semantic tokens (`--bg`, `--ink`, `--accent`, ...), never a raw hex in a rule.
2. **Load the fonts** from the URL in `DESIGN.md`.
3. **Lay out for 400 px first.** Grids use `repeat(auto-fit, minmax(min(100%, Npx), 1fr))`. A flow or a process is an HTML grid of step cards, not a wide SVG. Only code may scroll sideways.
4. **Use the components** from `DESIGN.md` § Components: card, chip (plain = skill or agent, `--info` = hook, `--ok` = Scriptorium, dashed clay = proposed), step, recommendation, dark band.
5. **Clay only where the eye must go:** the next step, a recommendation, something proposed. One per area.
6. **Pictures:** use `assets/<plugin>.jpg`, with `alt` text, 18 px radius. For a new picture, write the prompt from `DESIGN.md` § Illustration.

## Check before you show it

Run each and report what you saw, not "it looks fine":

- Width 400 px: no horizontal scroll on `body` (`document.documentElement.scrollWidth <= 400`).
- Light and dark: set `<html data-theme="dark">` and look again; no text vanishes.
- Contrast: any new text colour is at least 4.5:1 on `--bg` and `--surface` in both themes. The tokens in `DESIGN.md` already pass; a new colour must be measured.
- No gradient, no shadow, no pure `#fff` or `#000`.

If a check was not run, say which.

## Change the system

A new token or component goes into `DESIGN.md` first, with its contrast measured, then into the page. Do not fork the tokens inside one page.
