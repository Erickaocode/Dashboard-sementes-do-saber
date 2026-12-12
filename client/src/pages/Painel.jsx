import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { iniciais, tempoRelativo } from '../constantes.js';
import Icone from '../components/Icone.jsx';

// Funil como uma barra única dividida (partes de um todo), com legenda
function Funil({ dados }) {
  return (
    <section className="bloco" aria-labelledby="titulo-funil">
      <h2 id="titulo-funil">Funil de clientes</h2>
      <div className="funil-barra" role="img" aria-label={dados.map((d) => `${d.nome}: ${d.total}`).join(', ')}>
        {dados.filter((d) => d.total > 0).map((d) => (
          <span key={d.nome} className="funil-parte" data-etapa={d.nome} style={{ flexGrow: d.total }} />
        ))}
      </div>
      <ul className="legenda">
        {dados.map((d) => (
          <li key={d.nome}>
            <span className="amostra" data-etapa={d.nome} aria-hidden="true" />
            <span>{d.nome}</span>
            <b className="num">{d.total}</b>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Barras horizontais, uma cor só; "Ainda não definido" fica neutro
function Servicos({ dados }) {
  const maior = Math.max(1, ...dados.map((d) => d.total));
  return (
    <section className="bloco" aria-labelledby="titulo-servicos">
      <h2 id="titulo-servicos">Interesse por serviço</h2>
      <ul className="barras">
        {dados.map((d) => (
          <li key={d.nome}>
            <span className="barras-nome">{d.nome}</span>
            <span className="barras-trilho">
              <span
                className={`barras-valor ${d.nome === 'Ainda não definido' ? 'neutra' : ''}`}
                style={{ transform: `scaleX(${d.total / maior})` }}
              />
            </span>
            <b className="num">{d.total}</b>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Carregando() {
  return (
    <div className="painel" aria-busy="true" aria-label="Carregando o painel">
      <div className="esqueleto alto" />
      <div className="esqueleto" />
    </div>
  );
}

export default function Painel() {
  const [dados, setDados] = useState(null);
  const [pendentes, setPendentes] = useState([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    Promise.all([api.painel(), api.listarAtendimentos({ status: 'Aberto' })])
      .then(([painel, abertos]) => {
        setDados(painel);
        setPendentes(abertos.slice(0, 5));
      })
      .catch((e) => setErro(e.message));
  }, []);

  return (
    <>
      <header className="topo">
        <div>
          <h1>Painel</h1>
          <p className="topo-linha">Resumo dos contatos e atendimentos do WhatsApp</p>
        </div>
      </header>

      {erro && (
        <p className="alerta erro" role="alert">
          Não foi possível carregar o painel: {erro} Verifique se a API está rodando e recarregue a página.
        </p>
      )}
      {!erro && !dados && <Carregando />}

      {dados && (
        <div className="painel">
          {/* Assinatura do painel: quem está esperando resposta agora */}
          <section className="fila" aria-labelledby="titulo-fila">
            <div className="fila-topo">
              <div>
                <h2 id="titulo-fila">Precisam de resposta</h2>
                <p className="fila-resumo num">
                  {dados.atendimentosAbertos} {dados.atendimentosAbertos === 1 ? 'conversa em aberto' : 'conversas em aberto'}
                  {dados.mensagensNaoLidas > 0 && (
                    <span className="contador num">
                      {dados.mensagensNaoLidas} {dados.mensagensNaoLidas === 1 ? 'não lida' : 'não lidas'}
                    </span>
                  )}
                </p>
              </div>
              <Link to="/atendimentos" className="botao quieto">Ver todos</Link>
            </div>

            {pendentes.length === 0 ? (
              <div className="vazio">
                <Icone nome="folha" tamanho={28} />
                <p><strong>Nenhum atendimento aberto.</strong></p>
                <p>Tudo em dia! Novas mensagens do WhatsApp aparecem aqui.</p>
              </div>
            ) : (
              <ol className="fila-lista">
                {pendentes.map((a) => (
                  <li key={a.id}>
                    <Link to={`/atendimentos?id=${a.id}`} className="fila-item">
                      <span className="avatar" aria-hidden="true">{iniciais(a.cliente?.nome)}</span>
                      <span className="fila-texto">
                        <strong>{a.cliente?.nome}</strong>
                        <span>{a.mensagens.at(-1)?.texto}</span>
                      </span>
                      <span className="fila-meta">
                        <small>{tempoRelativo(a.atualizadoEm)}</small>
                        {a.naoLidas > 0 && (
                          <span className="contador num" aria-label={`${a.naoLidas} não lidas`}>{a.naoLidas}</span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <dl className="numeros">
            <div>
              <dt>Atendimentos abertos</dt>
              <dd className="num">{dados.atendimentosAbertos}</dd>
            </div>
            <div>
              <dt>Aguardando cliente</dt>
              <dd className="num">{dados.aguardandoCliente}</dd>
            </div>
            <div>
              <dt>Novos contatos (7 dias)</dt>
              <dd className="num">{dados.novosContatos7Dias}</dd>
            </div>
            <div>
              <dt>Total de clientes</dt>
              <dd className="num">{dados.totalClientes}</dd>
            </div>
          </dl>

          <div className="graficos">
            <Funil dados={dados.funil} />
            <Servicos dados={dados.porServico} />
          </div>
        </div>
      )}
    </>
  );
}
