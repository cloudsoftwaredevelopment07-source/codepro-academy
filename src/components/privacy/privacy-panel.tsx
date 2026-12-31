"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function PrivacyPanel() {
  const [message, setMessage] = useState("");

  async function exportData() {
    const response = await fetch("/api/privacy/export");
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "codepro-datos.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function deleteAccount(revokePublicCredentials: boolean) {
    const response = await fetch("/api/privacy/delete-account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        keepDownloadedArchive: true,
        revokePublicCredentials,
      }),
    });
    const payload: unknown = await response.json();
    setMessage(JSON.stringify(payload));
  }

  return (
    <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <Button type="button" onClick={() => void exportData()}>
        Exportar mis datos
      </Button>
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="danger" onClick={() => void deleteAccount(true)}>
          Eliminar cuenta y revocar vista pública
        </Button>
        <Button type="button" variant="outline" onClick={() => void deleteAccount(false)}>
          Eliminar cuenta y conservar solo el hash
        </Button>
      </div>
      {message ? <p className="text-sm text-slate-700">{message}</p> : null}
    </div>
  );
}
