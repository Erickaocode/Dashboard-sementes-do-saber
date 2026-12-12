import { useEffect, useRef, useState } from 'react';
import { STATUS_ATENDIMENTO, formatarHora, formatarTelefone, linkWhatsApp } from '../constantes.js';

// Respostas prontas para agilizar o atendimento (edite à vontade)
const RESPOSTAS_RAPIDAS = [
  'Olá! Obrigada pelo contato com a Sementes do Saber. Como podemos ajudar?',
  'Podemos agendar uma conversa inicial para entender melhor a necessidade. Qual o melhor dia e horário?',
  'Nosso endereço é Rua do Pinhão, 28/43 - Perus, São Paulo/SP.',
];

// Painel da direita: histórico de mensagens + caixa de resposta
export default function Conversa({ atendimento, aoResponder, aoMudarStatus }) {
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState('');
  const fimRef = useRef(null);

  // Rola para a última mensagem sempre que chegar uma nova
  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: 'smooth' });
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
    <section className="conversa cartao">
      <header className="conversa-topo">
        <div>
          <h3>{cliente?.nome}</h3>
          <a href={linkWhatsApp(cliente?.telefone)} target="_blank" rel="noreferrer">
            {formatarTelefone(cliente?.telefone)} · abrir no WhatsApp
          </a>
        </div>
        <select value={atendimento.status} onChange={(e) => aoMudarStatus(e.target.value)} aria-label="Status">
          {STATUS_ATENDIMENTO.map((s) => <option key={s}>{s}</option>)}
        </select>
      </header>

      <div className="mensagens">
        {atendimento.mensagens.length === 0 && <p className="vazio">Nenhuma mensagem ainda.</p>}
        {atendimento.mensagens.map((m) => (
          <div key={m.id} className={`balao ${m.autor}`}>
            <p>{m.texto}</p>
            <small>
              {formatarHora(m.data)}
              {m.autor === 'equipe' && m.enviadoWhatsApp === false && ' · só no painel'}
            </small>
          </div>
        ))}
        <div ref={fimRef} />
      </div>

      <div className="rapidas">
        {RESPOSTAS_RAPIDAS.map((r) => (
          <button key={r} type="button" onClick={() => setTexto(r)} title={r}>{r.slice(0, 32)}...</button>
        ))}
      </div>

      {aviso && <p className="aviso">{aviso}</p>}

      <form className="responder" onSubmit={enviar}>
        <textarea
          rows="2"
          placeholder="Escreva uma resposta... (Enter envia, Shift+Enter quebra linha)"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) enviar(e);
          }}
        />
        <button className="botao" disabled={enviando || !texto.trim()}>Enviar</button>
      </form>
    </section>
  );
}
