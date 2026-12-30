export type Ator = { id: string; nome: string; nivel: string };
export type Doc = Record<string, unknown> & { id: string };
export interface Repo {
  id(): string; agora(): string;
  get(tipo: string, id: string): Promise<Doc | null>;
  lista(tipo: string, dono?: string): Promise<Doc[]>;
  grava(tipo: string, id: string, dono: string | null, dados: Record<string, unknown>): Promise<void>;
  criaLogin(d: { nome: string; email: string }): Promise<{ id: string; senha: string | null }>;
  novaSenha(m: Doc): Promise<string | null>;
}
export function estado(ator: Ator, repo: Repo): Promise<Record<string, unknown>>;
export function executar(acao: string, dados: unknown, ator: Ator, repo: Repo): Promise<Record<string, unknown>>;
