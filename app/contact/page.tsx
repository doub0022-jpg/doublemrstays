import { SITE } from "@/lib/config";
export default function Contact() { return (<main className="pb-24 pt-32"><div className="mx-auto max-w-3xl px-6"><h1 className="text-5xl">Contact</h1><p className="mt-6"><a className="underline" href={`mailto:${SITE.email}`}>{SITE.email}</a></p></div></main>); }
