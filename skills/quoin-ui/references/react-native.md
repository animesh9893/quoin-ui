# React Native

`@animesh9893/quoin-native` styles components with [Uniwind](https://docs.uniwind.dev) (Tailwind v4 for React Native). It is newer than the web package and has not been tried on every device, so run the app and check each screen.

Needs React 19, React Native 0.81 or later and Uniwind 1.14 or later.

## Set up an Expo app

```bash
npm install @animesh9893/quoin-native uniwind tailwindcss
```

`global.css`, imported once from the app's root file:

```css
@import "tailwindcss";
@import "uniwind";
@import "@animesh9893/quoin-native/styles.css";
```

`metro.config.js`:

```js
const { getDefaultConfig } = require("expo/metro-config");
const { withUniwindConfig } = require("uniwind/metro");

module.exports = withUniwindConfig(getDefaultConfig(__dirname), {
  cssEntryFile: "./global.css",
  dtsFile: "./uniwind-types.d.ts",
  extraThemes: ["moss-light", "moss-dark", "mono-light", "mono-dark", "plum-light", "plum-dark"],
});
```

The full working example is `apps/mobile` in https://github.com/animesh9893/quoin-ui.

## Components

`Alert`, `Avatar`, `Badge`, `Button`, `Card`, `RadioGroup`, `Separator`, `Stepper`, `Switch`, `Text`, `TextField`.

What differs from the web:

- `Button` children must be a plain string. Pass an `icon` prop for icons, and `accessibilityLabel` when there is no text. It uses `onPress` and defaults to size `lg` for touch.
- Use `TextField` with `label`, `description` and `error`. There is no `Field` or `Input`.
- `Switch` takes its own `label`, `checked` and `onCheckedChange`.
- Surfaces are flat with borders: no `shadow-*`, hover or spring classes.
- `setTheme("moss", "dark")` changes theme and mode; `followSystemTheme()` returns to the device setting. There is no `ThemeProvider`.

There are no dialogs, menus, selects or toasts yet. Use the platform's own (`Alert.alert`, a native sheet) and style with theme classes such as `bg-card` and `text-muted-foreground`.

For video use `expo-video` with its native controls, which already cover fullscreen, captions and picture-in-picture. `VideoPlayer` is web only.

The blocks are web only too. The order of content on each screen in [journeys.md](journeys.md) still applies: rebuild it from the native components.

`useFlow` from `@animesh9893/quoin-core/react` is the same engine as on the web, so one flow definition can serve both.
