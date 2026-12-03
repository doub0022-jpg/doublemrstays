import AuthForm from "@/components/AuthForm";
import { register } from "@/app/login/actions";
export default function Register() { return (<main className="px-6 pb-24 pt-36"><h1 className="mb-8 text-center text-4xl">Create your account</h1><AuthForm action={register} register /></main>); }
