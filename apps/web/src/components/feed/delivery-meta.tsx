import { Bike, Clock } from "lucide-react";
import { formatMoney } from "@/lib/money";
import type { Business } from "@/data/types";

type Props = {
  business: Business;
  /** Tighter spacing for narrow rail cards. */
  compact?: boolean;
  /** "photo" sits over a darkened photo, "surface" on a white row. */
  tone?: "photo" | "surface";
};

const TONES = {
  photo: { text: "text-white/95", icon: "text-cream" },
  surface: { text: "text-muted", icon: "text-brand" },
} as const;

export function DeliveryMeta({ business, compact = false, tone = "photo" }: Props) {
  const { deliveryFee, deliveryTime } = business;
  const { text, icon } = TONES[tone];
  return (
    <p
      className={`flex items-center whitespace-nowrap ${text} ${
        compact ? "gap-2 text-[13px]" : "gap-3 text-sm"
      }`}
    >
      <span className="flex items-center gap-1">
        <Bike aria-hidden className={`size-4 ${icon}`} />
        <span className="sr-only">Delivery fee</span>
        {formatMoney(deliveryFee)}
      </span>
      <span className="flex items-center gap-1">
        <Clock aria-hidden className={`size-4 ${icon}`} />
        <span className="sr-only">Delivery time</span>
        {deliveryTime.min}-{deliveryTime.max} mins
      </span>
    </p>
  );
}
