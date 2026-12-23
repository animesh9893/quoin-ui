import { writeFileSync } from "node:fs";
import { buildNativeCss, buildWebCss } from "./css";
import { themes } from "./themes";

writeFileSync(new URL("./theme.css", import.meta.url), buildWebCss(themes));
writeFileSync(new URL("./native.css", import.meta.url), buildNativeCss(themes));
