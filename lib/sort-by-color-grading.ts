import type { GalleryItem } from "@/data/placeholder-photos";
import type { Hsl } from "@/lib/rgb-to-hsl";
import { sampleImageHsl } from "@/lib/sample-image-hsl";

export type GradedPhoto = GalleryItem & { hsl: Hsl | null };

/** Builds a smooth “grade” across the grid: spectrum by hue, neutrals by lightness, tie-break saturation. */
export function sortByColorGrading(items: GradedPhoto[]): GradedPhoto[] {
  const satFloor = 0.06;

  return [...items].sort((a, b) => {
    const ah = a.hsl;
    const bh = b.hsl;

    if (!ah && !bh) return 0;
    if (!ah) return 1;
    if (!bh) return -1;

    const aNeutral = ah.s < satFloor;
    const bNeutral = bh.s < satFloor;

    if (aNeutral !== bNeutral) return aNeutral ? 1 : -1;

    if (aNeutral && bNeutral) {
      return ah.l - bh.l || a.id.localeCompare(b.id);
    }

    return (
      ah.h - bh.h ||
      ah.l - bh.l ||
      bh.s - ah.s ||
      a.id.localeCompare(b.id)
    );
  });
}

export async function gradeGalleryItems(
  photos: GalleryItem[],
): Promise<GradedPhoto[]> {
  const enriched: GradedPhoto[] = await Promise.all(
    photos.map(async (p) => ({
      ...p,
      hsl: await sampleImageHsl(p.src),
    })),
  );
  return sortByColorGrading(enriched);
}
