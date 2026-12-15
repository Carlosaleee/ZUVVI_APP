import { Navbar } from "@/components/Navbar";

export default function CrmPage() {
  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#1B2A4A]">
          CRM da Loja
        </h1>
        <p className="mt-2 text-[#6B7A99]">
          Área autenticada multi-tenant (estoque FIPE, limites de plano 20/40, leads e funil Kanban).
        </p>
      </main>
    </div>
  );
}
