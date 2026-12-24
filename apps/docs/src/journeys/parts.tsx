import { Button, Text } from "@animesh9893/quoin-react";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const media = { src: "./media/run.webm", poster: "./media/run.webp", captions: [{ src: "./media/run.en.vtt", srcLang: "en", label: "English" }] };

/** Page padding and heading shared by the example screens. */
export function Screen({ title, back, actions, children }: { title: string; back?: () => void; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 @2xl:gap-6 @2xl:p-8">
      <div className="flex min-h-9 items-center gap-2">
        {back && (
          <Button variant="ghost" size="icon-sm" aria-label="Back" onClick={back} className="-ml-2">
            <ArrowLeft />
          </Button>
        )}
        <Text as="h2" variant="heading" className="min-w-0 flex-1 truncate @2xl:text-2xl">
          {title}
        </Text>
        {actions}
      </div>
      {children}
    </div>
  );
}
