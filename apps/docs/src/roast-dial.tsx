import { cn } from "@animesh9893/quoin-core";
import { SegmentedControl, Slider } from "@animesh9893/quoin-react";
import { useState } from "react";

const MIN = 180;
const MAX = 240;
const TICKS = 49;
const SWEEP = 264;

const presets = { light: 205, medium: 218, dark: 230 } as const;
type Roast = keyof typeof presets;
const roastFor = (t: number): Roast => (t < 212 ? "light" : t < 225 ? "medium" : "dark");

export function RoastDial() {
  const [temperature, setTemperature] = useState<number>(presets.medium);
  const progress = (temperature - MIN) / (MAX - MIN);
  return (
    <div className="flex flex-col gap-4">
      <div className="relative mx-auto w-full max-w-60">
        <svg viewBox="0 0 200 176" aria-hidden className="w-full">
          {Array.from({ length: TICKS }, (_, i) => {
            const at = i / (TICKS - 1);
            const on = at <= progress + 0.001;
            const major = i % 8 === 0;
            return (
              <line
                key={i}
                x1="100"
                x2="100"
                y1={major ? 6 : 10}
                y2="22"
                strokeWidth="2.5"
                strokeLinecap="round"
                transform={`rotate(${-SWEEP / 2 + at * SWEEP} 100 100)`}
                className={cn("transition-[stroke] duration-300", on ? "stroke-signal" : "stroke-foreground/14")}
                style={{ transitionDelay: `${Math.abs(at - progress) * 120}ms` }}
              />
            );
          })}
        </svg>
        <p className="absolute inset-x-0 top-[36%] text-center">
          <span className="font-display text-5xl font-semibold tracking-tight">{temperature}°</span>
          <span className="block text-sm text-muted-foreground">Drum temperature</span>
        </p>
      </div>
      <Slider
        label="Target"
        min={MIN}
        max={MAX}
        value={temperature}
        onValueChange={setTemperature}
        formatValue={(v) => `${v} °C`}
      />
      <SegmentedControl<Roast>
        label="Roast level"
        fullWidth
        value={roastFor(temperature)}
        onValueChange={(roast) => setTemperature(presets[roast])}
        options={[
          { value: "light", label: "Light" },
          { value: "medium", label: "Medium" },
          { value: "dark", label: "Dark" },
        ]}
      />
    </div>
  );
}
