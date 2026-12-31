import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/require-user";
import { signOutAction } from "@/lib/auth/actions";
import { createClient } from "@/lib/supabase/server";
import { PreferencesForm } from "@/components/profile/preferences-form";

export const metadata = { title: "Perfil" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: profile } = supabase
    ? await supabase.from("profiles").select("full_name, ui_prefs, preferred_track").eq("id", user.id).maybeSingle()
    : { data: null };

  return (
    <AppShell>
      <h1 className="text-3xl font-bold">Tu perfil</h1>
      <p className="mt-2 text-slate-700">{profile?.full_name ?? user.email ?? "Estudiante"}</p>
      <dl className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <dt className="text-sm text-slate-500">Correo</dt>
          <dd>{user.email ?? "Sin correo visible"}</dd>
        </div>
        <div>
          <dt className="text-sm text-slate-500">Ruta preferida</dt>
          <dd>{profile?.preferred_track ?? "Tronco Python 3.14"}</dd>
        </div>
      </dl>
      <PreferencesForm />
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <Link href="/perfil/privacidad">Privacidad y datos</Link>
        </Button>
        <form action={signOutAction}>
          <Button type="submit" variant="secondary">
            Cerrar sesión
          </Button>
        </form>
      </div>
    </AppShell>
  );
}
