import { useEffect, useState } from "react";
import api from "../services/api";
import type { Produto } from "../types/Produto";

interface Venda {
  id: number;
  valorTotal: number;
  dataVenda: string;
  nomeCliente?: string;
  nomeProduto?: string;
}

interface Resumo {
  produtos: Produto[];
  vendas: Venda[];
  totalClientes: number;
  totalFornecedores: number;
}

const moeda = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function Dashboard() {
  const [resumo, setResumo] = useState<Resumo>({
    produtos: [],
    vendas: [],
    totalClientes: 0,
    totalFornecedores: 0,
  });
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregarResumo = async () => {
    try {
      setCarregando(true);
      setErro("");

      const [produtos, vendas, clientes, fornecedores] = await Promise.all([
        api.get<Produto[]>("/produto"),
        api.get<Venda[]>("/venda"),
        api.get<unknown[]>("/cliente"),
        api.get<unknown[]>("/fornecedor"),
      ]);

      setResumo({
        produtos: produtos.data,
        vendas: vendas.data,
        totalClientes: clientes.data.length,
        totalFornecedores: fornecedores.data.length,
      });
    } catch (error) {
      console.error("Erro ao carregar o dashboard:", error);
      setErro("Não foi possível carregar os indicadores. Confira se a API está rodando.");
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarResumo();
  }, []);

  const faturamento = resumo.vendas.reduce(
    (total, venda) => total + Number(venda.valorTotal || 0),
    0
  );
  const estoqueBaixo = resumo.produtos.filter(
    (produto) => produto.estoque <= 5 && produto.ativo
  );
  const meses = Array.from({ length: 6 }, (_, index) => {
    const data = new Date();
    data.setDate(1);
    data.setMonth(data.getMonth() - (5 - index));
    return {
      chave: `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`,
      nome: new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(data),
      total: 0,
    };
  });

  resumo.vendas.forEach((venda) => {
    const data = new Date(venda.dataVenda);
    if (Number.isNaN(data.getTime())) return;
    const chave = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`;
    const mes = meses.find((item) => item.chave === chave);
    if (mes) mes.total += Number(venda.valorTotal || 0);
  });

  const maiorMes = Math.max(...meses.map((mes) => mes.total), 1);
  const vendasRecentes = [...resumo.vendas]
    .sort(
      (a, b) =>
        new Date(b.dataVenda).getTime() - new Date(a.dataVenda).getTime()
    )
    .slice(0, 5);

  if (carregando) {
    return <section className="dashboard-loading">Carregando indicadores...</section>;
  }

  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <span className="eyebrow">VISÃO GERAL</span>
          <h1>Dashboard</h1>
          <p>Acompanhe os principais números da sua loja.</p>
        </div>
        <button className="button-secondary" onClick={carregarResumo}>
          Atualizar dados
        </button>
      </div>

      {erro && <div className="alert-error">{erro}</div>}

      <section className="metrics-grid">
        <article className="metric-card">
          <span className="metric-label">Faturamento acumulado</span>
          <strong>{moeda(faturamento)}</strong>
          <small>{resumo.vendas.length} venda(s) registrada(s)</small>
        </article>
        <article className="metric-card">
          <span className="metric-label">Produtos cadastrados</span>
          <strong>{resumo.produtos.length}</strong>
          <small>{resumo.produtos.filter((p) => p.ativo).length} ativo(s)</small>
        </article>
        <article className="metric-card">
          <span className="metric-label">Clientes</span>
          <strong>{resumo.totalClientes}</strong>
          <small>Cadastros encontrados</small>
        </article>
        <article className="metric-card">
          <span className="metric-label">Fornecedores</span>
          <strong>{resumo.totalFornecedores}</strong>
          <small>Cadastros encontrados</small>
        </article>
      </section>

      <section className="panel revenue-panel">
        <div className="panel-heading">
          <div>
            <h2>Faturamento dos últimos 6 meses</h2>
            <p>Valores calculados a partir das vendas registradas</p>
          </div>
        </div>
        <div className="revenue-chart" role="img" aria-label="Gráfico de faturamento dos últimos seis meses">
          {meses.map((mes) => (
            <div className="revenue-column" key={mes.chave}>
              <strong>{mes.total > 0 ? moeda(mes.total) : "—"}</strong>
              <div className="revenue-track">
                <span style={{ height: `${mes.total > 0 ? Math.max((mes.total / maiorMes) * 100, 4) : 0}%` }} />
              </div>
              <small>{mes.nome}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-columns">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <h2>Vendas recentes</h2>
              <p>Últimas movimentações registradas</p>
            </div>
          </div>

          {vendasRecentes.length === 0 ? (
            <div className="empty-state">Ainda não há vendas cadastradas.</div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Venda</th>
                    <th>Cliente</th>
                    <th>Produto</th>
                    <th>Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {vendasRecentes.map((venda) => (
                    <tr key={venda.id}>
                      <td>#{venda.id}</td>
                      <td>{venda.nomeCliente || "—"}</td>
                      <td>{venda.nomeProduto || "—"}</td>
                      <td>{moeda(Number(venda.valorTotal || 0))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="panel">
          <div className="panel-heading">
            <div>
              <h2>Atenção ao estoque</h2>
              <p>Produtos ativos com 5 unidades ou menos</p>
            </div>
            <span className="panel-count">{estoqueBaixo.length}</span>
          </div>

          {estoqueBaixo.length === 0 ? (
            <div className="empty-state">Nenhum produto com estoque baixo.</div>
          ) : (
            <ul className="stock-list">
              {estoqueBaixo.map((produto) => (
                <li key={produto.id}>
                  <div>
                    <strong>{produto.nome}</strong>
                    <span>Produto #{produto.id}</span>
                  </div>
                  <b>{produto.estoque} un.</b>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </div>
  );
}

export default Dashboard;
