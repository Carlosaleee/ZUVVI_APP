"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button, Chip, Field } from "@/components/ui";
import { apiFetch, type AuthResponse, setStoredAuth } from "@/lib/api";

type TabMode = "login" | "cadastro-loja" | "cadastro-particular";

function EntrarContent() {
  const params = useSearchParams();
  const router = useRouter();
  const initialTab = (params.get("tab") as TabMode) || "login";
  const [tab, setTab] = useState<TabMode>(initialTab);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Login
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  // Cadastro Loja
  const [razaoSocial, setRazaoSocial] = useState("");
  const [nomeFantasia, setNomeFantasia] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [cidade, setCidade] = useState("São Paulo");
  const [uf, setUf] = useState("SP");
  const [nomeResponsavel, setNomeResponsavel] = useState("");

  function redirectByRole(auth: AuthResponse) {
    if (auth.usuario.tipo === "REPRESENTANTE" || auth.usuario.roles.includes("REPRESENTANTE")) {
      router.push("/representante");
    } else if (auth.usuario.lojaId) {
      router.push("/crm");
    } else {
      router.push("/");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      let auth: AuthResponse;
      if (tab === "login") {
        auth = await apiFetch<AuthResponse>("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, senha }),
        });
      } else if (tab === "cadastro-loja") {
        auth = await apiFetch<AuthResponse>("/auth/cadastro/loja", {
          method: "POST",
          body: JSON.stringify({
            razaoSocial,
            nomeFantasia,
            cnpj: cnpj.replace(/\D/g, ""),
            emailLoja: email,
            cidade,
            uf: uf.toUpperCase(),
            nomeResponsavel,
            emailResponsavel: email,
            senha,
            aceiteTermos: true,
          }),
        });
      } else {
        auth = await apiFetch<AuthResponse>("/auth/cadastro/particular", {
          method: "POST",
          body: JSON.stringify({
            nome: nomeResponsavel,
            email,
            senha,
            aceiteTermos: true,
          }),
        });
      }
      setStoredAuth(auth);
      redirectByRole(auth);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao autenticar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#061430] px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="font-[family-name:var(--font-poppins)] text-3xl font-bold text-[#F5622D]"
          >
            ZUVVI
          </Link>
          <Link href="/" className="text-sm font-semibold text-[#6B7A99] hover:text-[#1B2A4A]">
            Voltar ao Marketplace
          </Link>
        </div>

        <h1 className="mt-4 font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#1B2A4A]">
          Acesso e cadastro
        </h1>

        <div className="mt-4 flex flex-wrap gap-2">
          <Chip active={tab === "login"} onClick={() => setTab("login")}>
            Entrar
          </Chip>
          <Chip active={tab === "cadastro-loja"} onClick={() => setTab("cadastro-loja")}>
            Sou lojista
          </Chip>
          <Chip active={tab === "cadastro-particular"} onClick={() => setTab("cadastro-particular")}>
            Sou particular
          </Chip>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {tab === "cadastro-loja" ? (
            <>
              <Field
                label="Razão social"
                required
                value={razaoSocial}
                onChange={(e) => setRazaoSocial(e.target.value)}
                placeholder="Premium Motors Ltda"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Nome fantasia"
                  required
                  value={nomeFantasia}
                  onChange={(e) => setNomeFantasia(e.target.value)}
                  placeholder="Premium Motors"
                />
                <Field
                  label="CNPJ (14 dígitos)"
                  required
                  value={cnpj}
                  onChange={(e) => setCnpj(e.target.value)}
                  placeholder="12345678000199"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-[1fr_90px]">
                <Field
                  label="Cidade"
                  required
                  value={cidade}
                  onChange={(e) => setCidade(e.target.value)}
                />
                <Field
                  label="UF"
                  required
                  maxLength={2}
                  value={uf}
                  onChange={(e) => setUf(e.target.value)}
                />
              </div>
            </>
          ) : null}

          {tab !== "login" ? (
            <Field
              label={tab === "cadastro-loja" ? "Nome do responsável" : "Seu nome completo"}
              required
              value={nomeResponsavel}
              onChange={(e) => setNomeResponsavel(e.target.value)}
              placeholder="Carlos Alexandre"
            />
          ) : null}

          <Field
            label="E-mail"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="contato@zuvvi.com.br"
          />

          <Field
            label="Senha (mín. 8 caracteres)"
            type="password"
            required
            minLength={8}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="••••••••"
          />

          {error ? <p className="text-sm font-semibold text-[#E5484D]">{error}</p> : null}

          <Button type="submit" disabled={loading} className="w-full">
            {loading
              ? "Processando..."
              : tab === "login"
                ? "Entrar"
                : "Criar conta e continuar"}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function EntrarPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#061430]" />}>
      <EntrarContent />
    </Suspense>
  );
}
