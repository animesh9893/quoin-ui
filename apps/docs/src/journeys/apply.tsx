import { Alert, Badge, Button, EmptyState, useToast } from "@animesh9893/quoin-react";
import { Check, Layers } from "lucide-react";
import { useState } from "react";
import { ActionBar } from "registry/blocks/action-bar";
import { ActivityTimeline } from "registry/blocks/activity-timeline";
import { LiveHandoff } from "registry/blocks/live-handoff";
import { QuestionForm } from "registry/blocks/question-form";
import { SwipeDeck } from "registry/blocks/swipe-deck";
import { VideoSteps } from "registry/blocks/video-steps";
import type { JourneyScreen } from "registry/blocks/wireframe";
import { media, page, Screen, wait } from "./parts";

const jobs = [
  { id: "a", role: "Product designer", company: "Northwind Studio", place: "Lisbon or remote", pay: "€52,000 to €61,000", fits: ["Led a booking app redesign", "6 years with design systems"], gap: "Asks for motion design, which isn't in your profile" },
  { id: "b", role: "Senior UX designer", company: "Fenwick Health", place: "Remote in Europe", pay: "€60,000 to €72,000", fits: ["Healthcare experience", "Runs usability tests"], gap: undefined },
  { id: "c", role: "Design lead", company: "Harbour Rail", place: "Porto, 2 days in office", pay: "Not stated", fits: ["Managed two designers"], gap: "Wants 10 years, you have 8" },
];

export const runSteps = [
  { id: "open", time: 0, label: "Opened the form" },
  { id: "contact", time: 3, label: "Filled in contact details", detail: "From your profile" },
  { id: "cv", time: 10, label: "Attached your CV", detail: "mara-lindqvist-cv.pdf" },
  { id: "why", time: 13, label: "Answered “Why this role?”", detail: "Written from your booking app project" },
  { id: "salary", time: 22, label: "Left salary expectation empty", detail: "Only you can answer this", tone: "warning" as const },
  { id: "ready", time: 26, label: "Ready to send" },
];

function Review({ go }: { go: (id: string) => void }) {
  return (
    <Screen title="Jobs for you">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <SwipeDeck
          items={jobs}
          getId={(job) => job.id}
          labels={{ no: "Pass", yes: "Apply" }}
          onDecide={(_, choice) => choice === "yes" && go("questions")}
          onUndo={() => {}}
          empty={<EmptyState icon={<Layers />} title="That's all for today" description="New jobs arrive every morning." />}
          renderItem={(job) => (
            <div className="flex min-h-80 flex-col gap-4 p-5">
              <div>
                <p className="text-sm text-muted-foreground">{job.company}</p>
                <h3 className="text-xl font-semibold">{job.role}</h3>
              </div>
              <p className="text-sm">
                {job.place}
                <br />
                {job.pay}
              </p>
              <div className="text-sm">
                <p className="mb-1.5 font-medium">Why it fits</p>
                <ul className="flex flex-col gap-1.5">
                  {job.fits.map((fit) => (
                    <li key={fit} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" />
                      {fit}
                    </li>
                  ))}
                </ul>
              </div>
              {job.gap && <p className="mt-auto text-sm text-muted-foreground">{job.gap}</p>}
            </div>
          )}
        />
      </div>
    </Screen>
  );
}

function Recording({ go }: { go: (id: string) => void }) {
  return (
    <Screen title="Product designer, Northwind Studio" back={() => go("questions")} actions={<Badge tone="warning">Not sent yet</Badge>}>
      <VideoSteps {...media} title="Recording of the application being filled in" steps={runSteps} stepsLabel="What happened" downloadHref={media.src} />
      <Alert title="Check it, then send">Nothing goes to Northwind Studio until you send it.</Alert>
      <ActionBar>
        <Button onClick={() => go("handoff")}>Send application</Button>
      </ActionBar>
    </Screen>
  );
}

function Handoff({ go }: { go: (id: string) => void }) {
  const [expiresAt] = useState(() => Date.now() + 9 * 60_000);
  const [ticked, setTicked] = useState(false);
  return (
    <div className={page}>
      <LiveHandoff
        title="Tick the box to prove you're human"
        description="The site asked for a person. Do that one step here and we'll finish the rest."
        expiresAt={expiresAt}
        onCancel={() => go("recording")}
        onDone={async () => {
          await wait(700);
          if (!ticked) throw new Error("The box isn't ticked yet. Tick it above, then press Done.");
          go("track");
        }}
      >
        <div className="flex items-center justify-center bg-muted">
          <label className="flex cursor-pointer items-center gap-3 rounded-lg bg-card p-5 text-sm shadow-key">
            <input type="checkbox" checked={ticked} onChange={(event) => setTicked(event.target.checked)} className="size-5" />
            I'm not a robot
          </label>
        </div>
      </LiveHandoff>
    </div>
  );
}

function Questions({ go }: { go: (id: string) => void }) {
  return (
    <Screen title="Two questions for you" back={() => go("review")}>
      <QuestionForm
        submitLabel="Save and fill in the form"
        onDraft={async () => {
          await wait(900);
          return { text: "I led the redesign of a booking app used by 40 clinics.", basis: "your clinic booking project" };
        }}
        onSubmit={async () => {
          await wait(700);
          go("recording");
        }}
        questions={[
          { id: "why", label: "Why do you want this role?", kind: "long", required: true, canDraft: true },
          { id: "notice", label: "How soon can you start?", kind: "choice", required: true, options: ["Right away", "In a month", "In three months"], reason: "Saved for the next form that asks" },
        ]}
      />
    </Screen>
  );
}

function Track() {
  const toast = useToast();
  return (
    <Screen title="Product designer" actions={<Badge tone="success">Sent</Badge>}>
      <ActivityTimeline
        label="Application progress"
        events={[
          { id: "1", title: "You chose Apply", time: "Mon 09:12" },
          { id: "2", title: "Form filled in", time: "Mon 09:20", detail: "12 of 14 answers from your profile" },
          { id: "3", title: "Application sent", time: "Mon 09:26" },
          { id: "4", title: "Waiting for a reply", state: "current", detail: "They usually answer within 8 days" },
          { id: "5", title: "Interview", state: "next" },
        ]}
      />
      <ActionBar>
        <Button variant="outline" onClick={() => toast.show({ title: "We'll remind you on Monday", tone: "success" })}>
          Remind me in a week
        </Button>
      </ActionBar>
    </Screen>
  );
}

export const applyScreens: ReadonlyArray<JourneyScreen> = [
  {
    id: "review", title: "Review", device: "phone",
    wants: "Is this one worth my time?",
    shows: ["The role and company", "Place and pay, or that pay isn't stated", "Why it fits, from real experience", "What doesn't fit", "Pass and Apply"],
    otherwise: "A wrong swipe can be undone. When the list runs out, say when more will come.",
    blocks: ["swipe-deck"],
    render: (go) => <Review go={go} />,
  },
  {
    id: "questions", title: "Fill the gaps", device: "phone",
    wants: "What do you still need from me?",
    shows: ["How many questions there are", "Only what couldn't be answered", "A draft, with what it was based on"],
    otherwise: "Missing answers are marked on the question itself. A failed save keeps everything typed.",
    blocks: ["question-form"],
    render: (go) => <Questions go={go} />,
  },
  {
    id: "recording", title: "Watch and send", device: "desktop", address: "example.com/applications/northwind",
    wants: "What did it do in my name?",
    shows: ["That it hasn't been sent", "The recording", "Each step, linked to its moment in the video", "Only the problems, on request", "Send"],
    otherwise: "While the run is going, a message stands in for the video and the steps fill in live. If the browser never opened, say so.",
    blocks: ["video-steps", "VideoPlayer"],
    render: (go) => <Recording go={go} />,
  },
  {
    id: "handoff", title: "Take over", device: "desktop", address: "example.com/live/4f2a",
    wants: "What exactly do I have to do?",
    shows: ["The one thing to do, as the heading", "Time left", "The live browser, outlined because it is real", "Done and Not now"],
    otherwise: "Pressing Done too early explains what is missing. When time runs out, say that nothing was sent and offer a new session.",
    blocks: ["live-handoff"],
    render: (go) => <Handoff go={go} />,
  },
  {
    id: "track", title: "Track", device: "phone",
    wants: "Did it go through, and what now?",
    shows: ["The status", "What happened and when", "What is expected next"],
    otherwise: "A failed step turns red with its reason. If it may have been sent already, never retry without asking.",
    blocks: ["activity-timeline"],
    render: () => <Track />,
  },
];
