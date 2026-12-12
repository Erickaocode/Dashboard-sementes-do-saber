// Cópia das listas de server/src/constantes.js (mantenha as duas iguais)
export const SERVICOS = ['Neuropsicopedagogia', 'Psicopedagogia', 'ABA', 'Ainda não definido'];
export const ORIGENS = ['WhatsApp', 'Site', 'Instagram', 'Indicação', 'Outro'];
export const ETAPAS = ['Novo contato', 'Em conversa', 'Avaliação agendada', 'Em atendimento', 'Inativo'];
export const STATUS_ATENDIMENTO = ['Aberto', 'Aguardando cliente', 'Resolvido'];

// "11990184457" -> "(11) 99018-4457"
export function formatarTelefone(tel = '') {
  const m = tel.match(/^(\d{2})(\d{4,5})(\d{4})$/);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : tel;
}

// Link para abrir a conversa direto no WhatsApp Web/App
export function linkWhatsApp(tel) {
  return `https://wa.me/55${tel}`;
}

// "há 5 min", "há 2 h", "há 3 dias"
export function tempoRelativo(iso) {
  const min = Math.round((Date.now() - new Date(iso)) / 60000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return `há ${d} dia${d > 1 ? 's' : ''}`;
}

// "Mariana Souza" -> "MS" (usado no avatar)
export function iniciais(nome = '') {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  return ((partes[0]?.[0] || '') + (partes.length > 1 ? partes.at(-1)[0] : '')).toUpperCase() || '?';
}

export function formatarHora(iso) {
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}
