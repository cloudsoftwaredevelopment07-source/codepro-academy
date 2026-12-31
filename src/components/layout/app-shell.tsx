import type { ReactNode } from "react";
import Link from "next/link";
import { BottomNav } from "@/components/layout/bottom-nav";
import { PublicHeader } from "@/components/layout/public-header";
import { Sidebar } from "@/components/layout/sidebar";

export function AppShell({
  children,
  signedIn = true,
  schemaMissing = false,
}: {
  children: ReactNode;
  signedIn?: boolean;
  schemaMissing?: boolean;
}) {
  if (!signedIn) {
    return (
      <div className="min-h-dvh bg-slate-50 text-slate-900">
        <PublicHeader />
        <main className="mx-auto w-full max-w-6xl px-4 py-6">
          <p className="mb-4 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-950">
            Estás explorando el catálogo y el laboratorio en vista previa. Los
            borradores se guardan en este dispositivo.{" "}
            <Link href="/login" className="font-semibold underline">
              Inicia sesión
            </Link>{" "}
            para sincronizar el progreso.
          </p>
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh bg-slate-50 text-slate-900">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 md:px-8 md:pb-8">
          {schemaMissing ? (
            <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
              El perfil se cargó con los datos de la sesión porque las tablas de
              Supabase aún no están aplicadas. Un administrador debe ejecutar{" "}
              <code>supabase/APPLY_ALL_IDEMPOTENT.sql</code> en el editor SQL.
            </p>
          ) : null}
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
