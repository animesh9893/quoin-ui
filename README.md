# Quoin UI

A design system for all your sites and apps: themes, components, page blocks and multi-step flows.
React and Tailwind CSS v4 on the web, React Native on mobile, one source of design tokens.

[Showcase](https://animesh9893.github.io/quoin-ui/)

## Run it

```bash
pnpm install
pnpm dev      # showcase at http://localhost:5173
pnpm check    # build, types, tests, package lint, size budgets
pnpm --filter mobile start   # React Native example (Expo)
```

## Use it on a site

```bash
npm install @animesh9893/quoin-react
```

```css
@import "tailwindcss";
@import "@animesh9893/quoin-react/styles.css";
```

```tsx
import { Button, Field, Input, ThemeProvider, ToastProvider } from "@animesh9893/quoin-react";

<ThemeProvider theme="moss" mode="system">
  <ToastProvider>
    <Field label="Email" error={error}>
      <Input type="email" />
    </Field>
    <Button loading={saving}>Save</Button>
  </ToastProvider>
</ThemeProvider>;
```

For server-rendered apps, put `themeScript` in `<head>` so the page never flashes the wrong theme.
Its doc comment shows how.

### Copy blocks and flows

Add the registry to the site's `components.json`:

```json
{ "registries": { "@quoin": "https://animesh9893.github.io/quoin-ui/r/{name}.json" } }
```

```bash
npx shadcn@latest add @quoin/data-table @quoin/onboarding
```

The Wireframes page in the showcase walks through whole user journeys made of these blocks: reviewing and sending,
handling an alert, fixing a failed run, watching a video. Use them as the starting point for a new product or a revamp.

Every component is available the same way (`@quoin/button`) if a site needs to take one over.

### Let Claude build with it

`skills/quoin-ui` teaches Claude Code the setup, components, blocks and design rules. Install it for
all your projects, then ask for what you want ("add a pricing page"):

```bash
npx skills add animesh9893/quoin-ui -g
```

When a component's API changes, update the skill in the same commit. A test checks that no export is missing.

## Add a theme for a new site

```ts
import { createTheme, themeToCss } from "@animesh9893/quoin-tokens";

const harbour = createTheme({
  name: "harbour",
  primary: "#17324d", // buttons
  signal: "#12a594", // anything switched on, selected or in progress
  radius: 8,
});
console.log(themeToCss(harbour)); // paste into the site's CSS, then use theme="harbour"
```

The Themes page in the showcase does this visually. Contrast is corrected automatically, and
colours you set through `overrides` are left exactly as you give them.

### Fonts

Components use the system font until you set one. The showcase uses Mona Sans:

```css
@import "@fontsource-variable/mona-sans";
:root, [data-theme] {
  --font-body: "Mona Sans Variable", ui-sans-serif, system-ui, sans-serif;
  --font-heading: var(--font-body);
}
```

## React Native

Styled with [Uniwind](https://docs.uniwind.dev) (Tailwind v4 for React Native). Copy `global.css` and
`metro.config.js` from `apps/mobile`. System fonts are used until you load a font and set
`--font-display` in your app's `@theme`.

## Publish

1. `pnpm changeset` describes the change; `pnpm version-packages` raises the version. Commit both.
2. `pnpm release` runs every check, then publishes to npm. It needs `npm login` and access to the
   `animesh9893` organisation.
3. `git push --follow-tags`. The showcase and registry redeploy with the new version.

All four packages share a version.

## More

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) covers the decisions, the rules, and how to add things
like a form builder or drag and drop.
