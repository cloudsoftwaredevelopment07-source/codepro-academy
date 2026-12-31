import { headers } from "next/headers";

function stripTrailingSlash(value: string): string {
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

function withProtocol(value: string): string {
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }
  return `https://${value}`;
}

export function getURL(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.NEXT_PUBLIC_VERCEL_BRANCH_URL,
    process.env.NEXT_PUBLIC_VERCEL_URL,
    "http://localhost:3000/",
  ];

  for (const candidate of candidates) {
    if (candidate && candidate.trim().length > 0) {
      return `${stripTrailingSlash(withProtocol(candidate.trim()))}/`;
    }
  }

  return "http://localhost:3000/";
}

export function getURLOrigin(): string {
  return stripTrailingSlash(getURL());
}

export function originFromRequestUrl(requestUrl: string): string {
  return new URL(requestUrl).origin;
}

export function originFromIncomingRequest(request: {
  url: string;
  headers: { get(name: string): string | null };
}): string {
  const forwardedHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (forwardedHost) {
    const host = forwardedHost.split(",")[0]?.trim();
    if (host) {
      const protoHeader = request.headers.get("x-forwarded-proto");
      const proto =
        protoHeader?.split(",")[0]?.trim() ||
        (host.includes("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
      return `${proto}://${host}`;
    }
  }
  return originFromRequestUrl(request.url);
}

export async function getRequestOrigin(): Promise<string> {
  try {
    const headerStore = await headers();
    const forwardedHost = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
    if (forwardedHost) {
      const host = forwardedHost.split(",")[0]?.trim();
      if (host) {
        const protoHeader = headerStore.get("x-forwarded-proto");
        const proto =
          protoHeader?.split(",")[0]?.trim() ||
          (host.includes("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
        return `${proto}://${host}`;
      }
    }
  } catch {
    // headers() no está disponible fuera de una petición.
  }
  return getURLOrigin();
}
