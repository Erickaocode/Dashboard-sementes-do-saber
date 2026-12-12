import { useState } from 'react';
import { ETAPAS, ORIGENS, SERVICOS } from '../constantes.js';

const VAZIO = {
  nome: '', telefone: '', paciente: '', idadePaciente: '',
  servico: 'Ainda não definido', origem: 'WhatsApp', etapa: 'Novo contato', observacoes: '',
};

// Formulário usado para criar e para editar um cliente
export default function ClienteForm({ inicial, aoSalvar, aoCancelar }) {
  const [form, setForm] = useState({ ...VAZIO, ...inicial });
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const mudar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setSalvando(true);
    setErro('');
    try {
      await aoSalvar(form);
    } catch (err) {
      setErro(err.message);
      setSalvando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <label>
        <span>Responsável <em>obrigatório</em></span>
        <input name="nome" autoComplete="name" value={form.nome} onChange={mudar('nome')} required aria-required="true" />
      </label>
      <label>
        <span>WhatsApp com DDD <em>obrigatório</em></span>
        <input name="telefone" type="tel" autoComplete="tel-national" inputMode="tel" value={form.telefone}
          onChange={mudar('telefone')} placeholder="(11) 99999-0000" required aria-required="true" />
      </label>
      <label>
        <span>Nome da criança ou adolescente</span>
        <input name="paciente" autoComplete="off" value={form.paciente} onChange={mudar('paciente')} />
      </label>
      <label>
        <span>Idade</span>
        <input name="idadePaciente" autoComplete="off" value={form.idadePaciente} onChange={mudar('idadePaciente')} inputMode="numeric" />
      </label>
      <label>
        <span>Serviço de interesse</span>
        <select name="servico" value={form.servico} onChange={mudar('servico')}>
          {SERVICOS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label>
        <span>Como chegou até nós</span>
        <select name="origem" value={form.origem} onChange={mudar('origem')}>
          {ORIGENS.map((o) => <option key={o}>{o}</option>)}
        </select>
      </label>
      <label>
        <span>Etapa</span>
        <select name="etapa" value={form.etapa} onChange={mudar('etapa')}>
          {ETAPAS.map((e) => <option key={e}>{e}</option>)}
        </select>
      </label>
      <label className="inteiro">
        <span>Observações</span>
        <textarea name="observacoes" rows="3" value={form.observacoes} onChange={mudar('observacoes')}
          aria-describedby="ajuda-observacoes" />
        <small id="ajuda-observacoes" className="ajuda">Evite registrar dados de saúde além do necessário (LGPD).</small>
      </label>

      {erro && <p className="alerta erro inteiro" role="alert">{erro}</p>}

      <div className="acoes inteiro">
        <button type="button" className="botao quieto" onClick={aoCancelar}>Cancelar</button>
        <button type="submit" className="botao" disabled={salvando} aria-busy={salvando}>{salvando ? 'Salvando…' : 'Salvar cliente'}</button>
      </div>
    </form>
  );
}
