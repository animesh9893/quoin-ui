// @vitest-environment jsdom
import "./setup";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import {
  Button,
  ButtonLink,
  Checkbox,
  Combobox,
  ConfirmDialog,
  Field,
  Input,
  Select,
  Switch,
  Textarea,
  ThemeProvider,
  ToastProvider,
  useTheme,
  useToast,
} from "../src";

test("Button: loading blocks clicks but keeps focus", async () => {
  const onClick = vi.fn();
  const { rerender } = render(<Button onClick={onClick}>Save</Button>);
  await userEvent.click(screen.getByRole("button"));
  rerender(<Button onClick={onClick} loading>Save</Button>);
  const button = screen.getByRole("button", { name: "Save" });
  await userEvent.click(button);
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(document.activeElement).toBe(button);
  expect(button.getAttribute("aria-busy")).toBe("true");
});

test("Button defaults to type=button, so it never submits a form by accident", () => {
  render(<Button>Go</Button>);
  expect(screen.getByRole("button").getAttribute("type")).toBe("button");
});

test("ButtonLink stays a link", () => {
  render(<ButtonLink href="/docs">Docs</ButtonLink>);
  expect(screen.getByRole("link", { name: "Docs" }).getAttribute("href")).toBe("/docs");
});

test.each([
  ["Input", <Input />, "textbox"],
  ["Textarea", <Textarea />, "textbox"],
  ["Checkbox", <Checkbox />, "checkbox"],
  ["Switch", <Switch />, "switch"],
  ["Select", <Select options={[{ value: "a", label: "A" }]} />, "combobox"],
  ["Combobox", <Combobox options={[{ value: "a", label: "A" }]} />, "combobox"],
])("Field labels and describes %s", async (_, control, role) => {
  render(
    <Field label="Region" description="Pick one" error="Required">
      {control}
    </Field>,
  );
  const node = await screen.findByRole(role, { name: "Region" });
  await waitFor(() => {
    const described = (node.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(described).toEqual(expect.arrayContaining(["Pick one", "Required"]));
  });
  expect(node.getAttribute("aria-invalid")).toBe("true");
});

test("Select picks with the keyboard", async () => {
  const onValueChange = vi.fn();
  render(
    <Select
      aria-label="Fruit"
      options={[
        { value: "apple", label: "Apple" },
        { value: "pear", label: "Pear" },
      ]}
      onValueChange={onValueChange}
    />,
  );
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  await screen.findByRole("option", { name: "Pear" });
  await userEvent.keyboard("{ArrowDown}{Enter}");
  await waitFor(() => expect(onValueChange).toHaveBeenCalled());
});

test("ConfirmDialog: needs the exact text, shows failures, closes on success", async () => {
  const onConfirm = vi.fn().mockRejectedValueOnce(new Error("Project is locked")).mockResolvedValue(undefined);
  render(
    <ConfirmDialog
      trigger={<Button>Delete</Button>}
      title="Delete project"
      description="This cannot be undone."
      confirmLabel="Delete project"
      confirmText="acme"
      onConfirm={onConfirm}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  const dialog = await screen.findByRole("alertdialog", { name: "Delete project" });
  const confirm = screen.getByRole("button", { name: "Delete project" });
  expect((confirm as HTMLButtonElement).disabled).toBe(true);
  await userEvent.type(screen.getByRole("textbox"), "acme");
  await userEvent.click(confirm);
  expect((await screen.findByRole("alert")).textContent).toBe("Project is locked");
  await userEvent.click(confirm);
  await waitFor(() => expect(dialog.isConnected).toBe(false));
});

test("Toast appears and runs its action", async () => {
  const undo = vi.fn();
  function Demo() {
    const toast = useToast();
    return (
      <Button onClick={() => toast.show({ title: "Archived", action: { label: "Undo", onClick: undo } })}>Archive</Button>
    );
  }
  render(
    <ToastProvider>
      <Demo />
    </ToastProvider>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Archive" }));
  await userEvent.click(await screen.findByRole("button", { name: "Undo" }));
  expect(undo).toHaveBeenCalledTimes(1);
});

function ThemeProbe() {
  const { mode, setMode, setTheme } = useTheme();
  return (
    <>
      <output>{mode}</output>
      <Button onClick={() => { setMode("dark"); setTheme("moss"); }}>Change</Button>
    </>
  );
}

test("ThemeProvider applies and remembers choices", async () => {
  localStorage.clear();
  const first = render(<ThemeProvider mode="light"><ThemeProbe /></ThemeProvider>);
  await waitFor(() => expect(document.documentElement.dataset.theme).toBe("quarry"));
  await userEvent.click(screen.getByRole("button"));
  expect(document.documentElement.dataset.theme).toBe("moss");
  expect(document.documentElement.classList.contains("dark")).toBe(true);
  first.unmount();
  render(<ThemeProvider mode="light"><ThemeProbe /></ThemeProvider>);
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("dark"));
});

test("renders on the server", () => {
  const html = renderToString(
    <ThemeProvider>
      <Field label="Name"><Input /></Field>
    </ThemeProvider>,
  );
  expect(html).toContain("Name");
});
