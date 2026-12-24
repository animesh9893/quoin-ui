import { Alert, Button, Field, Input, Text } from "@animesh9893/quoin-react";
import { useState, type FormEvent, type ReactNode } from "react";

/**
 * A pretend sign-in, not security: the page's code is already in the browser, so anyone can get past it.
 * SHA-256 of "id:password", so the password itself isn't readable in this public repo.
 */
const accepted = "3f35f7aa2bda3a3e707f5c8c3c9836c9d03ef8b92d3b071b698eba8176793711";
const storageKey = "quoin-demo-gate";

async function sha256(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Shows `children` after the right ID and password. Stays open until the tab is closed. */
export function DemoGate({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(() => sessionStorage.getItem(storageKey) === accepted);
  const [failed, setFailed] = useState(false);

  if (open) return children;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const id = String(form.get("id") ?? "").trim();
    const hash = await sha256(`${id}:${String(form.get("password") ?? "")}`);
    if (hash !== accepted) return setFailed(true);
    sessionStorage.setItem(storageKey, hash);
    setOpen(true);
  };

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 pt-24">
      <Text as="h1" variant="title">Sign in to see the wireframes</Text>
      {failed && <Alert tone="destructive">That ID and password don't match. Try again.</Alert>}
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <Field label="ID">
          <Input name="id" autoComplete="username" autoCapitalize="none" spellCheck={false} size="lg" />
        </Field>
        <Field label="Password">
          <Input name="password" type="password" autoComplete="current-password" size="lg" />
        </Field>
        <Button type="submit" size="lg">Sign in</Button>
      </form>
    </div>
  );
}
