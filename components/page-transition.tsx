"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const cubicOut = [0.22, 1, 0.36, 1] as const;

/**
 * Avoid `initial={{ opacity: 0 }}` on the first paint — it commonly leaves the
 * tree invisible after hydration with Framer Motion + App Router. Only animate
 * in when the pathname actually changes (client navigation).
 */
export function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  const isRouteChange = previousPathname.current !== pathname;
  const initial = isRouteChange ? { opacity: 0, y: 10 } : false;

  useEffect(() => {
    previousPathname.current = pathname;
  }, [pathname]);

  return (
    <motion.div
      key={pathname}
      initial={initial}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: cubicOut }}
    >
      {children}
    </motion.div>
  );
}
