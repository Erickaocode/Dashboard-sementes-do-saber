import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { tempoRelativo } from '../constantes.js';

function Indicador({ titulo, valor, destaque }) {
  return (
    <div className={`cartao indicador ${destaque ? 'destaque' : ''}`}>
      <span>{titulo}</span>
      <strong>{valor}</strong>
    </div>
  );
}

// Barras horizontais simples, sem biblioteca de gráficos
function Barras({ titulo, dados }) {
  const maior = Math.max(1, ...dados.map((d) => d.total));
  return (
    <div className="cartao">
      <h3>{titulo}</h3>
      <ul className="barras">
        {dados.map((d) => (
          <li key={d.nome}>
            <span className="barras-nome">{d.nome}</span>
            <span className="barras-trilho">
              <span className="barras-valor" style={{ width: `${(d.total / maior) * 100}%` }} />
            </span>
            <span className="barras-total">{d.total}</span>
          </li>
        ))}
      </ul>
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

  if (erro) return <p className="erro">{erro}</p>;
  if (!dados) return <p>Carregando...</p>;

  return (
    <>
      <div className="cabecalho">
        <div>
          <h1>Painel</h1>
          <p>Resumo dos contatos e atendimentos do WhatsApp</p>
        </div>
      </div>

      <section className="indicadores">
        <Indicador titulo="Mensagens não lidas" valor={dados.mensagensNaoLidas} destaque />
        <Indicador titulo="Atendimentos abertos" valor={dados.atendimentosAbertos} />
        <Indicador titulo="Aguardando cliente" valor={dados.aguardandoCliente} />
        <Indicador titulo="Novos contatos (7 dias)" valor={dados.novosContatos7Dias} />
        <Indicador titulo="Total de clientes" valor={dados.totalClientes} />
      </section>

      <section className="grade-2">
        <Barras titulo="Funil de clientes" dados={dados.funil} />
        <Barras titulo="Interesse por serviço" dados={dados.porServico} />
      </section>

      <section className="cartao">
        <div className="cabecalho-cartao">
          <h3>Precisam de resposta</h3>
          <Link to="/atendimentos">Ver todos</Link>
        </div>
        {pendentes.length === 0 && <p className="vazio">Nenhum atendimento aberto. Tudo em dia!</p>}
        <ul className="lista-simples">
          {pendentes.map((a) => (
            <li key={a.id}>
              <Link to={`/atendimentos?id=${a.id}`}>
                <strong>{a.cliente?.nome}</strong>
                <span>{a.mensagens.at(-1)?.texto}</span>
              </Link>
              <small>{tempoRelativo(a.atualizadoEm)}</small>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
