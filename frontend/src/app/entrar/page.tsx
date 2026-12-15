"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Button, Field } from "@/components/ui";
import { apiFetch, setStoredAuth, type AuthResponse } from "@/lib/api";

type Perfil = "comprador" | "particular" | "lojista" | "representante";

const PERFIS: { id: Perfil; title: string; subtitle: string }[] = [
  { id: "comprador", title: "Sou comprador", subtitle: "Salvar favoritos e acompanhar contatos" },
  { id: "particular", title: "Sou particular", subtitle: "Anunciar grátis · até 10 fotos" },
  { id: "lojista", title: "Sou lojista", subtitle: "20 anúncios grátis · perfil e leads" },
  { id: "representante", title: "Sou representante", subtitle: "Entrar com convite da ZUVVI" },
];

function EntrarContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const [perfil, setPerfil] = useState<Perfil>(
    initialTab === "cadastro-loja"
      ? "lojista"
      : initialTab === "cadastro-particular"
      ? "particular"
      : "lojista"
  );
  const [modo, setModo] = useState<"cadastro" | "login">(
    initialTab?.startsWith("cadastro") ? "cadastro" : "login"
  );

  // Shared fields
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");

  // Lojista fields
  const [cnpj, setCnpj] = useState("");
  const [razaoSocial, setRazaoSocial] = useState("");
  const [nomeFantasia, setNomeFantasia] = useState("");
  const [cidade, setCidade] = useState("Registro");
  const [uf, setUf] = useState("SP");
  const [codigoRepresentante, setCodigoRepresentante] = useState("");
  const [lgpd, setLgpd] = useState(true);

  // 2FA / SMS verification UI state (Page 10)
  const [codigo2fa, setCodigo2fa] = useState(["", "", "", "", "", ""]);
  const [smsCodeSent, setSmsCodeSent] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function redirectAfterAuth(res: AuthResponse) {
    setStoredAuth(res);
    if (res.usuario.tipo === "REPRESENTANTE") {
      router.push("/representante");
    } else if (res.usuario.tipo === "ADMIN_ZUVVI") {
      router.push("/admin");
    } else if (res.usuario.lojaId) {
      router.push("/crm");
    } else {
      router.push("/meus-anuncios");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (modo === "login") {
        const res = await apiFetch<AuthResponse>("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, senha }),
        });
        redirectAfterAuth(res);
        return;
      }

      if (perfil === "lojista") {
        const cleanCnpj = cnpj.replace(/\D/g, "");
        if (cleanCnpj.length !== 14) {
          throw new Error("Informe um CNPJ válido com 14 dígitos.");
        }
        const res = await apiFetch<AuthResponse>("/auth/cadastro/loja", {
          method: "POST",
          body: JSON.stringify({
            nomeResponsavel: nome || razaoSocial,
            emailResponsavel: email,
            emailLoja: email,
            senha,
            razaoSocial,
            nomeFantasia: nomeFantasia || razaoSocial,
            cnpj: cleanCnpj,
            cidade,
            uf,
            aceiteTermos: lgpd,
          }),
        });
        redirectAfterAuth(res);
      } else if (perfil === "representante") {
        const cleanDoc = cnpj.replace(/\D/g, "") || "00000000000100";
        const autoCode =
          codigoRepresentante.trim().toUpperCase() ||
          `REP${Date.now().toString().slice(-6)}`;
        await apiFetch("/public/representantes/cadastro", {
          method: "POST",
          body: JSON.stringify({
            nome,
            email,
            senha,
            codigoIndicacao: autoCode,
            tipoPessoa: cleanDoc.length <= 11 ? "PF" : "PJ",
            documento: cleanDoc,
          }),
        });
        const loginRes = await apiFetch<AuthResponse>("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, senha }),
        });
        redirectAfterAuth(loginRes);
      } else {
        const res = await apiFetch<AuthResponse>("/auth/cadastro/particular", {
          method: "POST",
          body: JSON.stringify({
            nome,
            email,
            senha,
            aceiteTermos: lgpd,
          }),
        });
        redirectAfterAuth(res);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível autenticar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-6">
        <p className="text-xs font-bold tracking-[0.14em] text-[#F5622D] uppercase">
          09 / Acesso · Cadastro e login
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-poppins)] text-2xl font-bold text-[#061430]">
          Entre ou crie sua conta na ZUVVI
        </h1>
      </div>

      {/* 3-column layout matching Page 10 */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Column 1: Escolha seu perfil */}
        <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
          <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
            Escolha seu perfil
          </h2>
          <div className="mt-4 space-y-3">
            {PERFIS.map((p) => {
              const selected = perfil === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPerfil(p.id)}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border p-4 text-left transition ${
                    selected
                      ? "border-2 border-[#F5622D] bg-[#FFF8F5]"
                      : "border-[#C5CEDF] bg-white hover:border-[#061430]"
                  }`}
                >
                  <span
                    className={`h-8 w-8 shrink-0 rounded-full ${
                      selected ? "bg-[#F5622D]" : "bg-[#E8ECF4]"
                    }`}
                  />
                  <div>
                    <p className="text-sm font-bold text-[#061430]">{p.title}</p>
                    <p className="text-xs text-[#6B7A99]">{p.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Column 2: Form */}
        <section className="rounded-xl border border-[#C5CEDF] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#E8ECF4] pb-3">
            <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
              {modo === "login"
                ? "Entrar na conta"
                : perfil === "lojista"
                ? "Cadastro de loja"
                : perfil === "representante"
                ? "Cadastro de representante"
                : "Cadastro particular"}
            </h2>
            <button
              type="button"
              onClick={() => setModo(modo === "login" ? "cadastro" : "login")}
              className="cursor-pointer text-xs font-semibold text-[#F5622D] hover:underline"
            >
              {modo === "login" ? "Criar conta" : "Já tem conta? Entrar"}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            {modo === "cadastro" && perfil === "lojista" && (
              <>
                <Field
                  label="CNPJ"
                  required
                  value={cnpj}
                  onChange={(e) => setCnpj(e.target.value)}
                  placeholder="00.000.000/0001-00"
                />
                <Field
                  label="Razão social"
                  required
                  value={razaoSocial}
                  onChange={(e) => setRazaoSocial(e.target.value)}
                  placeholder="Nome empresarial"
                />
                <Field
                  label="Nome fantasia"
                  value={nomeFantasia}
                  onChange={(e) => setNomeFantasia(e.target.value)}
                  placeholder="Ex.: Vale Automóveis"
                />
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <Field
                      label="Cidade"
                      required
                      value={cidade}
                      onChange={(e) => setCidade(e.target.value)}
                    />
                  </div>
                  <Field
                    label="UF"
                    required
                    maxLength={2}
                    value={uf}
                    onChange={(e) => setUf(e.target.value.toUpperCase())}
                  />
                </div>
                <Field
                  label="Código de representante (opcional)"
                  value={codigoRepresentante}
                  onChange={(e) => setCodigoRepresentante(e.target.value)}
                  placeholder="REP-XXXXXX"
                />
              </>
            )}

            {modo === "cadastro" && perfil !== "lojista" && (
              <Field
                label="Nome completo"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Seu nome"
              />
            )}

            {modo === "cadastro" && perfil === "representante" && (
              <Field
                label="Documento fiscal (MEI / PJ)"
                required
                value={cnpj}
                onChange={(e) => setCnpj(e.target.value)}
                placeholder="00.000.000/0001-00"
              />
            )}

            <Field
              label="E-mail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contato@loja.com.br"
            />
            <Field
              label="Senha"
              type="password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••"
            />

            {modo === "cadastro" && perfil !== "representante" && (
              <Field
                label={perfil === "lojista" ? "WhatsApp da loja" : "Celular / WhatsApp"}
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="(13) 9 0000-0000"
              />
            )}

            {modo === "cadastro" && (
              <label className="flex cursor-pointer items-start gap-2 text-xs text-[#6B7A99]">
                <input
                  type="checkbox"
                  checked={lgpd}
                  onChange={(e) => setLgpd(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#F5622D]"
                />
                <span>Aceito os Termos de Uso e a Política de Privacidade (LGPD).</span>
              </label>
            )}

            {error && (
              <p className="rounded-lg bg-[#FEECEC] px-3 py-2 text-xs text-[#E5484D]">{error}</p>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading
                ? "Processando..."
                : modo === "login"
                ? "Entrar"
                : perfil === "lojista"
                ? "Criar conta da loja"
                : "Criar conta"}
            </Button>
          </form>
        </section>

        {/* Column 3: Verificação em duas etapas (Page 10) */}
        <section className="rounded-xl border border-[#C5CEDF] bg-white p-6 space-y-5">
          <div>
            <h2 className="font-[family-name:var(--font-poppins)] text-lg font-bold text-[#061430]">
              Verificação em duas etapas
            </h2>
            <p className="mt-1 text-xs text-[#6B7A99]">
              Enviamos um código para o app autenticador.
            </p>
          </div>

          <div className="grid grid-cols-6 gap-2">
            {codigo2fa.map((digit, i) => (
              <input
                key={i}
                maxLength={1}
                value={digit}
                onChange={(e) => {
                  const next = [...codigo2fa];
                  next[i] = e.target.value;
                  setCodigo2fa(next);
                }}
                aria-label={`Dígito ${i + 1}`}
                className="h-12 rounded-lg border border-[#C5CEDF] text-center font-[family-name:var(--font-mono)] text-lg font-bold text-[#061430] focus:border-[#F5622D] focus:outline-none"
              />
            ))}
          </div>

          <Button type="button" className="w-full" variant="primary">
            Confirmar
          </Button>

          <p className="text-xs text-[#6B7A99]">
            Obrigatório para: dono de loja, administrador e representante.
          </p>

          <div className="rounded-xl border border-[#E8ECF4] bg-[#F4F6FA] p-4 space-y-3">
            <div>
              <p className="text-sm font-bold text-[#061430]">Particular</p>
              <p className="text-xs text-[#6B7A99]">
                Confirmação por SMS no celular antes de anunciar.
              </p>
            </div>
            <div className="flex gap-2">
              <input
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="(13) 9 0000-0000"
                className="min-h-10 flex-1 rounded-lg border border-[#C5CEDF] bg-white px-3 text-xs text-[#1B2A4A]"
              />
              <Button
                type="button"
                size="sm"
                variant="dark"
                onClick={() => setSmsCodeSent(true)}
              >
                {smsCodeSent ? "Enviado" : "Enviar código"}
              </Button>
            </div>
          </div>

          <p className="text-[11px] text-[#6B7A99]">
            Bloqueio progressivo após tentativas inválidas.
          </p>
        </section>
      </div>
    </main>
  );
}

export default function EntrarPage() {
  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <Navbar />
      <Suspense fallback={<div className="mx-auto max-w-7xl px-6 py-10 text-sm text-[#6B7A99]">Carregando...</div>}>
        <EntrarContent />
      </Suspense>
    </div>
  );
}
