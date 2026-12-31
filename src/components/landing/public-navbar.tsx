import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export function PublicNavbar({ isAuthenticated }: { isAuthenticated: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0">
          <BrandLogo />
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-7 text-sm font-medium text-[var(--text-secondary)] md:flex"
        >
          <a href="#curriculo" className="transition-colors hover:text-[var(--text-primary)]">
            Currículo
          </a>
          <a href="#glosario" className="transition-colors hover:text-[var(--text-primary)]">
            Glosario
          </a>
          <a href="#certificaciones" className="transition-colors hover:text-[var(--text-primary)]">
            Certificaciones
          </a>
          <Link href="/aprender" className="transition-colors hover:text-[var(--text-primary)]">
            Laboratorio
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {isAuthenticated ? (
            <Button asChild size="sm">
              <Link href="/dashboard">
                <span>Ir al Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Iniciar sesión</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/registro">
                  <span>Empezar gratis</span>
                  <ArrowRight className="h-3.5 w-3.5 hidden sm:inline" aria-hidden="true" />
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
