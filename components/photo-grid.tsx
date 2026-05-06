"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ImageLightbox } from "@/components/image-lightbox";
import { MosaicTileImage } from "@/components/mosaic-tile-image";
import type { GalleryItem } from "@/data/placeholder-photos";
import { gradeGalleryItems } from "@/lib/sort-by-color-grading";

const cubicOut = [0.22, 1, 0.36, 1] as const;

const item = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.04 * i,
      duration: 0.45,
      ease: cubicOut,
    },
  }),
};

type PhotoGridProps = {
  photos: GalleryItem[];
  reorderLayout?: boolean;
  /** Shown under the lightbox image (e.g. home → /photography). */
  linkAllTo?: string;
  /**
   * Home “Recentes”: eager images + `fetchPriority` (no async color sort / reorder).
   */
  homePreview?: boolean;
};

/**
 * Masonic columns: natural image height per file. Click opens lightbox at full size.
 */
export function PhotoGrid({
  photos,
  reorderLayout = false,
  linkAllTo,
  homePreview = false,
}: PhotoGridProps) {
  const [active, setActive] = useState<GalleryItem | null>(null);

  return (
    <>
      <motion.div
        className="columns-2 [column-fill:balance] [column-gap:0.75rem] sm:columns-3 sm:[column-gap:1rem]"
        initial="hidden"
        animate="show"
      >
        {photos.map((photo, i) => (
          <motion.div
            key={photo.id}
            layout={reorderLayout}
            custom={i}
            variants={item}
            transition={{ layout: { duration: 0.45, ease: cubicOut } }}
            className="mb-3 break-inside-avoid sm:mb-4"
          >
            <button
              type="button"
              onClick={() => setActive(photo)}
              className="group block w-full cursor-zoom-in text-left outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <MosaicTileImage
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading={
                  homePreview || photos.length <= 12
                    ? "eager"
                    : i < 9
                      ? "eager"
                      : "lazy"
                }
                fetchPriority={
                  homePreview && i < 6
                    ? "high"
                    : !homePreview && i < 3
                      ? "high"
                      : undefined
                }
                decoding={homePreview ? "sync" : "async"}
              />
            </button>
          </motion.div>
        ))}
      </motion.div>
      <ImageLightbox
        item={active}
        onClose={() => setActive(null)}
        footerLink={linkAllTo}
      />
    </>
  );
}

type ColorGradedPhotoGridProps = {
  photos: GalleryItem[];
  linkAllTo?: string;
};

export function ColorGradedPhotoGrid({
  photos,
  linkAllTo,
}: ColorGradedPhotoGridProps) {
  const [graded, setGraded] = useState<GalleryItem[]>(photos);
  const [hasGraded, setHasGraded] = useState(false);

  useEffect(() => {
    setGraded(photos);
    setHasGraded(false);
    let cancelled = false;

    gradeGalleryItems(photos).then((items) => {
      if (cancelled) return;
      setGraded(
        items.map(({ id, src, alt, width, height }) => ({
          id,
          src,
          alt,
          width,
          height,
        })),
      );
      setHasGraded(true);
    });

    return () => {
      cancelled = true;
    };
  }, [photos]);

  return (
    <PhotoGrid
      photos={graded}
      reorderLayout={hasGraded && photos.length > 9}
      linkAllTo={linkAllTo}
    />
  );
}
