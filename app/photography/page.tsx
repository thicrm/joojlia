import { ColorGradedPhotoGrid } from "@/components/photo-grid";
import { photographyGallery } from "@/data/photography";

export default function PhotographyPage() {
  return (
    <div>
      <ColorGradedPhotoGrid photos={photographyGallery} />
    </div>
  );
}
