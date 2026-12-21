<div align="center">

# 🏡 localizaImóveis

**Encontre o imóvel certo conversando.**
Plataforma de imóveis com busca em linguagem natural e um assistente virtual com Inteligência Artificial.

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20.6%2B-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Groq](https://img.shields.io/badge/IA-Groq-F55036)

[Aplicação publicada](#-aplicação-publicada) · [Funcionalidades](#-funcionalidades) · [Como a IA funciona](#-como-a-ia-funciona) · [Como rodar](#-como-rodar-o-projeto)

</div>

---

## 📖 Sobre o projeto

O **localizaImóveis** é uma plataforma web para compra de imóveis, feita como Trabalho de Conclusão de Curso. A ideia é simples: em vez de preencher vários filtros, a pessoa **descreve do seu jeito** o que procura, e a IA faz o trabalho de encontrar as opções que combinam.

> *"Casa com 3 quartos em Camaçari até 500 mil, perto de escola"*

A frase vira filtros, e a plataforma mostra somente imóveis reais do catálogo, ordenados pelas notas da região (segurança, escolas, transporte, comércio, hospitais e lazer).

---

## 🚀 Aplicação publicada

> 🔗 **Em breve:** link da aplicação publicada.

<!-- Depois de publicar, troque a linha acima por: [localizaimoveis.exemplo.com](https://...) -->

---

## ✨ Funcionalidades

### 🤖 Com Inteligência Artificial

- **Busca em linguagem natural**: escreva o que procura e receba os imóveis que combinam, com etiquetas mostrando o que a IA entendeu ("Casa", "Camaçari", "Até R$ 500.000").
- **Assistente de chat**: conversa que faz uma pergunta de cada vez (tipo, região, orçamento, quartos, prioridades), lembra o contexto e sugere imóveis do catálogo.
- **Ordenação por prioridades**: pedidos como "bairro seguro" ou "perto de escola" ordenam os resultados pelas notas da região.

### 🏠 Plataforma

- Carrossel de imóveis em destaque e listagem com filtros por tipo, preço e quartos.
- Página de detalhes de cada imóvel.
- Cadastro de anúncios para usuários logados.
- Perfis de **usuário** e de **corretor**, com rotas protegidas.
- Painel do corretor e área "Meus imóveis".
- Interface responsiva e com foco em acessibilidade (rótulos, foco visível e navegação por teclado).

---

## 🧠 Como a IA funciona

A IA **nunca inventa imóveis**. Ela só interpreta o pedido e devolve filtros; quem escolhe os imóveis é o código da aplicação, a partir do catálogo real.

```mermaid
flowchart LR
    U([Usuário]) -->|frase ou mensagem| A[Angular]
    A -->|POST /api/busca<br/>POST /api/chat| S[Servidor Express]
    S -->|instruções + histórico| G[(API da Groq)]
    G -->|JSON| S
    S -->|filtros validados| A
    A -->|aplica os filtros<br/>no catálogo| U
```

| Etapa | O que acontece |
|---|---|
| 1. Entrada | O usuário escreve uma frase na busca ou uma mensagem no chat. |
| 2. Servidor | O Express valida a entrada, aplica limite de uso e chama a API da Groq. A chave fica só aqui. |
| 3. Interpretação | O modelo `openai/gpt-oss-20b` responde em JSON com os filtros (e, no chat, uma resposta em texto). |
| 4. Validação | O servidor aceita apenas campos e valores esperados, descartando qualquer coisa fora do formato. |
| 5. Resultado | O Angular filtra o catálogo e mostra os cards, que levam à página do imóvel. |

### 🔒 Segurança, ética e boas práticas

- A **chave da API nunca vai para o navegador**: fica em `server/.env`, fora do versionamento.
- A **saída da IA é validada** antes de ser usada (listas de valores permitidos e limites de tamanho).
- **Limite de uso por IP** (40 requisições a cada 10 minutos) e limite de tamanho das mensagens.
- O histórico do chat é restrito às funções `user` e `assistant`, o que reduz tentativas de manipular as instruções do sistema.
- **Transparência**: o chat avisa que é feito com IA e pode cometer erros, e a busca mostra o que a IA entendeu do pedido.
- **Privacidade**: o chat orienta a não compartilhar dados pessoais, e só o texto digitado é enviado à IA.
- A IA **sugere**, o usuário **decide**: ela não toma ações no sistema.

---

## 🛠️ Tecnologias

| Camada | Tecnologias |
|---|---|
| Front-end | Angular 22 (componentes standalone, signals), TypeScript, Tailwind CSS 4 |
| Back-end | Node.js, Express 5, CORS |
| IA | API da [Groq](https://groq.com) · modelo `openai/gpt-oss-20b` |
| Testes | Vitest, jsdom |
| Versionamento | Git e GitHub (commits no padrão Conventional Commits) |

---

## 📁 Estrutura do projeto

```text
Projeto-TCC-LocalizaImoveis/
├── server/
│   ├── server.js              # API: /api/busca e /api/chat (Groq)
│   └── .env                   # chave da Groq (NÃO versionado)
├── src/app/
│   ├── components/
│   │   └── chat-imoveis/      # assistente de chat flutuante
│   ├── guards/                # proteção de rotas (authGuard)
│   ├── models/                # modelos e catálogo de imóveis
│   ├── pages/
│   │   ├── home/              # página inicial + busca com IA
│   │   ├── imoveis/           # explorar, detalhes e cadastrar
│   │   ├── meus-imoveis/
│   │   ├── corretor/
│   │   └── login/
│   ├── services/
│   │   └── busca-ia.ts        # comunicação com a API e filtros
│   └── app.routes.ts
└── package.json
```

---

## ▶️ Como rodar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org) **20.6 ou superior** (confira com `node -v`)
- Uma chave gratuita da Groq, criada em [console.groq.com](https://console.groq.com) → **API Keys**

### Passo a passo

**1. Clone o repositório e instale as dependências**

```bash
git clone https://github.com/LaraCRodrigues/Projeto-TCC-LocalizaImoveis.git
cd Projeto-TCC-LocalizaImoveis
npm install
```

**2. Crie o arquivo `server/.env`** com a sua chave:

```env
GROQ_API_KEY=cole-sua-chave-aqui
```

> ⚠️ Nunca suba o `.env` para o GitHub. Ele já está no `.gitignore`.

**3. Rode a API e o site**, cada um em um terminal:

```bash
# Terminal 1: API da IA (http://localhost:3000)
npm run api

# Terminal 2: aplicação Angular (http://localhost:4200)
npm start
```

**4. Abra** [http://localhost:4200](http://localhost:4200) e teste.

### Frases para experimentar

| Busca ou mensagem | O que deve acontecer |
|---|---|
| `terreno em Abrantes` | Mostra o terreno de Abrantes. |
| `casa com 4 quartos` | Mostra as casas com 4 quartos ou mais. |
| `apartamento até 400 mil` | Filtra apartamentos até R$ 400.000. |
| `casa perto de escola` | Ordena as casas pela nota de escolas da região. |
| *No chat:* "Quero uma casa para a minha família" | O assistente pergunta a região e o orçamento. |

---

## 🧪 Scripts disponíveis

| Comando | Descrição |
|---|---|
| `npm start` | Inicia o Angular em modo de desenvolvimento. |
| `npm run api` | Inicia o servidor da IA. |
| `npm run build` | Gera a versão de produção. |
| `npm test` | Executa os testes. |

---

## 🗺️ Próximos passos

- [ ] Publicar a aplicação e a API em produção
- [ ] Trocar o catálogo fixo por um banco de dados
- [ ] Salvar favoritos e histórico de conversas por usuário
- [ ] Gerar descrição de anúncios automaticamente a partir dos dados do imóvel
- [ ] Busca por voz no assistente
- [ ] Testes automatizados da API e do chat

---

## 👩‍💻 Autora

**Lara Cibele Rodrigues**
[![GitHub](https://img.shields.io/badge/GitHub-LaraCRodrigues-181717?logo=github)](https://github.com/LaraCRodrigues)

---

<div align="center">
Feito com ☕, Angular e Inteligência Artificial.
</div>
