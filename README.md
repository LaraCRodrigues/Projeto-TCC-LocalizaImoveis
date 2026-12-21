# 🏠 LocalizaImóveis

> Plataforma web de busca e exploração de imóveis com suporte a inteligência artificial, desenvolvida como Trabalho de Conclusão de Curso (TCC).

---

## 📋 Sobre o Projeto

O **LocalizaImóveis** tem como objetivo facilitar a busca e a filtragem de imóveis, oferecendo uma interface moderna e intuitiva combinada com um assistente de busca inteligente alimentado por IA (via **Groq API**).

---

## 🛠️ Tecnologias Utilizadas

- **Front-end:** [Angular](https://angular.dev/) (TypeScript, HTML, CSS)
- **Back-end:** [Node.js](https://nodejs.org/) (`server/server.js`)
- **Inteligência Artificial:** [Groq API](https://console.groq.com/)
- **Controle de Versão:** Git & GitHub

---

## 📁 Estrutura do Projeto

```text
Projeto-TCC-LocalizaImoveis/
├── server/
│   ├── server.js          # Servidor back-end e integração com a API da Groq
│   └── .env               # Variáveis de ambiente (NÃO versionado)
├── src/
│   └── app/
│       ├── pages/
│       │   ├── home/                      # Página inicial
│       │   └── imoveis/explorar-imoveis/  # Listagem e exploração de imóveis
│       └── services/
│           └── busca-ia.ts                # Serviço de comunicação com a IA
├── angular.json
├── package.json
└── .gitignore
