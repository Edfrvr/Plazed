// The open order lives in the browser until sign-in and a database exist (after
// build step 6). It is an external store rather than React state so pages stay
// statically rendered, hydration matches, and two open tabs agree.
import { addToOrder, parseOrder, setQuantity, type Order } from "./cart";

/**
 * The key carries a version because a saved order holds a business id, and those
 * ids changed when the catalogue moved into Postgres (P12): the hand-written
 * `b01` became a UUIDv7. An order saved before that points at a business that no
 * longer exists, which would have offered to "start a new order with" a business
 * nothing can name. Changing the key drops those orders instead, which is the
 * right outcome for a handful of pre-launch baskets.
 *
 * Bump it again whenever the saved shape stops meaning what it used to.
 */
const STORAGE_KEY = "plazed.order.v2";

let snapshot: Order | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function readStorage(): Order | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? parseOrder(JSON.parse(saved)) : null;
  } catch {
    // Private mode, a blocked store or corrupt data all mean "no order".
    return null;
  }
}

function writeStorage(order: Order | null) {
  try {
    if (order) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Not being able to save is not worth interrupting an order for.
  }
}

function emit() {
  for (const listener of listeners) listener();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  // Another tab changing the order fires this; reload the snapshot from it.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    snapshot = readStorage();
    emit();
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Cached, because React compares snapshots by identity on every render. */
export function getSnapshot(): Order | null {
  if (!loaded) {
    snapshot = readStorage();
    loaded = true;
  }
  return snapshot;
}

/** On the server, and on the first client render, there is no order yet. */
export function getServerSnapshot(): Order | null {
  return null;
}

function commit(order: Order | null) {
  snapshot = order;
  loaded = true;
  writeStorage(order);
  emit();
}

export function addDish(businessId: string, dishId: string, quantity: number) {
  commit(addToOrder(getSnapshot(), businessId, dishId, quantity));
}

export function changeQuantity(dishId: string, quantity: number) {
  const current = getSnapshot();
  commit(current ? setQuantity(current, dishId, quantity) : null);
}

export function clearOrder() {
  commit(null);
}
