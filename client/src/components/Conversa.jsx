import { useEffect, useRef, useState } from 'react';
import { STATUS_ATENDIMENTO, formatarHora, formatarTelefone, iniciais, linkWhatsApp } from '../constantes.js';
import Icone from './Icone.jsx';

// Respostas prontas para agilizar o atendimento (edite à vontade)
const RESPOSTAS_RAPIDAS = [
  { rotulo: 'Boas-vindas', texto: 'Olá! Obrigada pelo contato com a Sementes do Saber. Como podemos ajudar?' },
  { rotulo: 'Agendar conversa', texto: 'Podemos agendar uma conversa inicial para entender melhor a necessidade. Qual o melhor dia e horário?' },
  { rotulo: 'Endereço', texto: 'Nosso endereço é Rua do Pinhão, 28/43 - Perus, São Paulo/SP.' },
];

// Painel da direita: histórico de mensagens + caixa de resposta
export default function Conversa({ atendimento, aoResponder, aoMudarStatus, aoVoltar }) {
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState('');
  const fimRef = useRef(null);

  // Rola para a última mensagem sempre que chegar uma nova
  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [atendimento.mensagens.length]);

  useEffect(() => setAviso(''), [atendimento.id]);

  async function enviar(e) {
    e.preventDefault();
    if (!texto.trim()) return;
    setEnviando(true);
    try {
      const { envio } = await aoResponder(texto);
      setTexto('');
      setAviso(envio.enviado ? '' : `Resposta registrada no painel, mas não enviada ao WhatsApp (${envio.motivo}).`);
    } catch (err) {
      setAviso(err.message);
    } finally {
      setEnviando(false);
    }
  }

  const { cliente } = atendimento;

  return (
    <section className="conversa" aria-label={`Conversa com ${cliente?.nome || 'cliente'}`}>
      <header className="conversa-topo">
        <button type="button" className="botao quieto voltar" onClick={aoVoltar}>Voltar</button>
        <span className="avatar grande" aria-hidden="true">{iniciais(cliente?.nome)}</span>
        <div className="conversa-quem">
          <h2>{cliente?.nome}</h2>
          <p>
            {cliente?.paciente ? `Responsável por ${cliente.paciente}` : atendimento.assunto}
          </p>
        </div>
        <a className="botao quieto" href={linkWhatsApp(cliente?.telefone)} target="_blank" rel="noreferrer">
          {formatarTelefone(cliente?.telefone)}
          <Icone nome="externo" tamanho={16} />
          <span className="visually-hidden">(abrir no WhatsApp)</span>
        </a>
        <label className="campo-status">
          <span className="visually-hidden">Status</span>
          <select value={atendimento.status} onChange={(e) => aoMudarStatus(e.target.value)}>
            {STATUS_ATENDIMENTO.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </header>

      <div className="mensagens">
        {atendimento.mensagens.length === 0 && (
          <p className="vazio-curto">Nenhuma mensagem ainda. Escreva abaixo para iniciar a conversa.</p>
        )}
        {atendimento.mensagens.map((m) => (
          <div key={m.id} className={`balao ${m.autor}`}>
            <p>{m.texto}</p>
            <small>
              <time dateTime={m.data}>{formatarHora(m.data)}</time>
              {m.autor === 'equipe' && m.enviadoWhatsApp === false && ', só no painel'}
            </small>
          </div>
        ))}
        <div ref={fimRef} />
      </div>

      <div className="compor">
        <div className="rapidas" role="group" aria-label="Respostas rápidas">
          {RESPOSTAS_RAPIDAS.map((r) => (
            <button key={r.rotulo} type="button" onClick={() => setTexto(r.texto)} title={r.texto}>{r.rotulo}</button>
          ))}
        </div>

        {aviso && <p className="alerta" role="status">{aviso}</p>}

        <form className="responder" onSubmit={enviar}>
          <label className="visually-hidden" htmlFor="resposta">Sua resposta</label>
          <textarea
            id="resposta"
            name="resposta"
            rows="2"
            placeholder="Escreva uma resposta…"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) enviar(e);
            }}
          />
          <button type="submit" className="botao" disabled={enviando || !texto.trim()} aria-busy={enviando}>
            <Icone nome="enviar" tamanho={16} />
            {enviando ? 'Enviando…' : 'Enviar'}
          </button>
        </form>
        <p className="dica">Enter envia, Shift + Enter quebra a linha.</p>
      </div>
    </section>
  );
}
