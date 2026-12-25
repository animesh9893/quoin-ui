# Components

Everything is imported from `@animesh9893/quoin-react`. Icons in examples are from `lucide-react`; add it to the project if you import it. Components accept the usual HTML props unless noted.

**Different from shadcn/ui:**

- No `asChild`. Pass `render={<Button />}` to triggers, or use `ButtonLink` for links.
- `Select`, `Combobox`, `RadioGroup`, `SegmentedControl`, `Accordion` and `Breadcrumbs` take data (`options` or `items`), not child parts.
- `DialogContent` takes `title`, `description` and `footer` as props.
- A sheet is `DialogContent` with `side="right"`.
- Tabs are `TabsTab` and `TabsPanel`, not `TabsTrigger` and `TabsContent`.
- Toasts come from `useToast().show(...)`, not a global `toast()`.

## Contents

[Actions](#actions) · [Forms](#forms) · [Overlays](#overlays) · [Feedback](#feedback) · [Navigation](#navigation) · [Content](#content) · [Video](#video) · [Theme](#theme)

## Actions

| Component | Props |
|---|---|
| `Button` | `variant`: `primary` (default), `secondary`, `outline`, `ghost`, `destructive`. `size`: `sm`, `md` (default), `lg`, `icon-sm`, `icon`. `loading`, `fullWidth` |
| `ButtonLink` | Same looks, renders `<a>`. For a router link, `render={<Link href="/x" />}` |
| `SegmentedControl` | `label`, `options: { value, label, ariaLabel? }[]`, `value`, `onValueChange`, `fullWidth`. One choice of a few, applied at once |

Use `loading` instead of disabling a button while saving. Put icons directly inside; they size themselves.

```tsx
import { Button, ButtonLink } from "@animesh9893/quoin-react";
import { Plus, Trash2 } from "lucide-react";

export function Actions({ saving }: { saving: boolean }) {
  return (
    <div className="flex gap-2">
      <Button loading={saving}>
        <Plus /> New invoice
      </Button>
      <Button variant="ghost" size="icon" aria-label="Delete invoice">
        <Trash2 />
      </Button>
      <ButtonLink href="/invoices" variant="outline">
        All invoices
      </ButtonLink>
    </div>
  );
}
```

## Forms

| Component | Props |
|---|---|
| `Field` | `label` (required), `description`, `error`, `name`, `disabled`, `layout`: `stacked` (default) or `inline` for checkboxes and switches |
| `Input` | `size`: `md`, `lg`, plus input props |
| `Textarea` | textarea props |
| `Select` | `options: { value, label, disabled? }[]`, `value`, `defaultValue`, `onValueChange`, `placeholder`, `name`, `required`, `size` |
| `Combobox` | Like `Select`, with type-to-filter: `options`, `value`, `onValueChange` (may give `null`), `placeholder`, `emptyMessage` |
| `Checkbox`, `Switch` | `checked`, `defaultChecked`, `onCheckedChange`, `name`. Checkbox also has `indeterminate` |
| `RadioGroup` | `label`, `options: { value, label, description?, disabled? }[]`, `value`, `defaultValue`, `onValueChange`, `appearance`: `plain` or `card`. An option can have an `icon` |
| `Slider` | `label`, `value`, `onValueChange`, `min`, `max`, `step`, `formatValue` |

`RadioGroup`, `Slider` and `SegmentedControl` take their own `label` and don't go inside a `Field`. `Slider` shows it; the other two only announce it to screen readers, so add a visible `<Text variant="label">` above when the choices don't explain themselves.

```tsx
import { Button, Field, Input, RadioGroup, Select, Switch, Text } from "@animesh9893/quoin-react";
import { useState } from "react";

type Role = "admin" | "editor";

export function InviteForm({ onInvite }: { onInvite: (email: string, role: Role) => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("editor");
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!email.includes("@")) return setError("Enter an email like name@company.com");
        setError(undefined);
        setSaving(true);
        try {
          await onInvite(email, role);
        } catch {
          setError("The invite wasn't sent. Try again.");
        } finally {
          setSaving(false);
        }
      }}
    >
      <Field label="Email" error={error}>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label="Role">
        <Select
          value={role}
          onValueChange={setRole}
          options={[
            { value: "admin", label: "Admin" },
            { value: "editor", label: "Editor" },
          ]}
        />
      </Field>
      <div className="flex flex-col gap-2">
        <Text variant="label">Access</Text>
        <RadioGroup
          label="Access"
          appearance="card"
          defaultValue="all"
          options={[
            { value: "all", label: "All projects" },
            { value: "one", label: "One project", description: "You choose which after they join" },
          ]}
        />
      </div>
      <Field label="Email me when they join" layout="inline">
        <Switch defaultChecked />
      </Field>
      <Button type="submit" loading={saving}>
        Send invite
      </Button>
    </form>
  );
}
```

## Overlays

| Component | Props |
|---|---|
| `Dialog` | `open`, `onOpenChange`, `defaultOpen` |
| `DialogTrigger`, `DialogClose` | `render={<Button />}` |
| `DialogContent` | `title` (required), `description`, `footer`, `side`: `center` (default), `left`, `right` for a sheet |
| `ConfirmDialog` | `trigger` (an element), `title`, `description`, `confirmLabel`, `cancelLabel`, `tone`, `confirmText` (must be typed first), `onConfirm` (may be async; if it throws, its message is shown) |
| `Menu`, `MenuTrigger`, `MenuContent` | `MenuContent`: `side`, `align`, `sideOffset` |
| `MenuItem` | `icon`, `shortcut`, `destructive`, `onClick`, `disabled` |
| `MenuGroup`, `MenuSeparator` | `MenuGroup`: `label` |
| `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverClose` | `PopoverContent`: `title`, `side`, `align`, `sideOffset` |
| `Tooltip` | `content`, `side`, and one focusable child. `TooltipProvider` optionally shares the delay |

```tsx
import {
  Button,
  ConfirmDialog,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Field,
  Input,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "@animesh9893/quoin-react";
import { Copy, MoreHorizontal } from "lucide-react";

export function ProjectActions({ onDelete, onCopy }: { onDelete: () => Promise<void>; onCopy: () => void }) {
  return (
    <div className="flex gap-2">
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Rename</DialogTrigger>
        <DialogContent
          title="Rename project"
          footer={
            <>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <Button>Rename</Button>
            </>
          }
        >
          <Field label="Name">
            <Input defaultValue="Harbour" />
          </Field>
        </DialogContent>
      </Dialog>
      <Menu>
        <MenuTrigger render={<Button variant="ghost" size="icon" aria-label="More actions" />}>
          <MoreHorizontal />
        </MenuTrigger>
        <MenuContent align="end">
          <MenuItem icon={<Copy />} onClick={onCopy}>
            Duplicate
          </MenuItem>
        </MenuContent>
      </Menu>
      <ConfirmDialog
        trigger={<Button variant="destructive">Delete</Button>}
        title="Delete Harbour?"
        description="This removes its files for everyone. It cannot be undone."
        confirmLabel="Delete project"
        tone="destructive"
        confirmText="harbour"
        onConfirm={onDelete}
      />
    </div>
  );
}
```

## Feedback

| Component | Props |
|---|---|
| `useToast()` | `show({ title, description?, tone?, action?: { label, onClick }, duration? })`, `close(id)`. Tones: `neutral`, `success`, `warning`, `destructive` |
| `ToastProvider` | Once, near the root |
| `Alert` | `tone`: `neutral`, `primary`, `success`, `warning`, `destructive`. `title`, `icon`, `actions`, children |
| `Badge` | `tone`, same list. `dot` adds a leading dot for a live state |
| `BarChart` | `label`, `data: { label, value: number \| number[], highlight? }[]`, `series: { label, tone? }[]` for stacked bars, `format`, `height`, `empty` |
| `Progress` | `value` (0–100, or `null` if unknown), `label`, `showLabel` |
| `Spinner` | `label`, only when nothing nearby says it's loading |
| `Skeleton` | Size it with `className` to match the content it stands in for |
| `EmptyState` | `icon`, `title`, `description`, `action` |

```tsx
import { Alert, Button, EmptyState, useToast } from "@animesh9893/quoin-react";
import { Inbox } from "lucide-react";

export function Messages({ archive, restore }: { archive: () => void; restore: () => void }) {
  const toast = useToast();
  return (
    <>
      <Alert tone="warning" title="Your trial ends in 3 days" actions={<Button size="sm">Choose a plan</Button>}>
        Projects become read-only after that.
      </Alert>
      <EmptyState icon={<Inbox />} title="No messages" description="Messages from customers show up here." />
      <Button
        onClick={() => {
          archive();
          toast.show({ title: "Message archived", tone: "success", action: { label: "Undo", onClick: restore } });
        }}
      >
        Archive
      </Button>
    </>
  );
}
```

## Navigation

| Component | Props |
|---|---|
| `Tabs`, `TabsList`, `TabsTab`, `TabsPanel` | `Tabs`: `defaultValue` or `value` with `onValueChange`. `TabsTab` and `TabsPanel`: `value` |
| `Breadcrumbs` | `items`: link elements, then plain text for the current page |
| `Pagination` | `page` (starts at 1), `pageCount`, `onPageChange` |
| `Stepper` | `steps: { id, label }[]`, `current` (index), `onStepSelect` |
| `Accordion` | `items: { id, title, content }[]`, `defaultOpen: string[]`, `multiple` |
| `SlidingIndicator` | `target` (selector of the active item), `value` (changes with it), `className`. Glides behind custom navigation; the parent is `relative` and the items `z-1` |

```tsx
import { Breadcrumbs, Tabs, TabsList, TabsPanel, TabsTab } from "@animesh9893/quoin-react";

export function ProjectPage() {
  return (
    <>
      <Breadcrumbs
        items={[
          <a key="projects" href="/projects">
            Projects
          </a>,
          "Harbour",
        ]}
      />
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTab value="overview">Overview</TabsTab>
          <TabsTab value="billing">Billing</TabsTab>
        </TabsList>
        <TabsPanel value="overview">Overview content</TabsPanel>
        <TabsPanel value="billing">Billing content</TabsPanel>
      </Tabs>
    </>
  );
}
```

## Content

| Component | Props |
|---|---|
| `PageHeader` | `title` (the page's `h1`), `description`, `actions` |
| `Section` | Same props: a titled part of a page with no box |
| `Panel` | A card with a title row: `title`, `actions`, `flush` for a table or list |
| `DescriptionList` | `items: { label, value }[]`, for the facts about one record |
| `CopyButton` | `value`, `label`, plus button props |

| Component | Props |
|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | div props. A bare `Card` has no padding: use the parts, or add `p-5 gap-4` |
| `Text` | `variant`: `display`, `title`, `heading`, `body` (default), `small`, `label`. `muted`. `as` picks the element: `<Text as="h1" variant="display">` |
| `Avatar` | `name` (gives initials), `src`, `size`: `sm`, `md`, `lg` |
| `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell` | Plain tables. For search, sorting, filters or many rows use the `data-table` block |
| `Separator` | `orientation` |
| `Kbd` | A keyboard key |

```tsx
import { Avatar, Card, CardContent, CardDescription, CardHeader, CardTitle, Text } from "@animesh9893/quoin-react";

export function Team() {
  return (
    <>
      <Text as="h1" variant="display">
        Team
      </Text>
      <Card>
        <CardHeader>
          <CardTitle>Owners</CardTitle>
          <CardDescription>They can change billing.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-3">
          <Avatar name="Ines Duarte" />
          <Text variant="label">Ines Duarte</Text>
        </CardContent>
      </Card>
    </>
  );
}
```

## Video

Use `VideoPlayer` for anything with controls. For the list beside it (transcript, chapters, recorded steps) add the `video-steps` block, and `video-library` to choose between videos.

| Prop | |
|---|---|
| `title` | Required. Names the player for screen readers |
| `src` | A URL, or `{ src, label }[]` for a quality menu. Leave out while the video is being made, and pass `pending` (what to say meanwhile) |
| `poster`, `aspectRatio` | Set both, so nothing jumps. The ratio is a number: `16 / 9` (default), `9 / 16`, `1280 / 900` |
| `captions`, `defaultCaptions` | `{ src, srcLang, label }[]` of WebVTT files, and the `srcLang` to start with |
| `chapters` | `{ time, label }[]`, marked in the seek bar |
| `startAt`, `onTimeChange(seconds, duration)`, `onEnded` | Resume and save progress. `onTimeChange` fires four times a second, so save every few seconds, not each time |
| `endAction` | Beside Replay at the end, such as a "Next lesson" link |
| `live` | No seeking or speed |
| `downloadHref` | Adds Download to the settings menu |
| `ref` | The `<video>` element. Set `ref.current.currentTime` to jump |

Built in: play, 10 seconds back and forward, seek with a time preview, volume, speed, quality, captions, picture-in-picture, fullscreen, keys, loading, error with retry, replay. Don't add your own.

```tsx
import { ButtonLink, VideoPlayer } from "@animesh9893/quoin-react";

export function Lesson({ seconds, onProgress }: { seconds: number; onProgress: (seconds: number) => void }) {
  return (
    <VideoPlayer
      title="Lesson 2: Filling in a long application"
      src={[
        { label: "1080p", src: "/lesson-2-1080.mp4" },
        { label: "480p", src: "/lesson-2-480.mp4" },
      ]}
      poster="/lesson-2.webp"
      captions={[{ srcLang: "en", label: "English", src: "/lesson-2.en.vtt" }]}
      startAt={seconds}
      onTimeChange={onProgress}
      endAction={<ButtonLink href="/lessons/3">Next lesson</ButtonLink>}
    />
  );
}
```

- **When `src` changes to a different video,** pass `key={video.id}` so position, quality and captions start fresh.
- **Files:** H.264 MP4 plays everywhere. The server must answer range requests, or seeking fails.
- **Captions from another domain** need `crossOrigin="anonymous"` and CORS headers.
- **HLS (`.m3u8`)** works by itself in Safari. For other browsers attach `hls.js` to `ref`, loaded only on that page.
- **Several videos on a page:** pass `preload="none"` with a `poster`.
- **Silent decorative loops** are a plain `<video muted loop playsInline autoPlay>`. Leave them out for people who prefer reduced motion.
- `formatVideoTime()` formats seconds: `formatVideoTime(75)` gives `1:15`.

## Theme

`ThemeProvider` takes `theme`, `mode` (`light`, `dark`, `system`), `density` (`compact`, `default`, `comfortable`) and `persist`. `useTheme()` reads and changes them. `themeScript` prevents a flash in server-rendered apps.

```tsx
import { Button, useTheme } from "@animesh9893/quoin-react";
import { Moon, Sun } from "lucide-react";

export function ModeToggle() {
  const { resolvedMode, setMode } = useTheme();
  const isDark = resolvedMode === "dark";
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={isDark ? "Use light mode" : "Use dark mode"}
      onClick={() => setMode(isDark ? "light" : "dark")}
    >
      {isDark ? <Moon /> : <Sun />}
    </Button>
  );
}
```
