import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  QrCode,
  ShieldCheck,
  Sparkles,
  Waves,
} from "lucide-react";
import { GlossaryPreview } from "@/components/landing/glossary-preview";
import { HeroCodeViewer } from "@/components/landing/hero-code-viewer";
import { PublicNavbar } from "@/components/landing/public-navbar";
import { RoadmapExplorer } from "@/components/landing/roadmap-explorer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAuthenticatedUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getAuthenticatedUser();

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PublicNavbar isAuthenticated={Boolean(user)} />

      <main>
        {/* Hero comercial de 2 columnas optimizado para laptop */}
        <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-40 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.16),transparent_65%)]"
          />
          <div className="mx-auto grid max-w-[1380px] items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:px-8 lg:py-16">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="python">Python 3.14</Badge>
                <Badge tone="java">Java 25 LTS (JEP 512)</Badge>
                <Badge tone="csharp">C# 14 (.NET 10)</Badge>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
                Aprende a programar desde cero con un{" "}
                <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-purple-400 bg-clip-text text-transparent">
                  laboratorio de ingeniería real.
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                Domina los fundamentos de la computación en español claro y transfiere cada modelo
                mental entre <strong className="text-[var(--text-primary)]">Python</strong>,{" "}
                <strong className="text-[var(--text-primary)]">Java</strong> y{" "}
                <strong className="text-[var(--text-primary)]">C#</strong> con editor profesional,
                traductor pedagógico de errores y certificaciones criptográficas verificables.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <Link href={user ? "/dashboard" : "/registro"}>
                    <span>{user ? "Abrir mi dashboard" : "Empezar gratis ahora"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link href="/aprender">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <span>Explorar currículo M0–M7</span>
                  </Link>
                </Button>
              </div>

              <dl className="grid grid-cols-3 gap-4 border-t border-[var(--border-subtle)] pt-6">
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">Ruta completa</dt>
                  <dd className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                    8 Módulos
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">Ejecución en vivo</dt>
                  <dd className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                    IDE Híbrido
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">Credenciales</dt>
                  <dd className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                    OB 3.0 + QR
                  </dd>
                </div>
              </dl>
            </div>

            <HeroCodeViewer />
          </div>
        </section>

        {/* Metodología visual: PRIMM + Ondas Semánticas + Analogías rigurosas */}
        <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-base)] py-16">
          <div className="mx-auto max-w-[1380px] space-y-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
                Ingeniería Instruccional
              </p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Diseñado para que entiendas por qué funciona el código, no para copiar y pegar.
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Cada lección combina evidencia de educación en ciencias de la computación con un
                flujo práctico de laboratorio que reduce frustración sin sacrificar rigor técnico.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                  <Code2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">Ciclo PRIMM Guiado</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Antes de ejecutar, predices la salida (<strong className="text-[var(--text-primary)]">Predict</strong>),
                  corres el código real (<strong className="text-[var(--text-primary)]">Run</strong>),
                  investigas la memoria (<strong className="text-[var(--text-primary)]">Investigate</strong>),
                  modificas requisitos (<strong className="text-[var(--text-primary)]">Modify</strong>) y
                  construyes tu solución evaluada (<strong className="text-[var(--text-primary)]">Make</strong>).
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[11px] text-blue-300">
                  {["Predict", "Run", "Investigate", "Modify", "Make"].map((step) => (
                    <span
                      key={step}
                      className="rounded-md border border-blue-500/25 bg-blue-500/10 px-2 py-0.5"
                    >
                      {step}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
                  <Waves className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">Ondas Semánticas</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Introducimos cada concepto desde una situación cotidiana, bajamos al modelo
                  mental y al código exacto, y volvemos a consolidar la terminología profesional que
                  encontrarás en documentación oficial y entrevistas técnicas.
                </p>
                <div className="mt-4 flex items-center gap-2 text-xs text-purple-300">
                  <span>Cotidiano</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Código formal</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Dominio real</span>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <Cpu className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">Analogías con límite explícito</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Las analogías simplificadoras mal cerradas generan errores persistentes. Por eso
                  en CodePro cada metáfora indica exactamente{" "}
                  <strong className="text-[var(--text-primary)]">dónde deja de aplicar</strong> y
                  qué hace realmente la CPU y la memoria.
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Incluye Laboratorio de Falsos Amigos Py/Java/C#</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mapa interactivo de 8 módulos M0-M7 */}
        <section id="curriculo" className="border-b border-[var(--border-subtle)] py-16">
          <div className="mx-auto max-w-[1380px] space-y-8 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
                  Currículo Estructurado M0 → M7
                </p>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Desde cero absoluto hasta arquitecturas verificables en tres ecosistemas.
                </h2>
              </div>
              <Button asChild variant="secondary">
                <Link href="/aprender">
                  <span>Ver catálogo completo</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <RoadmapExplorer />
          </div>
        </section>

        {/* Muestra interactiva del Glosario Vivo */}
        <section id="glosario" className="border-b border-[var(--border-subtle)] bg-[var(--bg-base)] py-16">
          <div className="mx-auto max-w-[1380px] space-y-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
                Glosario Vivo Integrado
              </p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Cada término técnico se abre al instante sin abandonar tu lección.
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Haz clic en una tarjeta para inspeccionar su analogía, el punto exacto donde la
                analogía se rompe y su comportamiento real en código.
              </p>
            </div>

            <GlossaryPreview />
          </div>
        </section>

        {/* Sección de Certificaciones Verificables Open Badges 3.0 */}
        <section id="certificaciones" className="py-16">
          <div className="mx-auto grid max-w-[1380px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                Credenciales Abiertas y Verificables
              </p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Insignias Open Badges 3.0 firmadas con Ed25519, PNG horneado y certificado PDF con
                código QR.
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Cada insignia y certificado emitido por CodePro Academy sigue el estándar{" "}
                <strong className="text-[var(--text-primary)]">W3C Verifiable Credentials 2.0</strong>{" "}
                y <strong className="text-[var(--text-primary)]">1EdTech Open Badges 3.0</strong>,
                con lista pública de revocación, identidad hasheada y verificación pública sin login.
              </p>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { title: "DigComp 3.0", desc: "Competencias digitales europeas" },
                  { title: "ACM/IEEE CS2023", desc: "Fundamentos universitarios CS" },
                  { title: "SFIA 9 · PROG N2+", desc: "Estándar global de ingeniería" },
                ].map((framework) => (
                  <div
                    key={framework.title}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
                  >
                    <p className="text-xs font-bold text-[var(--text-primary)]">
                      {framework.title}
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                      {framework.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild>
                  <Link href={user ? "/certificados" : "/registro"}>
                    <span>Comenzar mi certificación</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/verify/demo-ob3-python-fundamentos">
                    <span>Ver certificado de ejemplo</span>
                  </Link>
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-[#131824] via-[#111520] to-[#0c1219] p-6 shadow-2xl shadow-black/60">
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                    <Award className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                      Open Badges 3.0 · W3C VC 2.0
                    </p>
                    <h3 className="text-lg font-bold text-white">
                      Fundamentos de Ingeniería en Python 3.14
                    </h3>
                  </div>
                </div>
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-zinc-200">
                  <QrCode className="h-8 w-8" aria-hidden="true" />
                </div>
              </div>

              <dl className="mt-5 grid gap-3 text-xs sm:grid-cols-2">
                <div className="rounded-xl border border-white/8 bg-black/25 p-3">
                  <dt className="text-[var(--text-muted)]">Emisor DID</dt>
                  <dd className="mt-1 truncate font-mono text-zinc-200">
                    did:web:codepro-academy
                  </dd>
                </div>
                <div className="rounded-xl border border-white/8 bg-black/25 p-3">
                  <dt className="text-[var(--text-muted)]">Prueba criptográfica</dt>
                  <dd className="mt-1 font-mono text-emerald-300">eddsa-rdfc-2022</dd>
                </div>
                <div className="rounded-xl border border-white/8 bg-black/25 p-3">
                  <dt className="text-[var(--text-muted)]">Alineación SFIA 9</dt>
                  <dd className="mt-1 font-medium text-zinc-200">PROG Nivel 2 · Asistido/Aplica</dd>
                </div>
                <div className="rounded-xl border border-white/8 bg-black/25 p-3">
                  <dt className="text-[var(--text-muted)]">Formatos exportables</dt>
                  <dd className="mt-1 font-medium text-zinc-200">PNG iTXt · PDF QR · LinkedIn</dd>
                </div>
              </dl>

              <div className="mt-5 flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
                <span className="inline-flex items-center gap-2 font-medium">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Verificación pública instantánea vía /verify/[code]
                </span>
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-base)] py-10">
        <div className="mx-auto flex max-w-[1380px] flex-col justify-between gap-6 px-4 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="space-y-1">
            <p className="font-semibold text-[var(--text-primary)]">CodePro Academy</p>
            <p>
              Laboratorio interactivo de Python 3.14, Java 25 LTS y C# 14 · 100% en español.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/aprender" className="hover:text-[var(--text-primary)]">
              Currículo
            </Link>
            <Link href="/glosario" className="hover:text-[var(--text-primary)]">
              Glosario
            </Link>
            <Link href="/privacidad" className="hover:text-[var(--text-primary)]">
              Privacidad (Ley 787 · GDPR · COPPA)
            </Link>
            <Link href="/terminos" className="hover:text-[var(--text-primary)]">
              Términos de Uso
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
