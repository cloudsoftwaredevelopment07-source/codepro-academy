import { CertificatesWallet } from "@/components/credentials/certificates-wallet";
import { AppShell } from "@/components/layout/app-shell";
import { getRequestOrigin } from "@/lib/auth/get-url";
import { loadProfile } from "@/lib/auth/profile";
import { getAuthenticatedUser } from "@/lib/auth/require-user";
import { DEMO_CREDENTIAL_CODE } from "@/lib/credentials/catalog";
import { getPublicCredentialByCode, listUserCredentials } from "@/lib/credentials/store";
import { getStudentProgressSummary } from "@/lib/progress/server-summary";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Certificados Open Badges 3.0",
};

export default async function CertificadosPage() {
  const user = await getAuthenticatedUser();
  const loaded = user ? await loadProfile(user) : null;
  const profile = loaded?.profile ?? null;
  const summary = await getStudentProgressSummary(user?.id ?? null);
  const origin = await getRequestOrigin();

  const userCreds = user ? await listUserCredentials(user.id, origin) : [];
  const demoCred = await getPublicCredentialByCode(DEMO_CREDENTIAL_CODE, origin);
  const issuedCredentials = [...userCreds, ...(demoCred ? [demoCred] : [])];

  return (
    <AppShell
      user={
        user
          ? {
              id: user.id,
              email: user.email ?? "",
              fullName: profile?.full_name ?? user.email?.split("@")[0] ?? "Estudiante",
            }
          : null
      }
      completedLessonSlugs={summary.completedSlugs}
    >
      <CertificatesWallet
        completedLessonSlugs={summary.completedSlugs}
        issuedCredentials={issuedCredentials}
        isAuthenticated={Boolean(user)}
        origin={origin}
      />
    </AppShell>
  );
}
