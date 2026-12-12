import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { ETAPAS, formatarTelefone, iniciais, linkWhatsApp, tempoRelativo } from '../constantes.js';
import Icone from '../components/Icone.jsx';
import Modal from '../components/Modal.jsx';
import ClienteForm from '../components/ClienteForm.jsx';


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
      <header className="topo">
        <div>
          <h1>Clientes</h1>
          <p className="topo-linha num" aria-live="polite">
            {clientes.length} {clientes.length === 1 ? 'família encontrada' : 'famílias encontradas'}
          </p>
        </div>
        <button type="button" className="botao" onClick={() => setEditando({})}>
          <Icone nome="mais" tamanho={16} />
          Novo cliente
        </button>
      </header>

      <div className="filtros">
        <label className="busca">
          <span className="visually-hidden">Buscar</span>
          <Icone nome="busca" />
          <input type="search" name="busca" placeholder="Nome, criança ou telefone" value={busca}
            onChange={(e) => setBusca(e.target.value)} />
        </label>
        <label>
          <span className="visually-hidden">Etapa</span>
          <select name="etapa" value={etapa} onChange={(e) => setEtapa(e.target.value)}>
            <option value="">Todas as etapas</option>
            {ETAPAS.map((e) => <option key={e}>{e}</option>)}
          </select>
        </label>
      </div>

      {erro && <p className="alerta erro" role="alert">{erro}</p>}

      <div className="tabela-rolagem">
        <table className="tabela">
          <thead>
            <tr>
              <th>Responsável</th>
              <th>Criança</th>
              <th>Serviço</th>
              <th>Etapa</th>
              <th>Atualizado</th>
              <th><span className="visually-hidden">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.id}>
                <td data-rotulo="Responsável">
                  <span className="pessoa">
                    <span className="avatar" aria-hidden="true">{iniciais(c.nome)}</span>
                    <span>
                      <strong>{c.nome}</strong>
                      <a className="telefone num" href={linkWhatsApp(c.telefone)} target="_blank" rel="noreferrer">
                        {formatarTelefone(c.telefone)}
                      </a>
                    </span>
                  </span>
                </td>
                <td data-rotulo="Criança">{c.paciente ? `${c.paciente}${c.idadePaciente ? `, ${c.idadePaciente} anos` : ''}` : '-'}</td>
                <td data-rotulo="Serviço">{c.servico}</td>
                <td data-rotulo="Etapa"><span className="etiqueta" data-etapa={c.etapa}>{c.etapa}</span></td>
                <td data-rotulo="Atualizado">{tempoRelativo(c.atualizadoEm)}</td>
                <td className="acoes-celula">
                  <span className="acoes-linha">
                    <button type="button" className="botao quieto" onClick={() => abrirAtendimento(c)}>Conversar</button>
                    <button type="button" className="botao quieto" onClick={() => setEditando(c)}>Editar</button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {clientes.length === 0 && (
          <div className="vazio">
            <p><strong>Nenhum cliente encontrado.</strong></p>
            <p>Ajuste a busca ou cadastre uma nova família.</p>
          </div>
        )}
      </div>

      {editando && (
        <Modal titulo={editando.id ? 'Editar cliente' : 'Novo cliente'} aoFechar={() => setEditando(null)}>
          <ClienteForm inicial={editando} aoSalvar={salvar} aoCancelar={() => setEditando(null)} />
          {editando.id && (
            <button type="button" className="botao perigo" onClick={() => excluir(editando)}>Excluir cliente</button>
          )}
        </Modal>
      )}
    </>
  );
}
