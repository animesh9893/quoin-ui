"use client";

import { cn } from "@animesh9893/quoin-core";
import type { UseFlow } from "@animesh9893/quoin-core/react";
import { Alert, Button, Stepper, Text } from "@animesh9893/quoin-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ActionBar } from "../blocks/action-bar";

export interface FlowFrameProps<Data> {
  flow: UseFlow<Data>;
  title: string;
  description?: string;
  submitLabel: string;
  /** Replaces the whole frame once the flow is complete. */
  complete: ReactNode;
  children: ReactNode;
}

/** Stepper, heading, errors and Back/Continue for any flow. Fill in the current step as children. */
export function FlowFrame<Data>({ flow, title, description, submitLabel, complete, children }: FlowFrameProps<Data>) {
  const heading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(flow.stepId);

  // Slide in from the side the user is heading towards.
  const [shown, setShown] = useState({ index: flow.index, stepId: flow.stepId, motion: "" });
  if (shown.stepId !== flow.stepId) {
    const forward = flow.index > shown.index;
    setShown({
      index: flow.index,
      stepId: flow.stepId,
      motion: forward ? "animate-step-forward" : "animate-step-back",
    });
  }

  // Move focus with the step, so keyboard and screen reader users land on the new content.
  useEffect(() => {
    if (previousStep.current === flow.stepId) return;
    previousStep.current = flow.stepId;
    heading.current?.focus();
  }, [flow.stepId]);

  if (flow.status === "complete") return complete;

  const busy = flow.status === "validating" || flow.status === "submitting";
  return (
    <form
      noValidate
      className="@container flex flex-1 flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        void flow.next();
      }}
    >
      <Stepper steps={flow.steps} current={flow.index} onStepSelect={flow.goTo} />
      <div key={flow.stepId} className={cn("flex flex-col gap-6", shown.motion)}>
        <div>
          <Text as="h2" variant="title" ref={heading} tabIndex={-1} className="outline-none">
            {title}
          </Text>
          {description && <Text muted>{description}</Text>}
        </div>
        <div className="flex flex-col gap-4">{children}</div>
      </div>
      {flow.submitError && <Alert tone="destructive">{flow.submitError}</Alert>}
      {/* On a phone the buttons stay at the bottom at full width. */}
      <ActionBar className="@md:justify-between">
        {!flow.isFirst && (
          <Button variant="ghost" className="flex-none" onClick={flow.back} disabled={flow.status === "submitting"}>
            Back
          </Button>
        )}
        <Button type="submit" loading={busy} className="@md:ml-auto">
          {flow.isLast ? submitLabel : "Continue"}
        </Button>
      </ActionBar>
    </form>
  );
}
