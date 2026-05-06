/** Production media URLs (R2). Paths from dev/julia-website-media-links.txt */

const base =
  "https://pub-de89dbe7f03d494ba50977abf43dbda9.r2.dev/joojlia%20site";

export type PlaylistTrack = {
  id: string;
  title: string;
  src: string;
  /** Capa / arte da faixa (opcional). */
  coverSrc?: string;
};

export const SITE_MEDIA = {
  logos: {
    /** Black line art on light field — loader forces white ink + black field via CSS. */
    blackCool: `${base}/logos/04.png`,
    blackMouth: `${base}/logos/01.png`,
    /** Colored lips mark for the chrome; no CSS filters (filters were causing fake “white mats”). */
    coloredMouth: `${base}/logos/02.png`,
  },
  videos: {
    odisseiaDeZia: `${base}/a%20odiss%C3%A9ia%20de%20zia%20correto.mp4`,
  },
  player: {
    vinylDisc: `${base}/vinyl_PNG102.png`,
  },
} as const;

/** Audio URLs (mp3, etc.); add tracks here to populate the player. */
export const PLAYLIST_TRACKS: PlaylistTrack[] = [
  {
    id: "minas-paula-bebeto-medley",
    title: "Minas — Paula e Bebeto (Medley)",
    src: "/audio/minas-paula-e-bebeto-medley.mp3",
  },
];
