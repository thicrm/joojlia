import { SITE_MEDIA } from "@/data/site-assets";
import { VideoTheater } from "@/components/video-theater";

export default function VideosPage() {
  return (
    <div className="space-y-10 sm:space-y-12">
      <VideoTheater
        src={SITE_MEDIA.videos.odisseiaDeZia}
        title="A odisséia de Zia"
      />
    </div>
  );
}
