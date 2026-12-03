"use client";
import { useActionState } from "react";
export default function AuthForm({ action, register = false, next = "" }: { action: (s: string | null, fd: FormData) => Promise<string | null>; register?: boolean; next?: string }) {
  const [msg, run, pending] = useActionState(action, null);
  const f = (n: string, l: string, t = "text") => (<div><label className="label" htmlFor={n}>{l}</label><input id={n} name={n} type={t} required className="field" autoComplete={n} /></div>);
  return (
    <form action={run} className="mx-auto max-w-md space-y-4">
      <input type="hidden" name="next" value={next} />
      {register && f("name", "Full name")}{f("email", "Email", "email")}{f("password", "Password", "password")}
      <button disabled={pending} className="btn-dark w-full">{register ? "Create account" : "Sign in"}</button>
      {msg && <p role="status" className="text-sm">{msg}</p>}
    </form>
  );
}
