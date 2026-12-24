import { Text } from "@animesh9893/quoin-react";
import { JourneyBoard } from "registry/blocks/wireframe";
import { alertScreens } from "../journeys/alert";
import { applyScreens } from "../journeys/apply";
import { runScreens } from "../journeys/run";
import { watchScreens } from "../journeys/watch";
import { InstallButton, PageHeader } from "../parts";

const rules = [
  ["One question per screen", "Write down what the person is thinking when they arrive. Whatever doesn't answer it goes elsewhere."],
  ["Problems, then actions, then numbers", "People open an app to find out if they have to do something. Tell them first."],
  ["Show your working", "When software acts for someone, show what it did, what it used, and what it left for them."],
  ["Nothing real by surprise", "Anything that sends, spends or deletes says so on the button, and waits for a person."],
] as const;

export function WireframesPage() {
  return (
    <>
      <PageHeader title="Wireframes">
        Four journeys to start a product from. The buttons work, so you can walk each one from start to finish. The screens are
        real blocks, so what you try here is what you install.
      </PageHeader>
      <div className="flex flex-col gap-24">
        <JourneyBoard title="Let software do a task for you" goal="Someone looking for work finds a job, checks what was filled in for them, and sends it." screens={applyScreens} />
        <JourneyBoard title="Deal with an alert" goal="Someone on their phone finds out what matters, understands it, and approves a fix." screens={alertScreens} />
        <JourneyBoard title="Find and fix a failing run" goal="Someone running a system goes from “something is wrong” to “it works again”." screens={runScreens} />
        <JourneyBoard title="Watch a video" goal="Someone picks up a lesson where they left it, on a phone or a desktop." screens={watchScreens} />
        <section>
          <Text as="h2" variant="title" className="mb-5">What every screen follows</Text>
          <dl className="grid gap-x-10 gap-y-6 md:grid-cols-2">
            {rules.map(([rule, why]) => (
              <div key={rule}>
                <dt className="font-medium">{rule}</dt>
                <dd className="text-sm text-muted-foreground">{why}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <Text variant="small" muted>Draw your own journeys with the same frames:</Text>
            <InstallButton item="wireframe" />
          </div>
        </section>
      </div>
    </>
  );
}
