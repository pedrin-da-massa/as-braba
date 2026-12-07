import { useEffect, useMemo, useState } from "react";
import { dashboardService } from "../services/dashboardService";
import type { DashboardDados, VendaResumo } from "../types/Dashboard";
import "./Dashboard.css";

interface DashboardProps {
  onAbrirProdutos: () => void;
}

const moeda = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const dataCurta = (valor: string) => {
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? "—" : data.toLocaleDateString("pt-BR");
};

function Dashboard({ onAbrirProdutos }: DashboardProps) {
  const [dados, setDados] = useState<DashboardDados | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregar = async () => {
    try {
      setCarregando(true);
      setErro("");
      setDados(await dashboardService.carregar());
    } catch (error) {
      console.error(error);
      setErro("Não foi possível carregar os dados do painel. Verifique se a API está em execução.");
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    void carregar();
  }, []);

  const vendasPorMes = useMemo(() => {
    const agora = new Date();
    const meses = Array.from({ length: 6 }, (_, indice) => {
      const data = new Date(agora.getFullYear(), agora.getMonth() - (5 - indice), 1);
      return {
        chave: data.getFullYear() + "-" + String(data.getMonth() + 1).padStart(2, "0"),
        nome: data.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
        total: 0,
      };
    });

    (dados?.vendas ?? []).forEach((venda) => {
      const data = new Date(venda.dataVenda);
      if (Number.isNaN(data.getTime())) return;
      const chave = data.getFullYear() + "-" + String(data.getMonth() + 1).padStart(2, "0");
      const mes = meses.find((item) => item.chave === chave);
      if (mes) mes.total += Number(venda.valorTotal) || 0;
    });

    return meses;
  }, [dados]);

  const maiorMes = Math.max(...vendasPorMes.map((mes) => mes.total), 1);

  const produtosMaisVendidos = useMemo(() => {
    const agrupados = new Map<string, number>();
    (dados?.vendas ?? []).forEach((venda) => {
      const nome = venda.nomeProduto || "Produto";
      agrupados.set(nome, (agrupados.get(nome) ?? 0) + venda.quantidade);
    });
    return Array.from(agrupados, ([nome, quantidade]) => ({ nome, quantidade }))
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, 5);
  }, [dados]);

  const vendasRecentes = useMemo(
    () => [...(dados?.vendas ?? [])].sort(
      (a, b) => new Date(b.dataVenda).getTime() - new Date(a.dataVenda).getTime()
    ).slice(0, 5),
    [dados]
  );

  if (carregando) return <div className="dashboard-message">Carregando informações do painel...</div>;
  if (erro || !dados) {
    return (
      <div className="dashboard-message dashboard-error">
        <p>{erro || "Não foi possível carregar o painel."}</p>
        <button className="secondary-button" onClick={() => void carregar()}>Tentar novamente</button>
      </div>
    );
  }

  const faturamento = dados.vendas.reduce((total, venda) => total + (Number(venda.valorTotal) || 0), 0);
  const estoqueBaixo = dados.produtos.filter((produto) => produto.ativo && produto.estoque <= 5).length;

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">VISÃO GERAL</span>
          <h1>Dashboard</h1>
          <p>Acompanhe os principais números da sua operação.</p>
        </div>
        <button className="secondary-button" onClick={() => void carregar()}>↻ Atualizar dados</button>
      </div>

      <section className="metrics-grid" aria-label="Indicadores gerais">
        <article className="metric-card">
          <div className="metric-top"><span>Faturamento registrado</span><span className="metric-icon green">R$</span></div>
          <strong>{moeda(faturamento)}</strong>
          <small>Somatório das vendas cadastradas</small>
        </article>
        <article className="metric-card">
          <div className="metric-top"><span>Vendas realizadas</span><span className="metric-icon blue">↗</span></div>
          <strong>{dados.vendas.length}</strong>
          <small>Registros de venda no sistema</small>
        </article>
        <article className="metric-card">
          <div className="metric-top"><span>Produtos cadastrados</span><span className="metric-icon purple">▦</span></div>
          <strong>{dados.produtos.length}</strong>
          <small>{dados.produtos.filter((produto) => produto.ativo).length} produtos ativos</small>
        </article>
        <article className="metric-card">
          <div className="metric-top"><span>Clientes cadastrados</span><span className="metric-icon orange">♙</span></div>
          <strong>{dados.clientes.length}</strong>
          <small>{dados.clientes.filter((cliente) => cliente.ativo).length} clientes ativos</small>
        </article>
        <article className="metric-card">
          <div className="metric-top"><span>Fornecedores</span><span className="metric-icon purple">◇</span></div>
          <strong>{dados.fornecedores.length}</strong>
          <small>{dados.fornecedores.filter((fornecedor) => fornecedor.ativo).length} fornecedores ativos</small>
        </article>
      </section>

      <section className="dashboard-panels">
        <article className="panel sales-panel">
          <div className="panel-heading">
            <div><h2>Faturamento por mês</h2><p>Últimos seis meses, com base nas vendas registradas</p></div>
          </div>
          <div className="bar-chart">
            {vendasPorMes.map((mes) => (
              <div className="bar-column" key={mes.chave}>
                <strong>{mes.total > 0 ? moeda(mes.total) : "—"}</strong>
                <div className="bar-track"><span style={{ height: `${(mes.total / maiorMes) * 100}%` }} /></div>
                <small>{mes.nome}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="panel stock-panel">
          <div className="panel-heading"><div><h2>Atenção ao estoque</h2><p>Produtos ativos com cinco unidades ou menos</p></div></div>
          <div className="stock-summary">
            <strong>{estoqueBaixo}</strong>
            <span>produto(s) com estoque baixo</span>
          </div>
          <button className="text-action" onClick={onAbrirProdutos}>Ver produtos <span>→</span></button>
        </article>
      </section>

      <section className="dashboard-bottom">
        <article className="panel">
          <div className="panel-heading">
            <div><h2>Vendas recentes</h2><p>Últimas movimentações registradas</p></div>
          </div>
          {vendasRecentes.length === 0 ? (
            <div className="table-empty">Ainda não existem vendas cadastradas.</div>
          ) : (
            <div className="table-scroll">
              <table className="sales-table">
                <thead><tr><th>Cliente</th><th>Produto</th><th>Data</th><th>Valor</th></tr></thead>
                <tbody>
                  {vendasRecentes.map((venda: VendaResumo) => (
                    <tr key={venda.id}>
                      <td>{venda.nomeCliente || `Cliente #${venda.clienteId}`}</td>
                      <td>{venda.nomeProduto || `Produto #${venda.produtoId}`}</td>
                      <td>{dataCurta(venda.dataVenda)}</td>
                      <td className="table-value">{moeda(Number(venda.valorTotal) || 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="panel top-products-panel">
          <div className="panel-heading"><div><h2>Mais vendidos</h2><p>Por quantidade registrada</p></div></div>
          {produtosMaisVendidos.length === 0 ? (
            <div className="table-empty">Sem vendas para calcular.</div>
          ) : (
            <ol className="top-products-list">
              {produtosMaisVendidos.map((produto, indice) => (
                <li key={produto.nome}>
                  <span className="rank">{indice + 1}</span>
                  <span className="top-product-name">{produto.nome}</span>
                  <strong>{produto.quantidade} un.</strong>
                </li>
              ))}
            </ol>
          )}
        </article>
      </section>
    </div>
  );
}

export default Dashboard;
