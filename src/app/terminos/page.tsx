import { PublicHeader } from "@/components/layout/public-header";

export const metadata = {
  title: "Términos de uso",
};

export default function TermsPage() {
  return (
    <div className="min-h-dvh bg-slate-50">
      <PublicHeader />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold">Términos de uso</h1>
        <p className="mt-3 text-slate-700">
          Al crear una cuenta en CodePro Academy aceptas estas condiciones. El
          servicio ofrece formación en programación, laboratorios de código y
          credenciales de competencia. No sustituye un título universitario ni una
          certificación laboral regulada.
        </p>
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Uso permitido</h2>
          <p className="text-slate-700">
            Debes usar la plataforma para aprender y practicar. Está prohibido
            intentar leer pruebas ocultas, alterar reportes de calificación, atacar
            la infraestructura o compartir tu cuenta.
          </p>
        </section>
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Código enviado</h2>
          <p className="text-slate-700">
            El código que ejecutas puede procesarse en tu navegador con Pyodide o en
            un sandbox remoto sin red. Conservamos entregas calificadas para mostrar
            tu progreso y emitir evidencias de aprendizaje.
          </p>
        </section>
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Credenciales</h2>
          <p className="text-slate-700">
            Las insignias Open Badges 3.0 acreditan que superaste criterios
            publicados. CodePro Academy puede revocar una credencial si detecta
            fraude o si solicitas el derecho al olvido sobre la vista pública.
          </p>
        </section>
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Disponibilidad</h2>
          <p className="text-slate-700">
            Algunos servicios externos pueden estar pendientes de configuración. En
            ese caso la plataforma informa el estado y mantiene disponibles las
            funciones que no dependen de esas claves, como la lectura del currículo
            local y la ejecución de Python en el navegador.
          </p>
        </section>
      </main>
    </div>
  );
}
