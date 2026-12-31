import Link from "next/link";
import { Shield, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { ProfilePreferencesPanel } from "@/components/profile/profile-preferences-panel";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/require-user";
import { getStudentProgressSummary } from "@/lib/progress/server-summary";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Perfil y preferencias",
};

export default async function PerfilPage() {
  const { user, profile } = await requireUser("/perfil");
  const summary = await getStudentProgressSummary(user.id);

  return (
    <AppShell
      user={{
        id: user.id,
        email: user.email ?? "",
        fullName: profile.full_name ?? user.email?.split("@")[0] ?? "Estudiante",
      }}
      completedLessonSlugs={summary.completedSlugs}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
              Cuenta y entorno
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {profile.full_name ?? "Estudiante"}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">{user.email}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="secondary" size="sm">
              <Link href="/perfil/privacidad">
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>Exportar / eliminar datos</span>
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/privacidad">
                <Shield className="h-4 w-4" aria-hidden="true" />
                <span>Aviso legal</span>
              </Link>
            </Button>
          </div>
        </div>

        <ProfilePreferencesPanel />
      </div>
    </AppShell>
  );
}
