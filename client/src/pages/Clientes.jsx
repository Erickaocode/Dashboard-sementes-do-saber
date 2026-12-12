import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { ETAPAS, formatarTelefone, linkWhatsApp, tempoRelativo } from '../constantes.js';
import Modal from '../components/Modal.jsx';
import ClienteForm from '../components/ClienteForm.jsx';

// Cor da etiqueta conforme a etapa do funil
const corEtapa = { 'Novo contato': 'terra', Inativo: 'cinza' };

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [busca, setBusca] = useState('');
  const [etapa, setEtapa] = useState('');
  const [editando, setEditando] = useState(null); // null = fechado, {} = novo, {...} = editar
  const [erro, setErro] = useState('');
  const navegar = useNavigate();

  const carregar = useCallback(() => {
    const filtros = {};
    if (busca) filtros.busca = busca;
    if (etapa) filtros.etapa = etapa;
    api.listarClientes(filtros).then(setClientes).catch((e) => setErro(e.message));
  }, [busca, etapa]);

  useEffect(() => {
    // Pequeno atraso para não buscar a cada letra digitada
    const t = setTimeout(carregar, 250);
    return () => clearTimeout(t);
  }, [carregar]);

  async function salvar(dados) {
    if (dados.id) await api.editarCliente(dados.id, dados);
    else await api.criarCliente(dados);
    setEditando(null);
    carregar();
  }

  async function excluir(cliente) {
    const ok = window.confirm(`Excluir ${cliente.nome} e todo o histórico de atendimentos? Isso não pode ser desfeito.`);
    if (!ok) return;
    await api.excluirCliente(cliente.id);
    setEditando(null);
    carregar();
  }

  // Reaproveita um atendimento em andamento; só cria um novo se não houver
  async function abrirAtendimento(cliente) {
    const doCliente = await api.listarAtendimentos({ clienteId: cliente.id });
    const emAndamento = doCliente.find((a) => a.status !== 'Resolvido');
    const atendimento = emAndamento || (await api.criarAtendimento({ clienteId: cliente.id, assunto: 'Contato pela equipe' }));
    navegar(`/atendimentos?id=${atendimento.id}`);
  }

  return (
    <>
      <div className="cabecalho">
        <div>
          <h1>Clientes</h1>
          <p>{clientes.length} família(s) encontrada(s)</p>
        </div>
        <button className="botao" onClick={() => setEditando({})}>+ Novo cliente</button>
      </div>

      <div className="filtros">
        <input placeholder="Buscar por nome, criança ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select value={etapa} onChange={(e) => setEtapa(e.target.value)}>
          <option value="">Todas as etapas</option>
          {ETAPAS.map((e) => <option key={e}>{e}</option>)}
        </select>
      </div>

      {erro && <p className="erro">{erro}</p>}

      <div className="cartao tabela-cartao">
        <table className="tabela">
          <thead>
            <tr>
              <th>Responsável</th>
              <th>Criança</th>
              <th>Serviço</th>
              <th>Etapa</th>
              <th>Atualizado</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.id}>
                <td>
                  <strong>{c.nome}</strong>
                  <a className="telefone" href={linkWhatsApp(c.telefone)} target="_blank" rel="noreferrer">
                    {formatarTelefone(c.telefone)}
                  </a>
                </td>
                <td>{c.paciente ? `${c.paciente}${c.idadePaciente ? `, ${c.idadePaciente} anos` : ''}` : '-'}</td>
                <td>{c.servico}</td>
                <td><span className={`etiqueta ${corEtapa[c.etapa] || ''}`}>{c.etapa}</span></td>
                <td>{tempoRelativo(c.atualizadoEm)}</td>
                <td className="acoes-linha">
                  <button className="botao secundario" onClick={() => abrirAtendimento(c)}>Conversar</button>
                  <button className="botao secundario" onClick={() => setEditando(c)}>Editar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {clientes.length === 0 && <p className="vazio">Nenhum cliente encontrado.</p>}
      </div>

      {editando && (
        <Modal titulo={editando.id ? 'Editar cliente' : 'Novo cliente'} aoFechar={() => setEditando(null)}>
          <ClienteForm inicial={editando} aoSalvar={salvar} aoCancelar={() => setEditando(null)} />
          {editando.id && (
            <button className="botao perigo excluir" onClick={() => excluir(editando)}>Excluir cliente</button>
          )}
        </Modal>
      )}
    </>
  );
}
