# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Pika UI (`@anayap10/pika-ui`) — a React 19 component library: a retro-arcade
design system (8-bit look, `Press Start 2P` / `VT323` / `Nunito` type, zero
border-radius, hard pixel-shadow borders) held to **WCAG 2.2 AAA**. It's the
component library behind a separate "Gender Reveal Voting App"; this repo
only ships the design system, published to NPM. `src/App.tsx` /
`src/DesignSystemDemo.tsx` are a throwaway local demo harness, not part of
the published package (the library entry is `src/components/index.ts`, see
`vite.config.ts`).

## Commands

```bash
npm run storybook          # dev workbench — http://localhost:6006, primary way to develop
npm run build               # tsc -b + vite build → dist/ (ESM + CJS, library mode)
npm run lint                 # ESLint (flat config, 0-warning bar)
npm run typecheck            # tsc -b project references
npm test                     # unit tests — Vitest `unit` project, jsdom
npm run test:watch           # unit tests, watch mode
npm run test:coverage        # unit tests + v8 coverage, gated at 85% (stmts/branches/fns/lines)
npm run test:a11y            # just src/test/a11y.test.tsx (@sa11y/vitest matrix)
npm run test:storybook       # story smoke + a11y in real Chromium (needs `playwright install`)
npm run test:all             # both Vitest projects (unit + storybook)
npm run chromatic            # push visual-regression build (needs CHROMATIC_PROJECT_TOKEN)
```

Run a single test file: `npm test -- src/components/atoms/Button/Button.test.tsx`
(or `npx vitest run --project unit -t "<test name>"`).

Requires **Node ≥22.12.0** (`.nvmrc`, `engines` in package.json) — Storybook
10 and the Vitest browser project depend on it; use `nvm use` before running
tests locally if unsure which Node is active.

There is no separate `test:storybook` CI dependency install step for
Playwright locally — run `npx playwright install --with-deps chromium` once
before `npm run test:storybook` (CI does this via `pretest:storybook`).

## Architecture

### Atomic layers, one folder pattern

Components live under `src/components/{atoms,molecules,organisms}/`. Every
component is a folder of exactly four files: `Component.tsx`,
`Component.stories.tsx`, `Component.test.tsx`, `index.ts` (re-export). Each
layer has its own barrel (`atoms/index.ts`, `molecules/index.ts`,
`organisms/index.ts`), and `src/components/index.ts` re-exports all three —
that file is the Vite library entry point (`vite.config.ts` → `build.lib.entry`).

- **Atoms** (8): Button, Card, Input, Typography (Heading/Paragraph/Text), Badge, Checkbox, Radio, Toggle, Tags
- **Molecules** (5): FormField, RadioGroup, CheckboxGroup, ButtonGroup, CardSection — plus `ChoiceGroup.tsx`, an unexported shared generic helper that RadioGroup/CheckboxGroup build on (not a folder, not in the barrel)
- **Organisms** (6): EventHero, CountdownPanel, VotePanel, ResultsPanel, ConfirmationPanel, QRBlock — composed from the atoms/molecules above; nothing new added to palette/type/spacing at this layer

New components should follow this same four-file shape and get added to their layer's barrel.

### Tokens are the source of truth — two parallel forms, kept in sync by hand

`src/tokens/` is canonical (NOT `src/styles/` — that folder only holds
`fonts.ts` for self-hosted `@fontsource` webfont imports, nothing token-related).

- **CSS**: `src/tokens/index.css` is the one stylesheet consumers link; it
  `@import`s the partials (`colors.css`, `typography.css`, `spacing.css`,
  `motion.css`, `effects.css`, `base.css`). These define the `--pk-*` custom
  properties. `fonts.css` is a Google-Fonts CDN fallback and is deliberately
  **not** imported by `index.css`.
- **JS**: `src/tokens/index.ts` exports `colors`, `theme`, `spacing`, `radii`,
  `fontSizes`, `fontFamilies`, `fontWeights`, `letterSpacings`, `shadows`,
  `glyphs`, `transitions`, `accessibility`, `decorativeTints`.

Components style with **inline `style` objects built from the JS tokens**
(no CSS modules / styled-components) — see any `Component.tsx`. Always read
color through `theme.xxx` (a `var(--pk-*, <light-hex-fallback>)` string), not
`colors.light.xxx` directly, so components follow the active theme instead of
freezing to light mode. Theme switches on `[data-theme="dark"]`, `.dark`, or
`prefers-color-scheme: dark` (`colors.css`).

`design-tokens.json` at the repo root is a **stale v3 export**, superseded by
`src/tokens/` — don't treat it as current.

### Conventions specific to this design system

- **AAA contrast, not just AA.** Only `*Strong` color tokens (e.g.
  `primaryStrong`) may carry text — each is verified ≥7:1 in both themes. The
  bare `primary`/`secondary`/`accent`/`destructive` tokens are decorative-fill
  only (as low as ~1.4:1) and must never be used for text. Check the inline
  contrast-ratio comments in `src/tokens/index.ts` before adding a new pairing.
- **VT323 never gets `font-weight: bold`.** It ships a single 400 weight;
  requesting bold produces faux-bold and smears the pixels. Emphasis is
  carried with `textTransform: 'uppercase'` + `letterSpacings.caps` instead
  (see `FormField.tsx`'s caption style).
- **`transitions.fast` (150ms) is the default** for any hover/press color
  change. Never animate `transform` on the 4px pixel border/shadow — a
  subpixel shift on a hard-edged border looks broken; only color may
  transition. All looping/decorative motion must be disabled under
  `prefers-reduced-motion` (see `.crt-effect` in `effects.css`).
- **Iconography is `glyphs`, not emoji or an icon set.** The four unicode
  glyphs in `tokens/index.ts` (`◆ × * →`) are type, not SVG — no icon font,
  no sprite sheet exists in this repo. Pair a glyph used as a required-marker
  with `aria-hidden="true"` plus a visually-hidden text alternative (see
  `FormField.tsx`).
- **Pixel shadows are stacked hard offsets, never `blur`.** `shadows.pixel` /
  `shadows.pixelElevated` in `tokens/index.ts` compose exact box-shadow
  offsets of `--pk-border`; don't introduce a blur radius into this system.
- **`radii` is `0px` everywhere** — no rounded corners anywhere, by design.
- **FormField aria wiring**: `FormField` clones its single child element to
  inject `id`/`aria-describedby`/`aria-invalid`/`aria-required`, and detects
  whether the child already self-labels (Checkbox/Radio render their own
  `<label htmlFor>`) to avoid emitting a second, conflicting label. Follow
  this pattern for any new self-labeling atom used inside FormField.
- Never leave an inline `outline: none` on focusable elements — the global
  `:focus-visible` ring in `base.css` must win on specificity for keyboard
  users (see the comment in `Button.tsx`).

### Testing structure

Two Vitest **projects** defined in one `vite.config.ts` (`test.projects`):

| Project | Env | Scope |
| --- | --- | --- |
| `unit` | jsdom + Testing Library | `src/**/*.test.{ts,tsx}` — behavior, props, variants, a11y wiring |
| `storybook` | Playwright Chromium | every `*.stories.tsx` — render smoke + `@storybook/addon-a11y` |

- `src/test/setup.ts` registers `@sa11y/vitest`'s async `toBeAccessible`
  matcher (axe-core, WCAG 2.1 A/AA base ruleset) for the `unit` project.
- `src/test/a11y.test.tsx` renders every atom/molecule/organism and asserts
  `await expect(document.body).toBeAccessible()`. jsdom has no layout engine,
  so color-contrast rules don't run there — AAA contrast (`color-contrast-enhanced`)
  is only checked by `@storybook/addon-a11y` in the `storybook` (browser) project.
- Coverage (`npm run test:coverage`) is measured **only** over `src/components`,
  `src/tokens`, `src/utils` — barrel `index.ts` files (component barrels,
  `src/utils/index.ts`) are excluded as re-export-only. `src/tokens/index.ts`
  is real source and IS covered (it's a token module, not a barrel).
- CI (`.github/workflows/ci.yml`) runs two jobs on push/PR to `main`: lint →
  typecheck → `test:coverage` → build, and a separate `storybook-tests` job.
  Both must pass; coverage failing under 85% fails the build.

### Publishing

`vite.config.ts` builds the library in `build.lib` mode (`react`/`react-dom`
externalized). `prepublishOnly` runs lint + coverage + build before
`npm publish`; `.github/workflows/publish.yml` handles the tag-triggered NPM
release. `dist/` and `storybook-static/` are build output, not source —
don't hand-edit them.
