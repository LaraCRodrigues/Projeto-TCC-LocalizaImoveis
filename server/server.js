const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json({ limit: '10kb' }));

const MODELO = 'openai/gpt-oss-20b';

const SISTEMA = `Você converte pedidos de busca de imóveis em filtros JSON.
Responda SOMENTE com um objeto JSON, sem texto extra e sem markdown, neste formato:
{
  "tipo": "Casa" | "Apartamento" | "Terreno" | null,
  "cidade": string | null,
  "precoMin": number | null,
  "precoMax": number | null,
  "quartosMin": number | null,
  "banheirosMin": number | null,
  "vagasMin": number | null,
  "prioridades": array com zero ou mais de: "seguranca", "transporte", "comercio", "escolas", "hospitais", "lazer"
}
Regras: valores em reais como número (500 mil = 500000). Use null quando o usuário não disse nada sobre o campo.
"Perto de escola" => "escolas"; "bairro seguro" => "seguranca"; "perto de mercado/lojas" => "comercio";
"transporte público/ônibus" => "transporte"; "hospital/posto de saúde" => "hospitais"; "lazer/praia/parque" => "lazer".`;

const TIPOS = ['Casa', 'Apartamento', 'Terreno'];
const PRIORIDADES = ['seguranca', 'transporte', 'comercio', 'escolas', 'hospitais', 'lazer'];

const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);

function sanitizar(f) {
  return {
    tipo: TIPOS.includes(f?.tipo) ? f.tipo : null,
    cidade: typeof f?.cidade === 'string' && f.cidade.trim() ? f.cidade.trim().slice(0, 60) : null,
    precoMin: num(f?.precoMin),
    precoMax: num(f?.precoMax),
    quartosMin: num(f?.quartosMin),
    banheirosMin: num(f?.banheirosMin),
    vagasMin: num(f?.vagasMin),
    prioridades: Array.isArray(f?.prioridades)
      ? f.prioridades.filter((p) => PRIORIDADES.includes(p))
      : [],
  };
}

app.post('/api/busca', async (req, res) => {
  const consulta = String(req.body?.consulta ?? '').trim();

  if (!consulta || consulta.length > 300) {
    return res.status(400).json({ erro: 'Digite uma busca com até 300 caracteres.' });
  }

  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({ erro: 'Chave da API não configurada no servidor.' });
  }

  try {
    const resposta = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODELO,
        temperature: 0,
        max_completion_tokens: 1000,
        reasoning_effort: 'low',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SISTEMA },
          { role: 'user', content: consulta },
        ],
      }),
    });

    if (!resposta.ok) {
      console.error('Erro da API:', resposta.status, await resposta.text());
      return res.status(502).json({ erro: 'A IA não respondeu. Tente novamente.' });
    }

    const dados = await resposta.json();
    const texto = dados.choices?.[0]?.message?.content ?? '{}';
    const json = texto.match(/\{[\s\S]*\}/)?.[0] ?? '{}';

    res.json({ filtros: sanitizar(JSON.parse(json)) });
  } catch (erro) {
    console.error('Falha na busca:', erro);
    res.status(500).json({ erro: 'Não foi possível interpretar sua busca.' });
  }
});

const PORTA = 3000;
app.listen(PORTA, () => console.log(`API da busca rodando em http://localhost:${PORTA}`));