import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  ShieldCheck,
} from "lucide-react";
import { PublicNavbar } from "@/components/landing/public-navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getRequestOrigin } from "@/lib/auth/get-url";
import { getAuthenticatedUser } from "@/lib/auth/require-user";
import { buildLinkedInAddCertificationUrl } from "@/lib/credentials/linkedin";
import { verifyOb3Credential } from "@/lib/credentials/ob3-issuer";
import { getPublicCredentialByCode } from "@/lib/credentials/store";

export const dynamic = "force-dynamic";

type Params = Promise<{ code: string }>;

export default async function VerifyCredentialPage({ params }: { params: Params }) {
  const { code } = await params;
  const [origin, user] = await Promise.all([getRequestOrigin(), getAuthenticatedUser()]);
  const record = await getPublicCredentialByCode(code, origin);
  if (!record) notFound();

  const verification = await verifyOb3Credential(record.credentialJson, origin);
  const verifyUrl = `${origin}/verify/${record.verificationCode}`;
  const linkedinUrl = buildLinkedInAddCertificationUrl({
    name: record.template.name,
    verificationCode: record.verificationCode,
    verifyUrl,
    issuedAtIso: record.issuedAt,
  });

  const isValid = verification.verified && !record.revoked;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PublicNavbar isAuthenticated={Boolean(user)} />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-2xl space-y-6">
          {/* Estado criptográfico */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
            <div className="flex items-center gap-3">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-subtle)]"
                style={{
                  backgroundColor: `${record.template.accentHex}20`,
                  color: record.template.accentHex,
                }}
              >
                <Award className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                  Verificador Open Badges 3.0 · W3C VC 2.0
                </p>
                <h1 className="text-xl font-bold sm:text-2xl">{record.template.name}</h1>
              </div>
            </div>

            {record.revoked ? (
              <Badge tone="danger">
                <AlertTriangle className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Credencial revocada
              </Badge>
            ) : isValid ? (
              <Badge tone="success">
                <CheckCircle2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Firma Ed25519 verificada
              </Badge>
            ) : (
              <Badge tone="warning">
                <ShieldCheck className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Modo vista previa sin clave privada de producción
              </Badge>
            )}
          </div>

          {/* Datos del titular y emisión */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Titular
              </p>
              <p className="mt-1 text-base font-semibold">{record.recipientDisplayName}</p>
              <p className="mt-2 font-mono text-[11px] break-all text-[var(--text-muted)]">
                Hash SHA-256 con sal:{" "}
                {record.credentialJson.credentialSubject.identifier[0]?.identityHash}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Emisor y validez
              </p>
              <p className="mt-1 text-sm font-semibold">{record.credentialJson.issuer.name}</p>
              <p className="mt-1 font-mono text-[11px] break-all text-[var(--text-muted)]">
                DID: {record.credentialJson.issuer.id}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Emitida: {record.issuedAt.slice(0, 10)} · Código:{" "}
                <span className="font-mono">{record.verificationCode}</span>
              </p>
            </div>
          </div>

          {/* Descripción y criterios */}
          <div className="space-y-2">
            <h2 className="text-sm font-semibold">Descripción y criterios evaluados</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {record.template.description}
            </p>
            <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              {record.template.criteriaNarrative}
            </p>
          </div>

          {/* Alineaciones */}
          <div className="space-y-2">
            <h2 className="text-sm font-semibold">Alineación de marcos internacionales</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              {record.template.alignments.map((al) => (
                <div
                  key={al.targetCode}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                    {al.targetFramework}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-[var(--text-primary)]">
                    {al.targetCode}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{al.targetName}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Acciones */}
          <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--border-subtle)] pt-5">
            <Button asChild size="sm">
              <a href={`/api/credentials/${record.verificationCode}/pdf`} target="_blank" rel="noreferrer">
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Descargar PDF con QR</span>
              </a>
            </Button>

            <Button asChild size="sm" variant="secondary">
              <a href={`/api/credentials/${record.verificationCode}/png`} download>
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
                <span>Descargar PNG horneado (iTXt)</span>
              </a>
            </Button>

            <Button asChild size="sm" variant="outline">
              <a href={linkedinUrl} target="_blank" rel="noreferrer">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>Agregar a LinkedIn</span>
              </a>
            </Button>

            <Button asChild size="sm" variant="ghost">
              <Link href="/certificados">Volver a certificados</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
