import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { clienteService } from "../services/clienteService";
import type { Cliente } from "../services/clienteService";

function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [ativo, setAtivo] = useState(true);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const carregarClientes = async () => {
    try {
      setCarregando(true);
      setErro("");
      const dados = await clienteService.listar();
      setClientes(dados);
    } catch (error) {
      console.error("Erro ao carregar clientes:", error);
      setErro("Não foi possível carregar os clientes. Confira se a API está rodando.");
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    void carregarClientes();
  }, []);

  const clientesFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    if (!termo) return clientes;
    return clientes.filter((cliente) =>
      [cliente.nome, cliente.email, cliente.cpf ?? "", String(cliente.id)]
        .some((valor) => valor.toLocaleLowerCase("pt-BR").includes(termo))
    );
  }, [clientes, busca]);

  const limparFormulario = () => {
    setNome("");
    setEmail("");
    setCpf("");
    setAtivo(true);
    setEditandoId(null);
    setErro("");
  };

  const salvarCliente = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!nome.trim() || !email.trim()) {
      setErro("Nome e e-mail são obrigatórios.");
      return;
    }

    try {
      setSalvando(true);
      setErro("");
      const dados = {
        nome: nome.trim(),
        email: email.trim(),
        cpf: cpf.trim() || null,
        ativo,
      };

      if (editandoId === null) {
        await clienteService.criar(dados);
      } else {
        await clienteService.atualizar(editandoId, dados);
      }

      limparFormulario();
      await carregarClientes();
    } catch (error) {
      console.error("Erro ao salvar cliente:", error);
      setErro("Não foi possível salvar o cliente. Confira os dados e tente novamente.");
    } finally {
      setSalvando(false);
    }
  };

  const editarCliente = (cliente: Cliente) => {
    setEditandoId(cliente.id);
    setNome(cliente.nome);
    setEmail(cliente.email);
    setCpf(cliente.cpf ?? "");
    setAtivo(cliente.ativo);
    setErro("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const excluirCliente = async (cliente: Cliente) => {
    const confirmar = window.confirm(
      `Deseja desativar o cadastro de "${cliente.nome}"? O registro continuará salvo no banco de dados.`
    );
    if (!confirmar) return;

    try {
      await clienteService.excluir(cliente.id);
      await carregarClientes();
      if (editandoId === cliente.id) limparFormulario();
    } catch (error) {
      console.error("Erro ao desativar cliente:", error);
      setErro("Não foi possível desativar o cliente.");
    }
  };

  const ativos = clientes.filter((cliente) => cliente.ativo).length;

  return (
    <section className="clientes-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">RELACIONAMENTO</span>
          <h1>Clientes</h1>
          <p>Cadastre e gerencie os clientes da loja.</p>
        </div>
        <button className="button-secondary" onClick={() => void carregarClientes()}>
          Atualizar lista
        </button>
      </div>

      <div className="client-summary">
        <article className="metric-card">
          <span className="metric-label">Total de cadastros</span>
          <strong>{clientes.length}</strong>
          <small>Clientes registrados</small>
        </article>
        <article className="metric-card">
          <span className="metric-label">Clientes ativos</span>
          <strong>{ativos}</strong>
          <small>Cadastros habilitados</small>
        </article>
        <article className="metric-card">
          <span className="metric-label">Clientes inativos</span>
          <strong>{clientes.length - ativos}</strong>
          <small>Registros preservados</small>
        </article>
      </div>

      <form className="form-cliente" onSubmit={salvarCliente}>
        <div className="client-form-heading">
          <div>
            <h2>{editandoId === null ? "Cadastrar cliente" : `Editar cliente #${editandoId}`}</h2>
            <p>Preencha as informações abaixo.</p>
          </div>
          {editandoId !== null && (
            <button type="button" className="text-button" onClick={limparFormulario}>
              Cancelar edição
            </button>
          )}
        </div>

        <div className="client-form-grid">
          <label>
            Nome completo
            <input value={nome} onChange={(event) => setNome(event.target.value)} placeholder="Nome do cliente" required />
          </label>
          <label>
            E-mail
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="cliente@email.com" required />
          </label>
          <label>
            CPF <span>(opcional)</span>
            <input value={cpf} onChange={(event) => setCpf(event.target.value)} placeholder="000.000.000-00" />
          </label>
          <label className="client-active-toggle">
            <input type="checkbox" checked={ativo} onChange={(event) => setAtivo(event.target.checked)} />
            Cliente ativo
          </label>
        </div>

        {erro && <p className="erro-form">{erro}</p>}

        <button className="client-submit" type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : editandoId === null ? "Cadastrar cliente" : "Salvar alterações"}
        </button>
      </form>

      <section className="products-section clients-list-section">
        <div className="section-heading">
          <div>
            <h2>Clientes cadastrados</h2>
            <p>Os cadastros inativos também aparecem aqui para consulta.</p>
          </div>
          <span className="panel-count">{clientesFiltrados.length}</span>
        </div>

        <div className="client-search">
          <input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por nome, e-mail, CPF ou código..."
            aria-label="Buscar clientes"
          />
        </div>

        {carregando && <div className="empty-state">Carregando clientes...</div>}
        {!carregando && erro && clientes.length === 0 && (
          <div className="alert-error">
            {erro}
            <button className="text-button" onClick={() => void carregarClientes()}>Tentar novamente</button>
          </div>
        )}
        {!carregando && clientesFiltrados.length === 0 && !erro && (
          <div className="empty-state">
            {busca ? "Nenhum cliente encontrado para essa busca." : "Nenhum cliente cadastrado."}
          </div>
        )}

        {!carregando && clientesFiltrados.length > 0 && (
          <div className="table-wrapper">
            <table className="clients-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Cliente</th>
                  <th>E-mail</th>
                  <th>CPF</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {clientesFiltrados.map((cliente) => (
                  <tr key={cliente.id}>
                    <td>#{cliente.id}</td>
                    <td>{cliente.nome}</td>
                    <td>{cliente.email}</td>
                    <td>{cliente.cpf || "—"}</td>
                    <td>
                      <span className={cliente.ativo ? "status-pill status-active" : "status-pill status-inactive"}>
                        {cliente.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td>
                      <div className="client-actions">
                        <button type="button" onClick={() => editarCliente(cliente)}>Editar</button>
                        {cliente.ativo && (
                          <button type="button" className="client-deactivate" onClick={() => void excluirCliente(cliente)}>
                            Desativar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

export default ClientesPage;
