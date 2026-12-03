import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { login } from "./actions";
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (<main className="px-6 pb-24 pt-36"><h1 className="mb-8 text-center text-4xl">Sign in</h1><AuthForm action={login} next={next} />
    <p className="mt-6 text-center text-sm">New here? <Link className="underline" href="/register">Create an account</Link></p></main>);
}
