import { Accordion, ButtonLink, Text } from "@quoin-ui/react";
import type { ReactNode } from "react";
import { Code, PageHeader } from "../parts";

/** This site also hosts the registry, so the address is right wherever it is deployed. */
const registryUrl = `${new URL("r/", document.baseURI).href}{name}.json`;

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-10 flex flex-col gap-3">
      <Text as="h2" variant="heading">
        {title}
      </Text>
      {children}
    </section>
  );
}

export function StartPage() {
  return (
    <>
      <PageHeader title="One system for every site and app">
        Install the parts you never edit. Copy the parts you always do. Themes, components and flows share one source on
        the web and in React Native.
      </PageHeader>
      <div className="mb-12 flex flex-wrap gap-2">
        <ButtonLink href="#components">Browse components</ButtonLink>
        <ButtonLink href="#themes" variant="outline">
          Make a theme
        </ButtonLink>
      </div>

      <Step title="Install the package">
        <Code>npm install @quoin-ui/react</Code>
        <Code>{`/* app.css */
@import "tailwindcss";
@import "@quoin-ui/react/styles.css";`}</Code>
      </Step>
      <Step title="Wrap your app">
        <Code>{`import { ThemeProvider, ToastProvider } from "@quoin-ui/react";

<ThemeProvider theme="moss">
  <ToastProvider>{children}</ToastProvider>
</ThemeProvider>`}</Code>
      </Step>
      <Step title="Copy blocks and flows into your project">
        <Text variant="small" muted>
          Add the registry to components.json once, then use the shadcn CLI.
        </Text>
        <Code>{`"registries": {
  "@quoin": "${registryUrl}"
}`}</Code>
        <Code>npx shadcn@latest add @quoin/data-table</Code>
      </Step>

      <Accordion
        className="mt-14"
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
    </>
  );
}
