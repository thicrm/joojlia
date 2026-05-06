"use client";

import { useEffect, useState } from "react";

const WHITE_CUT = 247;
const MAX_SIDE = 512;

export type MatteFreeLogoMode = "color" | "invertedLine";

type MatteFreeLogoProps = {
  src: string;
  alt: string;
  className?: string;
  /** Reserve layout while decoding so the header/loader doesn’t jump. */
  reserveClassName: string;
  mode: MatteFreeLogoMode;
  width?: number;
  height?: number;
};

/**
 * Strips near-white mattes: loads via same-origin /api/media-proxy (so the
 * canvas is never tainted), then knocks matte pixels to transparent.
 */
export function MatteFreeLogo({
  src,
  alt,
  className,
  reserveClassName,
  mode,
  width = 160,
  height = 160,
}: MatteFreeLogoProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const ready = dataUrl !== null || failed;

  useEffect(() => {
    let cancelled = false;
    setDataUrl(null);
    setFailed(false);

    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (cancelled) return;
      try {
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        if (!iw || !ih) {
          setFailed(true);
          return;
        }
        const scale = Math.min(1, MAX_SIDE / Math.max(iw, ih));
        const w = Math.max(1, Math.round(iw * scale));
        const h = Math.max(1, Math.round(ih * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          setFailed(true);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const { data } = ctx.getImageData(0, 0, w, h);

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]!;
          const g = data[i + 1]!;
          const b = data[i + 2]!;
          const a = data[i + 3]!;

          if (a < 8) continue;

          if (r >= WHITE_CUT && g >= WHITE_CUT && b >= WHITE_CUT) {
            data[i + 3] = 0;
            continue;
          }

          if (mode === "invertedLine") {
            data[i] = 255 - r;
            data[i + 1] = 255 - g;
            data[i + 2] = 255 - b;
            data[i + 3] = 255;
          }
        }

        ctx.putImageData(new ImageData(data, w, h), 0, 0);
        if (!cancelled) setDataUrl(canvas.toDataURL("image/png"));
      } catch {
        if (!cancelled) setFailed(true);
      }
    };
    img.onerror = () => {
      if (!cancelled) setFailed(true);
    };
    img.src = `/api/media-proxy?url=${encodeURIComponent(src)}`;

    return () => {
      cancelled = true;
    };
  }, [src, mode]);

  if (!ready) {
    return (
      <span
        className={`inline-block shrink-0 bg-transparent ${reserveClassName}`}
        aria-label={alt}
        role="img"
      />
    );
  }

  return (
    <img
      src={dataUrl ?? src}
      alt={alt}
      width={width}
      height={height}
      decoding="async"
      fetchPriority="high"
      className={className}
    />
  );
}
