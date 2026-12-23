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

Every component is available the same way (`@quoin/button`) if a site needs to take one over.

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

1. Put the project in git with a `main` branch (changesets needs it), create the npm organisation for
   the package scope, and run `npm login`.
2. `pnpm version-packages` applies pending changesets. The first one is ready and sets 0.1.0.
3. `pnpm release` runs every check, then publishes.
4. Push to `main`. The showcase and registry redeploy with the new version.

For later changes, run `pnpm changeset` and describe what changed. All four packages share a version.

## More

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) covers the decisions, the rules, and how to add things
like a form builder or drag and drop.
