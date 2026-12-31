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
