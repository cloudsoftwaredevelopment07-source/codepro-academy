"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, GraduationCap, House, Medal, Shield, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/dashboard", label: "Panel", icon: House },
  { href: "/aprender", label: "Aprender", icon: GraduationCap },
  { href: "/glosario", label: "Glosario", icon: BookOpen },
  { href: "/certificados", label: "Certificados", icon: Medal },
  { href: "/perfil", label: "Perfil", icon: UserRound },
  { href: "/admin", label: "Administración", icon: Shield },
] as const;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white md:flex md:flex-col">
      <div className="border-b border-slate-200 px-5 py-5">
        <Link href="/dashboard" className="text-lg font-bold text-teal-900">
          CodePro Academy
        </Link>
        <p className="mt-1 text-sm text-slate-600">Python, Java y C# con práctica real</p>
      </div>
      <nav aria-label="Barra lateral" className="flex flex-1 flex-col gap-1 p-3">
        {ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium",
                active ? "bg-teal-50 text-teal-900" : "text-slate-700 hover:bg-slate-50",
              )}
            >
              <Icon aria-hidden className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
