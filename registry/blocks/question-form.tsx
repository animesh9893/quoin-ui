"use client";

import { Alert, Button, Field, Input, Select, Textarea } from "@animesh9893/quoin-react";
import { useState } from "react";
import { ActionBar } from "./action-bar";

export interface OpenQuestion {
  id: string;
  label: string;
  kind: "short" | "long" | "choice";
  options?: ReadonlyArray<string>;
  required?: boolean;
  /** Why a person is needed, or where the answer will be used. */
  reason?: string;
  /** Offer to write a first draft. Leave off for facts only the person knows. */
  canDraft?: boolean;
}

export interface QuestionFormProps {
  questions: ReadonlyArray<OpenQuestion>;
  submitLabel: string;
  onSubmit: (answers: Record<string, string>) => Promise<void>;
  /** Write a draft. `basis` says what it was based on, so the person can judge it. */
  onDraft?: (questionId: string) => Promise<{ text: string; basis: string }>;
}

const message = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong. Try again.");

/** The questions a machine couldn't answer. Drafts are always editable and never sent on their own. */
export function QuestionForm({ questions, submitLabel, onSubmit, onDraft }: QuestionFormProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [drafting, setDrafting] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<string>();

  const answer = (id: string, value: string) => {
    setAnswers((all) => ({ ...all, [id]: value }));
    setErrors(({ [id]: _, ...rest }) => rest);
  };

  const draft = async (id: string) => {
    setDrafting(id);
    try {
      const { text, basis } = await onDraft!(id);
      answer(id, text);
      setNotes((all) => ({ ...all, [id]: `Draft from ${basis}. Check it before you continue.` }));
    } catch (error) {
      setErrors((all) => ({ ...all, [id]: message(error) }));
    } finally {
      setDrafting(undefined);
    }
  };

  return (
    <form
      noValidate
      className="@container flex flex-1 flex-col gap-5"
      onSubmit={async (event) => {
        event.preventDefault();
        const missing = questions.filter((q) => q.required && !answers[q.id]?.trim());
        setErrors(Object.fromEntries(missing.map((q) => [q.id, "Answer this to continue"])));
        if (missing.length) return;
        setSaving(true);
        setFailure(undefined);
        try {
          await onSubmit(answers);
        } catch (error) {
          setFailure(message(error));
        } finally {
          setSaving(false);
        }
      }}
    >
      {questions.map((question) => {
        const value = answers[question.id] ?? "";
        return (
          <div key={question.id} className="flex flex-col gap-1.5">
            <Field
              label={question.required ? question.label : `${question.label} (optional)`}
              description={notes[question.id] ?? question.reason}
              error={errors[question.id]}
            >
              {question.kind === "choice" ? (
                <Select
                  value={value || undefined}
                  onValueChange={(next) => answer(question.id, next)}
                  placeholder="Choose"
                  options={(question.options ?? []).map((option) => ({ value: option, label: option }))}
                />
              ) : question.kind === "long" ? (
                <Textarea rows={4} value={value} onChange={(event) => answer(question.id, event.target.value)} />
              ) : (
                <Input value={value} onChange={(event) => answer(question.id, event.target.value)} />
              )}
            </Field>
            {question.canDraft && onDraft && (
              <Button
                variant="ghost"
                size="sm"
                className="self-start"
                loading={drafting === question.id}
                disabled={drafting !== undefined}
                onClick={() => draft(question.id)}
              >
                {value ? "Write another draft" : "Write a draft"}
              </Button>
            )}
          </div>
        );
      })}
      {failure && <Alert tone="destructive">{failure}</Alert>}
      <ActionBar className="@md:justify-start">
        <Button type="submit" loading={saving}>
          {submitLabel}
        </Button>
      </ActionBar>
    </form>
  );
}
