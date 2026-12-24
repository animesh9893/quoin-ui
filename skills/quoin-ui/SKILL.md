---
name: quoin-ui
description: Build or restyle interfaces with Quoin UI, the user's own React and Tailwind v4 design system (npm @animesh9893/quoin-react, shadcn registry @quoin, React Native @animesh9893/quoin-native). Use when a project has a @animesh9893/quoin-* dependency or a @quoin registry, when asked to add, set up or theme Quoin UI or "my design system", and when building pages, forms, tables, dialogs, dashboards, sign-in, pricing, onboarding, checkout, video players, inboxes, approvals, logs or review screens in such a project, or when planning wireframes, user journeys or a UI revamp for one. Not for projects on another UI library unless the user asks to switch.
---

# Quoin UI

Use the design system's parts before writing your own. Order of preference:

1. A **component** from `@animesh9893/quoin-react`.
2. A **block or flow** from the registry, for whole sections (tables, pricing, checkout). These are copied in and then belong to the project.
3. Your own markup, styled only with the theme's colour classes.

Read the reference you need before writing code. Don't guess props: several differ from shadcn/ui.

- [references/components.md](references/components.md): every component, with props and examples
- [references/blocks-and-flows.md](references/blocks-and-flows.md): registry items and the multi-step flow engine
- [references/journeys.md](references/journeys.md): planning or revamping a product: which screens, what each shows, and in what order
- [references/react-native.md](references/react-native.md): Expo and React Native

If the installed version differs from these notes, trust the types in `node_modules/@animesh9893/quoin-react/dist`.

## Set up a project

Check first: React 19 and Tailwind v4 are required. On Tailwind v3, tell the user it must be upgraded and ask before doing it.

1. Install with the project's package manager: `npm install @animesh9893/quoin-react`.
2. In the global stylesheet, right after Tailwind:

   ```css
   @import "tailwindcss";
   @import "@animesh9893/quoin-react/styles.css";
   ```

3. **Remove starter styles that fight the theme.** Framework templates, Next.js included, define `--background`, `--foreground` or a `body { background; font-family }` rule after the imports, and those silently win. Delete them, along with a matching `@theme inline` block. If the project has real brand colours there, turn them into a theme instead (see below).
4. Wrap the app once. Toasts need `ToastProvider`.

   Vite and other client apps:

   ```tsx
   import { ThemeProvider, ToastProvider } from "@animesh9893/quoin-react";
   import type { ReactNode } from "react";

   export function Providers({ children }: { children: ReactNode }) {
     return (
       <ThemeProvider theme="quarry" mode="system">
         <ToastProvider>{children}</ToastProvider>
       </ThemeProvider>
     );
   }
   ```

   Next.js App Router: use the same `Providers` file with `"use client"` as its first line, then in `app/layout.tsx` set the theme on `<html>` and inline `themeScript`, so the page never flashes the wrong colours:

   ```tsx
   import { themeScript } from "@animesh9893/quoin-react";
   import type { ReactNode } from "react";
   import { Providers } from "./providers";
   import "./globals.css";

   export default function RootLayout({ children }: { children: ReactNode }) {
     return (
       <html lang="en" data-theme="quarry" suppressHydrationWarning>
         <head>
           <script dangerouslySetInnerHTML={{ __html: themeScript }} />
         </head>
         <body>
           <Providers>{children}</Providers>
         </body>
       </html>
     );
   }
   ```

   Keep `data-theme` and the provider's `theme` the same. Any file that uses `useToast`, `useTheme` or event handlers needs `"use client"`.

5. Optional, for blocks and flows: add the registry to `components.json`. If the file doesn't exist, create it.

   ```json
   {
     "$schema": "https://ui.shadcn.com/schema.json",
     "style": "new-york",
     "rsc": true,
     "tsx": true,
     "tailwind": { "config": "", "css": "src/app/globals.css", "baseColor": "neutral", "cssVariables": true },
     "aliases": { "components": "@/components", "utils": "@/lib/utils", "ui": "@/components/ui", "lib": "@/lib", "hooks": "@/hooks" },
     "registries": { "@quoin": "https://animesh9893.github.io/quoin-ui/r/{name}.json" }
   }
   ```

   Set `css` to the real stylesheet path and `rsc` to `false` outside Next.js. The `@/` alias must exist in `tsconfig.json` and the bundler.

6. Build the project and look at the page. The button should have a soft gradient and shadow; a flat, unstyled button means the stylesheet import is missing.

## Themes

Built in: `quarry` (ink with orange, the default), `moss` (green), `mono` (black, square corners), `plum` (purple with pink).

For a site's own brand, generate a theme. Don't override colour variables by hand, because the generator also corrects contrast and builds dark mode:

```js
// make-theme.mjs — run once with: node make-theme.mjs
import { createTheme, themeToCss } from "@animesh9893/quoin-tokens";

const theme = createTheme({
  name: "harbour",
  primary: "#17324d", // buttons
  signal: "#12a594", // anything switched on, selected or in progress
  radius: 8,
});
console.log(themeToCss(theme));
```

Install `@animesh9893/quoin-tokens` as a dev dependency for this. Paste the output into the global stylesheet after the imports, then use `theme="harbour"`. The showcase's Themes page does the same visually.

`useTheme()` gives `{ theme, mode, resolvedMode, density, setTheme, setMode, setDensity }`. Choices are saved in the browser, and a saved choice beats the `theme` prop. Pass `persist={false}` when a site has one fixed theme. While developing, clear `quoin-theme` from local storage if a changed `theme` prop seems to do nothing.

Fonts: components use the system font. To change it, set `--font-body` and `--font-heading` on `:root, [data-theme]`.

## Design rules

- **Colour classes come from the theme only:** `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-signal`, and `success`, `warning`, `destructive` with their `-soft` versions. Never `bg-white`, `text-gray-500`, `bg-[#...]` or `dark:` colour pairs; they break when the theme changes.
- **`primary` is for buttons, `signal` is for state** (on, selected, in progress). Don't decorate with signal.
- **One primary button per view.** Use `outline` or `ghost` for the rest and `destructive` only for deleting.
- **Fewer boxes.** Separate with space first, then a `Card`. Don't nest cards or wrap every section in a border.
- **Surfaces:** `shadow-card` for panels, `shadow-key` for raised controls, `shadow-well` for recessed ones, `shadow-float` for popups. Components already apply these.
- **Motion:** `ease-spring` for things that move, `ease-settle` for size and colour. Don't add an animation library.
- `className` on any component wins over its built-in classes, so use it for layout. If you're restyling heavily, you probably want a different variant.

## Accessibility

- Every `Input`, `Textarea`, `Select`, `Combobox`, `Checkbox` and `Switch` goes inside a `Field` with a `label`. Outside one, it needs an `aria-label`.
- Icon-only buttons need an `aria-label`. A `Tooltip` doesn't replace it.
- Show errors through `Field`'s `error`, saying what to do: "Enter an email like name@company.com".
- Use `ConfirmDialog` for deleting. Prefer an Undo toast when the action can be reversed.

## Before you finish

Typecheck, build, and check the page in light mode, dark mode and at phone width.
