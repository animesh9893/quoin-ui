import { contrast, createTheme, themes, themeToCss, toCssColor, type Theme } from "@animesh9893/quoin-tokens";
import { Alert, Badge, Button, Field, Input, Progress, Slider, Switch, Text, useTheme } from "@animesh9893/quoin-react";
import { cn } from "@animesh9893/quoin-core";
import { useMemo, useState, type CSSProperties } from "react";
import { Code, PageHeader } from "../parts";

/** Preview a theme inside one element, without touching the page. */
function scopedVars(theme: Theme, mode: "light" | "dark"): CSSProperties {
  const entries = Object.entries(theme[mode]).map(([name, color]) => [`--${name}`, toCssColor(color)]);
  return { ...Object.fromEntries(entries), "--radius": `${theme.radius / 16}rem`, colorScheme: mode } as CSSProperties;
}

function Sample({ theme, mode }: { theme: Theme; mode: "light" | "dark" }) {
  const [on, setOn] = useState(true);
  return (
    <div style={scopedVars(theme, mode)} className={cn("flex flex-col gap-4 rounded-2xl bg-background p-6 text-foreground shadow-card", mode === "dark" && "dark")}>
      <div className="flex items-center justify-between">
        <Text variant="heading">{mode === "light" ? "Light" : "Dark"}</Text>
        <Badge tone="primary">Active</Badge>
      </div>
      <Field label="Project name">
        <Input defaultValue="Harbour" />
      </Field>
      <Progress label="Storage used" value={62} showLabel />
      <Field layout="inline" label="Email updates">
        <Switch checked={on} onCheckedChange={setOn} />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button>Save</Button>
        <Button variant="secondary">Preview</Button>
        <Button variant="outline">Cancel</Button>
      </div>
    </div>
  );
}

const isHex = (value: string) => /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim());

function ColourField({ label, value, onChange }: { label: string; value: string; onChange: (hex: string) => void }) {
  return (
    <Field label={label} error={isHex(value) ? undefined : "Use a hex colour such as #17324d"}>
      <div className="flex gap-2">
        <input
          type="color"
          aria-label={`Pick a colour for ${label.toLowerCase()}`}
          value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-lg bg-card p-1 shadow-key"
        />
        <Input value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} />
      </div>
    </Field>
  );
}

export function ThemesPage() {
  const { theme: activeTheme, resolvedMode, setTheme } = useTheme();
  const [hex, setHex] = useState("#17324d");
  const [signal, setSignal] = useState("#12a594");
  const [radius, setRadius] = useState(10);
  const custom = useMemo(() => {
    try {
      return createTheme({ name: "brand", primary: hex, signal, radius });
    } catch {
      return null;
    }
  }, [hex, signal, radius]);

  return (
    <>
      <PageHeader title="Themes">
        A theme is a button colour, a signal colour for anything switched on, and a corner radius. Everything else is worked out, and every text pair is
        checked against WCAG AA.
      </PageHeader>

      <div className="mb-14 grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-4">
        {themes.map((theme) => {
          const active = theme.name === activeTheme;
          return (
            <button
              key={theme.name}
              type="button"
              aria-pressed={active}
              onClick={() => setTheme(theme.name)}
              style={scopedVars(theme, resolvedMode)}
              className={cn(
                "flex cursor-pointer flex-col gap-8 rounded-2xl bg-background p-5 text-left text-foreground shadow-card outline-2 outline-offset-2 outline-transparent transition-[scale,outline-color] duration-400 ease-spring hover:scale-[1.015] active:scale-[0.985] focus-visible:outline-ring",
                active && "outline-foreground",
              )}
            >
              <span aria-hidden className="flex items-center gap-2.5">
                <span className="h-9 flex-1 rounded-lg bg-primary bg-linear-to-b from-white/14 to-white/0 shadow-solid" />
                <span className="h-9 w-12 rounded-lg bg-card shadow-key" />
                <span className="flex h-6 w-10 justify-end rounded-full bg-signal p-0.5 shadow-well">
                  <span className="size-5 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.35)]" />
                </span>
              </span>
              <span className="flex items-baseline justify-between">
                <span className="font-display text-lg font-semibold capitalize tracking-tight">{theme.name}</span>
                <span className="text-sm text-muted-foreground">{theme.radius === 0 ? "Square" : `${theme.radius}px corners`}</span>
              </span>
            </button>
          );
        })}
      </div>

      <section className="flex flex-col gap-5">
        <Text as="h2" variant="title">
          Make your own
        </Text>
        <div className="grid items-start gap-6 md:grid-cols-3">
          <ColourField label="Buttons" value={hex} onChange={setHex} />
          <ColourField label="Signal" value={signal} onChange={setSignal} />
          <Slider label="Corner radius" value={radius} onValueChange={setRadius} min={0} max={20} formatValue={(v) => `${v}px`} />
        </div>
        {custom ? (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <Sample theme={custom} mode="light" />
              <Sample theme={custom} mode="dark" />
            </div>
            <Text variant="small" muted>
              Button text contrast: {contrast(custom.light["primary-foreground"], custom.light.primary).toFixed(1)}:1 light,{" "}
              {contrast(custom.dark["primary-foreground"], custom.dark.primary).toFixed(1)}:1 dark
            </Text>
            <Code className="[&_pre]:max-h-72">{themeToCss(custom)}</Code>
          </>
        ) : (
          <Alert tone="warning">Enter a valid colour to see the preview.</Alert>
        )}
      </section>
    </>
  );
}
