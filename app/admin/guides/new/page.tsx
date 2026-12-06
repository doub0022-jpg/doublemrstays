import GuideForm from"@/components/GuideForm";import{requireModule}from"@/lib/auth";
export default async function NewGuide(){await requireModule("guides");return <section><p className="eyebrow">EDITORIAL</p><h1 className="mb-6 mt-2 font-display text-4xl">New guide</h1><GuideForm/></section>}
