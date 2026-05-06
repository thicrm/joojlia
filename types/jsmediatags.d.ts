declare module "jsmediatags" {
  export function read(
    url: string,
    callbacks: {
      onSuccess: (tag: {
        tags: {
          picture?: { format: string; data: unknown };
        };
      }) => void;
      onError: (error: { type?: string; info?: string }) => void;
    },
  ): void;
}
