// Integração com a WhatsApp Cloud API (Meta).
// Documentação: https://developers.facebook.com/docs/whatsapp/cloud-api
//
// Se WHATSAPP_TOKEN e WHATSAPP_PHONE_NUMBER_ID não estiverem no .env,
// o painel continua funcionando: a resposta só fica registrada no histórico.

const API_URL = 'https://graph.facebook.com/v21.0';

export function whatsappConfigurado() {
  return Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
}

// Telefones salvos sem o 55; a API exige o código do país.
function comCodigoPais(telefone) {
  return telefone.startsWith('55') ? telefone : `55${telefone}`;
}

export async function enviarMensagem(telefone, texto) {
  if (!whatsappConfigurado()) return { enviado: false, motivo: 'WhatsApp não configurado' };

  const resposta = await fetch(`${API_URL}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: comCodigoPais(telefone),
      type: 'text',
      text: { body: texto },
    }),
  });

  if (!resposta.ok) {
    const erro = await resposta.text();
    console.error('Erro ao enviar pelo WhatsApp:', erro);
    return { enviado: false, motivo: 'Falha na API do WhatsApp' };
  }
  return { enviado: true };
}
