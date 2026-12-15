"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CrmSidebar } from "@/components/CrmSidebar";
import { Button, Field, StatusBadge } from "@/components/ui";
import { getStoredAuth, type AuthResponse } from "@/lib/api";

interface Membro {
  nome: string;
  papel: string;
  twoFa: string;
  ultimoAcesso: string;
  status: string;
}

const MATRIZ = [
  { perm: "Ver estoque", dono: true, gerente: true, vendedor: true, financeiro: true },
  { perm: "Alterar preço", dono: true, gerente: true, vendedor: false, financeiro: false },
  { perm: "Marcar vendido", dono: true, gerente: true, vendedor: true, financeiro: false },
  { perm: "Ver financeiro", dono: true, gerente: true, vendedor: false, financeiro: true },
  { perm: "Gerenciar equipe", dono: true, gerente: false, vendedor: false, financeiro: false },
  { perm: "Gerenciar plano", dono: true, gerente: false, vendedor: false, financeiro: false },
];

export default function CrmEquipePage() {
  const router = useRouter();
  const [auth, setAuth] = useState<AuthResponse | null>(null);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteNome, setInviteNome] = useState("");
  const [invitePapel, setInvitePapel] = useState("Vendedor");
  const [membros, setMembros] = useState<Membro[]>([]);

  useEffect(() => {
    const stored = getStoredAuth();
    if (!stored) {
      router.replace("/entrar");
      return;
    }
    setAuth(stored);
    setMembros([
      {
        nome: stored.usuario.nome,
        papel: "Dono",
        twoFa: "Ativo",
        ultimoAcesso: "Agora",
        status: "Ativo",
      },
    ]);
  }, [router]);

  function handleConvidar(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteNome.trim()) return;
    setMembros((prev) => [
      ...prev,
      {
        nome: inviteNome.trim(),
        papel: invitePapel,
        twoFa: invitePapel === "Dono" || invitePapel === "Gerente" ? "Obrigatório" : "Opcional",
        ultimoAcesso: "—",
        status: "Convidado",
      },
    ]);
    setInviteNome("");
    setShowInvite(false);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] lg:flex-row">
      <CrmSidebar subtitle="CRM" />
      <main className="flex-1 p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
              Equipe e permissões
            </h1>
            <p className="text-sm text-[#6B7A99]">
              Loja #{auth?.usuario.lojaId ?? "—"} · RBAC com papéis padrão e 2FA obrigatório para Dono.
            </p>
          </div>
          <Button size="sm" onClick={() => setShowInvite(true)}>
            + Convidar usuário
          </Button>
        </div>

        {/* Tabela de usuários (Page 19) */}
        <section className="overflow-hidden rounded-xl border border-[#C5CEDF] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E8ECF4] bg-[#F4F6FA] text-xs font-semibold text-[#6B7A99] uppercase">
              <tr>
                <th className="px-5 py-3">Usuário</th>
                <th className="px-5 py-3">Papel</th>
                <th className="px-5 py-3">2FA</th>
                <th className="px-5 py-3">Último acesso</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8ECF4]">
              {membros.map((m, i) => (
                <tr key={i}>
                  <td className="px-5 py-3 font-semibold text-[#061430]">{m.nome}</td>
                  <td className="px-5 py-3 text-[#1B2A4A]">{m.papel}</td>
                  <td className="px-5 py-3">
                    <StatusBadge variant={m.twoFa === "Ativo" ? "disponivel" : "vendido"}>
                      {m.twoFa}
                    </StatusBadge>
                  </td>
                  <td className="px-5 py-3 text-[#6B7A99]">{m.ultimoAcesso}</td>
                  <td className="px-5 py-3">
                    <StatusBadge variant={m.status === "Ativo" ? "disponivel" : "reservado"}>
                      {m.status}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Matriz de permissões (Page 19) */}
        <section className="overflow-hidden rounded-xl border border-[#C5CEDF] bg-white p-6">
          <h2 className="mb-4 font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
            Matriz de permissões
          </h2>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E8ECF4] text-xs font-semibold text-[#6B7A99] uppercase">
              <tr>
                <th className="py-2">Permissão</th>
                <th className="py-2 text-center">Dono</th>
                <th className="py-2 text-center">Gerente</th>
                <th className="py-2 text-center">Vendedor</th>
                <th className="py-2 text-center">Financeiro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8ECF4]">
              {MATRIZ.map((row) => (
                <tr key={row.perm}>
                  <td className="py-3 font-medium text-[#1B2A4A]">{row.perm}</td>
                  {[row.dono, row.gerente, row.vendedor, row.financeiro].map((ok, idx) => (
                    <td key={idx} className="py-3 text-center">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          ok ? "bg-[#1FB784] text-white" : "bg-[#E8ECF4] text-[#6B7A99]"
                        }`}
                      >
                        {ok ? "✓" : "—"}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {showInvite && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061430]/55 p-4">
            <div className="w-full max-w-md rounded-2xl border border-[#C5CEDF] bg-white p-6">
              <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
                Convidar usuário para a loja
              </h2>
              <form onSubmit={handleConvidar} className="mt-4 space-y-4">
                <Field
                  label="Nome do colaborador"
                  required
                  value={inviteNome}
                  onChange={(e) => setInviteNome(e.target.value)}
                />
                <label className="block space-y-1">
                  <span className="text-sm font-semibold text-[#1B2A4A]">Papel</span>
                  <select
                    value={invitePapel}
                    onChange={(e) => setInvitePapel(e.target.value)}
                    className="min-h-11 w-full rounded-xl border border-[#C5CEDF] px-3 text-sm"
                  >
                    <option>Gerente</option>
                    <option>Vendedor</option>
                    <option>Financeiro</option>
                  </select>
                </label>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="secondary" onClick={() => setShowInvite(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit">Enviar convite</Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
