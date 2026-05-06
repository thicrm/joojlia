"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE_MEDIA } from "@/data/site-assets";
import { MatteFreeLogo } from "@/components/matte-free-logo";

const MIN_MS = 1600;
const HARD_CAP_MS = 9000;
/** Logo width tracks this so it reads level with the bar. */
const STRIP_PX = 280;
const stripWidth = `min(92vw, ${STRIP_PX}px)`;

function IntroOverlay({ routeKey }: { routeKey: string }) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setVisible(true);
    setProgress(0);

    let cancelled = false;
    let raf = 0;
    const t0 = performance.now();
    /** First full page load may still be loading; client navigations are already `complete`. */
    let loaded = document.readyState === "complete";

    const onLoad = () => {
      loaded = true;
    };
    if (!loaded) {
      window.addEventListener("load", onLoad, { passive: true });
    }

    const finish = () => {
      window.removeEventListener("load", onLoad);
      setProgress(100);
      window.setTimeout(() => {
        if (!cancelled) setVisible(false);
      }, 100);
    };

    const tick = () => {
      if (cancelled) return;
      if (document.readyState === "complete") loaded = true;

      const elapsed = performance.now() - t0;
      const timeRatio = Math.min(1, elapsed / MIN_MS);

      if (elapsed >= HARD_CAP_MS) {
        finish();
        return;
      }

      if (!loaded) {
        const ease = 1 - Math.cos((timeRatio * Math.PI) / 2);
        setProgress((prev) => Math.max(prev, Math.min(90, ease * 90)));
      } else {
        setProgress((prev) => Math.max(prev, 90 + timeRatio * 10));
      }

      if (loaded && elapsed >= MIN_MS) {
        finish();
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("load", onLoad);
    };
  }, [routeKey]);

  return (
    <AnimatePresence mode="wait">
      {visible && (
        <motion.div
          key={routeKey}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="flex flex-col items-center"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <span
              className="loader-logo-glow flex justify-center bg-transparent"
              style={{ width: stripWidth }}
            >
              <MatteFreeLogo
                src={SITE_MEDIA.logos.blackCool}
                alt=""
                mode="invertedLine"
                width={320}
                height={320}
                reserveClassName="h-auto min-h-[5rem] w-full min-w-0"
                className="h-auto w-full min-w-0 max-w-full bg-transparent object-contain object-center"
              />
            </span>
            <span className="sr-only">Carregando</span>
          </motion.div>

          <div
            className="mt-10 overflow-hidden bg-white/15"
            style={{ width: stripWidth, height: 2 }}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <motion.div
              className="h-full bg-white"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.12, ease: "linear" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function IntroLoader() {
  const pathname = usePathname();
  return <IntroOverlay routeKey={pathname} />;
}
