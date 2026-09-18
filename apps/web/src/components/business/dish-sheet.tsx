"use client";

import Image from "next/image";
import { useState } from "react";
import { Sheet, SheetHandle } from "@/components/sheet";
import { QuantityStepper } from "@/components/quantity-stepper";
import { addDish, useOrder } from "@/components/cart/use-order";
import { wouldReplace } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import type { Business, Dish } from "@/data/types";

export function DishSheet({
  business,
  dish,
  onClose,
}: {
  business: Business;
  dish: Dish | null;
  onClose: () => void;
}) {
  const order = useOrder();
  const [quantity, setQuantity] = useState(1);
  const [asking, setAsking] = useState(false);
  const [shown, setShown] = useState<string | null>(null);

  // Opening a different dish starts again at one. Adjusting state while
  // rendering is the supported way to reset on a prop change; an effect here
  // would render the stale quantity first.
  if (dish && dish.id !== shown) {
    setShown(dish.id);
    setQuantity(1);
    setAsking(false);
  }

  if (!dish) return <Sheet open={false} onClose={onClose} label="Dish" />;

  const lineTotal = { amount: dish.price.amount * quantity, currency: dish.price.currency };

  function confirmAdd() {
    if (!dish) return;
    addDish(business.id, dish.id, quantity);
    onClose();
  }

  function handleAdd() {
    if (wouldReplace(order, business.id)) {
      setAsking(true);
      return;
    }
    confirmAdd();
  }

  return (
    <>
      <Sheet open={!asking} onClose={onClose} label={dish.name}>
        <SheetHandle />
        <div className="relative aspect-4/3 overflow-hidden bg-cream">
          <Image
            src={dish.image.src}
            alt={dish.image.alt}
            fill
            sizes="(max-width: 448px) 100vw, 448px"
            className="object-cover"
          />
        </div>
        <div className="px-4 pt-4">
          <h2 className="text-xl font-bold">{dish.name}</h2>
          <p className="pt-1 text-[15px] text-muted">{dish.description}</p>
          <p className="pt-2 text-lg font-semibold text-brand">{formatMoney(dish.price)}</p>

          <div className="flex items-center justify-between gap-3 pt-5">
            <QuantityStepper value={quantity} onChange={setQuantity} label={dish.name} />
            <button
              type="button"
              onClick={handleAdd}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-brand px-4 text-[15px] font-semibold text-white"
            >
              Add to order
              <span className="opacity-90">{formatMoney(lineTotal)}</span>
            </button>
          </div>
        </div>
      </Sheet>

      {/* One order belongs to one business, so adding here ends the other one. */}
      <Sheet open={asking} onClose={() => setAsking(false)} label="Start a new order">
        <SheetHandle />
        <div className="px-4 pt-2 pb-2">
          <h2 className="text-xl font-bold">Start a new order with {business.name}?</h2>
          <p className="pt-2 text-[15px] text-muted">
            Your order is paid straight into one business account, so you can only order from one
            place at a time. What you already chose elsewhere will be cleared.
          </p>
          <div className="flex flex-col gap-2 pt-5">
            <button
              type="button"
              onClick={confirmAdd}
              className="flex min-h-12 items-center justify-center rounded-full bg-brand text-[15px] font-semibold text-white"
            >
              Start a new order
            </button>
            <button
              type="button"
              onClick={() => setAsking(false)}
              className="flex min-h-12 items-center justify-center rounded-full border border-line bg-cream text-[15px] font-semibold text-ink"
            >
              Keep my other order
            </button>
          </div>
        </div>
      </Sheet>
    </>
  );
}
