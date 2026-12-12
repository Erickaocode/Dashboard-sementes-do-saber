// Todas as chamadas ao backend ficam aqui.
// O Vite redireciona /api para http://localhost:3333 (ver vite.config.js).

async function requisicao(caminho, opcoes = {}) {
  const resposta = await fetch(`/api${caminho}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opcoes,
    body: opcoes.body ? JSON.stringify(opcoes.body) : undefined,
  });

  if (resposta.status === 204) return null;
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || 'Algo deu errado. Tente novamente.');
  return dados;
}

export const api = {
  painel: () => requisicao('/painel'),

  listarClientes: (filtros = {}) => requisicao(`/clientes?${new URLSearchParams(filtros)}`),
  criarCliente: (dados) => requisicao('/clientes', { method: 'POST', body: dados }),
  editarCliente: (id, dados) => requisicao(`/clientes/${id}`, { method: 'PUT', body: dados }),
  excluirCliente: (id) => requisicao(`/clientes/${id}`, { method: 'DELETE' }),

  listarAtendimentos: (filtros = {}) => requisicao(`/atendimentos?${new URLSearchParams(filtros)}`),
  criarAtendimento: (dados) => requisicao('/atendimentos', { method: 'POST', body: dados }),
  mudarStatus: (id, status) => requisicao(`/atendimentos/${id}`, { method: 'PATCH', body: { status } }),
  marcarLido: (id) => requisicao(`/atendimentos/${id}/lido`, { method: 'POST' }),
  responder: (id, texto) => requisicao(`/atendimentos/${id}/mensagens`, { method: 'POST', body: { texto } }),
};
