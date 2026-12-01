// Campos que a importação conhece + sugestão automática de mapeamento.
// Seguro para o cliente (sem acesso a banco).

export type CampoImport = {
  chave: CampoChave;
  label: string;
  sinonimos: string[];
  obrigatorio?: boolean;
};

export type CampoChave =
  | "nome"
  | "razaoSocial"
  | "cnpj"
  | "ie"
  | "contato"
  | "cargo"
  | "email"
  | "telefone"
  | "whatsapp"
  | "site"
  | "logradouro"
  | "numero"
  | "bairro"
  | "cidade"
  | "uf"
  | "cep"
  | "enderecoCompleto"
  | "perfilUrl"
  | "porte"
  | "capitalSocial"
  | "situacao"
  | "dataAbertura"
  | "cnae"
  | "qtdSocios"
  | "observacoes";

export const CAMPOS: CampoImport[] = [
  { chave: "nome", label: "Empresa (nome fantasia)", obrigatorio: true, sinonimos: ["nome", "empresa", "nome fantasia", "fantasia", "transportadora"] },
  { chave: "razaoSocial", label: "Razão social", sinonimos: ["razao social (receita)", "razao social"] },
  { chave: "cnpj", label: "CNPJ", sinonimos: ["cnpj"] },
  { chave: "ie", label: "Inscrição estadual", sinonimos: ["ie", "inscricao estadual"] },
  { chave: "contato", label: "Contato (pessoa)", sinonimos: ["contato", "responsavel", "nome do contato"] },
  { chave: "cargo", label: "Cargo", sinonimos: ["cargo", "funcao"] },
  { chave: "email", label: "E-mail", sinonimos: ["email", "e-mail", "e mail"] },
  { chave: "telefone", label: "Telefone", sinonimos: ["telefone", "telefones", "fone", "tel"] },
  { chave: "whatsapp", label: "WhatsApp", sinonimos: ["whatsapp", "whats", "zap", "celular"] },
  { chave: "site", label: "Site", sinonimos: ["site", "website", "url do site"] },
  { chave: "logradouro", label: "Logradouro", sinonimos: ["logradouro", "rua"] },
  { chave: "numero", label: "Número", sinonimos: ["numero", "num"] },
  { chave: "bairro", label: "Bairro / complemento", sinonimos: ["complemento/bairro", "bairro", "complemento"] },
  { chave: "cidade", label: "Cidade", sinonimos: ["cidade", "municipio"] },
  { chave: "uf", label: "UF", sinonimos: ["estado", "uf"] },
  { chave: "cep", label: "CEP", sinonimos: ["cep"] },
  { chave: "enderecoCompleto", label: "Endereço completo", sinonimos: ["endereco completo", "endereco"] },
  { chave: "perfilUrl", label: "Link de origem (perfil)", sinonimos: ["perfil", "link", "url"] },
  { chave: "porte", label: "Porte", sinonimos: ["porte"] },
  { chave: "capitalSocial", label: "Capital social", sinonimos: ["capital social", "capital"] },
  { chave: "situacao", label: "Situação cadastral", sinonimos: ["situacao", "situacao cadastral"] },
  { chave: "dataAbertura", label: "Data de abertura", sinonimos: ["data abertura", "data de abertura", "abertura"] },
  { chave: "cnae", label: "CNAE", sinonimos: ["cnae principal", "cnae"] },
  { chave: "qtdSocios", label: "Qtd. de sócios", sinonimos: ["qtd socios", "quantidade de socios", "socios"] },
  { chave: "observacoes", label: "Observações", sinonimos: ["observacoes", "obs", "observacao"] },
];

export type Mapeamento = Partial<Record<CampoChave, number>>; // campo -> índice da coluna

/** minúsculas, sem acento, espaços normalizados */
export function normalizarCabecalho(s: unknown): string {
  return String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[º°]/g, "o")
    .replace(/\s+/g, " ")
    .trim();
}

/** Sugere o mapeamento: primeiro casamentos exatos, depois "contém". Cada coluna é usada uma vez. */
export function sugerirMapeamento(cabecalhos: string[]): Mapeamento {
  const norm = cabecalhos.map(normalizarCabecalho);
  const usadas = new Set<number>();
  const map: Mapeamento = {};

  // 1ª passada: igualdade exata com algum sinônimo
  for (const c of CAMPOS) {
    for (const s of c.sinonimos) {
      const i = norm.findIndex((h, idx) => !usadas.has(idx) && h === s);
      if (i >= 0) {
        map[c.chave] = i;
        usadas.add(i);
        break;
      }
    }
  }
  // 2ª passada: cabeçalho começa com o sinônimo (ex.: "razao social (receita)")
  for (const c of CAMPOS) {
    if (map[c.chave] !== undefined) continue;
    for (const s of c.sinonimos) {
      const i = norm.findIndex((h, idx) => !usadas.has(idx) && h.startsWith(s));
      if (i >= 0) {
        map[c.chave] = i;
        usadas.add(i);
        break;
      }
    }
  }
  return map;
}
