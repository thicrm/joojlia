"use client";

import { useCallback, useRef, useState } from "react";

const easeOutSmooth = "cubic-bezier(0.16, 1, 0.32, 1)";
const zoomDurationMs = 800;
const opacityDurationMs = 650;

type MosaicTileImageProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** First rows: eager + dimensions fixes Chrome lazy-load in CSS columns. */
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
  decoding?: "async" | "auto" | "sync";
};

/**
 * Mosaic tile: responsive tilt + smooth zoom on hover (clipped by overflow).
 */
export function MosaicTileImage({
  src,
  alt,
  width,
  height,
  loading = "lazy",
  fetchPriority,
  decoding = "async",
}: MosaicTileImageProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [hovered, setHovered] = useState(false);

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = wrap.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const mx = (e.clientX - r.left) / r.width - 0.5;
    const my = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ rx: my * -7, ry: mx * 7 });
  }, []);

  const onLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 });
    setHovered(false);
  }, []);

  const zoom = hovered ? 1.07 : 1;

  return (
    <div
      ref={wrap}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={onLeave}
      className="overflow-hidden bg-white/[0.04] [perspective:900px]"
    >
      <div
        className="origin-center"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: "preserve-3d",
          transition: `transform 0.14s ${easeOutSmooth}`,
        }}
      >
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          decoding={decoding}
          {...(fetchPriority ? { fetchPriority } : {})}
          draggable={false}
          sizes="(max-width: 639px) 50vw, 33vw"
          className="block h-auto min-h-px w-full max-w-full origin-center align-top will-change-transform"
          style={{
            transform: `scale(${zoom})`,
            transition: `transform ${zoomDurationMs}ms ${easeOutSmooth}, opacity ${opacityDurationMs}ms ${easeOutSmooth}`,
            opacity: hovered ? 0.98 : 1,
          }}
        />
      </div>
    </div>
  );
}
