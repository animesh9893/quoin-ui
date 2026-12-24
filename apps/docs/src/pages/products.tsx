import { Text } from "@animesh9893/quoin-react";
import { JourneyBoard } from "registry/blocks/wireframe";
import { aiScreens, consoleScreens, dataScreens, toolScreens } from "../journeys/console";
import { assistantScreens, schoolScreens, searchScreens } from "../journeys/people";
import { PageHeader } from "../parts";

const places = [
  ["Home", "Problems from every service, then one number for each."],
  ["Activity", "Collection runs, AI requests and tool calls, in one list with one filter."],
  ["Apps", "One page per app: its data, AI use, limits and keys."],
  ["Connections", "AI providers, accounts, machines and helper services, with one meaning of “healthy”."],
  ["Keys", "One form for every key: what it can use, what it can do, when it ends."],
  ["History", "Who changed what, in every service."],
  ["Settings", "Team, sign-in and the few switches that are left."],
] as const;

export function ProductsPage() {
  return (
    <>
      <PageHeader title="Products">
        Seven products drawn with one system. Services that one person runs share a console. Products with their own users stay
        separate and share the parts.
      </PageHeader>
      <div className="flex flex-col gap-24">
        <section>
          <Text as="h2" variant="title" className="mb-5 border-b border-border pb-4">Seven places for every service</Text>
          <dl className="grid gap-x-10 gap-y-5 md:grid-cols-2">
            {places.map(([place, holds]) => (
              <div key={place}>
                <dt className="font-medium">{place}</dt>
                <dd className="text-sm text-muted-foreground">{holds}</dd>
              </div>
            ))}
          </dl>
        </section>
        <JourneyBoard title="One console" goal="Someone runs several services alone and sees them in one place, with one sign-in." screens={consoleScreens} />
        <JourneyBoard title="Data collection" goal="Someone finds out why data stopped arriving and gets it moving again." screens={dataScreens} />
        <JourneyBoard title="AI gateway" goal="Someone gives their apps AI answers that keep coming when a provider is down." screens={aiScreens} />
        <JourneyBoard title="Tool gateway" goal="Someone lets assistants use their accounts and stays in charge of what they do." screens={toolScreens} />
        <JourneyBoard title="Job search" goal="Someone looking for work knows what is waiting for them and what they can still send." screens={searchScreens} />
        <JourneyBoard title="Phone assistant" goal="Someone trusts what is held back, and gets small jobs done from their phone." screens={assistantScreens} />
        <JourneyBoard title="School" goal="A teacher takes attendance, and the office notices the child who has been away too long." screens={schoolScreens} />
      </div>
    </>
  );
}
