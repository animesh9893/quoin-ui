import { contrast, createTheme, themes, themeToCss, toCssColor, toHex, type Theme } from "@quoin-ui/tokens";
import { Alert, Badge, Button, Card, Field, Input, Progress, Slider, Switch, Text, useTheme } from "@quoin-ui/react";
import { cn } from "@quoin-ui/core";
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
    <div style={scopedVars(theme, mode)} className="flex flex-col gap-4 rounded-xl border border-border bg-background p-5 text-foreground">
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

export function ThemesPage() {
  const { theme: activeTheme, resolvedMode, setTheme } = useTheme();
  const [hex, setHex] = useState("#0f766e");
  const [radius, setRadius] = useState(10);
  const custom = useMemo(() => {
    try {
      return createTheme({ name: "brand", primary: hex, radius });
    } catch {
      return null;
    }
  }, [hex, radius]);

  return (
    <>
      <PageHeader title="Themes">
        A theme is one brand colour, a grey tint and a corner radius. Everything else is worked out, and every text pair is
        checked against WCAG AA.
      </PageHeader>

      <div className="mb-14 grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4">
        {themes.map((theme) => {
          const palette = theme[resolvedMode];
          const active = theme.name === activeTheme;
          return (
            <button
              key={theme.name}
              type="button"
              aria-pressed={active}
              onClick={() => setTheme(theme.name)}
              className="cursor-pointer rounded-xl text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Card className={cn("gap-3 p-4 transition-colors", active ? "border-primary" : "hover:border-input")}>
                <span aria-hidden className="flex h-14 overflow-hidden rounded-md">
                  {(["primary", "foreground", "muted-foreground", "input", "secondary"] as const).map((name) => (
                    <span key={name} className="flex-1" style={{ background: toCssColor(palette[name]) }} />
                  ))}
                </span>
                <span className="flex items-center justify-between">
                  <span className="text-sm font-medium capitalize">{theme.name}</span>
                  <span className="text-sm text-muted-foreground">{theme.radius}px</span>
                </span>
              </Card>
            </button>
          );
        })}
      </div>

      <section className="flex flex-col gap-5">
        <Text as="h2" variant="title">
          Make a theme from a brand colour
        </Text>
        <div className="grid items-start gap-6 md:grid-cols-2">
          <Field label="Brand colour" error={custom ? undefined : "Use a hex colour such as #0f766e"}>
            <div className="flex gap-2">
              <input
                type="color"
                aria-label="Pick brand colour"
                value={custom ? toHex(custom.light.primary) : "#000000"}
                onChange={(e) => setHex(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-lg border border-input bg-card p-1"
              />
              <Input value={hex} onChange={(e) => setHex(e.target.value)} spellCheck={false} />
            </div>
          </Field>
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
