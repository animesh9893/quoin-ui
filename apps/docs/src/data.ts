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
