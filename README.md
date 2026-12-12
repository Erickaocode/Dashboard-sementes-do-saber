# Dashboard Sementes do Saber

Painel para gerenciar os **atendimentos** e **clientes** que chegam pelo WhatsApp da
[Sementes do Saber](https://sementes-do-saber.vercel.app/) (Neuropsicopedagogia, Psicopedagogia e ABA).

- **Painel**: mensagens não lidas, atendimentos abertos, funil de clientes e interesse por serviço.
- **Atendimentos**: caixa de entrada estilo WhatsApp, com respostas rápidas e status (Aberto / Aguardando cliente / Resolvido).
- **Clientes**: cadastro das famílias, busca, filtro por etapa do funil e link direto para o WhatsApp.

## Estrutura

```
├── server/                 # Backend (Node.js + Express)
│   ├── src/
│   │   ├── index.js        # Sobe o servidor e registra as rotas
│   │   ├── db.js           # "Banco" em arquivo JSON (server/data/db.json)
│   │   ├── constantes.js   # Serviços, etapas do funil, status
│   │   ├── seed.js         # Gera dados FICTÍCIOS para teste
│   │   ├── routes/
│   │   │   ├── clientes.js     # CRUD de clientes
│   │   │   ├── atendimentos.js # Conversas e respostas
│   │   │   ├── webhook.js      # Recebe mensagens do WhatsApp
│   │   │   └── painel.js       # Números do painel
│   │   └── services/
│   │       └── whatsapp.js     # Envia mensagens pela WhatsApp Cloud API
│   └── .env.example
│
└── client/                 # Frontend (React + Vite)
    └── src/
        ├── App.jsx         # Rotas das páginas
        ├── api.js          # Todas as chamadas ao backend
        ├── constantes.js   # Listas e funções de formatação
        ├── styles.css      # Tema visual
        ├── components/     # Layout, Modal, ClienteForm, Conversa
        └── pages/          # Painel, Atendimentos, Clientes
```

## Como rodar

Requisitos: Node.js 22.9 ou superior.

```bash
npm install     # instala tudo (raiz, server e client)
npm run seed    # (opcional) cria dados fictícios para testar
npm run dev     # sobe a API (porta 3456) e o painel juntos
```

Abra o endereço que aparecer em `[painel] Local:` (normalmente http://localhost:5173;
se a porta estiver ocupada, o Vite usa a próxima, como 5174).

Também dá para subir separado: `npm run dev:server` e `npm run dev:client`.

## Fluxo de uma mensagem

1. A família manda mensagem no WhatsApp da clínica.
2. A Meta chama `POST /api/webhook/whatsapp`.
3. O servidor encontra o cliente pelo telefone (ou cria um novo, na etapa "Novo contato")
   e adiciona a mensagem ao atendimento em aberto (ou abre um novo).
4. O painel atualiza a cada 10 segundos e mostra o contador de não lidas.
5. A equipe responde pelo painel → `services/whatsapp.js` envia pela API oficial.

## Conectar o WhatsApp (WhatsApp Cloud API - Meta)

Sem esta etapa o painel funciona, mas as respostas ficam só registradas (e você pode usar
o link "abrir no WhatsApp" para responder pelo app).

1. Crie um app em [developers.facebook.com](https://developers.facebook.com/) com o produto **WhatsApp**.
2. Copie `server/.env.example` para `server/.env` e preencha:
   - `WHATSAPP_TOKEN`: token de acesso (use um token permanente de usuário do sistema).
   - `WHATSAPP_PHONE_NUMBER_ID`: ID do número no painel da Meta.
   - `WHATSAPP_VERIFY_TOKEN`: uma senha que você inventa.
3. Publique o backend em um endereço com HTTPS (ex.: Render, Railway) e, no painel da Meta,
   cadastre o webhook `https://SEU-SERVIDOR/api/webhook/whatsapp` com o mesmo `WHATSAPP_VERIFY_TOKEN`,
   assinando o campo **messages**.

> Regra do WhatsApp: mensagens livres só podem ser enviadas até 24h depois da última mensagem
> do cliente. Fora dessa janela é preciso usar um *template* aprovado pela Meta.

## Privacidade (LGPD)

Os dados são de famílias e crianças e podem envolver informações de saúde (dados sensíveis).

- `server/data/db.json` e `.env` estão no `.gitignore`: **nunca** versione dados reais nem tokens.
- Excluir um cliente apaga também todo o histórico de atendimentos dele.
- Registre só o necessário nas observações.

## Próximos passos sugeridos

- Login da equipe (hoje o painel não tem autenticação: não exponha na internet sem isso).
- Validar a assinatura do webhook (`X-Hub-Signature-256`) com o App Secret da Meta.
- Trocar o arquivo JSON por um banco de dados (PostgreSQL/SQLite).
- Agenda de avaliações e lembretes automáticos.
