"use client";

import { useFlow } from "@animesh9893/quoin-core/react";
import { Button, EmptyState, Field, Input, RadioGroup, Textarea } from "@animesh9893/quoin-react";
import { PartyPopper, User, Users } from "lucide-react";
import { FlowFrame } from "./flow-frame";
import { onboardingInitial, onboardingSteps, type OnboardingData } from "./onboarding-definition";

export interface OnboardingProps {
  onComplete: (data: OnboardingData) => Promise<void>;
  onOpenWorkspace: () => void;
}

const copy: Record<string, { title: string; description: string }> = {
  workspace: { title: "Name your workspace", description: "You can change this later." },
  invite: { title: "Invite your team", description: "Or skip this and invite people when you're ready." },
  template: { title: "Pick a starting point", description: "Templates come with sample content you can delete." },
};

export function Onboarding({ onComplete, onOpenWorkspace }: OnboardingProps) {
  const flow = useFlow({ steps: onboardingSteps, initialData: onboardingInitial, onComplete });
  const { data, errors, setData, stepId } = flow;
  const { title, description } = copy[stepId]!;

  return (
    <FlowFrame
      flow={flow}
      title={title}
      description={description}
      submitLabel="Create workspace"
      complete={
        <EmptyState
          icon={<PartyPopper />}
          title={`${data.workspace} is ready`}
          description="Your workspace is set up and waiting."
          action={<Button onClick={onOpenWorkspace}>Open workspace</Button>}
        />
      }
    >
      {stepId === "workspace" && (
        <>
          <Field label="Workspace name" error={errors.workspace}>
            <Input placeholder="Acme Studio" autoComplete="organization" value={data.workspace} onChange={(e) => setData({ workspace: e.target.value })} />
          </Field>
          <RadioGroup
            label="Who is it for?"
            appearance="card"
            value={data.use}
            onValueChange={(use) => setData({ use })}
            options={[
              { value: "team", label: "My team", description: "Share work and assign tasks", icon: <Users /> },
              { value: "personal", label: "Just me", description: "Private until you invite someone", icon: <User /> },
            ]}
          />
        </>
      )}
      {stepId === "invite" && (
        <Field label="Email addresses" description="Separate with commas or new lines." error={errors.invites}>
          <Textarea value={data.invites} onChange={(e) => setData({ invites: e.target.value })} />
        </Field>
      )}
      {stepId === "template" && (
        <RadioGroup
          label="Template"
          appearance="card"
          value={data.template}
          onValueChange={(template) => setData({ template })}
          options={[
            { value: "roadmap", label: "Product roadmap", description: "Quarterly goals with linked tasks" },
            { value: "crm", label: "Customer tracker", description: "Contacts, deals and follow-ups" },
            { value: "blank", label: "Blank", description: "Start from nothing" },
          ]}
        />
      )}
    </FlowFrame>
  );
}
