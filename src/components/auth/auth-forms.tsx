"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  loginAction,
  recoverAction,
  registerAction,
  signInWithGoogleAction,
  type ActionState,
} from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: ActionState = {};

export function GoogleButton({ next = "/dashboard" }: { next?: string }) {
  return (
    <form action={signInWithGoogleAction}>
      <input type="hidden" name="next" value={next} />
      <Button type="submit" variant="outline" className="w-full">
        Continuar con Google
      </Button>
    </form>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, initialState);
  return (
    <div className="space-y-4">
      <GoogleButton next={next} />
      <p className="text-center text-sm text-slate-500">o entra con tu correo</p>
      <form action={action} className="space-y-3">
        <input type="hidden" name="next" value={next ?? "/dashboard"} />
        <div>
          <Label htmlFor="email">Correo</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        {state.error ? <p className="text-sm text-rose-700">{state.error}</p> : null}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Entrando…" : "Entrar"}
        </Button>
      </form>
      <p className="text-sm text-slate-600">
        <Link href="/recuperar-contrasena" className="text-teal-800 underline">
          Olvidé mi contraseña
        </Link>
        {" · "}
        <Link href="/registro" className="text-teal-800 underline">
          Crear cuenta
        </Link>
      </p>
    </div>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initialState);
  return (
    <div className="space-y-4">
      <GoogleButton />
      <p className="text-center text-sm text-slate-500">o regístrate con correo</p>
      <form action={action} className="space-y-3">
        <div>
          <Label htmlFor="fullName">Nombre completo</Label>
          <Input id="fullName" name="fullName" autoComplete="name" required />
        </div>
        <div>
          <Label htmlFor="email">Correo</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </div>
        <div>
          <Label htmlFor="birthYear">Año de nacimiento</Label>
          <Input id="birthYear" name="birthYear" type="number" min={1920} max={2026} required />
        </div>
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input type="checkbox" name="consentAccepted" className="mt-1 h-5 w-5" required />
          <span>
            Acepto el tratamiento de mis datos según la{" "}
            <Link href="/privacidad" className="text-teal-800 underline">
              política de privacidad
            </Link>{" "}
            y los{" "}
            <Link href="/terminos" className="text-teal-800 underline">
              términos
            </Link>
            . Tengo 16 años o más, o cuento con autorización de mi madre, padre o tutor.
          </span>
        </label>
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input type="checkbox" name="parentalAuthorization" className="mt-1 h-5 w-5" />
          <span>Tengo entre 13 y 15 años y cuento con autorización parental o de tutoría.</span>
        </label>
        {state.error ? <p className="text-sm text-rose-700">{state.error}</p> : null}
        {state.success ? <p className="text-sm text-teal-800">{state.success}</p> : null}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Creando cuenta…" : "Crear cuenta"}
        </Button>
      </form>
    </div>
  );
}

export function RecoverForm() {
  const [state, action, pending] = useActionState(recoverAction, initialState);
  return (
    <form action={action} className="space-y-3">
      <div>
        <Label htmlFor="email">Correo de la cuenta</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      {state.error ? <p className="text-sm text-rose-700">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-teal-800">{state.success}</p> : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Enviando…" : "Enviar enlace"}
      </Button>
    </form>
  );
}
