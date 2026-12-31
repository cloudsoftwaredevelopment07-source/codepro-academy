"use client";

import { useEffect, useState } from "react";
import { flushSyncQueue } from "@/lib/offline/sync-queue";
import { Button } from "@/components/ui/button";

export function OfflineSync() {
  const [online, setOnline] = useState(true);
  const [persistMessage, setPersistMessage] = useState("");

  useEffect(() => {
    const sync = () => {
      void flushSyncQueue(async (item) => {
        const response = await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lessonId: item.payload.lessonId ?? "",
            primmStage: item.payload.primmStage ?? "predict",
            predictionText: item.payload.predictionText,
          }),
        });
        return response.ok;
      });
    };

    const update = () => setOnline(navigator.onLine);
    update();
    sync();
    window.addEventListener("online", () => {
      update();
      sync();
    });
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  async function requestPersist() {
    if (!navigator.storage?.persist) {
      setPersistMessage("Este navegador no permite solicitar persistencia.");
      return;
    }
    const granted = await navigator.storage.persist();
    setPersistMessage(
      granted
        ? "El almacenamiento local quedó persistente en este dispositivo."
        : "El navegador no concedió persistencia; los borradores siguen en IndexedDB.",
    );
  }

  return (
    <div className="border-b border-slate-200 bg-white px-4 py-2 text-sm text-slate-700">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2">
        <p>{online ? "Conectado. El progreso se sincroniza al abrir la app." : "Sin conexión. Guardamos tu avance en este dispositivo."}</p>
        <Button type="button" variant="outline" onClick={() => void requestPersist()}>
          Conservar datos en este dispositivo
        </Button>
      </div>
      {persistMessage ? <p className="mx-auto mt-1 max-w-6xl text-xs">{persistMessage}</p> : null}
    </div>
  );
}
