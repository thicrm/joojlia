"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const cubicOut = [0.22, 1, 0.36, 1] as const;

/** Tailwind `lg` — extra zoom only here; hides file letterboxing on wide viewports. */
const DESKTOP_MEDIA = "(min-width: 1024px)";
/** Phones / tablets: keep light crop (unchanged feel from prior 1.12). */
const THEATER_ZOOM_COMPACT = 1.12;
/** Desktop fullscreen: stronger crop for “infinite” edge, no visible black bars. */
const THEATER_ZOOM_DESKTOP = 1.36;

type VideoTheaterProps = {
  src: string;
  title: string;
};

export function VideoTheater({ src, title }: VideoTheaterProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [theaterZoom, setTheaterZoom] = useState(THEATER_ZOOM_COMPACT);
  const inlineRef = useRef<HTMLVideoElement>(null);
  const theaterRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    const mq = window.matchMedia(DESKTOP_MEDIA);
    const sync = () =>
      setTheaterZoom(mq.matches ? THEATER_ZOOM_DESKTOP : THEATER_ZOOM_COMPACT);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    if (open) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const a = inlineRef.current;
      const b = theaterRef.current;
      try {
        if (a && b) {
          a.currentTime = b.currentTime;
          b.pause();
        }
      } catch {
        /* ignore */
      }
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const syncIntoTheater = () => {
    const a = inlineRef.current;
    const b = theaterRef.current;
    if (!a || !b) return;
    try {
      b.currentTime = a.currentTime;
      if (!a.paused) {
        void b.play();
      }
    } catch {
      /* ignore */
    }
  };

  const syncBackInline = () => {
    const a = inlineRef.current;
    const b = theaterRef.current;
    if (!a || !b) return;
    try {
      a.currentTime = b.currentTime;
      b.pause();
    } catch {
      /* ignore */
    }
  };

  return (
    <>
      <figure className="overflow-hidden border border-white/[0.08] bg-black">
        <video
          ref={inlineRef}
          className="aspect-video w-full object-contain"
          controls
          playsInline
          preload="metadata"
          src={src}
        >
          Seu navegador não suporta vídeo incorporado.
        </video>
        <figcaption className="flex flex-col gap-3 border-t border-white/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[11px] uppercase tracking-[0.2em] text-white/40 sm:text-xs">
            {title}
          </span>
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              requestAnimationFrame(syncIntoTheater);
            }}
            className="w-fit text-[11px] font-medium uppercase tracking-[0.2em] text-white/55 transition-colors hover:text-white sm:text-xs"
          >
            Tela cheia
          </button>
        </figcaption>
      </figure>

      {mounted
        ? createPortal(
            <AnimatePresence>
              {open && (
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label={`${title} — ampliado`}
                  className="fixed inset-0 z-[200] overflow-hidden p-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: cubicOut }}
                  onClick={() => {
                    syncBackInline();
                    setOpen(false);
                  }}
                >
                  <motion.div
                    aria-hidden
                    className="absolute inset-0 bg-black/55 backdrop-blur-2xl"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      syncBackInline();
                      setOpen(false);
                    }}
                    className="absolute top-5 right-5 z-[210] flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-lg text-white transition hover:bg-white/10"
                    aria-label="Fechar"
                  >
                    ×
                  </button>

                  <motion.div
                    className="absolute inset-0 z-10 overflow-hidden bg-black"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28, ease: cubicOut }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <video
                      ref={theaterRef}
                      className="pointer-events-auto absolute top-1/2 left-1/2 block max-w-none object-cover"
                      style={{
                        width: "100%",
                        height: "100%",
                        minWidth: "100%",
                        minHeight: "100%",
                        transform: `translate(-50%, -50%) scale(${theaterZoom})`,
                      }}
                      controls
                      playsInline
                      autoPlay
                      preload="metadata"
                      src={src}
                    >
                      Seu navegador não suporta vídeo incorporado.
                    </video>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
