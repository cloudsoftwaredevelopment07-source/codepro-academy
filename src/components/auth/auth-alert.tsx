import { readableAuthError } from "@/lib/auth/errors";

export function AuthAlert({ error }: { error?: string | null }) {
  const message = readableAuthError(error);
  if (!message) return null;

  return (
    <p
      role="alert"
      className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900"
    >
      {message}
    </p>
  );
}
