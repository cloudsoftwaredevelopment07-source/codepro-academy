import { getURLOrigin } from "@/lib/auth/get-url";
import { getOb3PrivateKey as readPrivate, getOb3PublicKey as readPublic } from "@/lib/env";

export function getURLOriginSafe(): string {
  return getURLOrigin();
}

export function getOb3PrivateKey(): string | undefined {
  return readPrivate();
}

export function getOb3PublicKey(): string | undefined {
  return readPublic();
}
