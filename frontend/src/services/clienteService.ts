import api from "./api";

export interface Cliente {
  id: number;
  nome: string;
  email: string;
  cpf?: string | null;
  ativo: boolean;
}

export type ClienteCadastro = Omit<Cliente, "id">;

export const clienteService = {
  listar: async (): Promise<Cliente[]> => {
    const { data } = await api.get<Cliente[]>("/cliente");
    return data;
  },

  criar: async (cliente: ClienteCadastro): Promise<Cliente> => {
    const { data } = await api.post<Cliente>("/cliente", cliente);
    return data;
  },

  atualizar: async (id: number, cliente: ClienteCadastro): Promise<Cliente> => {
    const { data } = await api.put<Cliente>(`/cliente/${id}`, cliente);
    return data;
  },

  excluir: async (id: number): Promise<void> => {
    await api.delete(`/cliente/${id}`);
  },
};
