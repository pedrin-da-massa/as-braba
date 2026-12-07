import api from "./api";
import type { ClienteResumo, DashboardDados, FornecedorResumo, VendaResumo } from "../types/Dashboard";
import type { Produto } from "../types/Produto";

export const dashboardService = {
  async carregar(): Promise<DashboardDados> {
    const [produtos, clientes, fornecedores, vendas] = await Promise.all([
      api.get<Produto[]>("/produto"),
      api.get<ClienteResumo[]>("/cliente"),
      api.get<FornecedorResumo[]>("/fornecedor"),
      api.get<VendaResumo[]>("/venda"),
    ]);

    return {
      produtos: produtos.data,
      clientes: clientes.data,
      fornecedores: fornecedores.data,
      vendas: vendas.data,
    };
  },
};
