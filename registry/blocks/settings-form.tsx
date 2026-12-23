"use client";

import { Button, Field, Input, Select, Switch, Text, Textarea, useToast } from "@animesh9893/quoin-react";
import { useState, type ReactNode } from "react";

export interface ProfileSettings {
  name: string;
  bio: string;
  timezone: string;
  weeklyDigest: boolean;
}

export interface SettingsFormProps {
  initial: ProfileSettings;
  timezones: ReadonlyArray<{ value: string; label: string }>;
  onSave: (settings: ProfileSettings) => Promise<void>;
}

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-4 border-b border-border py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div>
        <Text as="h2" variant="label">
          {title}
        </Text>
        <Text variant="small" muted>
          {description}
        </Text>
      </div>
      <div className="flex max-w-lg flex-col gap-4">{children}</div>
    </section>
  );
}

export function SettingsForm({ initial, timezones, onSave }: SettingsFormProps) {
  const toast = useToast();
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [saving, setSaving] = useState(false);
  const dirty = (Object.keys(draft) as Array<keyof ProfileSettings>).some((key) => draft[key] !== saved[key]);
  const nameError = draft.name.trim() ? undefined : "Enter a name";
  const change = (patch: Partial<ProfileSettings>) => setDraft((current) => ({ ...current, ...patch }));

  const save = async () => {
    setSaving(true);
    try {
      await onSave(draft);
      setSaved(draft);
      toast.show({ title: "Settings saved", tone: "success" });
    } catch {
      toast.show({ title: "Couldn't save settings", description: "Your changes are still here. Try again.", tone: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (dirty && !nameError) void save();
      }}
    >
      <Section title="Profile" description="Shown to people you work with.">
        <Field label="Name" error={nameError}>
          <Input value={draft.name} onChange={(e) => change({ name: e.target.value })} />
        </Field>
        <Field label="Bio" description="One or two sentences.">
          <Textarea value={draft.bio} onChange={(e) => change({ bio: e.target.value })} rows={3} />
        </Field>
      </Section>
      <Section title="Preferences" description="Apply to your account only.">
        <Field label="Time zone">
          <Select options={timezones} value={draft.timezone} onValueChange={(timezone) => change({ timezone })} />
        </Field>
        <Field layout="inline" label="Weekly digest" description="A summary email every Monday.">
          <Switch checked={draft.weeklyDigest} onCheckedChange={(weeklyDigest) => change({ weeklyDigest })} />
        </Field>
      </Section>
      <div className="flex justify-end gap-2 py-4">
        <Button variant="ghost" disabled={!dirty || saving} onClick={() => setDraft(saved)}>
          Discard
        </Button>
        <Button type="submit" loading={saving} disabled={!dirty || Boolean(nameError)}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
