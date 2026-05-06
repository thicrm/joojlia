"use client";

import { useEffect, useRef } from "react";
import { SITE_MEDIA } from "@/data/site-assets";

const ZOOM = 1.26;

/**
 * Muted + playsInline + autoplay is the cross-browser pattern (esp. iOS Safari).
 * Scale + object-cover trims letterboxing; origin/object-position bias **upward** so
 * extra zoom doesn’t eat the top of the frame (center-origin scale crops top & bottom equally).
 */
export function HomeHeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    const tryPlay = () => {
      const p = el.play();
      if (p !== undefined && typeof p.catch === "function") {
        p.catch(() => {});
      }
    };
    tryPlay();
    el.addEventListener("loadeddata", tryPlay);
    return () => el.removeEventListener("loadeddata", tryPlay);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <video
        ref={ref}
        className="pointer-events-none absolute top-1/2 left-1/2 w-full max-w-none object-cover"
        style={{
          minWidth: "100%",
          minHeight: "100%",
          objectPosition: "center 18%",
          transformOrigin: "50% 18%",
          transform: `translate(-50%, -50%) scale(${ZOOM})`,
        }}
        autoPlay
        muted
        playsInline
        loop
        preload="auto"
        disablePictureInPicture
        controls={false}
        src={SITE_MEDIA.videos.odisseiaDeZia}
      />
    </div>
  );
}
