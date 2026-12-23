import { Accordion, ButtonLink, Text } from "@animesh9893/quoin-react";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Code } from "../parts";
import { Wall } from "../wall";

/** This site also hosts the registry, so the address is right wherever it is deployed. */
const registryUrl = `${new URL("r/", document.baseURI).href}{name}.json`;

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <Text as="h3" variant="label">
        {title}
      </Text>
      {children}
    </section>
  );
}

export function StartPage() {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6 pb-10 pt-14 md:pb-14 md:pt-24">
        <h1 className="max-w-3xl text-balance font-display text-5xl font-semibold leading-[1.02] tracking-[-0.035em] md:text-7xl">
          Components you want to press.
        </h1>
        <div className="flex max-w-sm flex-col gap-5">
          <Text muted className="text-pretty">
            One design system for your sites and React Native apps. Pick a colour, and every key, field and flow follows.
          </Text>
          <div className="flex gap-2">
            <ButtonLink href="#components">
              Browse components <ArrowRight />
            </ButtonLink>
            <ButtonLink href="#themes" variant="outline">
              Make a theme
            </ButtonLink>
          </div>
        </div>
      </div>

      <Wall />

      <div className="mt-24 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Text as="h2" variant="title" className="text-3xl">
          Set it up
        </Text>
        <div className="grid gap-8 md:grid-cols-2">
          <Step title="Install the package">
            <Code>npm install @animesh9893/quoin-react</Code>
            <Code>{`/* app.css */
@import "tailwindcss";
@import "@animesh9893/quoin-react/styles.css";`}</Code>
          </Step>
          <Step title="Wrap your app">
            <Code>{`import {
  ThemeProvider, ToastProvider,
} from "@animesh9893/quoin-react";

<ThemeProvider theme="moss">
  <ToastProvider>{children}</ToastProvider>
</ThemeProvider>`}</Code>
          </Step>
          <Step title="Connect the registry in components.json">
            <Code>{`"registries": {
  "@quoin": "${registryUrl}"
}`}</Code>
          </Step>
          <Step title="Copy blocks and flows into your project">
            <Code>npx shadcn@latest add @quoin/data-table</Code>
          </Step>
        </div>

        <Text as="h2" variant="title" className="text-3xl">
          Good to know
        </Text>
        <Accordion
          items={[
            {
              id: "own",
              title: "Can I take over a single component?",
              content:
                "Yes. Every component is also in the registry. Run “shadcn add @quoin/button” to copy its source, then import it from your project instead of the package.",
            },
            {
              id: "shadcn",
              title: "Does it work with existing shadcn/ui blocks?",
              content: "Yes. The colour variables use the same names, so shadcn/ui blocks pick up the active theme.",
            },
            {
              id: "native",
              title: "What is shared with React Native?",
              content:
                "Tokens, themes, style recipes and the flow engine. Rendering is separate, so each platform keeps its own gestures and accessibility.",
            },
          ]}
        />
      </div>
    </>
  );
}
