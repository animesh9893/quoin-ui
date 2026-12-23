import { nativeThemeName } from "@quoin-ui/tokens";
import { Uniwind } from "uniwind";

/**
 * Switch theme and mode together: `setTheme("moss", "dark")`.
 * Themes other than the default must be listed in `extraThemes` in metro.config.js.
 */
export function setTheme(theme: string, mode: "light" | "dark") {
  Uniwind.setTheme(nativeThemeName(theme, mode) as Parameters<typeof Uniwind.setTheme>[0]);
}

/** Use the default theme and follow the device's light or dark setting. */
export function followSystemTheme() {
  Uniwind.setTheme("system");
}
