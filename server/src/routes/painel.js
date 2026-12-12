// Números do painel inicial
import { Router } from 'express';
import { db } from '../db.js';
import { ETAPAS, SERVICOS } from '../constantes.js';

const router = Router();

function contarPor(lista, campo, opcoes) {
  return opcoes.map((nome) => ({ nome, total: lista.filter((item) => item[campo] === nome).length }));
}

router.get('/', (req, res) => {
  const clientes = db.listar('clientes');
  const atendimentos = db.listar('atendimentos');

  const seteDiasAtras = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  res.json({
    totalClientes: clientes.length,
    novosContatos7Dias: clientes.filter((c) => c.criadoEm >= seteDiasAtras).length,
    atendimentosAbertos: atendimentos.filter((a) => a.status === 'Aberto').length,
    aguardandoCliente: atendimentos.filter((a) => a.status === 'Aguardando cliente').length,
    mensagensNaoLidas: atendimentos.reduce((soma, a) => soma + (a.naoLidas || 0), 0),
    funil: contarPor(clientes, 'etapa', ETAPAS),
    porServico: contarPor(clientes, 'servico', SERVICOS),
  });
});

export default router;
