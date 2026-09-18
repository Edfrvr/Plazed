"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Sheet, SheetHandle } from "@/components/sheet";
import { QuantityStepper } from "@/components/quantity-stepper";
import { changeQuantity, useOrder } from "./use-order";
import { belongsTo, orderTotals } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import type { Business, Dish } from "@/data/types";

/**
 * The bar across the bottom of a business page, and the order sheet it opens.
 * Only shows when the open order belongs to this business.
 */
export function OrderDock({ business, dishes }: { business: Business; dishes: Dish[] }) {
  const order = useOrder();
  const [open, setOpen] = useState(false);

  const byId = new Map(dishes.map((dish) => [dish.id, dish]));
  const totals = orderTotals(order, (id) => byId.get(id)?.price, business.deliveryFee);
  const mine = belongsTo(order, business.id) && totals.count > 0;

  if (!mine) return null;

  const lines = (order?.lines ?? []).flatMap((line) => {
    const dish = byId.get(line.dishId);
    return dish ? [{ dish, quantity: line.quantity }] : [];
  });

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-20 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mx-auto flex min-h-14 w-full max-w-md items-center gap-3 rounded-full bg-brand px-5 text-white"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/25 text-sm font-bold">
            {totals.count}
          </span>
          <span className="flex-1 text-left text-[15px] font-semibold">View order</span>
          <span className="text-[15px] font-semibold">{formatMoney(totals.total)}</span>
          <ChevronRight aria-hidden className="size-5" />
        </button>
      </div>

      <Sheet open={open} onClose={() => setOpen(false)} label="Your order">
        <SheetHandle />
        <div className="px-4">
          <h2 className="text-xl font-bold">Your order</h2>
          <p className="pt-0.5 text-sm text-muted">
            {business.name} · {business.area}
          </p>

          <ul className="flex flex-col gap-3 pt-4">
            {lines.map(({ dish, quantity }) => (
              <li key={dish.id} className="flex items-center gap-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-cream">
                  <Image
                    src={dish.image.src}
                    alt={dish.image.alt}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold">{dish.name}</p>
                  <p className="text-sm text-muted">
                    {formatMoney({
                      amount: dish.price.amount * quantity,
                      currency: dish.price.currency,
                    })}
                  </p>
                </div>
                <QuantityStepper
                  value={quantity}
                  min={0}
                  label={dish.name}
                  onChange={(next) => changeQuantity(dish.id, next)}
                />
              </li>
            ))}
          </ul>

          <dl className="mt-5 border-t border-line pt-4 text-[15px]">
            <div className="flex justify-between py-1">
              <dt className="text-muted">Food</dt>
              <dd>{formatMoney(totals.food)}</dd>
            </div>
            <div className="flex justify-between py-1">
              <dt className="text-muted">Delivery</dt>
              <dd>{formatMoney(totals.delivery)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
              <dt>Total</dt>
              <dd className="text-brand">{formatMoney(totals.total)}</dd>
            </div>
          </dl>

          {/* Checkout is build step 6. */}
          <button
            type="button"
            disabled
            className="mt-5 flex min-h-12 w-full items-center justify-center rounded-full bg-brand text-[15px] font-semibold text-white disabled:opacity-40"
          >
            Go to checkout
          </button>
        </div>
      </Sheet>
    </>
  );
}
