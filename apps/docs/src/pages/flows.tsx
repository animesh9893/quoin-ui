import { Alert, useToast } from "@animesh9893/quoin-react";
import { useRef } from "react";
import { Checkout } from "registry/flows/checkout";
import { Onboarding } from "registry/flows/onboarding";
import { countries } from "../data";
import { Code, PageHeader, Showcase } from "../parts";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function FlowsPage() {
  const toast = useToast();
  const attempts = useRef(0);
  return (
    <>
      <PageHeader title="Flows">
        Multi-step journeys built on a small engine that handles branching, validation, retries and resuming. The engine has
        no UI, so the same flow runs in React Native.
      </PageHeader>
      <Showcase title="Onboarding" description="Choose “Just me” and the invite step disappears." item="onboarding">
        <div className="rounded-2xl bg-card px-5 py-10 shadow-card [--action-bar:var(--card)] [--page-x:1.25rem] *:mx-auto *:max-w-xl">
          <Onboarding onComplete={() => wait(1000)} onOpenWorkspace={() => toast.show({ title: "Opening workspace" })} />
        </div>
      </Showcase>
      <Showcase title="Checkout" description="The first payment is declined, so you can see the retry." item="checkout">
        <div className="rounded-2xl bg-card p-5 shadow-card [--action-bar:var(--card)] [--page-x:1.25rem] md:p-10">
        <Checkout
          currency="USD"
          countries={countries}
          lines={[
            { id: "lamp", name: "Desk lamp", quantity: 1, price: 64 },
            { id: "bulb", name: "Warm bulb", quantity: 2, price: 7.5 },
          ]}
          deliveryOptions={[
            { id: "standard", label: "Standard", description: "3 to 5 working days", price: 0 },
            { id: "express", label: "Express", description: "Next working day", price: 12 },
          ]}
          payment={<Alert title="Payment fields go here">Drop in your provider's hosted card form.</Alert>}
          reassurance="30-day returns and a 2-year warranty on lamps."
          onPlaceOrder={async () => {
            await wait(1000);
            attempts.current += 1;
            if (attempts.current === 1) throw new Error("Your bank declined the payment. Try again or use another card.");
          }}
        />
        </div>
      </Showcase>
      <Showcase title="Write your own">
        <Code>{`const flow = useFlow({
  initialData: { plan: "team", seats: 5 },
  steps: [
    { id: "plan", label: "Plan" },
    { id: "seats", label: "Seats", when: (d) => d.plan === "team" },
    { id: "review", label: "Review", validate: checkOnServer },
  ],
  onComplete: createSubscription,
});`}</Code>
      </Showcase>
    </>
  );
}
