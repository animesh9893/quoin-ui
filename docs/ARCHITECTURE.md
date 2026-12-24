# Architecture

## npm package or copy-paste?

Both, split by how likely you are to edit the code.

| Layer | How sites get it | Why |
| --- | --- | --- |
| Tokens, core, components | npm | A fix to focus handling should reach every site with one update. |
| Blocks and flows | Copied through the registry | Every site changes these, so an npm version would drown in props. |
| A single component | npm, or copied when a site needs to own it | A way out without a fork. |

The registry is generated from the same source files as the npm packages, so the two cannot drift.
It uses the shadcn format, so there is no CLI to maintain.

## Problems we set out to avoid

| Problem | What we do |
| --- | --- |
| Copy-paste kits: fixes never reach old projects | Components come from npm |
| Runtime CSS-in-JS: slower, awkward with server components | Tailwind only, no style runtime |
| Restyling means fighting the library | `className` always wins, through tailwind-merge |
| Theming means hand-picking dozens of colours | One brand colour in, a checked palette out |
| Web and native drift apart | Shared tokens, recipes and flow logic |
| A large dependency for a small site | One file per component, size budgets checked in CI |

## Packages

```
tokens   colours, themes, contrast maths      no dependencies
  core   style recipes, flow engine           no DOM, no React Native
    react    web components (Base UI)
    native   React Native components (Uniwind)
registry/  blocks and flows, copied not published
apps/      docs (showcase and registry host), mobile (Expo example)
```

Dependencies only point upwards in this list: `react` and `native` never import each other, and `core`
never imports a renderer.

**What is shared with React Native:** tokens, themes, recipes (the class names for each variant) and
flows. **What is not:** rendering. Dialogs, menus and gestures differ too much between a mouse and a
thumb, and a shared component would be mediocre on both.

## Rules

Tests enforce the first three.

1. Recipes in `core` use only classes that work on both platforms. Hover, focus rings and grids belong in `react`.
2. Components use semantic colours (`bg-primary`), never palette steps (`blue-600`) or `dark:`.
3. Every theme passes WCAG AA: text at 4.5:1, button fills, the signal colour and checkbox outlines at 3:1.
   Text field outlines are deliberately softer than 3:1; fields always have a visible label as well.
4. Behaviour comes from Base UI. Don't hand-write focus traps or keyboard navigation.
5. A component that needs an accessible name takes it as a required prop.
6. Export flat names (`DialogContent`, not `Dialog.Content`), because dotted access breaks in server components.

Theme variables use shadcn's names, plus `success`, `warning` and `*-soft` tones.
Density changes Tailwind's `--spacing`, so components need no density code.

## The look

The model is a well-made instrument, lit from above.

- **Raised** things you press (`shadow-key`, `shadow-solid`) have a bright top edge and a shadow below. Held down, they switch to `shadow-pressed`.
- **Recessed** things you fill (`shadow-well`) have the shadow inside their top edge.
- **`primary`** colours buttons. **`signal`** marks state: on, selected, in progress, focused. Don't use signal for decoration, or it stops meaning anything.
- **Motion** uses two sampled springs. `ease-spring` overshoots slightly and is for things that move or grow; `ease-settle` is for size, colour and large surfaces. Leaving is always faster than arriving, and reduced-motion settings are respected.
- Avoid boxes inside boxes. Use space first, then a surface, and a border last.

Shadows and springs live in `tokens/src/material.ts`. They are web only; native keeps flat surfaces with borders.

## Adding a component

1. If native needs it too, add its recipe to `core/src/recipes.ts`.
2. Add `react/src/ui/<name>.tsx`, export it from `index.ts`, and test its behaviour.
3. Show it in `apps/docs`. The registry entry is created for you.

## Adding a screen

Screens that several products need (`inbox-list`, `approval-request`) are blocks. Give them data through props, size them with
container queries (`@md:`, not `md:`) so they work in a phone frame and a side panel, and include the empty, busy and failed states.
Show each one in a journey on the Wireframes page with `JourneyBoard`, and add it to the skill's `journeys.md`.

## Adding something big

Large features get their own package, so sites that don't use them pay nothing. Each has the same shape:

```
packages/<feature>/
  src/engine.ts    state and rules, no React (like core/src/flow.ts)
  src/react.tsx    web UI from @animesh9893/quoin-react
  src/native.tsx   native UI, when needed
```

The flow engine is the model to copy: a plain store with `getState` and `subscribe`, a small React hook on
top, and tests that never render anything.

These are plans, not built yet.

### Drag and drop: `@animesh9893/quoin-dnd`

- **Engine:** pure functions on ordered lists and trees: `move`, `insert`, `remove`. Undo is a stack of past states.
- **Adapters:** one per platform. Wrap an existing library for pointer and touch input, and keep it out of the public API so it can be replaced.
- **Required from day one:** moving items by keyboard, and screen reader announcements.

### Form builder: `@animesh9893/quoin-forms`, after drag and drop

- **Schema:** a form is plain JSON with a `version` number. Stored forms outlive the code, so every schema change ships with a migration.
- **Field registry:** each field type registers a default config, a validator, a settings panel and one renderer per platform. New field types need no change to the builder.
- **Renderer first:** ship "schema in, working form out" before the editor. It is useful alone and proves the schema.
- **Multi-page forms:** map pages to flow steps. Conditions become `when` and rules become `validate`, so branching, retries and resuming already work.
- **Editor last:** palette, canvas (`dnd`) and settings panel.

Other candidates for their own packages: charts, rich text, date picking, very large tables.

## Order of work

1. **Now:** adopt it on one real site and fix what hurts.
2. **0.2:** date picker, file upload, number field, native dialog and select.
3. **0.3:** `dnd`.
4. **0.4:** `forms` renderer, then the editor.
5. **1.0:** once three sites have run on it without breaking changes.
