/**
 * Reads embedded cover art (APIC / ID3 picture) from an MP3 URL in the browser.
 */

function resolveAbsoluteAudioUrl(src: string): string {
  if (src.startsWith("http://") || src.startsWith("https://")) {
    return src;
  }
  if (typeof window === "undefined") {
    return src;
  }
  return new URL(src, window.location.origin).href;
}

function pictureToObjectUrl(picture: {
  format: string;
  data: unknown;
}): string | null {
  const { format, data } = picture;
  if (data == null || !format) return null;

  let bytes: Uint8Array;
  if (data instanceof Uint8Array) {
    bytes = data;
  } else if (data instanceof ArrayBuffer) {
    bytes = new Uint8Array(data);
  } else if (Array.isArray(data)) {
    bytes = new Uint8Array(data);
  } else if (
    typeof data === "object" &&
    data !== null &&
    "length" in data &&
    typeof (data as { length: unknown }).length === "number"
  ) {
    bytes = new Uint8Array(data as ArrayLike<number>);
  } else {
    return null;
  }

  if (bytes.byteLength === 0) return null;

  const mime = format.includes("/") ? format : `image/${format}`;
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: mime });
  return URL.createObjectURL(blob);
}

/** Returns an object URL for the first embedded cover, or `null`. Caller must `URL.revokeObjectURL` when done. */
export async function extractMp3CoverObjectUrl(
  audioSrc: string,
): Promise<string | null> {
  if (typeof window === "undefined") return null;

  const { read } = await import("jsmediatags");
  const url = resolveAbsoluteAudioUrl(audioSrc);

  return new Promise((resolve) => {
    read(url, {
      onSuccess: (tag) => {
        const picture = tag.tags.picture as
          | { format: string; data: unknown }
          | undefined;
        if (!picture) {
          resolve(null);
          return;
        }
        resolve(pictureToObjectUrl(picture));
      },
      onError: () => resolve(null),
    });
  });
}
