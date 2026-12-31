import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { PrivacyControls } from "@/components/profile/privacy-controls";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/require-user";
import { getStudentProgressSummary } from "@/lib/progress/server-summary";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Privacidad y derechos de datos",
};

export default async function PerfilPrivacidadPage() {
  const { user, profile } = await requireUser("/perfil/privacidad");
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Ley 787 Nicaragua · GDPR · COPPA
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Centro de Privacidad y Datos
            </h1>
          </div>

          <Button asChild variant="secondary" size="sm">
            <Link href="/perfil">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Volver al perfil</span>
            </Link>
          </Button>
        </div>

        <PrivacyControls />
      </div>
    </AppShell>
  );
}
