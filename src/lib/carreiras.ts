export type GrupoTrilha =
  | "fundamentos"
  | "frontend"
  | "backend"
  | "qualidade"
  | "mobile"
  | "complementar";

export const GRUPOS_TRILHA: Array<{ id: GrupoTrilha | "todas"; label: string }> = [
  { id: "todas", label: "Todas" },
  { id: "fundamentos", label: "Fundamentos" },
  { id: "frontend", label: "Front-End & Web" },
  { id: "backend", label: "Back-End & Dados" },
  { id: "qualidade", label: "Qualidade & Nuvem" },
  { id: "mobile", label: "Mobile & Produto" },
  { id: "complementar", label: "Complementar" },
];

export const GRUPO_LABEL: Record<GrupoTrilha, string> = {
  fundamentos: "Fundamentos",
  frontend: "Front-End & Web",
  backend: "Back-End & Dados",
  qualidade: "Qualidade & Nuvem",
  mobile: "Mobile & Produto",
  complementar: "Complementar",
};

const MAPA: Record<string, GrupoTrilha> = {
  fundamentos: "fundamentos",
  logica: "fundamentos",
  "estruturas-dados": "fundamentos",
  poo: "fundamentos",
  engenharia: "fundamentos",
  frontend: "frontend",
  javascript: "frontend",
  git: "frontend",
  "backend-dados": "backend",
  arquitetura: "backend",
  python: "backend",
  "qualidade-devops": "qualidade",
  "mobile-ux": "mobile",
};

export function grupoDaTrilha(slug: string | null | undefined): GrupoTrilha {
  return (slug && MAPA[slug]) || "complementar";
}

/** Gera um código público curto de verificação de certificado, ex.: NQ-7K2Q9X. */
export function gerarCodigoCertificado(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, "0");
  return `NQ-${rand}`;
}
