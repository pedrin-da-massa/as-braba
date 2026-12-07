
import { useState } from "react";
import type { FormEvent } from "react";
import { produtoService } from "../services/produtoService";

interface ProdutoFormProps {
  onProdutoCriado: () => void;
}

function ProdutoForm({ onProdutoCriado }: ProdutoFormProps) {
  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [estoque, setEstoque] = useState("");
  const [ativo, setAtivo] = useState(true);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const cadastrarProduto = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!nome.trim() || !preco || !estoque) {
      setErro("Preencha todos os campos.");
      return;
    }

    if (Number(preco) <= 0 || Number(estoque) < 0) {
      setErro("Informe um preço válido e um estoque não negativo.");
      return;
    }

    try {
      setCarregando(true);
      setErro("");

      await produtoService.criar({
        nome: nome.trim(),
        preco: Number(preco),
        estoque: Number(estoque),
        ativo,
      });

      setNome("");
      setPreco("");
      setEstoque("");
      setAtivo(true);

      await onProdutoCriado();
    } catch (error) {
      console.error(error);
      setErro("Não foi possível cadastrar o produto.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <form onSubmit={cadastrarProduto} className="form-produto">
      <h2>Cadastrar produto</h2>

      <label htmlFor="nome">Nome do produto</label>
      <input
        id="nome"
        type="text"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        placeholder="Ex: Teclado Gamer"
        required
      />

      <label htmlFor="preco">Preço</label>
      <input
        id="preco"
        type="number"
        step="0.01"
        min="0.01"
        value={preco}
        onChange={(e) => setPreco(e.target.value)}
        placeholder="Ex: 199.90"
        required
      />

      <label htmlFor="estoque">Estoque</label>
      <input
        id="estoque"
        type="number"
        min="0"
        step="1"
        value={estoque}
        onChange={(e) => setEstoque(e.target.value)}
        placeholder="Ex: 15"
        required
      />

      <label className="campo-ativo">
        <input
          type="checkbox"
          checked={ativo}
          onChange={(e) => setAtivo(e.target.checked)}
        />
        Produto ativo
      </label>

      {erro && <p className="erro-form">{erro}</p>}

      <button type="submit" disabled={carregando}>
        {carregando ? "Cadastrando..." : "Cadastrar produto"}
      </button>
    </form>
  );
}

export default ProdutoForm;
