import { useEffect, useState } from "react";
import type { Produto } from "./types/Produto";
import { produtoService } from "./services/produtoService";
import ProdutoForm from "./components/ProdutoForm";
import Dashboard from "./components/Dashboard";
import "./App.css";

type Pagina = "dashboard" | "produtos";

function App() {
  const [pagina, setPagina] = useState<Pagina>("dashboard");
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregarProdutos = async () => {
    try {
      setCarregando(true);
      setErro("");
      const dados = await produtoService.listar();
      setProdutos(dados);
    } catch (error) {
      console.error(error);
      setErro("Não foi possível carregar os produtos.");
    } finally {
      setCarregando(false);
    }
  };

  const excluirProduto = async (id: number) => {
    if (!window.confirm("Tem certeza que deseja excluir este produto?")) return;

    try {
      await produtoService.excluir(id);
      await carregarProdutos();
    } catch (error) {
      console.error(error);
      window.alert("Não foi possível excluir o produto.");
    }
  };

  useEffect(() => {
    carregarProdutos();
  }, []);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">AB</span>
          <div>
            <strong>AS BRABA</strong>
            <small>PAINEL DE GESTÃO</small>
          </div>
        </div>

        <span className="menu-label">MENU PRINCIPAL</span>
        <nav className="main-nav" aria-label="Navegação principal">
          <button
            className={pagina === "dashboard" ? "nav-item ativo" : "nav-item"}
            onClick={() => setPagina("dashboard")}
          >
            <span className="nav-icon">⌂</span>
            Dashboard
          </button>
          <button
            className={pagina === "produtos" ? "nav-item ativo" : "nav-item"}
            onClick={() => setPagina("produtos")}
          >
            <span className="nav-icon">▦</span>
            Produtos
          </button>
        </nav>

        <div className="sidebar-footer">
          <span className="online-dot" />
          Sistema conectado
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div>
            <span className="breadcrumb">AS BRABA /</span>
            <strong>{pagina === "dashboard" ? "Dashboard" : "Produtos"}</strong>
          </div>
          <div className="topbar-user">
            <span className="user-avatar">A</span>
            <span>Administrador</span>
          </div>
        </header>

        <main className="page-content">
          {pagina === "dashboard" ? (
            <Dashboard onAbrirProdutos={() => setPagina("produtos")} />
          ) : (
            <section className="produtos-page">
              <div className="page-heading">
                <div>
                  <span className="eyebrow">CATÁLOGO</span>
                  <h1>Produtos</h1>
                  <p>Gerencie os produtos cadastrados no sistema.</p>
                </div>
                <button className="secondary-button" onClick={carregarProdutos}>
                  Atualizar lista
                </button>
              </div>

              <ProdutoForm onProdutoCriado={carregarProdutos} />

              <section className="section-heading">
                <div>
                  <h2>Todos os produtos</h2>
                  <p>Produtos cadastrados no sistema</p>
                </div>
                <span className="count-pill">{produtos.length} produto(s)</span>
              </section>

              {carregando && <div className="empty-state">Carregando produtos...</div>}
              {!carregando && erro && (
                <div className="empty-state error-state">
                  <p>{erro}</p>
                  <button className="secondary-button" onClick={carregarProdutos}>Tentar novamente</button>
                </div>
              )}
              {!carregando && !erro && produtos.length === 0 && (
                <div className="empty-state">Nenhum produto cadastrado.</div>
              )}

              {!carregando && !erro && produtos.length > 0 && (
                <div className="products-grid">
                  {produtos.map((produto) => (
                    <article className="product-card" key={produto.id}>
                      <div className="product-card-top">
                        <span className="product-id">#{produto.id}</span>
                        <span className={produto.ativo ? "status-badge active" : "status-badge inactive"}>
                          {produto.ativo ? "Ativo" : "Inativo"}
                        </span>
                      </div>
                      <h3>{produto.nome}</h3>
                      <div className="product-details">
                        <div>
                          <span>Preço</span>
                          <strong>{produto.preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong>
                        </div>
                        <div>
                          <span>Estoque</span>
                          <strong>{produto.estoque} unidades</strong>
                        </div>
                      </div>
                      <button className="delete-button" onClick={() => excluirProduto(produto.id)}>
                        Excluir produto
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
