import Link from "next/link";
import { HomeHeroVideo } from "@/components/home-hero-video";
import { PhotoGrid } from "@/components/photo-grid";
import { photographyHomePreview } from "@/data/photography";

export default function HomePage() {
  const preview = photographyHomePreview;

  return (
    <div className="pb-12 sm:pb-20">
      <section
        className="home-hero-bleed relative left-1/2 z-0 w-screen -translate-x-1/2 -mt-[5.75rem]"
        aria-label="Vídeo em destaque"
      >
        <div className="relative h-[clamp(18rem,52vh,40rem)] overflow-hidden sm:h-[clamp(22rem,56vh,44rem)]">
          <HomeHeroVideo />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/25"
            aria-hidden
          />
          <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-end px-5 pb-10 sm:px-8 sm:pb-12">
            <h1 className="max-w-4xl font-[family-name:var(--font-display)] text-[clamp(1.85rem,5.5vw,3.75rem)] font-light leading-[1.08] tracking-tight text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.55)]">
              Fotografia, imagem em movimento,
              <span className="block text-white/85">e estudos visuais.</span>
            </h1>
          </div>
        </div>
      </section>

      <section aria-label="Destaques" className="mt-12 space-y-5 sm:mt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-white/40 sm:text-xs">
            Recentes
          </p>
          <Link
            href="/photography"
            className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/50 transition-colors hover:text-white sm:text-xs"
          >
            Fotografia →
          </Link>
        </div>
        <PhotoGrid photos={preview} linkAllTo="/photography" homePreview />
        <p className="text-center">
          <Link
            href="/videos"
            className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/45 transition-colors hover:text-white sm:text-xs"
          >
            Vídeo →
          </Link>
        </p>
      </section>
    </div>
  );
}
