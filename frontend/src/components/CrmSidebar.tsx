"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { setStoredAuth } from "@/lib/api";

const NAV_ITEMS = [
  { href: "/crm", label: "Dashboard" },
  { href: "/crm/estoque", label: "Estoque e anúncios" },
  { href: "/crm/funil", label: "Funil de vendas" },
  { href: "/representante", label: "Portal Representante" },
];

export function CrmSidebar({ subtitle = "CRM Automotivo" }: { subtitle?: string }) {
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
          className="font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#F5622D]"
        >
          ZUVVI
        </Link>
        <p className="mt-1 text-sm font-semibold text-[#8FA3C4]">{subtitle}</p>
      </div>

      <div className="mb-4 h-px bg-[#22406F]" />

      <nav aria-label="Menu CRM" className="flex flex-1 flex-row flex-wrap gap-2 lg:flex-col">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-11 items-center rounded-lg px-3.5 text-sm font-semibold transition ${
                active
                  ? "bg-[#112B57] text-[#F5622D]"
                  : "text-[#B9C6DE] hover:bg-[#0B1F44] hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 flex flex-col gap-2">
        <Link
          href="/"
          className="flex min-h-11 items-center justify-center rounded-lg border border-[#3A5588] px-3.5 text-sm font-semibold text-[#B9C6DE] hover:border-[#F5622D] hover:text-white"
        >
          Voltar ao Marketplace
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg text-sm font-semibold text-[#8FA3C4] hover:text-white"
        >
          Sair da conta
        </button>
      </div>
    </aside>
  );
}
