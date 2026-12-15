"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { setStoredAuth } from "@/lib/api";

const CRM_NAV_ITEMS = [
  { href: "/crm", label: "Dashboard" },
  { href: "/crm/estoque", label: "Estoque" },
  { href: "/crm/anuncios", label: "Anúncios" },
  { href: "/crm/leads", label: "Leads" },
  { href: "/crm/funil", label: "Funil" },
  { href: "/crm/clientes", label: "Clientes" },
  { href: "/crm/equipe", label: "Equipe" },
  { href: "/crm/plano", label: "Plano" },
];

export function CrmSidebar({ subtitle = "CRM" }: { subtitle?: string }) {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    setStoredAuth(null);
    router.push("/");
  }

  return (
    <aside className="flex w-full shrink-0 flex-col bg-[#061430] p-6 text-white lg:min-h-screen lg:w-60">
      <div className="pb-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-[family-name:var(--font-poppins)] text-2xl font-bold text-white"
        >
          <span className="inline-block h-5 w-5 -skew-x-12 rounded-sm bg-[#F5622D]" />
          <span>ZUVVI</span>
        </Link>
        <p className="mt-2 text-xs font-bold tracking-[0.18em] text-[#8FA3C4] uppercase">
          {subtitle}
        </p>
      </div>

      <div className="mb-4 h-px bg-[#22406F]" />

      <nav aria-label="Menu CRM" className="flex flex-1 flex-row flex-wrap gap-1.5 lg:flex-col">
        {CRM_NAV_ITEMS.map((item) => {
          const active =
            item.href === "/crm"
              ? pathname === "/crm"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-11 items-center gap-2.5 rounded-lg px-3.5 text-sm font-semibold transition ${
                active
                  ? "border border-[#F5622D]/60 bg-[#112B57] text-white"
                  : "text-[#B9C6DE] hover:bg-[#0B1F44] hover:text-white"
              }`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-sm border ${
                  active ? "border-[#F5622D] bg-[#F5622D]" : "border-[#5D74A0]"
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 flex flex-col gap-2 border-t border-[#22406F] pt-4">
        <Link
          href="/representante"
          className="flex min-h-10 items-center justify-center rounded-lg bg-[#0B1F44] px-3 text-xs font-semibold text-[#B9C6DE] hover:text-white"
        >
          Portal Representante
        </Link>
        <Link
          href="/admin"
          className="flex min-h-10 items-center justify-center rounded-lg bg-[#0B1F44] px-3 text-xs font-semibold text-[#B9C6DE] hover:text-white"
        >
          Painel Admin
        </Link>
        <Link
          href="/"
          className="flex min-h-10 items-center justify-center rounded-lg border border-[#3A5588] px-3 text-xs font-semibold text-[#B9C6DE] hover:border-[#F5622D] hover:text-white"
        >
          Voltar ao Marketplace
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-10 cursor-pointer items-center justify-center rounded-lg text-xs font-semibold text-[#8FA3C4] hover:text-white"
        >
          Sair da conta
        </button>
      </div>
    </aside>
  );
}
