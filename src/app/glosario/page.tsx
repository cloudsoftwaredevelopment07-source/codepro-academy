import { PublicHeader } from "@/components/layout/public-header";
import { GlossarySearch } from "@/components/glossary/glossary-search";
import { getGlossary } from "@/lib/content/repository";

export const metadata = { title: "Glosario" };

export default function GlossaryPage() {
  const glossary = getGlossary();
  return (
    <div className="min-h-dvh bg-slate-50">
      <PublicHeader />
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <h1 className="text-3xl font-bold">Glosario vivo</h1>
        <p className="mt-2 text-slate-700">
          Busca términos en español. Cada entrada incluye definición simple, analogía,
          límite de la analogía, definición formal y un error frecuente.
        </p>
        <GlossarySearch terms={glossary.terms} />
      </main>
    </div>
  );
}
