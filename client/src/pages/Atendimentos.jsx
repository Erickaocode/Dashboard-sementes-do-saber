import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { tempoRelativo } from '../constantes.js';
import Conversa from '../components/Conversa.jsx';

const ABAS = ['Todos', 'Aberto', 'Aguardando cliente', 'Resolvido'];
const ATUALIZAR_A_CADA = 10_000; // busca mensagens novas a cada 10 segundos

export default function Atendimentos() {
  const [lista, setLista] = useState([]);
  const [aba, setAba] = useState('Todos');
  const [erro, setErro] = useState('');
  const [params, setParams] = useSearchParams();
  const selecionadoId = params.get('id');

  const carregar = useCallback(() => {
    const filtros = aba === 'Todos' ? {} : { status: aba };
    api.listarAtendimentos(filtros).then(setLista).catch((e) => setErro(e.message));
  }, [aba]);

  useEffect(() => {
    carregar();
    const intervalo = setInterval(carregar, ATUALIZAR_A_CADA);
    return () => clearInterval(intervalo);
  }, [carregar]);

  // Troca um atendimento da lista pela versão atualizada que veio da API
  const substituir = (novo) => setLista((atual) => atual.map((a) => (a.id === novo.id ? novo : a)));

  // Ao abrir uma conversa com mensagens não lidas, marca como lida
  const selecionado = lista.find((a) => a.id === selecionadoId);
  useEffect(() => {
    if (selecionado?.naoLidas > 0) api.marcarLido(selecionado.id).then(substituir);
  }, [selecionado?.id, selecionado?.naoLidas]);

  async function responder(texto) {
    const resultado = await api.responder(selecionado.id, texto);
    substituir(resultado.atendimento);
    return resultado;
  }

  async function mudarStatus(status) {
    substituir(await api.mudarStatus(selecionado.id, status));
  }

  return (
    <>
      <div className="cabecalho">
        <div>
          <h1>Atendimentos</h1>
          <p>Conversas que chegaram pelo WhatsApp</p>
        </div>
      </div>

      {erro && <p className="erro">{erro}</p>}

      <div className="caixa-entrada">
        <aside className="cartao lista-conversas">
          <div className="abas">
            {ABAS.map((a) => (
              <button key={a} className={a === aba ? 'ativa' : ''} onClick={() => setAba(a)}>{a}</button>
            ))}
          </div>

          {lista.length === 0 && <p className="vazio">Nenhum atendimento aqui.</p>}

          <ul>
            {lista.map((a) => (
              <li key={a.id}>
                <button
                  className={`item-conversa ${a.id === selecionadoId ? 'selecionado' : ''}`}
                  onClick={() => setParams({ id: a.id })}
                >
                  <span className="item-linha">
                    <strong>{a.cliente?.nome || 'Cliente removido'}</strong>
                    <small>{tempoRelativo(a.atualizadoEm)}</small>
                  </span>
                  <span className="item-linha">
                    <span className="previa">{a.mensagens.at(-1)?.texto || a.assunto}</span>
                    {a.naoLidas > 0 && <span className="contador">{a.naoLidas}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {selecionado ? (
          <Conversa atendimento={selecionado} aoResponder={responder} aoMudarStatus={mudarStatus} />
        ) : (
          <div className="cartao vazio conversa-vazia">Selecione uma conversa à esquerda.</div>
        )}
      </div>
    </>
  );
}
