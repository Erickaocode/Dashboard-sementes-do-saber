// Banco de dados simples em arquivo JSON.
// Bom para comecar; para producao, troque por PostgreSQL, SQLite etc.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'data', 'db.json');

const VAZIO = { clientes: [], atendimentos: [] };

function ler() {
  if (!fs.existsSync(DB_PATH)) return structuredClone(VAZIO);
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function salvar(dados) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(dados, null, 2));
}

export const db = {
  // Retorna todos os itens de uma colecao ("clientes" ou "atendimentos")
  listar(colecao) {
    return ler()[colecao];
  },

  buscar(colecao, id) {
    return ler()[colecao].find((item) => item.id === id);
  },

  criar(colecao, item) {
    const dados = ler();
    const agora = new Date().toISOString();
    const novo = { id: crypto.randomUUID(), criadoEm: agora, atualizadoEm: agora, ...item };
    dados[colecao].push(novo);
    salvar(dados);
    return novo;
  },

  atualizar(colecao, id, campos) {
    const dados = ler();
    const item = dados[colecao].find((i) => i.id === id);
    if (!item) return null;
    Object.assign(item, campos, { atualizadoEm: new Date().toISOString() });
    salvar(dados);
    return item;
  },

  remover(colecao, id) {
    const dados = ler();
    const antes = dados[colecao].length;
    dados[colecao] = dados[colecao].filter((i) => i.id !== id);
    salvar(dados);
    return dados[colecao].length < antes;
  },

  // Substitui tudo (usado pelo seed)
  resetar(novosDados) {
    salvar({ ...structuredClone(VAZIO), ...novosDados });
  },
};
