/** Swap these for real assets once you have URLs from Julia. */
export type GalleryItem = {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
};

const seeds = [
  "julia-a",
  "julia-b",
  "julia-c",
  "julia-d",
  "julia-e",
  "julia-f",
  "julia-g",
  "julia-h",
  "julia-i",
] as const;

export const placeholderPhotos: GalleryItem[] = seeds.map((seed, i) => ({
  id: seed,
  src: `https://picsum.photos/seed/${seed}/900/${i % 3 === 0 ? 1200 : 1100}`,
  alt: `Fotografia — placeholder ${i + 1}`,
  width: 900,
  height: i % 3 === 0 ? 1200 : 1100,
}));
