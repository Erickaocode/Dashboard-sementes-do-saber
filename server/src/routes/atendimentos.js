import { Router } from 'express';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { STATUS_ATENDIMENTO } from '../constantes.js';
import { enviarMensagem } from '../services/whatsapp.js';

const router = Router();

// Junta os dados do cliente no atendimento, para o front não precisar buscar de novo
function comCliente(atendimento) {
  const cliente = db.buscar('clientes', atendimento.clienteId);
  return {
    ...atendimento,
    cliente: cliente ? { id: cliente.id, nome: cliente.nome, telefone: cliente.telefone, paciente: cliente.paciente } : null,
  };
}

export function novaMensagem(autor, texto) {
  return { id: crypto.randomUUID(), autor, texto, data: new Date().toISOString() };
}

// GET /api/atendimentos?status=Aberto&clienteId=...
router.get('/', (req, res) => {
  const { status, clienteId } = req.query;
  let lista = db.listar('atendimentos');
  if (status) lista = lista.filter((a) => a.status === status);
  if (clienteId) lista = lista.filter((a) => a.clienteId === clienteId);

  lista.sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm));
  res.json(lista.map(comCliente));
});

router.get('/:id', (req, res) => {
  const atendimento = db.buscar('atendimentos', req.params.id);
  if (!atendimento) return res.status(404).json({ erro: 'Atendimento não encontrado.' });
  res.json(comCliente(atendimento));
});

// Abre um atendimento manualmente para um cliente
router.post('/', (req, res) => {
  const { clienteId, assunto } = req.body;
  if (!db.buscar('clientes', clienteId)) return res.status(400).json({ erro: 'Cliente inválido.' });

  const atendimento = db.criar('atendimentos', {
    clienteId,
    assunto: assunto?.trim() || 'Novo atendimento',
    status: 'Aberto',
    naoLidas: 0,
    mensagens: [],
  });
  res.status(201).json(comCliente(atendimento));
});

// Muda status (Aberto / Aguardando cliente / Resolvido) ou assunto
router.patch('/:id', (req, res) => {
  const campos = {};
  if (req.body.status) {
    if (!STATUS_ATENDIMENTO.includes(req.body.status)) return res.status(400).json({ erro: 'Status inválido.' });
    campos.status = req.body.status;
  }
  if (req.body.assunto) campos.assunto = req.body.assunto.trim();

  const atendimento = db.atualizar('atendimentos', req.params.id, campos);
  if (!atendimento) return res.status(404).json({ erro: 'Atendimento não encontrado.' });
  res.json(comCliente(atendimento));
});

// Marca as mensagens como lidas
router.post('/:id/lido', (req, res) => {
  const atendimento = db.atualizar('atendimentos', req.params.id, { naoLidas: 0 });
  if (!atendimento) return res.status(404).json({ erro: 'Atendimento não encontrado.' });
  res.json(comCliente(atendimento));
});

// A equipe responde ao cliente
router.post('/:id/mensagens', async (req, res) => {
  const texto = req.body.texto?.trim();
  if (!texto) return res.status(400).json({ erro: 'Escreva uma mensagem.' });

  const atendimento = db.buscar('atendimentos', req.params.id);
  if (!atendimento) return res.status(404).json({ erro: 'Atendimento não encontrado.' });

  const cliente = db.buscar('clientes', atendimento.clienteId);
  const envio = await enviarMensagem(cliente.telefone, texto);

  const atualizado = db.atualizar('atendimentos', atendimento.id, {
    mensagens: [...atendimento.mensagens, { ...novaMensagem('equipe', texto), enviadoWhatsApp: envio.enviado }],
    status: 'Aguardando cliente',
    naoLidas: 0,
  });
  res.status(201).json({ atendimento: comCliente(atualizado), envio });
});

export default router;
