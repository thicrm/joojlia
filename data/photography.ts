import type { GalleryItem } from "@/data/placeholder-photos";

const base =
  "https://pub-de89dbe7f03d494ba50977abf43dbda9.r2.dev/joojlia%20site";

/** R2 keys → stable ids; initial order is arbitrary until client color-sort runs. */
const files = [
  "_-22.jpg",
  "_-21.jpg",
  "_-20.jpg",
  "_-192.jpg",
  "_-177.jpg",
  "_-176.jpg",
  "_-172.jpg",
  "_-12.jpg",
  "_.-9.jpg",
  "1-26.jpg",
  "1-38.jpg",
  "1-59.jpg",
  "IMG_0019.jpg",
  "IMG_1593.JPG",
  "IMG_1595.JPG",
  "IMG_5820.JPG",
  "IMG_5827.JPG",
  "IMG_8284.jpg",
  "IMG_8358.jpg",
  "IMG_8502.jpg",
  "IMG_9824.jpg",
] as const;

/** Uniform intrinsic box for layout; `object-cover` preserves crop in grid. */
const W = 1200;
const H = 1500;

export const photographyGallery: GalleryItem[] = files.map((file) => ({
  id: file.replace(/[^a-zA-Z0-9]/g, "-"),
  /** Full R2 URL; `<img>` uses this. Color sampling uses `/api/media-proxy` in `sampleImageHsl`. */
  src: `${base}/${file}`,
  alt: `Fotografia — ${file}`,
  width: W,
  height: H,
}));

/** Stable slice for home “Recentes”; avoids a new array identity each server render. */
export const photographyHomePreview = photographyGallery.slice(0, 9);
