import type { Metadata } from "next";
import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";
import { IntroLoader } from "@/components/intro-loader";
import { MusicPlayerDock } from "@/components/music-player-dock";
import { MusicStripeProvider } from "@/components/music-stripe-context";
import { SiteHeader } from "@/components/site-header";
import { SITE_MEDIA } from "@/data/site-assets";
import "./globals.css";

/** Same asset as `SiteHeader` colored lips mark (`SITE_MEDIA.logos.coloredMouth`). */
const faviconUrl = SITE_MEDIA.logos.coloredMouth;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: "Julia Carolina",
  description:
    "Artista multidisciplinar — fotografia, cinema e trabalhos visuais.",
  openGraph: { locale: "pt_BR" },
  icons: {
    icon: [{ url: faviconUrl, type: "image/png" }],
    apple: [{ url: faviconUrl, type: "image/png" }],
    shortcut: faviconUrl,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`}
    >
      <body className="min-h-full overflow-x-hidden">
        <MusicStripeProvider>
          <IntroLoader />
          <SiteHeader />
          <MusicPlayerDock />
          <main className="site-main mx-auto min-h-screen max-w-6xl px-5 pb-20 sm:px-8">
            {children}
          </main>
        </MusicStripeProvider>
      </body>
    </html>
  );
}
