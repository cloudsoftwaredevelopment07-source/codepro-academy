import { AppShell } from "@/components/layout/app-shell";
import { PrivacyPanel } from "@/components/privacy/privacy-panel";
import { requireUser } from "@/lib/auth/require-user";

export const metadata = { title: "Privacidad" };
export const dynamic = "force-dynamic";

export default async function PrivacySettingsPage() {
  await requireUser();
  return (
    <AppShell>
      <h1 className="text-3xl font-bold">Privacidad y datos</h1>
      <p className="mt-2 text-slate-700">
        Exporta tu información o ejerce el derecho al olvido. Puedes conservar el
        archivo descargado y, si lo deseas, revocar la vista pública de tus credenciales.
      </p>
      <PrivacyPanel />
    </AppShell>
  );
}
