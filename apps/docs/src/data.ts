export const countries = [
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "de", label: "Germany" },
  { value: "in", label: "India" },
  { value: "jp", label: "Japan" },
  { value: "ng", label: "Nigeria" },
  { value: "pt", label: "Portugal" },
  { value: "gb", label: "United Kingdom" },
  { value: "us", label: "United States" },
];

export type InvoiceStatus = "Paid" | "Pending" | "Overdue";

export interface Invoice {
  id: string;
  customer: string;
  status: InvoiceStatus;
  amount: number;
  due: string;
}

const customers = ["Northwind", "Halden Bikes", "Oru Studio", "Pico Foods", "Meridian", "Tallow & Co", "Vesper Labs"];
const statuses: InvoiceStatus[] = ["Paid", "Paid", "Pending", "Overdue"];

export const invoices: Invoice[] = Array.from({ length: 23 }, (_, i) => ({
  id: `INV-${1040 + i}`,
  customer: customers[(i * 3) % customers.length]!,
  status: statuses[(i * 5 + (i >> 2)) % statuses.length]!,
  amount: 240 + ((i * 377) % 4100),
  due: new Date(Date.UTC(2026, 0, 3 + i * 4)).toISOString().slice(0, 10),
}));

export type LotStatus = "Roasting" | "Resting" | "Shipped" | "Held";

export interface Lot {
  id: string;
  farm: string;
  origin: string;
  status: LotStatus;
  roasted: string;
  score: number;
  weight: number;
  price: number;
}

const farms = [
  ["La Esperanza", "Colombia"],
  ["Finca Tamana", "Colombia"],
  ["Kochere", "Ethiopia"],
  ["Halo Beriti", "Ethiopia"],
  ["Gakuyuini", "Kenya"],
  ["Santa Felisa", "Guatemala"],
  ["El Injerto", "Guatemala"],
  ["Daterra", "Brazil"],
  ["Fazenda Pantano", "Brazil"],
  ["Volcan Azul", "Costa Rica"],
  ["Gitesi", "Rwanda"],
] as const;
const lotStatuses: LotStatus[] = ["Shipped", "Shipped", "Resting", "Roasting", "Held"];

/** Repeatable stand-in for random numbers, so the page looks the same on every visit. */
const spread = (i: number, salt: number, size: number) => ((i * 2654435761 + salt * 40503) >>> 7) % size;

export const lots: Lot[] = Array.from({ length: 10_000 }, (_, i) => {
  const [farm, origin] = farms[spread(i, 1, farms.length)]!;
  return {
    id: `LOT-${10_001 + i}`,
    farm,
    origin,
    status: lotStatuses[spread(i, 5, lotStatuses.length)]!,
    roasted: new Date(Date.UTC(2026, 0, 1 + spread(i, 9, 350))).toISOString().slice(0, 10),
    score: 80 + spread(i, 13, 120) / 10,
    weight: 20 + spread(i, 17, 480),
    price: 6 + spread(i, 21, 2400) / 100,
  };
});
