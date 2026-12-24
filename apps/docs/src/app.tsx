import { cn } from "@animesh9893/quoin-core";
import { Button, Kbd, SlidingIndicator, Tooltip, useTheme } from "@animesh9893/quoin-react";
import { themes, toCssColor } from "@animesh9893/quoin-tokens";
import { Blocks, Component, Home, LayoutGrid, Moon, Palette, Route, Search, Sun, Table2, Video, Workflow } from "lucide-react";
import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import { CommandPalette } from "registry/blocks/command-palette";
import { DemoGate } from "./demo-gate";
import { BlocksPage } from "./pages/blocks";
import { ComponentsPage } from "./pages/components";
import { FlowsPage } from "./pages/flows";
import { ProductsPage } from "./pages/products";
import { StartPage } from "./pages/start";
import { TablesPage } from "./pages/tables";
import { ThemesPage } from "./pages/themes";
import { VideoPage } from "./pages/video";
import { WireframesPage } from "./pages/wireframes";

const pages: ReadonlyArray<{ id: string; label: string; icon: ReactNode; page: ReactElement }> = [
  { id: "start", label: "Overview", icon: <Home />, page: <StartPage /> },
  { id: "components", label: "Components", icon: <Component />, page: <ComponentsPage /> },
  { id: "blocks", label: "Blocks", icon: <Blocks />, page: <BlocksPage /> },
  { id: "tables", label: "Tables", icon: <Table2 />, page: <TablesPage /> },
  { id: "flows", label: "Flows", icon: <Workflow />, page: <FlowsPage /> },
  { id: "wireframes", label: "Wireframes", icon: <Route />, page: <DemoGate><WireframesPage /></DemoGate> },
  { id: "products", label: "Products", icon: <LayoutGrid />, page: <DemoGate><ProductsPage /></DemoGate> },
  { id: "video", label: "Video", icon: <Video />, page: <VideoPage /> },
  { id: "themes", label: "Themes", icon: <Palette />, page: <ThemesPage /> },
];

const title = (name: string) => name.replace(/^./, (c) => c.toUpperCase());

function useHash() {
  const [hash, setHash] = useState(() => location.hash.slice(1));
  useEffect(() => {
    const update = () => setHash(location.hash.slice(1));
    addEventListener("hashchange", update);
    return () => removeEventListener("hashchange", update);
  }, []);
  return hash;
}

function ThemeDots() {
  const { theme: active, resolvedMode, setTheme } = useTheme();
  return (
    <div role="group" aria-label="Theme" className="flex">
      {themes.map((theme) => {
        const palette = theme[resolvedMode];
        return (
          <Tooltip key={theme.name} content={title(theme.name)} side="bottom">
            <button
              type="button"
              aria-label={title(theme.name)}
              aria-pressed={theme.name === active}
              onClick={() => setTheme(theme.name)}
              className="group flex size-7 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span
                className={cn(
                  "size-4 rounded-full shadow-key transition-[scale,box-shadow] duration-400 ease-spring group-hover:scale-115",
                  theme.name === active && "outline-2 outline-offset-2 outline-foreground",
                )}
                style={{
                  background: `linear-gradient(135deg, ${toCssColor(palette.primary)} 50%, ${toCssColor(palette.signal)} 50%)`,
                }}
              />
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
}

function ModeToggle() {
  const { resolvedMode, setMode } = useTheme();
  const isDark = resolvedMode === "dark";
  const icon = "col-start-1 row-start-1 transition-[rotate,scale,opacity] duration-500 ease-spring";
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={isDark ? "Use light mode" : "Use dark mode"}
      onClick={() => setMode(isDark ? "light" : "dark")}
    >
      <span className="grid">
        <Sun className={cn(icon, isDark && "rotate-90 scale-0 opacity-0")} />
        <Moon className={cn(icon, !isDark && "-rotate-90 scale-0 opacity-0")} />
      </span>
    </Button>
  );
}

export function App() {
  const hash = useHash();
  const active = pages.find((p) => p.id === hash) ?? pages[0]!;
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { setTheme, setMode } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = active.id === "start" ? "Quoin UI" : `${active.label} · Quoin UI`;
  }, [active]);

  return (
    <div className="mx-auto max-w-[88rem] px-4 md:px-8">
      <header className="sticky top-3 z-40 mt-3 flex flex-wrap items-center gap-x-2 rounded-2xl bg-card/85 p-1.5 shadow-card backdrop-blur-xl">
        <a
          href="#start"
          className="flex h-9 items-center gap-2 rounded-lg px-2.5 font-display font-semibold tracking-tight outline-none focus-visible:outline-2 focus-visible:outline-ring"
        >
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
            <path d="M1 1h9v4H5v5H1z" className="fill-foreground" />
            <path d="M12 6h3v9H6v-3h6z" className="fill-signal" />
          </svg>
          Quoin
        </a>
        <nav aria-label="Main" className="relative flex max-md:order-last max-md:w-full max-md:overflow-x-auto">
          <SlidingIndicator
            target="[aria-current=page]"
            value={active.id}
            className="rounded-lg bg-foreground/7"
          />
          {pages.map((page) => (
            <a
              key={page.id}
              href={`#${page.id}`}
              aria-current={page === active ? "page" : undefined}
              className="z-1 flex h-9 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground outline-none transition-colors duration-200 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:text-foreground"
            >
              {page.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => setPaletteOpen(true)} aria-label="Search">
            <Search />
            <Kbd className="max-lg:hidden">Ctrl K</Kbd>
          </Button>
          <ThemeDots />
          <ModeToggle />
        </div>
      </header>

      <main key={active.id} className="pb-24">
        {active.page}
      </main>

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
              ...themes.map((t) => ({
                id: t.name,
                label: `Use ${title(t.name)}`,
                icon: <Palette />,
                run: () => setTheme(t.name),
              })),
              { id: "dark", label: "Dark mode", icon: <Moon />, run: () => setMode("dark") },
              { id: "light", label: "Light mode", icon: <Sun />, run: () => setMode("light") },
            ],
          },
        ]}
      />
    </div>
  );
}
