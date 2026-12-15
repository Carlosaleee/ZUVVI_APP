"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getStoredAuth, type AuthResponse } from "@/lib/api";

export function Navbar() {
  const [auth, setAuth] = useState<AuthResponse | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setAuth(getStoredAuth());
  }, []);

  const painelHref = auth?.usuario?.tipo === "REPRESENTANTE"
    ? "/representante"
    : auth?.usuario?.tipo === "ADMIN_ZUVVI"
    ? "/admin"
    : auth?.usuario?.lojaId
    ? "/crm"
    : "/meus-anuncios";

  return (
    <header className="border-b border-[#C5CEDF] bg-white">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6 lg:gap-8">
          <button
            type="button"
            aria-label="Abrir menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[#E8ECF4] text-[#061430] md:hidden"
          >
            ☰
          </button>

          <Link
            href="/"
            className="flex items-center gap-2 font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]"
          >
            <span className="inline-block h-5 w-5 -skew-x-12 rounded-sm bg-[#F5622D]" />
            <span>ZUVVI</span>
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-6 md:flex">
            <Link href="/busca" className="text-sm font-semibold text-[#1B2A4A] hover:text-[#F5622D]">
              Comprar
            </Link>
            <Link href="/anunciar" className="text-sm font-semibold text-[#1B2A4A] hover:text-[#F5622D]">
              Vender
            </Link>
            <Link
              href="/busca?origem=LOJA"
              className="text-sm font-semibold text-[#1B2A4A] hover:text-[#F5622D]"
            >
              Lojas
            </Link>
            <Link
              href="/meus-anuncios"
              className="text-sm font-semibold text-[#1B2A4A] hover:text-[#F5622D]"
            >
              Meus anúncios
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {auth ? (
            <Link
              href={painelHref}
              className="inline-flex min-h-11 items-center justify-center rounded-full border-[1.5px] border-[#C5CEDF] bg-white px-5 text-sm font-semibold text-[#1B2A4A] hover:border-[#F5622D]"
            >
              Meu painel
            </Link>
          ) : (
            <Link
              href="/entrar"
              className="inline-flex min-h-11 items-center justify-center rounded-full border-[1.5px] border-[#C5CEDF] bg-white px-5 text-sm font-semibold text-[#1B2A4A] hover:border-[#F5622D]"
            >
              Entrar
            </Link>
          )}
          <Link
            href="/anunciar"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#F5622D] px-5 text-sm font-semibold text-white hover:opacity-95"
          >
            Anunciar grátis
          </Link>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#E8ECF4] bg-white px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            <Link href="/busca" onClick={() => setMenuOpen(false)} className="py-1 font-semibold text-[#1B2A4A]">
              Comprar
            </Link>
            <Link href="/anunciar" onClick={() => setMenuOpen(false)} className="py-1 font-semibold text-[#1B2A4A]">
              Vender (Particular)
            </Link>
            <Link href="/busca?origem=LOJA" onClick={() => setMenuOpen(false)} className="py-1 font-semibold text-[#1B2A4A]">
              Lojas
            </Link>
            <Link href="/meus-anuncios" onClick={() => setMenuOpen(false)} className="py-1 font-semibold text-[#1B2A4A]">
              Meus anúncios
            </Link>
            <Link href="/entrar" onClick={() => setMenuOpen(false)} className="py-1 font-semibold text-[#F5622D]">
              Entrar / Cadastrar
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
