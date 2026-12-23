"use client";

import { cn } from "@animesh9893/quoin-core";
import { Badge, Button, Card, SegmentedControl, Text } from "@animesh9893/quoin-react";
import { Check } from "lucide-react";
import { useState } from "react";

type Interval = "monthly" | "yearly";

export interface Plan {
  id: string;
  name: string;
  description: string;
  /** Price per month, by billing interval. */
  price: Record<Interval, number>;
  features: string[];
  recommended?: boolean;
}

export interface PricingProps {
  title: string;
  plans: ReadonlyArray<Plan>;
  currency?: string;
  locale?: string;
  onSelect: (plan: Plan, interval: Interval) => void;
}

export function Pricing({ title, plans, currency = "USD", locale, onSelect }: PricingProps) {
  const [interval, setInterval] = useState<Interval>("yearly");
  const money = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });
  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Text as="h2" variant="display" className="text-balance">
          {title}
        </Text>
        <SegmentedControl
          label="Billing interval"
          value={interval}
          onValueChange={setInterval}
          options={[
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly" },
          ]}
        />
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-4">
        {plans.map((plan) => (
          <Card key={plan.id} className={cn("gap-5 p-6", plan.recommended ? "shadow-float" : "bg-transparent")}>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <Text as="h3" variant="heading">
                  {plan.name}
                </Text>
                {plan.recommended && <Badge tone="primary">Recommended</Badge>}
              </div>
              <Text variant="small" muted>
                {plan.description}
              </Text>
            </div>
            <p className="flex items-baseline gap-2">
              <span className="font-display text-5xl font-semibold tracking-tight">
                {money.format(plan.price[interval])}
              </span>
              <span className="text-sm text-muted-foreground">per month</span>
            </p>
            <ul className="flex flex-1 flex-col gap-2 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-signal" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button
              fullWidth
              variant={plan.recommended ? "primary" : "outline"}
              onClick={() => onSelect(plan, interval)}
            >
              Choose {plan.name}
            </Button>
          </Card>
        ))}
      </div>
    </section>
  );
}
