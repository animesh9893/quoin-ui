import type { FlowStep } from "@animesh9893/quoin-core";

/** Pure data and rules, no UI. Import the same file from your web and React Native apps. */
export interface OnboardingData {
  workspace: string;
  use: "personal" | "team";
  invites: string;
  template: "blank" | "roadmap" | "crm";
}

export const onboardingInitial: OnboardingData = { workspace: "", use: "team", invites: "", template: "roadmap" };

export const parseInvites = (value: string) =>
  value
    .split(/[\s,;]+/)
    .map((v) => v.trim())
    .filter(Boolean);

export const onboardingSteps: ReadonlyArray<FlowStep<OnboardingData>> = [
  {
    id: "workspace",
    label: "Workspace",
    validate: ({ workspace }) => (workspace.trim().length >= 2 ? {} : { workspace: "Use at least 2 characters" }),
  },
  {
    id: "invite",
    label: "Invite",
    when: ({ use }) => use === "team",
    validate: ({ invites }) => {
      const bad = parseInvites(invites).filter((email) => !/^\S+@\S+\.\S+$/.test(email));
      return bad.length ? { invites: `Check this address: ${bad[0]}` } : {};
    },
  },
  { id: "template", label: "Template" },
];
