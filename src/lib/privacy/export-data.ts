export type PrivacyExport = {
  exportedAt: string;
  profile: Record<string, unknown> | null;
  progress: unknown[];
  submissions: unknown[];
  credentials: unknown[];
};

export function buildPrivacyExport(input: {
  profile: Record<string, unknown> | null;
  progress: unknown[];
  submissions: unknown[];
  credentials: unknown[];
}): PrivacyExport {
  return {
    exportedAt: new Date().toISOString(),
    profile: input.profile,
    progress: input.progress,
    submissions: input.submissions,
    credentials: input.credentials,
  };
}

export function anonymizeProfile(profile: Record<string, unknown>): Record<string, unknown> {
  return {
    ...profile,
    full_name: "Cuenta eliminada",
    birth_year: null,
    consent_accepted_at: null,
  };
}
