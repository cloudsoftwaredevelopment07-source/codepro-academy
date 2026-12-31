import { PublicHeader } from "@/components/layout/public-header";

export const metadata = {
  title: "Política de privacidad",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh bg-slate-50">
      <PublicHeader />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold">Política de privacidad</h1>
        <p className="mt-3 text-slate-700">
          Esta política explica cómo CodePro Academy trata datos personales conforme
          a la Ley 787 de Protección de Datos Personales de Nicaragua, el Reglamento
          General de Protección de Datos (GDPR) y la COPPA de Estados Unidos cuando
          resulte aplicable.
        </p>
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Responsable</h2>
          <p className="text-slate-700">
            El responsable del tratamiento es CodePro Academy. Para ejercer derechos
            escribe desde el panel de privacidad de tu perfil o al correo de soporte
            publicado en el despliegue de producción.
          </p>
        </section>
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Datos que tratamos</h2>
          <ul className="list-disc space-y-2 pl-5 text-slate-700">
            <li>Identificación de cuenta: nombre, correo y proveedor de acceso.</li>
            <li>Año de nacimiento y constancia de consentimiento o autorización parental.</li>
            <li>Progreso de lecciones, predicciones PRIMM, borradores y entregas de código.</li>
            <li>Credenciales emitidas, códigos de verificación y estado de revocación.</li>
            <li>Preferencias de interfaz: tamaño de fuente, contraste y ligaduras.</li>
          </ul>
        </section>
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Finalidad y base jurídica</h2>
          <p className="text-slate-700">
            Usamos los datos para prestar el servicio educativo, calificar ejercicios,
            emitir insignias verificables, proteger la plataforma y cumplir obligaciones
            legales. La base es la ejecución del contrato educativo y el consentimiento
            informado que aceptas al registrarte.
          </p>
        </section>
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Menores de edad</h2>
          <p className="text-slate-700">
            Una cuenta autónoma requiere 16 años o más. Entre 13 y 15 años solo se
            admite el registro con autorización de madre, padre o tutor. No recopilamos
            de forma consciente datos de menores de 13 años.
          </p>
        </section>
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Google OAuth</h2>
          <p className="text-slate-700">
            Si eliges Continuar con Google, solicitamos únicamente los alcances no
            sensibles openid, email y profile. No pedimos acceso a Gmail, Drive ni
            contactos.
          </p>
        </section>
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Derechos</h2>
          <p className="text-slate-700">
            Puedes acceder, rectificar, exportar y eliminar tus datos. Desde
            /perfil/privacidad puedes descargar un archivo JSON y solicitar el derecho
            al olvido. Las credenciales públicas pueden revocarse mediante la lista de
            estado Bitstring para que /verify deje de mostrarlas como activas.
          </p>
        </section>
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Conservación y encargados</h2>
          <p className="text-slate-700">
            Conservamos la cuenta mientras esté activa. Usamos Supabase para
            autenticación y base de datos, Vercel para el alojamiento y, cuando están
            configurados, OnlineCompiler.io para ejecutar código y Upstash para limitar
            abuso. No vendemos datos personales.
          </p>
        </section>
      </main>
    </div>
  );
}
