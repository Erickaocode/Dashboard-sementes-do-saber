// Webhook da WhatsApp Cloud API.
// No painel da Meta, cadastre a URL: https://SEU-SERVIDOR/api/webhook/whatsapp
// e o mesmo WHATSAPP_VERIFY_TOKEN do seu .env.
import { Router } from 'express';
import { db } from '../db.js';
import { novaMensagem } from './atendimentos.js';

const router = Router();

// A Meta envia "5511999990000"; guardamos sem o 55 ("11999990000")
function semCodigoPais(numero) {
  return numero.startsWith('55') && numero.length >= 12 ? numero.slice(2) : numero;
}

// Encontra o cliente pelo telefone ou cria um novo (lead)
function obterCliente(telefone, nomePerfil) {
  const existente = db.listar('clientes').find((c) => c.telefone === telefone);
  if (existente) return existente;

  return db.criar('clientes', {
    nome: nomePerfil || 'Contato do WhatsApp',
    telefone,
    paciente: '',
    idadePaciente: '',
    servico: 'Ainda não definido',
    origem: 'WhatsApp',
    etapa: 'Novo contato',
    observacoes: '',
  });
}

// Usa o atendimento em aberto do cliente ou abre um novo
function registrarMensagem(cliente, texto) {
  const aberto = db.listar('atendimentos').find((a) => a.clienteId === cliente.id && a.status !== 'Resolvido');

  if (aberto) {
    return db.atualizar('atendimentos', aberto.id, {
      mensagens: [...aberto.mensagens, novaMensagem('cliente', texto)],
      naoLidas: (aberto.naoLidas || 0) + 1,
      status: 'Aberto',
    });
  }

  return db.criar('atendimentos', {
    clienteId: cliente.id,
    assunto: texto.slice(0, 60),
    status: 'Aberto',
    naoLidas: 1,
    mensagens: [novaMensagem('cliente', texto)],
  });
}

// 1) Verificação: a Meta chama esta rota uma vez ao cadastrar o webhook
router.get('/whatsapp', (req, res) => {
  const modo = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  if (modo === 'subscribe' && token && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return res.status(200).send(req.query['hub.challenge']);
  }
  res.sendStatus(403);
});

// 2) Recebimento: a cada mensagem nova, a Meta faz um POST aqui
router.post('/whatsapp', (req, res) => {
  const mudancas = req.body.entry?.flatMap((e) => e.changes ?? []) ?? [];

  for (const { value } of mudancas) {
    const nomes = Object.fromEntries((value?.contacts ?? []).map((c) => [c.wa_id, c.profile?.name]));

    for (const msg of value?.messages ?? []) {
      // Por enquanto tratamos só texto; outros tipos viram um aviso
      const texto = msg.type === 'text' ? msg.text.body : `[${msg.type} recebido - veja no WhatsApp]`;
      const cliente = obterCliente(semCodigoPais(msg.from), nomes[msg.from]);
      registrarMensagem(cliente, texto);
    }
  }

  // Responder 200 rápido, senão a Meta reenvia a mensagem
  res.sendStatus(200);
});

export default router;
