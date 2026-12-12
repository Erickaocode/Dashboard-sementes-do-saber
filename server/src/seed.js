// Popula o banco com dados FICTÍCIOS para testar o painel.
// Rode: npm run seed   (atenção: apaga os dados atuais)
import crypto from 'node:crypto';
import { db } from './db.js';

const horasAtras = (h) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
const id = () => crypto.randomUUID();

const clientesBase = [
  { nome: 'Mariana Souza', telefone: '11900000001', paciente: 'Lucas', idadePaciente: '7', servico: 'Psicopedagogia', origem: 'Instagram', etapa: 'Novo contato', h: 2 },
  { nome: 'Roberto Lima', telefone: '11900000002', paciente: 'Beatriz', idadePaciente: '5', servico: 'ABA', origem: 'Site', etapa: 'Em conversa', h: 20 },
  { nome: 'Juliana Alves', telefone: '11900000003', paciente: 'Pedro', idadePaciente: '9', servico: 'Neuropsicopedagogia', origem: 'Indicação', etapa: 'Avaliação agendada', h: 50 },
  { nome: 'Carla Mendes', telefone: '11900000004', paciente: 'Sofia', idadePaciente: '11', servico: 'Psicopedagogia', origem: 'WhatsApp', etapa: 'Em atendimento', h: 300 },
  { nome: 'Fernando Rocha', telefone: '11900000005', paciente: 'Miguel', idadePaciente: '4', servico: 'ABA', origem: 'Instagram', etapa: 'Em atendimento', h: 500 },
  { nome: 'Patrícia Gomes', telefone: '11900000006', paciente: 'Laura', idadePaciente: '8', servico: 'Ainda não definido', origem: 'Site', etapa: 'Inativo', h: 900 },
];

const clientes = clientesBase.map(({ h, ...c }) => ({
  id: id(), ...c, observacoes: '', criadoEm: horasAtras(h), atualizadoEm: horasAtras(h / 2),
}));

const msg = (autor, texto, h) => ({ id: id(), autor, texto, data: horasAtras(h) });

const atendimentos = [
  {
    clienteId: clientes[0].id, assunto: 'Dúvida sobre psicopedagogia', status: 'Aberto', naoLidas: 2, h: 1,
    mensagens: [
      msg('cliente', 'Olá! Vim pelo site da Sementes do Saber e gostaria de mais informações.', 1.2),
      msg('cliente', 'Meu filho tem 7 anos e está com dificuldade na leitura.', 1),
    ],
  },
  {
    clienteId: clientes[1].id, assunto: 'Informações sobre ABA', status: 'Aguardando cliente', naoLidas: 0, h: 18,
    mensagens: [
      msg('cliente', 'Bom dia, vocês atendem ABA para crianças de 5 anos?', 19),
      msg('equipe', 'Bom dia, Roberto! Atendemos sim. Podemos agendar uma conversa inicial?', 18),
    ],
  },
  {
    clienteId: clientes[2].id, assunto: 'Agendamento de avaliação', status: 'Resolvido', naoLidas: 0, h: 45,
    mensagens: [
      msg('cliente', 'Gostaria de agendar a avaliação do Pedro.', 48),
      msg('equipe', 'Perfeito! Temos quinta às 14h, pode ser?', 47),
      msg('cliente', 'Pode sim, obrigada!', 45),
    ],
  },
  {
    clienteId: clientes[3].id, assunto: 'Remarcar sessão', status: 'Aberto', naoLidas: 1, h: 5,
    mensagens: [msg('cliente', 'Oi! Preciso remarcar a sessão da Sofia de sexta.', 5)],
  },
].map(({ h, ...a }) => ({ id: id(), ...a, criadoEm: horasAtras(h + 1), atualizadoEm: horasAtras(h) }));

db.resetar({ clientes, atendimentos });
console.log(`Seed concluído: ${clientes.length} clientes e ${atendimentos.length} atendimentos fictícios.`);
