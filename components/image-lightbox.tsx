"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect } from "react";
import type { GalleryItem } from "@/data/placeholder-photos";

const cubicOut = [0.22, 1, 0.36, 1] as const;

type ImageLightboxProps = {
  item: GalleryItem | null;
  onClose: () => void;
  /** Optional link shown under the image (e.g. home → full gallery). */
  footerLink?: string;
  footerLabel?: string;
};

export function ImageLightbox({
  item,
  onClose,
  footerLink,
  footerLabel = "Ver todas as fotografias →",
}: ImageLightboxProps) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    if (item) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [item]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={item.alt}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: cubicOut }}
          onClick={onClose}
        >
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-black/55 backdrop-blur-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 z-[210] flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-lg text-white transition hover:bg-white/10"
            aria-label="Fechar"
          >
            ×
          </button>

          <motion.div
            className="relative z-10 flex max-h-[92vh] max-w-[min(96vw,1800px)] flex-col items-center"
            initial={{ scale: 0.97, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.97, opacity: 0 }}
            transition={{ duration: 0.28, ease: cubicOut }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              className="max-h-[85vh] w-auto max-w-full object-contain shadow-2xl"
              decoding="async"
            />
            {footerLink ? (
              <Link
                href={footerLink}
                className="mt-6 text-[11px] font-medium uppercase tracking-[0.2em] text-white/50 transition-colors hover:text-white sm:text-xs"
                onClick={onClose}
              >
                {footerLabel}
              </Link>
            ) : null}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
