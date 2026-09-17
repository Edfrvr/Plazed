import { Bike, Clock } from "lucide-react";
import { formatMoney } from "@/lib/money";
import type { Business } from "@/data/types";

type Props = {
  business: Business;
  /** Tighter spacing for narrow rail cards. */
  compact?: boolean;
};

export function DeliveryMeta({ business, compact = false }: Props) {
  const { deliveryFee, deliveryTime } = business;
  return (
    <p
      className={`flex items-center whitespace-nowrap text-white/95 ${
        compact ? "gap-2 text-[13px]" : "gap-3 text-sm"
      }`}
    >
      <span className="flex items-center gap-1">
        <Bike aria-hidden className="size-4 text-cream" />
        <span className="sr-only">Delivery fee</span>
        {formatMoney(deliveryFee)}
      </span>
      <span className="flex items-center gap-1">
        <Clock aria-hidden className="size-4 text-cream" />
        <span className="sr-only">Delivery time</span>
        {deliveryTime.min}-{deliveryTime.max} mins
      </span>
    </p>
  );
}
