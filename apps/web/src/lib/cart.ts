// Order rules, with no React and no Next.js in them, so they move into a shared
// package when the native app arrives (P2). Amounts are integers in the
// currency's smallest unit (D7).
import type { Money } from "./money";

export type OrderLine = {
  dishId: string;
  quantity: number;
};

/**
 * An order always belongs to exactly one business, because the money is paid
 * into that business's own account. Chosen by Edward, 2026-09-18.
 */
export type Order = {
  businessId: string;
  lines: OrderLine[];
};

export const MAX_PER_DISH = 20;

function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 0;
  return Math.min(MAX_PER_DISH, Math.max(0, Math.trunc(quantity)));
}

export function belongsTo(order: Order | null, businessId: string): boolean {
  return order !== null && order.businessId === businessId;
}

/** True when adding at this business would replace an order somewhere else. */
export function wouldReplace(order: Order | null, businessId: string): boolean {
  return order !== null && order.lines.length > 0 && order.businessId !== businessId;
}

/** Adds to the line if the dish is already there, otherwise appends it. */
export function addToOrder(
  order: Order | null,
  businessId: string,
  dishId: string,
  quantity: number,
): Order {
  const wanted = clampQuantity(quantity);
  const base: Order = belongsTo(order, businessId)
    ? (order as Order)
    : { businessId, lines: [] };
  if (wanted === 0) return base;

  const existing = base.lines.find((line) => line.dishId === dishId);
  if (!existing) {
    return { businessId, lines: [...base.lines, { dishId, quantity: wanted }] };
  }
  return {
    businessId,
    lines: base.lines.map((line) =>
      line.dishId === dishId
        ? { dishId, quantity: clampQuantity(line.quantity + wanted) }
        : line,
    ),
  };
}

/** Returns null once the last line is removed, so an empty order stops existing. */
export function setQuantity(order: Order, dishId: string, quantity: number): Order | null {
  const wanted = clampQuantity(quantity);
  const lines =
    wanted === 0
      ? order.lines.filter((line) => line.dishId !== dishId)
      : order.lines.map((line) => (line.dishId === dishId ? { dishId, quantity: wanted } : line));
  return lines.length === 0 ? null : { businessId: order.businessId, lines };
}

export function countItems(order: Order | null): number {
  if (!order) return 0;
  return order.lines.reduce((total, line) => total + line.quantity, 0);
}

export function quantityOf(order: Order | null, dishId: string): number {
  return order?.lines.find((line) => line.dishId === dishId)?.quantity ?? 0;
}

export type OrderTotals = {
  count: number;
  food: Money;
  delivery: Money;
  total: Money;
};

/**
 * `priceOf` is passed in rather than imported so this file stays free of the
 * data layer. A dish that no longer exists is skipped rather than crashing.
 */
export function orderTotals(
  order: Order | null,
  priceOf: (dishId: string) => Money | undefined,
  delivery: Money,
): OrderTotals {
  let food = 0;
  for (const line of order?.lines ?? []) {
    const price = priceOf(line.dishId);
    if (!price || price.currency !== delivery.currency) continue;
    food += price.amount * line.quantity;
  }
  const { currency } = delivery;
  const deliveryAmount = food === 0 ? 0 : delivery.amount;
  return {
    count: countItems(order),
    food: { amount: food, currency },
    delivery: { amount: deliveryAmount, currency },
    total: { amount: food + deliveryAmount, currency },
  };
}

/** Guards what comes back out of the browser, which can be edited or stale. */
export function parseOrder(raw: unknown): Order | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { businessId, lines } = raw as Partial<Order>;
  if (typeof businessId !== "string" || !Array.isArray(lines)) return null;

  const clean: OrderLine[] = [];
  for (const line of lines) {
    if (typeof line?.dishId !== "string") continue;
    const quantity = clampQuantity(line.quantity);
    if (quantity > 0) clean.push({ dishId: line.dishId, quantity });
  }
  return clean.length === 0 ? null : { businessId, lines: clean };
}
