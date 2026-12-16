# Pika UI Agent Guide

Use this guide when inspecting or changing this repository. It is tool-neutral:
apply the same rules with Claude Code, Copilot, Cursor, Codex, or any local or
CI agent.

## Repository Purpose

Pika UI is the published React 19 component library
`@anayap10/pika-ui`. It provides a retro-arcade design system held to
**WCAG 2.2 AAA**. This repository does not contain the separate Gender Reveal
Voting App.

The package entry point is `src/components/index.ts`. The Vite library entry
and externalized dependencies are configured in `vite.config.ts`.
`src/App.tsx` and `src/DesignSystemDemo.tsx` are throwaway demo harnesses and
are not published package source.

## Start Every Task

1. Read `package.json`, this guide, and the relevant source/test files.
2. Inspect the current git worktree before editing. Preserve unrelated user
   changes and do not revert, reset, amend, or rebase without an explicit
   request.
3. Identify the smallest source surface that owns the behavior.
4. Make coherent changes in one pass: implementation, exports, stories,
   tests, and directly related documentation.
5. Use the smallest validation command that covers the change, then escalate
   to lint, typecheck, coverage, build, or Storybook tests when appropriate.

Do not:

- Hand-edit `dist/`, `storybook-static/`, `coverage/`, or generated reports.
- Treat `design-tokens.json` as current; it is a stale v3 export.
- Use `src/styles/` for token values; it only contains self-hosted font imports.
- Make a speculative broad refactor unrelated to the requested outcome.
- Mark work complete until the expected behavior is verified.

## Commands

Use Node 22.12 or newer; Storybook 10 and the browser test project require
Node >=22.12.0. Run `nvm use` if the repository's `.nvmrc` is present and the
active Node version is incorrect.

```bash
npm run storybook          # Primary visual workbench at http://localhost:6006
npm run dev                # Demo application
npm run build              # tsc -b + Vite library build
npm run lint               # ESLint with a 0-warning policy
npm run typecheck          # TypeScript project references
npm test                   # Unit tests in jsdom
npm run test:watch         # Unit tests in watch mode
npm run test:coverage      # Unit tests plus the 85% coverage gates
npm run test:a11y          # Comprehensive jsdom accessibility matrix
npm run test:storybook     # Browser smoke and Storybook accessibility tests
npm run test:all           # Unit and Storybook Vitest projects
npm run chromatic          # Visual review; requires CHROMATIC_PROJECT_TOKEN
```

Run one unit test file:

```bash
npm test -- src/components/atoms/Button/Button.test.tsx
npx vitest run --project unit -t "<test name>"
```

For browser tests, install Chromium once if it is missing:

```bash
npx playwright install --with-deps chromium
```

## Architecture

### Component Boundaries

Components live in `src/components/{atoms,molecules,organisms}/`.

- Atoms are the small reusable primitives.
- Molecules compose atoms into labeled, grouped, or reusable interactions.
- Organisms compose atoms and molecules into product-level blocks.
- Organisms must not introduce a new palette, type scale, spacing scale, or
  visual primitive. Reuse tokens and lower-level components.

Every component should use this folder shape:

```text
Component/
  Component.tsx
  Component.stories.tsx
  Component.test.tsx
  index.ts
```

Update the component's layer barrel and `src/components/index.ts` when adding
or removing a public component. `ChoiceGroup.tsx` is an existing unexported
shared helper for radio and checkbox groups; do not add it to a public barrel.

### Canonical Tokens

`src/tokens/` is canonical.

CSS consumers use `src/tokens/index.css`, which imports the partial CSS files
for colors, typography, spacing, motion, effects, and base styles. Those
partials define `--pk-*` custom properties. `fonts.css` is a CDN fallback and
is intentionally not imported by `index.css`.

JavaScript exports in `src/tokens/index.ts` include `colors`, `theme`,
`spacing`, `radii`, `fontSizes`, `fontFamilies`, `fontWeights`,
`letterSpacings`, `shadows`, `glyphs`, `transitions`, `accessibility`, and
`decorativeTints`.

Components use inline style objects and existing token exports. Do not add
CSS modules or styled-components.

Read theme-aware colors through `theme.*`, for example
`theme.foreground` or `theme.primaryStrong`. A bare `theme.primary` fill
is not necessarily suitable for text. Theme activation supports
`[data-theme="dark"]`, `.dark`, and `prefers-color-scheme: dark`.

Keep the CSS custom properties and JavaScript token exports synchronized
when changing the token system.

## Design and Accessibility Rules

- **AAA contrast:** only `*Strong` color tokens may carry text. They are
  verified for at least 7:1 contrast in both themes. Bare primary, secondary,
  accent, and destructive fill tokens are decorative and must not be used for
  text. Check the contrast comments in `src/tokens/index.ts`.
- **Preserve inline fallback behavior:** theme-aware values should remain
  usable outside an application theme setup.
- **VT323 weight:** never request bold weight for VT323. Its font ships at
  400. Use normal weight, uppercase text, and `letterSpacings.caps`.
- **Motion:** use `transitions.fast` (150ms) for hover and press color changes.
  Never animate transform on the 4px pixel border or shadow. Disable looping
  and decorative motion under `prefers-reduced-motion`.
- **Iconography:** use the existing unicode `glyphs` type values (`◆`, `×`,
  `*`, `→`) rather than emoji or an icon library. Required-marker glyphs need
  `aria-hidden="true"` and a visually hidden text alternative.
- **Shadows:** use stacked hard offsets from `shadows.pixel` or
  `shadows.pixelElevated`. Do not add blur radii.
- **Corners:** `radii` is 0px throughout the system. Do not add rounded
  corners.
- **Keyboard focus:** never add `outline: none` to an inline focusable style.
  Preserve the global `:focus-visible` ring.
- **Form accessibility:** follow `FormField`'s ARIA wiring pattern. Preserve
  caller IDs, generate one control ID, merge `aria-describedby`, and set
  `aria-invalid` and `aria-required` only according to state. Respect controls
  that self-label, such as Checkbox and Radio, to avoid duplicate labels.
- **Interactive semantics:** preserve native element semantics. Do not
  replace a button or form control with a div or role unless a documented
  behavior genuinely requires it.

## Testing

Vitest has two projects in `vite.config.ts`:

| Project | Environment | Scope |
| --- | --- | --- |
| `unit` | jsdom + Testing Library | `src/**/*.test.{ts,tsx}` |
| `storybook` | Playwright Chromium | `*.stories.tsx` render, interaction, and a11y |

`src/test/setup.ts` registers the async `toBeAccessible` matcher. jsdom
does not run layout or enhanced contrast rules. Browser Storybook tests are
required to verify rendered contrast and real interaction behavior.

Coverage is measured only over `src/components`, `src/tokens`, and
`src/utils`. Barrel re-export files and Story/test files are excluded.
`src/tokens/index.ts` is source and is included. The statement, branch,
function, and line thresholds are all 85%.

When changing behavior, add or update a focused test that would fail without
the fix. Cover props, variants, disabled/loading/error states, keyboard
behavior, and ARIA relationships when applicable. Prefer existing test and
story patterns over introducing a new framework or helper.

## Change Checklist

Before finishing, verify the relevant items:

- [ ] The change is implemented at the owning source boundary.
- [ ] Public exports and barrels remain consistent.
- [ ] Theme and token behavior work in light and dark contexts.
- [ ] AAA text pairing and 44px minimum tap targets are preserved.
- [ ] Focus, keyboard operation, labels, and ARIA relationships remain intact.
- [ ] The component story demonstrates the changed behavior.
- [ ] Unit tests cover the behavior and pass.
- [ ] Storybook browser/a11y tests pass for visual or interaction changes.
- [ ] `npm run lint`, `npm run typecheck`, and the applicable build pass.
- [ ] No generated output or unrelated file was changed.

## CI and Publishing

CI runs lint, typecheck, unit tests, 85% coverage, and the library build.
A separate job runs Playwright-backed Storybook tests.

`prepublishOnly` runs lint, coverage, and build before npm publishing.
The publish workflow is tag-triggered. Do not bypass validation or
manually publish from a dirty or unverified worktree.
