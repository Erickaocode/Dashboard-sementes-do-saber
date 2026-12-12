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
        Responsável*
        <input value={form.nome} onChange={mudar('nome')} required />
      </label>
      <label>
        WhatsApp (com DDD)*
        <input value={form.telefone} onChange={mudar('telefone')} placeholder="(11) 99999-0000" required />
      </label>
      <label>
        Nome da criança/adolescente
        <input value={form.paciente} onChange={mudar('paciente')} />
      </label>
      <label>
        Idade
        <input value={form.idadePaciente} onChange={mudar('idadePaciente')} inputMode="numeric" />
      </label>
      <label>
        Serviço de interesse
        <select value={form.servico} onChange={mudar('servico')}>
          {SERVICOS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label>
        Como chegou até nós
        <select value={form.origem} onChange={mudar('origem')}>
          {ORIGENS.map((o) => <option key={o}>{o}</option>)}
        </select>
      </label>
      <label>
        Etapa
        <select value={form.etapa} onChange={mudar('etapa')}>
          {ETAPAS.map((e) => <option key={e}>{e}</option>)}
        </select>
      </label>
      <label className="inteiro">
        Observações
        <textarea rows="3" value={form.observacoes} onChange={mudar('observacoes')}
          placeholder="Evite registrar dados de saúde além do necessário (LGPD)" />
      </label>

      {erro && <p className="erro inteiro">{erro}</p>}

      <div className="acoes inteiro">
        <button type="button" className="botao secundario" onClick={aoCancelar}>Cancelar</button>
        <button className="botao" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
      </div>
    </form>
  );
}
