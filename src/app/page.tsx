import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-slate-50">
      <PublicHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-800">
          Academia de programación en español
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-slate-950 md:text-5xl">
          Aprende a programar desde cero con práctica guiada en Python, Java y C#
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-700">
          CodePro Academy es una plataforma educativa para personas que empiezan sin
          experiencia previa y quieren llegar a un nivel intermedio-avanzado. Cada
          lección combina predicción, ejecución, investigación, modificación y un
          reto final calificado.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/registro">Empezar ahora</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/aprender">Ver el catálogo</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/aprender/m0-pensamiento-computacional/algoritmo-y-descomposicion">
              Probar el Módulo 0
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/glosario">Explorar el glosario</Link>
          </Button>
        </div>

        <section className="mt-12 grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-xl font-semibold">Python 3.14</h2>
            <p className="mt-2 text-slate-700">
              Tronco principal: pensamiento computacional, variables como referencias,
              control de flujo, funciones y laboratorios con pytest.
            </p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-xl font-semibold">Java 25 LTS</h2>
            <p className="mt-2 text-slate-700">
              Puente desde Python hacia Java 25, incluyendo archivos fuente compactos
              con JEP 512: <code>void main()</code> e <code>IO.println</code>.
            </p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-xl font-semibold">C# 14 / .NET 10</h2>
            <p className="mt-2 text-slate-700">
              Especialización con instrucciones de nivel superior, tipado estático y
              comparación de falsos amigos frente a Python y Java.
            </p>
          </article>
        </section>

        <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-2xl font-semibold">Cómo funciona una lección</h2>
          <ol className="mt-4 grid gap-3 md:grid-cols-5">
            {[
              ["Predict", "Anticipas qué hará el código antes de ejecutarlo."],
              ["Run", "Ejecutas el ejemplo y contrastas tu predicción."],
              ["Investigate", "Rastreas valores y ordenas piezas de código."],
              ["Modify", "Cambias el programa con retos incrementales."],
              ["Make", "Resuelves un ejercicio calificado con pruebas."],
            ].map(([title, text]) => (
              <li key={title} className="rounded-xl bg-slate-50 p-3">
                <p className="font-semibold text-teal-900">{title}</p>
                <p className="mt-1 text-sm text-slate-700">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12 text-sm text-slate-600">
          <p>
            CodePro Academy solicita a Google únicamente los alcances{" "}
            <strong>openid</strong>, <strong>email</strong> y <strong>profile</strong>{" "}
            para crear tu sesión. Consulta la{" "}
            <Link href="/privacidad" className="text-teal-800 underline">
              política de privacidad
            </Link>{" "}
            y los{" "}
            <Link href="/terminos" className="text-teal-800 underline">
              términos de uso
            </Link>
            .
          </p>
        </section>
      </main>
    </div>
  );
}
