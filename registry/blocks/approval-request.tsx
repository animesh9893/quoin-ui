"use client";

import { Alert, Badge, Button, Text } from "@animesh9893/quoin-react";
import { useState, type ReactNode } from "react";
import { ActionBar } from "./action-bar";

export type ApprovalDecision = "approve" | "deny";

export interface ApprovalRequestProps {
  /** Who or what is asking. */
  requester: string;
  /** Plain words, such as "Restart the payments service". */
  action: string;
  /** Exactly what will run or be sent. Show real values, not a summary. */
  details: ReadonlyArray<{ label: string; value: ReactNode }>;
  /** What this can do if it is wrong. Decides how loud the card is. */
  risk: "reads" | "changes" | "deletes";
  /** Such as "Expires in 9 min". */
  expires?: string;
  /** Set it once decided or expired. The buttons go and the outcome shows. */
  outcome?: "approved" | "denied" | "expired";
  /** Throw an Error to show its message. */
  onDecide: (decision: ApprovalDecision) => Promise<void>;
}

const risks = {
  reads: { text: "Only reads", tone: "neutral" },
  changes: { text: "Makes a change", tone: "warning" },
  deletes: { text: "Can't be undone", tone: "destructive" },
} as const;
const outcomes = {
  approved: { text: "Approved. This worked once and can't be reused.", tone: "success" },
  denied: { text: "Denied. Nothing was run.", tone: "neutral" },
  expired: { text: "Expired before anyone answered. Nothing was run.", tone: "neutral" },
} as const;

/** One action waiting for a yes or no. Approving never happens by default. */
export function ApprovalRequest({ requester, action, details, risk, expires, outcome, onDecide }: ApprovalRequestProps) {
  const [busy, setBusy] = useState<ApprovalDecision>();
  const [error, setError] = useState<string>();

  const decide = async (decision: ApprovalDecision) => {
    setBusy(decision);
    setError(undefined);
    try {
      await onDecide(decision);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your answer wasn't saved. Try again.");
    } finally {
      setBusy(undefined);
    }
  };

  return (
    <div className="@container flex flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-4 @md:flex-none @md:rounded-xl @md:bg-card @md:p-5 @md:shadow-card">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge tone={risks[risk].tone}>{risks[risk].text}</Badge>
            {expires && !outcome && <span className="text-xs tabular-nums text-muted-foreground">{expires}</span>}
          </div>
          <Text as="h2" variant="heading">{action}</Text>
          <Text variant="small" muted>Asked by {requester}</Text>
        </div>
        <dl className="flex flex-col gap-2 rounded-lg bg-muted p-3 text-sm">
          {details.map(({ label, value }) => (
            <div key={label} className="flex flex-wrap gap-x-3">
              <dt className="w-20 shrink-0 text-muted-foreground">{label}</dt>
              <dd className="min-w-0 flex-1 break-words font-mono text-xs leading-5">{value}</dd>
            </div>
          ))}
        </dl>
        {error && <Alert tone="destructive">{error}</Alert>}
        {outcome ? (
          <div role="status">
            <Alert tone={outcomes[outcome].tone}>{outcomes[outcome].text}</Alert>
          </div>
        ) : (
          <ActionBar>
            <Button variant="outline" className="@md:flex-1" loading={busy === "deny"} disabled={!!busy} onClick={() => decide("deny")}>
              Deny
            </Button>
            <Button
              variant={risk === "deletes" ? "destructive" : "primary"}
              className="@md:flex-1"
              loading={busy === "approve"}
              disabled={!!busy}
              onClick={() => decide("approve")}
            >
              Approve once
            </Button>
          </ActionBar>
        )}
      </div>
    </div>
  );
}
