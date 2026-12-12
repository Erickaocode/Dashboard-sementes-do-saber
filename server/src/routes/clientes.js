import { Router } from 'express';
import { db } from '../db.js';
import { ETAPAS } from '../constantes.js';

const router = Router();

// Deixa só os números do telefone: "(11) 99999-0000" -> "11999990000"
export function limparTelefone(tel = '') {
  return String(tel).replace(/\D/g, '');
}

function validar(body) {
  if (!body.nome?.trim()) return 'Informe o nome do responsável.';
  if (limparTelefone(body.telefone).length < 10) return 'Informe um telefone válido com DDD.';
  if (body.etapa && !ETAPAS.includes(body.etapa)) return 'Etapa inválida.';
  return null;
}

// GET /api/clientes?busca=ana&etapa=Novo contato
router.get('/', (req, res) => {
  const { busca = '', etapa } = req.query;
  const termo = busca.toLowerCase();
  let clientes = db.listar('clientes');

  if (termo) {
    clientes = clientes.filter((c) =>
      [c.nome, c.paciente, c.telefone].some((campo) => campo?.toLowerCase().includes(termo))
    );
  }
  if (etapa) clientes = clientes.filter((c) => c.etapa === etapa);

  clientes.sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm));
  res.json(clientes);
});

router.get('/:id', (req, res) => {
  const cliente = db.buscar('clientes', req.params.id);
  if (!cliente) return res.status(404).json({ erro: 'Cliente não encontrado.' });
  res.json(cliente);
});

router.post('/', (req, res) => {
  const erro = validar(req.body);
  if (erro) return res.status(400).json({ erro });

  const telefone = limparTelefone(req.body.telefone);
  if (db.listar('clientes').some((c) => c.telefone === telefone)) {
    return res.status(409).json({ erro: 'Já existe um cliente com esse telefone.' });
  }

  const cliente = db.criar('clientes', {
    nome: req.body.nome.trim(),
    telefone,
    paciente: req.body.paciente?.trim() || '',
    idadePaciente: req.body.idadePaciente || '',
    servico: req.body.servico || 'Ainda não definido',
    origem: req.body.origem || 'WhatsApp',
    etapa: req.body.etapa || 'Novo contato',
    observacoes: req.body.observacoes || '',
  });
  res.status(201).json(cliente);
});

router.put('/:id', (req, res) => {
  const erro = validar(req.body);
  if (erro) return res.status(400).json({ erro });

  // id e criadoEm não podem ser alterados pelo cliente
  const { id, criadoEm, ...campos } = req.body;
  const cliente = db.atualizar('clientes', req.params.id, {
    ...campos,
    telefone: limparTelefone(campos.telefone),
  });
  if (!cliente) return res.status(404).json({ erro: 'Cliente não encontrado.' });
  res.json(cliente);
});

router.delete('/:id', (req, res) => {
  // Remove também os atendimentos do cliente (direito de exclusão - LGPD)
  db.listar('atendimentos')
    .filter((a) => a.clienteId === req.params.id)
    .forEach((a) => db.remover('atendimentos', a.id));

  const ok = db.remover('clientes', req.params.id);
  if (!ok) return res.status(404).json({ erro: 'Cliente não encontrado.' });
  res.status(204).end();
});

export default router;
