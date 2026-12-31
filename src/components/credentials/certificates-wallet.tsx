"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BADGE_TEMPLATES,
  DEMO_CREDENTIAL_CODE,
  type BadgeTemplate,
} from "@/lib/credentials/catalog";
import { buildLinkedInAddCertificationUrl } from "@/lib/credentials/linkedin";
import type { PublicCredentialRecord } from "@/lib/credentials/store";

interface CertificatesWalletProps {
  completedLessonSlugs: string[];
  issuedCredentials: PublicCredentialRecord[];
  isAuthenticated: boolean;
  origin: string;
}

export function CertificatesWallet({
  completedLessonSlugs,
  issuedCredentials: initialIssued,
  isAuthenticated,
  origin,
}: CertificatesWalletProps) {
  const [issuedList, setIssuedList] = useState<PublicCredentialRecord[]>(initialIssued);
  const [issuingSlug, setIssuingSlug] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const completedSet = new Set(completedLessonSlugs);

  async function handleIssue(template: BadgeTemplate) {
    setIssuingSlug(template.slug);
    setFeedback(null);
    try {
      const response = await fetch("/api/credentials/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateSlug: template.slug }),
      });
      const payload = (await response.json()) as {
        verificationCode?: string;
        credential?: PublicCredentialRecord["credentialJson"];
        error?: string;
      };
      if (!response.ok || !payload.verificationCode || !payload.credential) {
        setFeedback(payload.error ?? "No fue posible emitir la credencial.");
        return;
      }
      const nextRecord: PublicCredentialRecord = {
        verificationCode: payload.verificationCode,
        template,
        recipientDisplayName: "Estudiante verificado",
        issuedAt: payload.credential.validFrom,
        revoked: false,
        revokedAt: null,
        revocationReason: null,
        credentialJson: payload.credential,
        isDemo: false,
        cryptoVerification: { verified: true, reason: "Firma Ed25519 verificada" },
      };
      setIssuedList((prev) => [nextRecord, ...prev]);
      setFeedback(`Credencial emitida con código ${payload.verificationCode}.`);
    } catch {
      setFeedback("No pudimos contactar al emisor en este momento.");
    } finally {
      setIssuingSlug(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Billetera de Credenciales Verificables
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Certificaciones Open Badges 3.0 & W3C VC 2.0
          </h1>
          <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
            Completa los módulos evaluados para emitir insignias criptográficas firmadas con Ed25519,
            PNG horneado con metadatos <code className="font-mono">iTXt</code>, diploma PDF con código
            QR y enlace directo para LinkedIn.
          </p>
        </div>

        <Button asChild variant="secondary" size="sm">
          <Link href={`/verify/${DEMO_CREDENTIAL_CODE}`}>
            <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Ver ejemplo verificable</span>
          </Link>
        </Button>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
        >
          {feedback}
        </div>
      )}

      {/* Progreso por plantilla */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Catálogo de insignias y progreso
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {BADGE_TEMPLATES.map((template) => {
            const doneCount = template.requiredLessonSlugs.filter((s) => completedSet.has(s)).length;
            const totalCount = template.requiredLessonSlugs.length;
            const pct = Math.round((doneCount / Math.max(1, totalCount)) * 100);
            const eligible = doneCount >= totalCount;
            const existing = issuedList.find((c) => c.template.slug === template.slug && !c.isDemo);

            return (
              <div
                key={template.slug}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)]"
                      style={{ backgroundColor: `${template.accentHex}20`, color: template.accentHex }}
                    >
                      <Award className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <Badge tone={existing ? "success" : eligible ? "python" : "neutral"}>
                      {existing ? "Emitida" : eligible ? "Lista para emitir" : `${pct}% completado`}
                    </Badge>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold">{template.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {template.description}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>Lecciones requeridas</span>
                      <span className="font-mono">
                        {doneCount}/{totalCount}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: template.accentHex }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {template.alignments.map((al) => (
                      <span
                        key={al.targetCode}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                      >
                        {al.targetFramework} · {al.targetCode}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-4">
                  {existing ? (
                    <Button asChild size="sm" variant="secondary">
                      <Link href={`/verify/${existing.verificationCode}`}>
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                        <span>Ver credencial</span>
                      </Link>
                    </Button>
                  ) : eligible && isAuthenticated ? (
                    <Button
                      size="sm"
                      onClick={() => void handleIssue(template)}
                      disabled={issuingSlug === template.slug}
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {issuingSlug === template.slug ? "Firmando Ed25519..." : "Emitir credencial"}
                      </span>
                    </Button>
                  ) : (
                    <Button asChild size="sm" variant="secondary">
                      <Link href="/aprender">
                        <span>{isAuthenticated ? "Completar lecciones" : "Explorar currículo"}</span>
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Credenciales emitidas + demo verificable */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Credenciales disponibles para descarga y verificación
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {issuedList.map((cred) => {
            const verifyUrl = `${origin}/verify/${cred.verificationCode}`;
            const linkedinUrl = buildLinkedInAddCertificationUrl({
              name: cred.template.name,
              verificationCode: cred.verificationCode,
              verifyUrl,
              issuedAtIso: cred.issuedAt,
            });

            return (
              <div
                key={cred.verificationCode}
                className="rounded-2xl border border-emerald-500/25 bg-[var(--bg-surface)] p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="success">
                        {cred.isDemo ? "Ejemplo verificable" : "Emitida"}
                      </Badge>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {cred.verificationCode}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold">{cred.template.name}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Titular: {cred.recipientDisplayName} · Emitida el {cred.issuedAt.slice(0, 10)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="secondary">
                    <Link href={`/verify/${cred.verificationCode}`}>
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Verificar</span>
                    </Link>
                  </Button>

                  <Button asChild size="sm" variant="outline">
                    <a href={`/api/credentials/${cred.verificationCode}/pdf`} target="_blank" rel="noreferrer">
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Diploma PDF + QR</span>
                    </a>
                  </Button>

                  <Button asChild size="sm" variant="outline">
                    <a href={`/api/credentials/${cred.verificationCode}/png`} download>
                      <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>PNG horneado</span>
                    </a>
                  </Button>

                  <Button asChild size="sm" variant="ghost">
                    <a href={linkedinUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Agregar a LinkedIn</span>
                    </a>
                  </Button>

                  <Button asChild size="sm" variant="ghost">
                    <a href="/.well-known/did.json" target="_blank" rel="noreferrer">
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>DID Emisor</span>
                    </a>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
