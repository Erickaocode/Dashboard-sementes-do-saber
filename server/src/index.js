import express from 'express';
import cors from 'cors';
import clientesRoutes from './routes/clientes.js';
import atendimentosRoutes from './routes/atendimentos.js';
import webhookRoutes from './routes/webhook.js';

const app = express();
const PORT = process.env.PORT || 3333;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/clientes', clientesRoutes);
app.use('/api/atendimentos', atendimentosRoutes);
app.use('/api/webhook', webhookRoutes);

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
