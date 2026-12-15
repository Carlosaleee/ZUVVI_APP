export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";

export interface UsuarioResumo {
  id: number;
  nome: string;
  email: string;
  tipo: string;
  lojaId: number | null;
  roles: string[];
  permissions: string[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
  usuario: UsuarioResumo;
}

export interface AnuncioPublico {
  id: number;
  slug: string;
  titulo: string;
  marca: string;
  modelo: string;
  versao: string | null;
  anoModelo: number;
  km: number;
  cambio: string;
  combustivel: string;
  preco: number;
  valorFipe: number | null;
  cidade: string;
  uf: string;
  origem: string;
}

export interface ContatoRevelado {
  leadId: number;
  oportunidadeId: number | null;
  telefoneRevelado: boolean;
  nomeAnunciante: string;
  emailContato: string | null;
  telefoneContato: string | null;
}

export interface UsoAnuncios {
  ativos: number;
  limite: number;
  disponiveis: number;
}

export interface Veiculo {
  id: number;
  lojaId: number;
  placa: string | null;
  codigoFipe: string | null;
  marca: string;
  modelo: string;
  versao: string | null;
  anoFabricacao: number;
  anoModelo: number;
  km: number;
  cambio: string;
  combustivel: string;
  valorFipe: number | null;
  precoVenda: number;
  status: string;
}

export interface LeadItem {
  id: number;
  nome: string;
  email: string | null;
  origem: string;
  mensagem: string | null;
  telefoneRevelado: boolean;
  status: string;
  criadoEm: string;
}

export interface Etapa {
  id: number;
  nome: string;
  ordem: number;
  tipo: "ABERTA" | "GANHA" | "PERDIDA";
  corHex: string | null;
}

export interface Oportunidade {
  id: number;
  etapaId: number;
  veiculoId: number | null;
  titulo: string;
  valorEstimado: number | null;
  status: string;
}

export interface KanbanData {
  funil: { id: number; nome: string };
  etapas: Etapa[];
  oportunidades: Oportunidade[];
}

export interface LancamentoComissao {
  id: number;
  numeroParcela: number;
  tipo: "CREDITO" | "REVERSAO";
  valorBase: number;
  percentual: number;
  valor: number;
  estadoAtual: string;
  criadoEm: string;
}

export interface ExtratoRepresentante {
  codigoIndicacao: string;
  nome: string;
  statusFiscal: string;
  totalALiberar: number;
  totalDisponivel: number;
  totalPago: number;
  totalRevertido: number;
  saldoLiquido: number;
  lancamentos: LancamentoComissao[];
}

export interface FipeReferencia {
  codigoFipe: string;
  marca: string;
  modelo: string;
  anoModelo: number;
  valorReferencia: number;
  mesReferencia: string;
}

export interface AnuncioCrmItem {
  id: number;
  veiculoId: number;
  slug: string;
  titulo: string;
  preco: number;
  status: string;
  publicadoEm: string | null;
  visualizacoes?: number;
  leadsCount?: number;
}

export interface AssinaturaResponse {
  assinaturaId: number;
  planoCodigo: string;
  limiteAnuncios: number;
  valorMensal: number;
  status: string;
}

const STORAGE_KEY = "zuvvi_auth";

export function getStoredAuth(): AuthResponse | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthResponse;
  } catch {
    return null;
  }
}

export function setStoredAuth(auth: AuthResponse | null) {
  if (typeof window === "undefined") return;
  if (!auth) {
    window.localStorage.removeItem(STORAGE_KEY);
  } else {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  }
}

export function formatBRL(value: number | null | undefined): string {
  if (value == null) return "R$ 0,00";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatBRLDecimal(value: number | null | undefined): string {
  if (value == null) return "R$ 0,00";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  let currentAuth = options.auth ? getStoredAuth() : null;
  if (options.auth && currentAuth?.accessToken) {
    headers.set("Authorization", `Bearer ${currentAuth.accessToken}`);
  }

  let res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (res.status === 401 && options.auth && currentAuth?.refreshToken) {
    const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: currentAuth.refreshToken }),
    });
    if (refreshRes.ok) {
      currentAuth = (await refreshRes.json()) as AuthResponse;
      setStoredAuth(currentAuth);
      headers.set("Authorization", `Bearer ${currentAuth.accessToken}`);
      res = await fetch(`${API_URL}${path}`, { ...options, headers });
    } else {
      setStoredAuth(null);
    }
  }

  if (!res.ok) {
    let message = `Erro ${res.status}`;
    try {
      const err = (await res.json()) as { detail?: string; message?: string };
      message = err.detail || err.message || message;
    } catch {
      // ignore non-json body
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}
