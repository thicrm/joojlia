"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMusicStripe } from "@/components/music-stripe-context";
import {
  PLAYLIST_TRACKS,
  SITE_MEDIA,
  type PlaylistTrack,
} from "@/data/site-assets";
import { extractMp3CoverObjectUrl } from "@/lib/extract-mp3-cover-art";

const cubicOut = [0.22, 1, 0.36, 1] as const;

function formatTime(s: number) {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

function IconSkipBack({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <rect x="5" y="4" width="3" height="16" rx="0.5" />
      <path d="M11 5.82v12.36L20.16 12 11 5.82z" />
    </svg>
  );
}

function IconPlay({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M8 5v14l11-7L8 5z" />
    </svg>
  );
}

function IconPause({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
    </svg>
  );
}

function IconSkipForward({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M4 5.82L13.16 12 4 18.18V5.82z" />
      <rect x="17" y="4" width="3" height="16" rx="0.5" />
    </svg>
  );
}

export function MusicPlayerDock() {
  const { stripeOpen, setStripeOpen } = useMusicStripe();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  /** Object URL from MP3 APIC; revoked when track changes or unmount. */
  const [coverFromFile, setCoverFromFile] = useState<string | null>(null);
  const coverBlobUrlRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playAfterLoadRef = useRef(false);
  const tracks: PlaylistTrack[] = PLAYLIST_TRACKS;

  const current = tracks[index] ?? null;
  const coverSrc =
    coverFromFile ?? current?.coverSrc ?? SITE_MEDIA.player.vinylDisc;

  useEffect(() => {
    const src = current?.src;
    let cancelled = false;

    const revokeOwned = () => {
      const u = coverBlobUrlRef.current;
      if (u) {
        URL.revokeObjectURL(u);
        coverBlobUrlRef.current = null;
      }
    };

    revokeOwned();

    if (!src) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear art when track has no src
      setCoverFromFile(null);
      return () => {
        cancelled = true;
        revokeOwned();
      };
    }

    /* Show placeholder until ID3 picture is ready. */
    setCoverFromFile(null);

    void extractMp3CoverObjectUrl(src).then((objectUrl) => {
      if (cancelled) {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        return;
      }
      coverBlobUrlRef.current = objectUrl;
      setCoverFromFile(objectUrl);
    });

    return () => {
      cancelled = true;
      revokeOwned();
    };
  }, [current?.src]);

  useEffect(() => {
    document.body.dataset.musicStripeOpen = stripeOpen ? "true" : "false";
    return () => {
      delete document.body.dataset.musicStripeOpen;
    };
  }, [stripeOpen]);

  useEffect(() => {
    if (tracks.length === 0) return;
    const el = audioRef.current;
    if (!el || !current?.src) return;
    const shouldPlay = playAfterLoadRef.current;
    playAfterLoadRef.current = false;
    el.load();
    if (shouldPlay) {
      void el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }, [index, current?.src, tracks.length]);

  const playPause = useCallback(async () => {
    const el = audioRef.current;
    if (!el?.src) return;
    try {
      if (el.paused) {
        await el.play();
        setPlaying(true);
      } else {
        el.pause();
        setPlaying(false);
      }
    } catch {
      setPlaying(false);
    }
  }, []);

  const selectTrack = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(tracks.length - 1, i));
      playAfterLoadRef.current = true;
      setIndex(next);
      setProgress(0);
    },
    [tracks.length],
  );

  const stepTrack = useCallback(
    (delta: number, autoPlay: boolean) => {
      const next = index + delta;
      if (next < 0 || next >= tracks.length) return;
      playAfterLoadRef.current = autoPlay;
      setIndex(next);
      setProgress(0);
    },
    [index, tracks.length],
  );

  const onEnded = useCallback(() => {
    if (index < tracks.length - 1) {
      playAfterLoadRef.current = true;
      setIndex((i) => i + 1);
      setProgress(0);
    } else {
      setPlaying(false);
    }
  }, [index, tracks.length]);

  if (tracks.length === 0) {
    return null;
  }

  /**
   * Default `top` keeps prior mobile/tablet tuning. `xl:` centers the disc vertically with
   * the header mark (`py-4` + `sm:h-[6.375rem]` logo vs `sm:h-16` vinyl)—same scale, no size change.
   */
  const vinylTopClass = stripeOpen
    ? "top-[calc(env(safe-area-inset-top,0px)+10.85rem)] xl:top-[calc(env(safe-area-inset-top,0px)+5.6875rem)]"
    : "top-[calc(env(safe-area-inset-top,0px)+7.35rem)] xl:top-[calc(env(safe-area-inset-top,0px)+2.1875rem)]";

  const iconBtn =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/15 disabled:pointer-events-none disabled:opacity-30";
  const iconPlayPause =
    "flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15";

  return (
    <>
      <audio
        ref={audioRef}
        className="hidden"
        src={current?.src}
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime || 0)}
        onEnded={onEnded}
      />

      <AnimatePresence>
        {stripeOpen && (
          <motion.div
            role="region"
            aria-label="Player de música"
            className="fixed inset-x-0 top-0 z-[60] border-b border-white/[0.12] bg-transparent pt-[env(safe-area-inset-top,0px)] backdrop-blur-md"
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.32, ease: cubicOut }}
          >
            <div className="mx-auto flex min-h-[3.5rem] w-full max-w-6xl flex-col">
              <div className="flex h-14 min-h-0 items-center gap-2 px-4 sm:gap-3 sm:px-8">
                <img
                  src={coverSrc}
                  alt=""
                  width={80}
                  height={80}
                  draggable={false}
                  className="h-9 w-9 shrink-0 rounded object-cover shadow-[0_6px_18px_rgba(0,0,0,0.4)] sm:h-10 sm:w-10"
                />
                <p className="min-w-0 max-w-[30%] shrink truncate text-[13px] font-medium text-white/95 sm:max-w-[13rem] md:max-w-[18rem]">
                  {current?.title}
                </p>
                <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
                  <span className="w-8 shrink-0 text-center text-[10px] tabular-nums text-white/50 sm:w-9">
                    {formatTime(progress)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={duration || 0}
                    step={0.1}
                    value={progress}
                    aria-label="Posição na faixa"
                    onChange={(e) => {
                      const el = audioRef.current;
                      const v = Number(e.target.value);
                      if (el) {
                        el.currentTime = v;
                        setProgress(v);
                      }
                    }}
                    className="h-1 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-white/20 accent-white [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                  />
                  <span className="w-8 shrink-0 text-center text-[10px] tabular-nums text-white/50 sm:w-9">
                    {formatTime(duration)}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                  <button
                    type="button"
                    onClick={() => stepTrack(-1, playing)}
                    disabled={index <= 0}
                    className={iconBtn}
                    aria-label="Faixa anterior"
                  >
                    <IconSkipBack className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void playPause()}
                    className={iconPlayPause}
                    aria-label={playing ? "Pausar" : "Reproduzir"}
                  >
                    {playing ? (
                      <IconPause className="h-6 w-6 sm:h-7 sm:w-7" />
                    ) : (
                      <IconPlay className="h-6 w-6 translate-x-0.5 sm:h-7 sm:w-7" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => stepTrack(1, playing)}
                    disabled={index >= tracks.length - 1}
                    className={iconBtn}
                    aria-label="Próxima faixa"
                  >
                    <IconSkipForward className="h-5 w-5 sm:h-6 sm:w-6" />
                  </button>
                </div>
              </div>

              {tracks.length > 1 ? (
                <details className="border-t border-white/[0.08] px-4 pb-2 sm:px-8">
                  <summary className="cursor-pointer select-none py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-white/40 hover:text-white/60">
                    Faixas
                  </summary>
                  <ul className="max-h-24 space-y-0.5 overflow-y-auto text-left sm:max-h-28">
                    {tracks.map((t, i) => (
                      <li key={t.id}>
                        <button
                          type="button"
                          onClick={() => selectTrack(i)}
                          className={`w-full rounded px-2 py-1 text-left text-xs transition sm:text-[13px] ${
                            i === index
                              ? "bg-white/[0.1] text-white"
                              : "text-white/50 hover:bg-white/[0.06] hover:text-white/85"
                          }`}
                        >
                          {t.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        className={`music-player-vinyl-btn fixed right-4 z-[65] cursor-pointer border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-white/35 focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:right-8 ${vinylTopClass}`}
        aria-label={
          stripeOpen ? "Fechar faixa do player" : "Abrir player de música"
        }
        aria-expanded={stripeOpen}
        onClick={() => setStripeOpen((o) => !o)}
      >
        <img
          src={SITE_MEDIA.player.vinylDisc}
          alt=""
          width={112}
          height={112}
          draggable={false}
          className={`vinyl-disc-img block h-14 w-14 rounded-full object-cover [filter:drop-shadow(0_3px_8px_rgba(0,0,0,0.85))_drop-shadow(0_6px_18px_rgba(0,0,0,0.5))] sm:h-16 sm:w-16 ${
            playing ? "vinyl-disc-playing" : ""
          }`}
        />
      </button>
    </>
  );
}
