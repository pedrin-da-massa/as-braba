import { useEffect, useState } from "react";
import type { Produto } from "./types/Produto";
import { produtoService } from "./services/produtoService";
import ProdutoForm from "./components/ProdutoForm";
import Dashboard from "./components/Dashboard";
import ClientesPage from "./components/ClientesPage";
import "./App.css";

type Pagina = "dashboard" | "produtos" | "clientes";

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
    const confirmar = window.confirm("Tem certeza que deseja excluir este produto?");
    if (!confirmar) return;

    try {
      await produtoService.excluir(id);
      await carregarProdutos();
    } catch (error) {
      console.error(error);
      window.alert("Não foi possível excluir o produto.");
    }
  };

  useEffect(() => {
    if (pagina === "produtos") carregarProdutos();
  }, [pagina]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">AB</div>
          <div>
            <strong>AS BRABA</strong>
            <span>PAINEL ADMINISTRATIVO</span>
          </div>
        </div>

        <span className="menu-label">MENU PRINCIPAL</span>
        <nav className="sidebar-nav" aria-label="Navegação principal">
          <button
            className={pagina === "dashboard" ? "nav-item active" : "nav-item"}
            onClick={() => setPagina("dashboard")}
          >
            <span className="nav-icon">▦</span>
            Dashboard
          </button>
          <button
            className={pagina === "produtos" ? "nav-item active" : "nav-item"}
            onClick={() => setPagina("produtos")}
          >
            <span className="nav-icon">□</span>
            Produtos
          </button>
          <button
            className={pagina === "clientes" ? "nav-item active" : "nav-item"}
            onClick={() => setPagina("clientes")}
          >
            <span className="nav-icon">♙</span>
            Clientes
          </button>
        </nav>

        <div className="sidebar-footer">
          <span className="connection-dot" />
          <span>Área administrativa</span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="topbar-caption">AS BRABA / ADMINISTRAÇÃO</span>
            <strong>
            {pagina === "dashboard"
              ? "Visão geral"
              : pagina === "produtos"
                ? "Gerenciamento de produtos"
                : "Gerenciamento de clientes"}
          </strong>
          </div>
          <span className="admin-tag">ADMIN</span>
        </header>

        <div className="page-content">
          {pagina === "dashboard" ? (
            <Dashboard />
          ) : pagina === "clientes" ? (
            <ClientesPage />
          ) : (
            <section className="products-page">
              <div className="page-heading">
                <div>
                  <span className="eyebrow">CATÁLOGO</span>
                  <h1>Produtos</h1>
                  <p>Cadastre, consulte e gerencie os produtos da loja.</p>
                </div>
                <button className="button-secondary" onClick={carregarProdutos}>
                  Atualizar lista
                </button>
              </div>

              <ProdutoForm onProdutoCriado={carregarProdutos} />

              <section className="products-section">
                <div className="section-heading">
                  <div>
                    <h2>Produtos cadastrados</h2>
                    <p>Todos os produtos registrados no sistema</p>
                  </div>
                  <span className="panel-count">{produtos.length}</span>
                </div>

                {carregando && <div className="empty-state">Carregando produtos...</div>}
                {!carregando && erro && (
                  <div className="alert-error">
                    {erro}
                    <button className="text-button" onClick={carregarProdutos}>Tentar novamente</button>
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
                          <span className="product-id">PRODUTO #{produto.id}</span>
                          <span className={produto.ativo ? "status-pill status-active" : "status-pill status-inactive"}>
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
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
