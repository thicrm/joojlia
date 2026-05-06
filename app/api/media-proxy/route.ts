import { type NextRequest, NextResponse } from "next/server";

const ALLOWED_HOST = "pub-de89dbe7f03d494ba50977abf43dbda9.r2.dev";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("url");
  if (!raw) {
    return new NextResponse("Missing url", { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return new NextResponse("Invalid url", { status: 400 });
  }

  if (target.protocol !== "https:" || target.hostname !== ALLOWED_HOST) {
    return new NextResponse("Host not allowed", { status: 400 });
  }

  const upstream = await fetch(target.toString(), { next: { revalidate: 86400 } });
  if (!upstream.ok) {
    return new NextResponse("Upstream error", { status: 502 });
  }

  const buffer = await upstream.arrayBuffer();
  const contentType =
    upstream.headers.get("content-type") ?? "application/octet-stream";

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}
