"use client";

import { useSyncExternalStore } from "react";
import {
  addDish,
  changeQuantity,
  clearOrder,
  getServerSnapshot,
  getSnapshot,
  subscribe,
} from "@/lib/order-store";
import type { Order } from "@/lib/cart";

/**
 * The open order. Returns null on the server and on the first client render,
 * then the saved order once React has hydrated, so the markup never mismatches.
 */
export function useOrder(): Order | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export { addDish, changeQuantity, clearOrder };
