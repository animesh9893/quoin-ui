"use client";

import type { FlowStep } from "@animesh9893/quoin-core";
import { useFlow } from "@animesh9893/quoin-core/react";
import { Card, Combobox, EmptyState, Field, Input, RadioGroup, Separator } from "@animesh9893/quoin-react";
import { PackageCheck } from "lucide-react";
import type { ReactNode } from "react";
import { FlowFrame } from "./flow-frame";

export interface CheckoutData {
  email: string;
  name: string;
  address: string;
  /** Apartment, suite or floor. Optional. */
  unit: string;
  city: string;
  /** Optional, because not every country has one. */
  postcode: string;
  country: string | null;
  delivery: string;
}

export interface DeliveryOption {
  id: string;
  label: string;
  description: string;
  price: number;
}

export interface CheckoutProps {
  lines: ReadonlyArray<{ id: string; name: string; quantity: number; price: number }>;
  countries: ReadonlyArray<{ value: string; label: string }>;
  deliveryOptions: readonly [DeliveryOption, ...DeliveryOption[]];
  currency: string;
  /**
   * Your payment provider's hosted fields, such as Stripe Elements.
   * Do not build card inputs yourself: hosted fields keep card data off your servers.
   */
  payment: ReactNode;
  /** Why it is safe to buy, such as your returns and warranty terms. Shown under the total. */
  reassurance?: ReactNode;
  /** Confirm the payment and create the order. Throw to show the reason and let the buyer retry. */
  onPlaceOrder: (data: CheckoutData, total: number) => Promise<void>;
}

const steps: ReadonlyArray<FlowStep<CheckoutData>> = [
  {
    id: "contact",
    label: "Contact",
    validate: (d) => ({
      email: /^\S+@\S+\.\S+$/.test(d.email) ? undefined : "Enter an email like name@company.com",
    }),
  },
  {
    id: "delivery",
    label: "Delivery",
    validate: (d) => ({
      name: d.name.trim() ? undefined : "Enter the recipient's name",
      address: d.address.trim() ? undefined : "Enter a street address",
      city: d.city.trim() ? undefined : "Enter a town or city",
      country: d.country ? undefined : "Choose a country",
    }),
  },
  { id: "payment", label: "Payment" },
];

const titles: Record<string, string> = {
  contact: "Where should we send the receipt?",
  delivery: "Where is it going?",
  payment: "How would you like to pay?",
};

export function Checkout({ lines, countries, deliveryOptions, currency, payment, reassurance, onPlaceOrder }: CheckoutProps) {
  const money = new Intl.NumberFormat(undefined, { style: "currency", currency });
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const deliveryFor = (id: string) => deliveryOptions.find((o) => o.id === id) ?? deliveryOptions[0];

  const flow = useFlow<CheckoutData>({
    steps,
    initialData: { email: "", name: "", address: "", unit: "", city: "", postcode: "", country: null, delivery: deliveryOptions[0].id },
    onComplete: (data) => onPlaceOrder(data, subtotal + deliveryFor(data.delivery).price),
  });
  const { data, errors, setData, stepId } = flow;
  const delivery = deliveryFor(data.delivery);
  const total = subtotal + delivery.price;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <FlowFrame
        flow={flow}
        title={titles[stepId]!}
        submitLabel={`Pay ${money.format(total)}`}
        complete={
          <EmptyState icon={<PackageCheck />} title="Order placed" description={`We sent a receipt to ${data.email}.`} />
        }
      >
        {stepId === "contact" && (
          <Field label="Email" error={errors.email}>
            <Input type="email" autoComplete="email" value={data.email} onChange={(e) => setData({ email: e.target.value })} />
          </Field>
        )}
        {stepId === "delivery" && (
          <>
            <Field label="Full name" error={errors.name}>
              <Input autoComplete="name" value={data.name} onChange={(e) => setData({ name: e.target.value })} />
            </Field>
            <Field label="Address" error={errors.address}>
              <Input
                autoComplete="address-line1"
                value={data.address}
                onChange={(e) => setData({ address: e.target.value })}
              />
            </Field>
            <Field label="Apartment, suite or floor (optional)">
              <Input autoComplete="address-line2" value={data.unit} onChange={(e) => setData({ unit: e.target.value })} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Town or city" error={errors.city}>
                <Input autoComplete="address-level2" value={data.city} onChange={(e) => setData({ city: e.target.value })} />
              </Field>
              <Field label="Postal code (optional)">
                <Input autoComplete="postal-code" value={data.postcode} onChange={(e) => setData({ postcode: e.target.value })} />
              </Field>
            </div>
            <Field label="Country" error={errors.country}>
              <Combobox options={countries} value={data.country} onValueChange={(country) => setData({ country })} />
            </Field>
            <RadioGroup
              label="Delivery speed"
              appearance="card"
              className="sm:flex-row sm:*:flex-1"
              value={data.delivery}
              onValueChange={(id) => setData({ delivery: id })}
              options={deliveryOptions.map((o) => ({
                value: o.id,
                label: `${o.label}, ${o.price === 0 ? "free" : money.format(o.price)}`,
                description: o.description,
              }))}
            />
          </>
        )}
        {stepId === "payment" && payment}
      </FlowFrame>

      <Card className="gap-3 p-5 text-sm max-lg:-order-1">
        <h2 className="font-semibold">Order summary</h2>
        <ul className="flex flex-col gap-2">
          {lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-4">
              <span>
                {line.name} <span className="text-muted-foreground">× {line.quantity}</span>
              </span>
              <span className="tabular-nums">{money.format(line.price * line.quantity)}</span>
            </li>
          ))}
        </ul>
        <Separator />
        <div className="flex justify-between text-muted-foreground">
          <span>{delivery.label} delivery</span>
          <span className="tabular-nums">{delivery.price === 0 ? "Free" : money.format(delivery.price)}</span>
        </div>
        <div className="flex justify-between text-base font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{money.format(total)}</span>
        </div>
        {reassurance && <div className="border-t border-border pt-3 text-muted-foreground">{reassurance}</div>}
      </Card>
    </div>
  );
}
