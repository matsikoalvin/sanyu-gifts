"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  BASKET_BASES,
  WRAP_FEE,
  getBase,
  getItem,
  type BasketBase,
  type CatalogItem,
  type CuratedBasket,
} from "@/lib/catalog";

const STORAGE_KEY = "sanyu-basket-v1";

export type BasketState = {
  baseId: string | null;
  quantities: Record<string, number>;
  note: string;
  giftWrap: boolean;
};

type DerivedLine = { item: CatalogItem; qty: number };

type BasketContextValue = {
  ready: boolean;
  base: BasketBase | null;
  lines: DerivedLine[];
  quantities: Record<string, number>;
  note: string;
  giftWrap: boolean;
  itemCount: number;
  points: number;
  capacity: number;
  remaining: number;
  itemsSubtotal: number;
  basketPrice: number;
  wrapFee: number;
  basketSubtotal: number;
  isEmpty: boolean;
  chooseBase: (baseId: string) => boolean;
  addItem: (itemId: string) => "ok" | "no-base" | "full" | "max";
  setQuantity: (itemId: string, qty: number) => "ok" | "full" | "max";
  removeItem: (itemId: string) => void;
  setNote: (note: string) => void;
  setGiftWrap: (value: boolean) => void;
  applyCurated: (basket: CuratedBasket) => void;
  clear: () => void;
};

const BasketContext = createContext<BasketContextValue | null>(null);

const EMPTY: BasketState = {
  baseId: null,
  quantities: {},
  note: "",
  giftWrap: false,
};

function parseStored(raw: string | null): BasketState {
  if (!raw) return EMPTY;
  try {
    const parsed = JSON.parse(raw) as Partial<BasketState>;
    const baseId =
      typeof parsed.baseId === "string" &&
      BASKET_BASES.some((base) => base.id === parsed.baseId)
        ? parsed.baseId
        : null;
    const quantities: Record<string, number> = {};
    if (parsed.quantities && typeof parsed.quantities === "object") {
      for (const [id, qty] of Object.entries(parsed.quantities)) {
        if (getItem(id) && typeof qty === "number" && qty > 0) {
          quantities[id] = Math.min(9, Math.floor(qty));
        }
      }
    }
    return {
      baseId,
      quantities,
      note: typeof parsed.note === "string" ? parsed.note.slice(0, 280) : "",
      giftWrap: parsed.giftWrap === true,
    };
  } catch {
    return EMPTY;
  }
}

export function BasketProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<BasketState>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Hydrate from localStorage after mount so server and first client render
    // match. This is the intended external-store sync, not derived state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(parseStored(window.localStorage.getItem(STORAGE_KEY)));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  const base = state.baseId ? (getBase(state.baseId) ?? null) : null;

  const lines = useMemo<DerivedLine[]>(() => {
    return Object.entries(state.quantities)
      .map(([id, qty]) => {
        const item = getItem(id);
        return item ? { item, qty } : null;
      })
      .filter((line): line is DerivedLine => line !== null);
  }, [state.quantities]);

  const points = useMemo(
    () => lines.reduce((sum, line) => sum + line.item.points * line.qty, 0),
    [lines],
  );
  const itemsSubtotal = useMemo(
    () => lines.reduce((sum, line) => sum + line.item.price * line.qty, 0),
    [lines],
  );
  const itemCount = useMemo(
    () => lines.reduce((sum, line) => sum + line.qty, 0),
    [lines],
  );

  const capacity = base?.capacity ?? 0;
  const remaining = Math.max(0, capacity - points);
  const basketPrice = base?.price ?? 0;
  const wrapFee = state.giftWrap ? WRAP_FEE : 0;
  const basketSubtotal = basketPrice + itemsSubtotal + wrapFee;
  const isEmpty = !base || lines.length === 0;

  const chooseBase = useCallback(
    (baseId: string) => {
      const nextBase = getBase(baseId);
      if (!nextBase) return false;
      let fits = true;
      setState((current) => {
        const currentPoints = Object.entries(current.quantities).reduce(
          (sum, [id, qty]) => sum + (getItem(id)?.points ?? 0) * qty,
          0,
        );
        if (currentPoints > nextBase.capacity) {
          fits = false;
          return current;
        }
        return { ...current, baseId };
      });
      return fits;
    },
    [],
  );

  const addItem = useCallback((itemId: string): "ok" | "no-base" | "full" | "max" => {
    const item = getItem(itemId);
    if (!item) return "max";
    let result: "ok" | "no-base" | "full" | "max" = "ok";
    setState((current) => {
      if (!current.baseId) {
        result = "no-base";
        return current;
      }
      const currentBase = getBase(current.baseId);
      if (!currentBase) {
        result = "no-base";
        return current;
      }
      const qty = current.quantities[itemId] ?? 0;
      if (qty >= 9) {
        result = "max";
        return current;
      }
      const currentPoints = Object.entries(current.quantities).reduce(
        (sum, [id, count]) => sum + (getItem(id)?.points ?? 0) * count,
        0,
      );
      if (currentPoints + item.points > currentBase.capacity) {
        result = "full";
        return current;
      }
      return {
        ...current,
        quantities: { ...current.quantities, [itemId]: qty + 1 },
      };
    });
    return result;
  }, []);

  const setQuantity = useCallback(
    (itemId: string, qty: number): "ok" | "full" | "max" => {
      const item = getItem(itemId);
      if (!item) return "max";
      const nextQty = Math.max(0, Math.min(9, Math.floor(qty)));
      let result: "ok" | "full" | "max" = "ok";
      setState((current) => {
        const currentBase = current.baseId ? getBase(current.baseId) : null;
        if (nextQty === 0) {
          const quantities = { ...current.quantities };
          delete quantities[itemId];
          return { ...current, quantities };
        }
        if (nextQty >= 9) {
          result = "max";
          return current;
        }
        if (currentBase) {
          const currentPoints = Object.entries(current.quantities).reduce(
            (sum, [id, count]) => sum + (getItem(id)?.points ?? 0) * count,
            0,
          );
          const delta = (nextQty - (current.quantities[itemId] ?? 0)) * item.points;
          if (currentPoints + delta > currentBase.capacity) {
            result = "full";
            return current;
          }
        }
        return {
          ...current,
          quantities: { ...current.quantities, [itemId]: nextQty },
        };
      });
      return result;
    },
    [],
  );

  const removeItem = useCallback((itemId: string) => {
    setState((current) => {
      const quantities = { ...current.quantities };
      delete quantities[itemId];
      return { ...current, quantities };
    });
  }, []);

  const setNote = useCallback((note: string) => {
    setState((current) => ({ ...current, note: note.slice(0, 280) }));
  }, []);

  const setGiftWrap = useCallback((giftWrap: boolean) => {
    setState((current) => ({ ...current, giftWrap }));
  }, []);

  const applyCurated = useCallback((basket: CuratedBasket) => {
    const quantities: Record<string, number> = {};
    for (const id of basket.itemIds) {
      quantities[id] = (quantities[id] ?? 0) + 1;
    }
    setState((current) => ({
      ...current,
      baseId: basket.baseId,
      quantities,
      note: current.note,
    }));
  }, []);

  const clear = useCallback(() => {
    setState({ ...EMPTY });
  }, []);

  const value = useMemo<BasketContextValue>(
    () => ({
      ready,
      base,
      lines,
      quantities: state.quantities,
      note: state.note,
      giftWrap: state.giftWrap,
      itemCount,
      points,
      capacity,
      remaining,
      itemsSubtotal,
      basketPrice,
      wrapFee,
      basketSubtotal,
      isEmpty,
      chooseBase,
      addItem,
      setQuantity,
      removeItem,
      setNote,
      setGiftWrap,
      applyCurated,
      clear,
    }),
    [
      ready,
      base,
      lines,
      state.quantities,
      state.note,
      state.giftWrap,
      itemCount,
      points,
      capacity,
      remaining,
      itemsSubtotal,
      basketPrice,
      wrapFee,
      basketSubtotal,
      isEmpty,
      chooseBase,
      addItem,
      setQuantity,
      removeItem,
      setNote,
      setGiftWrap,
      applyCurated,
      clear,
    ],
  );

  return <BasketContext.Provider value={value}>{children}</BasketContext.Provider>;
}

export function useBasket(): BasketContextValue {
  const context = useContext(BasketContext);
  if (!context) {
    throw new Error("useBasket must be used inside BasketProvider");
  }
  return context;
}
