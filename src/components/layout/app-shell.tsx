"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Award,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  TerminalSquare,
  UserCircle2,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/lib/auth/actions";
import { ROADMAP_MODULES } from "@/lib/curriculum/roadmap";
import { cn } from "@/lib/cn";

const SIDEBAR_STORAGE_KEY = "codepro:sidebar-collapsed";

export interface AppShellUser {
  id: string;
  email: string;
  fullName: string;
}

interface AppShellProps {
  user: AppShellUser | null;
  completedLessonSlugs?: string[];
  children: ReactNode;
  fullBleed?: boolean;
}

const PRIMARY_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/aprender", label: "Aprender", icon: BookOpen },
  { href: "/studio", label: "Code Studio", icon: TerminalSquare },
  { href: "/glosario", label: "Glosario", icon: BookMarked },
  { href: "/certificados", label: "Certificados", icon: Award },
  { href: "/perfil", label: "Perfil", icon: UserCircle2 },
];

export function AppShell({
  user,
  completedLessonSlugs = [],
  children,
  fullBleed = false,
}: AppShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    "m0-pensamiento-computacional": true,
    "m1-fundamentos-python-3-14": true,
    "m3-puente-multi-lenguaje": true,
  });

  const completedSet = new Set(completedLessonSlugs);

  function toggleSidebar() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Sin efecto bloqueante.
      }
      return next;
    });
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "b") {
        event.preventDefault();
        toggleSidebar();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function toggleModule(slug: string) {
    setExpandedModules((prev) => ({ ...prev, [slug]: !prev[slug] }));
  }

  function isNavActive(href: string): boolean {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const initials = user
    ? (user.fullName || user.email)
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "IN";

  const sidebarContent = (isDrawer: boolean) => {
    const isCollapsed = !isDrawer && collapsed;
    return (
      <div className="flex h-full flex-col">
        {/* Cabecera del sidebar con botón siempre visible de replegar/desplegar */}
        <div
          className={cn(
            "flex h-14 shrink-0 items-center border-b border-[var(--border-subtle)] px-3",
            isCollapsed ? "justify-center" : "justify-between gap-2",
          )}
        >
          {!isCollapsed ? (
            <Link
              href={user ? "/dashboard" : "/"}
              className="min-w-0 truncate"
              onClick={() => setMobileDrawerOpen(false)}
            >
              <BrandLogo />
            </Link>
          ) : null}

          {isDrawer ? (
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Cerrar menú lateral"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              data-testid="sidebar-toggle"
              onClick={toggleSidebar}
              aria-expanded={!collapsed}
              aria-label={collapsed ? "Desplegar barra lateral" : "Replegar barra lateral"}
              title={
                collapsed
                  ? "Desplegar barra lateral (Ctrl+B)"
                  : "Replegar barra lateral (Ctrl+B)"
              }
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {/* Navegación principal */}
        <nav aria-label="Menú principal" className="space-y-1 p-2.5">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                onClick={() => setMobileDrawerOpen(false)}
                className={cn(
                  "flex items-center rounded-lg text-sm font-medium transition-colors",
                  isCollapsed ? "h-10 justify-center px-0" : "gap-2.5 px-3 py-2",
                  active
                    ? "bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-500/30"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!isCollapsed ? <span className="truncate">{item.label}</span> : null}
              </Link>
            );
          })}
        </nav>

        {/* Árbol colapsable de Módulos -> Secciones -> Lecciones */}
        {!isCollapsed ? (
          <div className="flex-1 overflow-y-auto border-t border-[var(--border-subtle)] px-2.5 py-3">
            <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Ruta de aprendizaje
            </p>
            <div className="space-y-1">
              {ROADMAP_MODULES.filter((m) => m.sections.length > 0).map((mod) => {
                const isOpen = Boolean(expandedModules[mod.slug]);
                const modLessons = mod.sections.flatMap((s) => s.lessons);
                const doneCount = modLessons.filter((l) => completedSet.has(l.slug)).length;

                return (
                  <div key={mod.slug} className="rounded-lg">
                    <button
                      type="button"
                      onClick={() => toggleModule(mod.slug)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        {isOpen ? (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span className="font-mono text-[11px] text-blue-400">{mod.code}</span>
                        <span className="truncate">{mod.title}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
                        {doneCount}/{modLessons.length}
                      </span>
                    </button>

                    {isOpen ? (
                      <div className="mt-1 space-y-2 pl-4">
                        {mod.sections.map((section) => (
                          <div key={section.slug} className="space-y-0.5">
                            <p className="px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[var(--text-muted)]">
                              {section.title}
                            </p>
                            {section.lessons.map((lesson) => {
                              const href = `/aprender/${mod.slug}/${lesson.slug}`;
                              const active = pathname === href;
                              const done = completedSet.has(lesson.slug);
                              return (
                                <Link
                                  key={lesson.slug}
                                  href={href}
                                  onClick={() => setMobileDrawerOpen(false)}
                                  className={cn(
                                    "flex items-center gap-2 rounded-md px-2 py-1.5 text-xs transition-colors",
                                    active
                                      ? "bg-blue-500/15 font-medium text-blue-200"
                                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]",
                                  )}
                                >
                                  {done ? (
                                    <CheckCircle2
                                      className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <span
                                      className={cn(
                                        "h-2 w-2 shrink-0 rounded-full",
                                        active ? "bg-blue-400" : "bg-zinc-600",
                                      )}
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span className="truncate">{lesson.title}</span>
                                </Link>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1" />
        )}

        {/* Perfil / Sesión */}
        <div className="shrink-0 border-t border-[var(--border-subtle)] p-2.5">
          {user ? (
            isCollapsed ? (
              <div className="flex flex-col items-center gap-2">
                <Link
                  href="/perfil"
                  title={`${user.fullName} (${user.email})`}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-300 ring-1 ring-blue-500/30"
                >
                  {initials}
                </Link>
                <form action={signOutAction}>
                  <button
                    type="submit"
                    title="Cerrar sesión"
                    aria-label="Cerrar sesión"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)] hover:text-rose-300 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-2">
                <Link
                  href="/perfil"
                  className="flex min-w-0 items-center gap-2.5"
                  onClick={() => setMobileDrawerOpen(false)}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-300 ring-1 ring-blue-500/30">
                    {initials}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-[var(--text-primary)]">
                      {user.fullName}
                    </span>
                    <span className="block truncate text-[11px] text-[var(--text-muted)]">
                      {user.email}
                    </span>
                  </span>
                </Link>
                <form action={signOutAction}>
                  <button
                    type="submit"
                    title="Cerrar sesión"
                    aria-label="Cerrar sesión"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)] hover:text-rose-300 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            )
          ) : isCollapsed ? (
            <Link
              href="/login"
              title="Iniciar sesión"
              aria-label="Iniciar sesión"
              className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-500"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <div className="space-y-2">
              <Button asChild size="sm" className="w-full">
                <Link href="/registro">Crear cuenta gratis</Link>
              </Button>
              <Button asChild variant="ghost" size="sm" className="w-full">
                <Link href="/login">Iniciar sesión</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Sidebar desktop / laptop bidireccional */}
      <aside
        data-testid="app-sidebar"
        data-collapsed={collapsed ? "true" : "false"}
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-[width] duration-200 lg:flex",
          collapsed ? "w-[64px]" : "w-[264px]",
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Drawer móvil y tablet */}
      {mobileDrawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl">
            {sidebarContent(true)}
          </aside>
        </div>
      ) : null}

      {/* Contenedor principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Cabecera móvil/tablet */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Abrir menú lateral"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-primary)] cursor-pointer"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
          <Link href={user ? "/dashboard" : "/"}>
            <BrandLogo />
          </Link>
          {user ? (
            <Link
              href="/perfil"
              aria-label="Perfil"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-300"
            >
              {initials}
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white"
            >
              Entrar
            </Link>
          )}
        </header>

        <main
          className={cn(
            "min-w-0 flex-1 pb-20 lg:pb-0",
            fullBleed ? "" : "mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8",
          )}
        >
          {children}
        </main>

        {/* Barra inferior fija en móvil */}
        <nav
          aria-label="Navegación móvil"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md lg:hidden"
        >
          {[
            { href: "/dashboard", label: "Inicio", icon: LayoutDashboard },
            { href: "/aprender", label: "Aprender", icon: BookOpen },
            { href: "/studio", label: "Studio", icon: TerminalSquare },
            { href: "/glosario", label: "Glosario", icon: BookMarked },
            { href: "/perfil", label: "Perfil", icon: UserCircle2 },
          ].map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium",
                  active ? "text-blue-400" : "text-[var(--text-muted)]",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
