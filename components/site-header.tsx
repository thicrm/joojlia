"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MatteFreeLogo } from "@/components/matte-free-logo";
import {
  MUSIC_STRIPE_INNER_H,
  useMusicStripe,
} from "@/components/music-stripe-context";
import { SITE_MEDIA } from "@/data/site-assets";

const SCROLL_GLOW_THRESHOLD_PX = 28;

const links = [
  { href: "/", label: "Início" },
  { href: "/photography", label: "Fotografia" },
  { href: "/videos", label: "Vídeo" },
  { href: "/about", label: "Sobre" },
] as const;

/** Dark separation glow — logo always; nav strengthens slightly on scroll. */
const logoGlowClass =
  "[filter:drop-shadow(0_1px_8px_rgba(0,0,0,0.9))_drop-shadow(0_2px_22px_rgba(0,0,0,0.65))]";

const navGlowScrolledClass =
  "[filter:drop-shadow(0_1px_10px_rgba(0,0,0,0.92))_drop-shadow(0_2px_26px_rgba(0,0,0,0.72))] transition-[filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]";

/** Nav right inset matches `main.max-w-6xl` + `sm:px-8` on viewports ≥72rem. */
const navAlignClass =
  "pe-[max(1.25rem,env(safe-area-inset-right,0px))] sm:pe-[max(2rem,env(safe-area-inset-right,0px))] min-[72rem]:pe-[max(env(safe-area-inset-right,0px),calc((100vw-72rem)/2+2rem))]";

export function SiteHeader() {
  const pathname = usePathname();
  const { stripeOpen } = useMusicStripe();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_GLOW_THRESHOLD_PX);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      className="fixed right-0 left-0 z-50 overflow-visible bg-transparent"
      style={{
        top: stripeOpen
          ? `calc(env(safe-area-inset-top, 0px) + ${MUSIC_STRIPE_INNER_H})`
          : "0px",
      }}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex w-full items-start justify-between gap-4 py-4 sm:items-center sm:gap-6">
        <div className="shrink-0 ps-[max(1.25rem,env(safe-area-inset-left,0px))] sm:ps-[max(2rem,env(safe-area-inset-left,0px))] lg:ps-3 xl:ps-2 xl:ms-[150px] 2xl:ps-[env(safe-area-inset-left,0px)]">
          <Link
            href="/"
            className="group flex shrink-0 items-center outline-none focus-visible:ring-2 focus-visible:ring-white/35 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <span
              className={`inline-block origin-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.08] group-active:scale-[1.02] ${logoGlowClass}`}
            >
              <MatteFreeLogo
                src={SITE_MEDIA.logos.coloredMouth}
                alt="Julia Carolina"
                mode="color"
                width={330}
                height={330}
                reserveClassName="h-[5.25rem] min-w-[5.25rem] max-h-24 sm:h-[6.375rem] sm:max-h-[7.125rem]"
                className="h-[5.25rem] w-auto max-h-24 bg-transparent object-contain sm:h-[6.375rem] sm:max-h-[7.125rem]"
              />
            </span>
          </Link>
        </div>
        <nav
          className={`flex flex-col items-end gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:gap-y-2 ${navAlignClass}`}
        >
          {links.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[11px] font-medium uppercase tracking-[0.2em] transition-colors sm:text-xs ${
                  active ? "text-white" : "text-white/45 hover:text-white/80"
                } ${scrolled ? navGlowScrolledClass : "transition-[filter] duration-500"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </motion.header>
  );
}
