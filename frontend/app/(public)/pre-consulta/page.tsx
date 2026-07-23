import { PreConsultaForm } from "@/components/modules/nutricionista/pre-consulta/PreConsultaForm";

export default function PreConsultaPage() {
  return (
    <main className="min-h-screen px-3 py-6 sm:px-6 sm:py-10">
      <header className="mx-auto mb-6 max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-sage">Regina Britto Nutricionista</p>
        <h1 className="mt-2 text-3xl font-bold">Pré-consulta nutricional</h1>
        <p className="mt-2 text-sm text-brand-sage">Reserve alguns minutos para contar um pouco sobre você.</p>
      </header>
      <PreConsultaForm />
    </main>
  );
}
