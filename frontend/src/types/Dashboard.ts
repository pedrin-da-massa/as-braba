import type { Produto } from "./Produto";

export interface ClienteResumo {
  id: number;
  nome: string;
  ativo: boolean;
}

export interface FornecedorResumo {
  id: number;
  nome: string;
  ativo: boolean;
}

export interface VendaResumo {
  id: number;
  clienteId: number;
  produtoId: number;
  nomeCliente?: string | null;
  nomeProduto?: string | null;
  quantidade: number;
  precoUnitario: number;
  valorTotal: number;
  dataVenda: string;
}

export interface DashboardDados {
  produtos: Produto[];
  clientes: ClienteResumo[];
  fornecedores: FornecedorResumo[];
  vendas: VendaResumo[];
}
