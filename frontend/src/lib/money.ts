import type { Money } from "../types";

export function formatMoney(value: Money, currency = "USD"): string {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return String(value);
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function previewTotal(lines: Array<{ price: Money; quantity: number }>): string {
  const cents = lines.reduce(
    (acc, line) => acc + Math.round(Number(line.price) * 100) * line.quantity,
    0,
  );
  return (cents / 100).toFixed(2);
}
