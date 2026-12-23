import { Button, SegmentedControl, Select, Text, useTheme, type ColorMode, type Density } from "@quoin-ui/react";
import { Blocks, BookOpen, Component, Monitor, Moon, Palette, Search, Sun, Workflow } from "lucide-react";
import { useEffect, useState, type ReactElement } from "react";
import { AppShell, type NavItem } from "registry/blocks/app-shell";
import { CommandPalette } from "registry/blocks/command-palette";
import { BlocksPage } from "./pages/blocks";
import { ComponentsPage } from "./pages/components";
import { FlowsPage } from "./pages/flows";
import { StartPage } from "./pages/start";
import { ThemesPage } from "./pages/themes";

const pages: ReadonlyArray<NavItem & { page: ReactElement }> = [
  { id: "start", label: "Get started", href: "#start", icon: <BookOpen />, page: <StartPage /> },
  { id: "themes", label: "Themes", href: "#themes", icon: <Palette />, page: <ThemesPage /> },
  { id: "components", label: "Components", href: "#components", icon: <Component />, page: <ComponentsPage /> },
  { id: "blocks", label: "Blocks", href: "#blocks", icon: <Blocks />, page: <BlocksPage /> },
  { id: "flows", label: "Flows", href: "#flows", icon: <Workflow />, page: <FlowsPage /> },
];

const themeOptions = [
  { value: "quarry", label: "Quarry" },
  { value: "moss", label: "Moss" },
  { value: "mono", label: "Mono" },
  { value: "plum", label: "Plum" },
];

function useHash() {
  const [hash, setHash] = useState(() => location.hash.slice(1));
  useEffect(() => {
    const update = () => setHash(location.hash.slice(1));
    addEventListener("hashchange", update);
    return () => removeEventListener("hashchange", update);
  }, []);
  return hash;
}

export function App() {
  const hash = useHash();
  const active = pages.find((p) => p.id === hash) ?? pages[0]!;
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { theme, mode, density, setTheme, setMode, setDensity } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${active.label} · Quoin UI`;
  }, [active]);

  return (
    <>
      <AppShell
        brand={
          <span className="flex items-center gap-2 text-base font-semibold">
            <svg viewBox="0 0 16 16" className="size-4 fill-primary" aria-hidden>
              <path d="M1 1h9v4H5v5H1zM12 6h3v9H6v-3h6z" />
            </svg>
            Quoin UI
          </span>
        }
        nav={pages}
        activeId={active.id}
        header={
          <Button variant="outline" size="sm" onClick={() => setPaletteOpen(true)}>
            <Search />
            <span className="max-sm:sr-only">Search</span>
          </Button>
        }
        actions={
          <>
            <Select aria-label="Theme" options={themeOptions} value={theme} onValueChange={setTheme} className="h-8 w-28" />
            <SegmentedControl<ColorMode>
              label="Colour mode"
              value={mode}
              onValueChange={setMode}
              className="max-sm:hidden"
              options={[
                { value: "light", label: <Sun />, ariaLabel: "Light" },
                { value: "dark", label: <Moon />, ariaLabel: "Dark" },
                { value: "system", label: <Monitor />, ariaLabel: "Match system" },
              ]}
            />
          </>
        }
        sidebarFooter={
          <div className="flex flex-col gap-1.5 px-2.5 pb-2">
            <Text variant="small" muted>
              Density
            </Text>
            <SegmentedControl<Density>
              label="Density"
              value={density}
              onValueChange={setDensity}
              options={[
                { value: "compact", label: "S", ariaLabel: "Compact" },
                { value: "default", label: "M", ariaLabel: "Default" },
                { value: "comfortable", label: "L", ariaLabel: "Comfortable" },
              ]}
            />
          </div>
        }
      >
        <div className="mx-auto max-w-5xl pb-16 pt-4">{active.page}</div>
      </AppShell>
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        placeholder="Go to a page or change the theme"
        groups={[
          {
            label: "Pages",
            items: pages.map((p) => ({
              id: p.id,
              label: p.label,
              icon: p.icon,
              run: () => {
                location.hash = p.id;
              },
            })),
          },
          {
            label: "Theme",
            items: [
              ...themeOptions.map((t) => ({
                id: t.value,
                label: `Use ${t.label}`,
                icon: <Palette />,
                run: () => setTheme(t.value),
              })),
              { id: "dark", label: "Dark mode", icon: <Moon />, run: () => setMode("dark") },
              { id: "light", label: "Light mode", icon: <Sun />, run: () => setMode("light") },
            ],
          },
        ]}
      />
    </>
  );
}
