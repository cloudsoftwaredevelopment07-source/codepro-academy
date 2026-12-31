import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PublicHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-lg font-bold text-teal-900">
          CodePro Academy
        </Link>
        <nav className="flex flex-wrap items-center gap-2" aria-label="Acceso">
          <Button asChild variant="ghost">
            <Link href="/aprender">Aprender</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/glosario">Glosario</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/login">Entrar</Link>
          </Button>
          <Button asChild>
            <Link href="/registro">Crear cuenta</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
