"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/** Inner bar height (below safe-area); header `top` when stripe is open. */
export const MUSIC_STRIPE_INNER_H = "3.5rem";

type MusicStripeContextValue = {
  stripeOpen: boolean;
  setStripeOpen: (v: boolean | ((prev: boolean) => boolean)) => void;
};

const MusicStripeContext = createContext<MusicStripeContextValue | null>(
  null,
);

export function MusicStripeProvider({ children }: { children: ReactNode }) {
  const [stripeOpen, setStripeOpen] = useState(false);
  const value = useMemo(
    () => ({ stripeOpen, setStripeOpen }),
    [stripeOpen],
  );
  return (
    <MusicStripeContext.Provider value={value}>
      {children}
    </MusicStripeContext.Provider>
  );
}

export function useMusicStripe() {
  const ctx = useContext(MusicStripeContext);
  if (!ctx) {
    throw new Error("useMusicStripe must be used within MusicStripeProvider");
  }
  return ctx;
}
