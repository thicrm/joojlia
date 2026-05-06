import { r2ImageProxyUrl } from "@/lib/r2-proxy-url";
import { rgbToHsl, type Hsl } from "@/lib/rgb-to-hsl";

const SAMPLE_W = 72;

/** R2 has no CORS for canvas; same-origin proxy avoids tainted canvas. */
function srcForCanvasSampling(displaySrc: string): string {
  if (displaySrc.startsWith("/api/media-proxy")) return displaySrc;
  return r2ImageProxyUrl(displaySrc);
}

/** Downsampled average RGB → HSL. R2 assets load via `/api/media-proxy` for `getImageData`. */
export function sampleImageHsl(src: string): Promise<Hsl | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      try {
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        if (!iw || !ih) {
          resolve(null);
          return;
        }
        const scale = SAMPLE_W / Math.max(iw, ih);
        const cw = Math.max(1, Math.round(iw * scale));
        const ch = Math.max(1, Math.round(ih * scale));
        const canvas = document.createElement("canvas");
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, cw, ch);
        const { data } = ctx.getImageData(0, 0, cw, ch);
        let r = 0;
        let g = 0;
        let b = 0;
        const n = Math.floor(data.length / 4);
        for (let i = 0; i < data.length; i += 4) {
          r += data[i]!;
          g += data[i + 1]!;
          b += data[i + 2]!;
        }
        r /= n;
        g /= n;
        b /= n;
        resolve(rgbToHsl(r, g, b));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = srcForCanvasSampling(src);
  });
}
