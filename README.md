# 📋 PAC Checklist

<p align="center">
  <a href="https://github.com/lucas-h-rosa/pac-checklist-web">
    <img src="https://img.shields.io/badge/GitHub-pac--checklist--web-181717?style=for-the-badge&logo=github">
  </a>
  <a href="https://www.linkedin.com/in/lucas-hochmann-rosa">
    <img src="https://img.shields.io/badge/LinkedIn-Lucas_Hochmann_Rosa-0A66C2?style=for-the-badge&logo=linkedin">
  </a>
  <a href="#-tecnologias-utilizadas">
    <img src="https://img.shields.io/badge/TypeScript-100%25-3178C6?style=for-the-badge&logo=typescript&logoColor=white">
  </a>
  <a href="#-tecnologias-utilizadas">
    <img src="https://img.shields.io/badge/Vue-3-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white">
  </a>
  <a href="#-tecnologias-utilizadas">
    <img src="https://img.shields.io/badge/PostgreSQL-18-4169E1?style=for-the-badge&logo=postgresql&logoColor=white">
  </a>
</p>

> Sistema de cadastro e execução de checklists de autocontrole (PACs), feito por
> **Lucas Hochmann Rosa** como desafio técnico de processo seletivo para
> Desenvolvedor Full Stack.

---

## 📌 Visão Geral

Cadastro de itens de verificação, montagem de checklists a partir desses itens
(com status **Rascunho**/**Pronto**), uma área que lista apenas os checklists
prontos com seus detalhes, e execução de checklist marcando cada item como
**Conforme**/**Não conforme**.

---

## ✨ Principais Funcionalidades

- ✅ Cadastro e listagem de itens de verificação.
- 📝 Montagem de checklists a partir dos itens já cadastrados, com status Rascunho/Pronto.
- 📂 Listagem dos checklists prontos, em cards, com detalhe individual.
- ▶️ Execução de checklist: marcar cada item como Conforme/Não conforme, com resumo ao concluir.
- 🛡️ Validação de entrada (Zod) e error handler global — nenhum erro cru chega ao frontend.
- 🐳 Docker Compose com os três serviços, validado de ponta a ponta.
- 🧪 Testes automatizados (Vitest) nos services com maior regra de negócio.

> Detalhes completos, inclusive o que **não** foi implementado e por quê, na seção [✅ Funcionalidades](#-funcionalidades).

---

## 🧭 Sumário

- [Arquitetura](#-arquitetura)
- [Tecnologias utilizadas](#-tecnologias-utilizadas)
- [Pré-requisitos](#-pré-requisitos)
- [Variáveis de ambiente](#-variáveis-de-ambiente)
- [Como executar](#-como-executar)
- [Banco de dados](#-banco-de-dados)
- [Estrutura de pastas](#-estrutura-de-pastas)
- [Decisões técnicas](#-decisões-técnicas)
- [Funcionalidades](#-funcionalidades)
- [Melhorias futuras](#-melhorias-futuras)
- [Deploy](#-deploy)

---

## 🏗️ Arquitetura

### Backend

Arquitetura em camadas, com responsabilidade única por camada:

```text
requisição -> controller -> service -> repository -> PostgreSQL
```

- **`routes/`** — declara os endpoints e associa cada um a um controller.
- **`controllers/`** — recebe a requisição, valida o payload (Zod) e devolve a resposta. Nenhuma regra de negócio aqui.
- **`services/`** — toda a regra de negócio (ex.: validar que os itens de um checklist existem antes de criar o vínculo).
- **`repositories/`** — único ponto de acesso ao banco, via `pg` com SQL puro.
- **`middlewares/errorHandler.ts`** — error handler global do Fastify (`setErrorHandler`). Qualquer exceção lançada em qualquer camada passa por aqui antes de virar resposta HTTP; nada de erro cru (stack trace, erro do driver `pg`, etc.) chega ao frontend.
- **`schemas/`** — validação de entrada com Zod, com mensagens de erro em português.

Todas as respostas seguem o mesmo envelope:

```jsonc
// sucesso
{ "success": true, "data": { } }

// erro
{ "success": false, "message": "Mensagem clara para o usuário", "error": "detalhe opcional" }
```

### Frontend

```text
components/  -> peças reutilizáveis (formulários, tabelas, cards)
pages/       -> uma página por rota, orquestra stores + components
layouts/     -> layout compartilhado (navegação)
stores/      -> estado (Pinia): listas, loading, erro
services/    -> chamadas HTTP (Axios)
types/       -> tipos compartilhados entre camadas (Item, Checklist, ApiResponse)
router/      -> rotas (Vue Router)
```

Cada página é fina: busca dados via store, repassa para componentes, e componentes emitem eventos de volta (sem lógica de API dentro dos componentes de apresentação).

---

## 🧰 Tecnologias utilizadas

**Backend:** Node.js, TypeScript, Fastify, `@fastify/cors`, `pg` (driver oficial do PostgreSQL, SQL puro), PostgreSQL, Zod, dotenv, ESLint + Prettier, Vitest.

**Frontend:** Vue 3 (Composition API / `<script setup>`), Vite, TypeScript, Vue Router, Pinia, Axios, Tailwind CSS, ESLint + Prettier.

**Infra:** Docker, Docker Compose.

---

## ⚙️ Pré-requisitos

Para rodar localmente (sem Docker):

- Node.js 20+ (desenvolvido com v24.18.0)
- npm 10+ (desenvolvido com v11.16.0)
- PostgreSQL 14+ (desenvolvido com PostgreSQL 18)

Para rodar via Docker:

- Docker e Docker Compose (Docker Desktop no Windows/Mac, ou Docker Engine + plugin Compose no Linux)

---

## 🔐 Variáveis de ambiente

Nunca commitar um `.env` real com credenciais — apenas os `.env.example`, que documentam todas as variáveis necessárias.

**`backend/.env`** (copie de `backend/.env.example`):

```env
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=pac
DB_USER=postgres
DB_PASSWORD=changeme
```

**`frontend/.env`** (copie de `frontend/.env.example`):

```env
VITE_API_URL=http://localhost:3000
```

**`.env`** na raiz (copie de `.env.example`) — usado apenas pelo `docker-compose.yml`, para configurar o container do Postgres e as portas expostas:

```env
DB_HOST=db
DB_PORT=5432
DB_NAME=pac
DB_USER=postgres
DB_PASSWORD=changeme

BACKEND_PORT=3000
FRONTEND_PORT=8080
VITE_API_URL=http://localhost:3000
```

---

## 🚀 Como executar

### Localmente (sem Docker)

Pressupõe um PostgreSQL já rodando na máquina (local ou remoto).

```bash
# 1. Backend
cd backend
cp .env.example .env      # ajuste DB_USER/DB_PASSWORD/DB_NAME conforme seu Postgres
npm install
npm run db:setup          # cria as tabelas (ver seção Banco de dados)
npm run dev                # http://localhost:3000

# 2. Frontend (em outro terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

Acesse `http://localhost:5173`.

### Via Docker

```bash
cp .env.example .env       # ajuste as credenciais se quiser
docker compose up --build
```

Isso sobe três serviços: `db` (PostgreSQL 18), `backend` (Fastify, porta `BACKEND_PORT`, padrão 3000) e `frontend` (build estático servido via Nginx, porta `FRONTEND_PORT`, padrão 8080).

Acesse `http://localhost:8080`.

O schema do banco **não** é aplicado automaticamente pelo `docker compose up` (para manter o comportamento explícito e simétrico ao fluxo local). Após o `db` subir saudável, rode:

```bash
docker compose exec backend npm run db:setup:prod
```

> `db:setup:prod` roda o script já compilado, já que a imagem de runtime não inclui `tsx` — dependência de dev usada apenas por `db:setup` localmente.

> **⚠️ Porta 5432 em uso?** Se você já tem um PostgreSQL local rodando (ex.: para o fluxo sem Docker), o serviço `db` falha ao subir. Ajuste `DB_PORT` no `.env` da raiz para outra porta (ex. `5433`) antes de `docker compose up` — só muda a porta exposta no host; a comunicação interna `backend -> db` continua na 5432 de qualquer forma, pois é fixa no `docker-compose.yml`. **Depois de editar o `.env`, rode `docker compose up -d` de novo** para os containers pegarem o novo valor — só editar o arquivo não afeta um container já criado.

✅ Validado de ponta a ponta (`docker compose up --build`, aplicação do schema, e o fluxo completo de cadastro de item → checklist → disponíveis → execução, pelo navegador em `localhost:8080`). Essa validação já pegou um bug real: a imagem `postgres:18-alpine` mudou a convenção de onde o volume de dados deve ser montado (`/var/lib/postgresql`, não mais `/var/lib/postgresql/data`) — corrigido no `docker-compose.yml`.

---

## 🗄️ Banco de dados

O schema fica versionado em [`backend/db/schema.sql`](backend/db/schema.sql) e é aplicado via um script Node (`backend/scripts/db-setup.ts`, executado com `npm run db:setup`) que lê o arquivo e roda seu conteúdo contra o banco configurado no `.env` — sem depender do `psql` estar instalado na máquina de quem for rodar o projeto.

```bash
cd backend
npm run db:setup
```

Se as tabelas já existirem, o comando falha com uma mensagem clara (ex.: `tipo "checklist_status" já existe`) em vez de duplicar ou corromper dados — é seguro rodar apenas uma vez por banco.

Para inspecionar manualmente com `psql`:

```bash
psql -U <usuario> -h localhost -d pac -c "\dt"
psql -U <usuario> -h localhost -d pac -c "\dT+ checklist_status"
```

### Modelo

```text
items
  id            SERIAL PK
  description   TEXT NOT NULL
  created_at    TIMESTAMPTZ

checklists
  id            SERIAL PK
  name          TEXT NOT NULL
  description   TEXT (nullable)
  status        checklist_status ('DRAFT' | 'READY'), default 'DRAFT'
  created_at    TIMESTAMPTZ

checklist_items (N:N)
  checklist_id  INTEGER FK -> checklists(id) ON DELETE CASCADE
  item_id       INTEGER FK -> items(id)
  PK (checklist_id, item_id)

checklist_item_executions
  checklist_id  INTEGER \
  item_id       INTEGER  } FK composta -> checklist_items(checklist_id, item_id) ON DELETE CASCADE
  result        execution_result ('CONFORME' | 'NAO_CONFORME')
  executed_at   TIMESTAMPTZ
  PK (checklist_id, item_id)  -- guarda o resultado atual, não um histórico
```

---

## 🗂️ Estrutura de pastas

```text
pac-checklist-web/
├── backend/
│   ├── db/
│   │   └── schema.sql
│   ├── scripts/
│   │   └── db-setup.ts
│   ├── src/
│   │   ├── config/         # pool de conexão pg, variáveis de ambiente (validadas com Zod)
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── schemas/        # validação Zod
│   │   ├── services/
│   │   ├── types/
│   │   └── index.ts
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── router/
│   │   ├── services/       # chamadas Axios
│   │   ├── stores/         # Pinia
│   │   └── types/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## 🧠 Decisões técnicas

**Por que `pg` (SQL puro) em vez de um ORM?** O escopo do desafio é pequeno (3 tabelas, um relacionamento N:N) e a modelagem é estável — um ORM (Prisma, TypeORM etc.) adicionaria uma camada de abstração, geração de código e uma curva de configuração que não se paga nesse tamanho de projeto. SQL puro com `pg` deixa exatamente as queries que rodam no banco visíveis nos repositories, o que também facilita explicar/justificar qualquer decisão de modelagem em entrevista. A troca é: em um projeto maior, com schema mais volátil ou múltiplos desenvolvedores, um ORM com migrations versionadas provavelmente compensaria.

**Por que camadas `controller -> service -> repository`?** Separa três responsabilidades que mudam por motivos diferentes: o formato HTTP (controller), a regra de negócio (service — ex.: "todo `itemId` de um checklist precisa existir"), e o acesso a dados (repository). Isso permite, por exemplo, trocar o formato de validação sem tocar em regra de negócio, ou trocar a query SQL sem tocar no controller. Também deixa explícito, por convenção do próprio projeto, que **regra de negócio nunca vai em controller**.

**Por que um error handler global (`setErrorHandler`) em vez de try/catch em cada rota?** Garante que a resposta de erro tem sempre o mesmo formato (`{ success, message, error }`) independentemente de onde a exceção foi lançada — controller, service, repository ou o próprio Fastify (ex.: JSON malformado). Também é o único lugar que decide o que é seguro expor ao cliente: erros de validação (Zod) e erros de negócio (`AppError`) viram mensagens específicas; qualquer erro não esperado vira uma mensagem genérica de 500, e o erro real só é logado no servidor.

**Por que Zod tanto no backend quanto implicitamente no formato dos tipos do frontend?** Zod valida em runtime (essencial no backend, já que o payload vem de fora e não se pode confiar no tipo declarado) e ainda gera o tipo TypeScript a partir do schema (`z.infer`), evitando declarar a mesma forma duas vezes. No frontend, os tipos em `types/` espelham 1:1 o formato retornado pela API (incluindo `created_at` em `snake_case`), evitando uma camada de mapeamento que não agrega valor nesse tamanho de projeto.

**Por que Pinia com "setup stores" (Composition API) em vez de "options stores"?** Mantém o mesmo estilo usado nos componentes (`<script setup>`), com estado (`ref`) e ações como funções simples — mais fácil de ler e testar isoladamente do que a sintaxe de objeto das options stores.

**Por que Tailwind em vez de CSS module / styled component?** Para um projeto desse tamanho, classes utilitárias evitam a sobrecarga de nomear e manter arquivos de CSS separados por componente, mantendo o estilo visível junto do template.

---

## ✅ Funcionalidades

### Concluídas

- Cadastro e listagem de itens (`POST/GET /items`).
- Cadastro de checklist com nome, descrição opcional, status (Rascunho/Pronto) e seleção de múltiplos itens já cadastrados (`POST /checklists`).
- Listagem de todos os checklists (`GET /checklists`) e apenas os prontos (`GET /checklists/available`), cada um com a contagem de itens vinculados (`item_count`).
- Detalhe de um checklist, com itens vinculados (`GET /checklists/:id`).
- **Execução de checklist (diferencial):** ao visualizar um checklist pronto, um botão "Executar checklist" (ou "Executar novamente o checklist", se já houver respostas salvas) habilita marcar cada item como Conforme ou Não conforme (`PUT /checklists/:checklistId/items/:itemId/result`), persistido em `checklist_item_executions`; "Concluir execução" fecha o modo de marcação e mostra um resumo (N conforme / N não conforme). Só é permitido para checklists com status Pronto, e apenas para itens que de fato pertencem ao checklist — ambas as regras validadas no service, com mensagens específicas. Marcar novamente o mesmo item substitui o resultado anterior (guarda o estado atual, não um histórico) — o resumo e os ícones de cada item refletem o estado persistido, então sobrevivem a um reload da página.
- Validação de entrada (Zod) em todos os endpoints de escrita, com mensagens específicas por campo, em português.
- Error handler global — nenhum erro cru do banco/framework chega ao frontend.
- Frontend completo: Dashboard, cadastro de itens, cadastro de checklist (com checkboxes), checklists disponíveis (cards) e detalhe (com o fluxo de execução) — todos consumindo a API real, com estados de loading/erro tratados. Layout implementado a partir de um design de referência (Claude Design), com paleta, tipografia (Inter) e componentização próprios.
- Docker Compose com os três serviços, validado de ponta a ponta (ver [Via Docker](#via-docker)).
- Casos de borda revisados: item duplicado (índice único case-insensitive em `items.description`, retornando 409 com mensagem clara), limites de tamanho em descrição de item (500) e nome/descrição de checklist (200/2000), checklist sem itens (`itemIds` exige ao menos 1), `itemIds` repetidos na mesma requisição (deduplicados antes de persistir).
- Testes automatizados (Vitest) nos `services` com maior regra de negócio — `checklist.service` (validação/dedup de `itemIds`, normalização de descrição) e `checklistExecution.service` (checklist inexistente, não-Pronto, item fora do checklist, caminho de sucesso) — e um teste leve em `item.service`, com o repository mockado em todos. `cd backend && npm run test`.

### Não concluídas (diferenciais)

- **Deploy:** ver seção [🌐 Deploy](#-deploy).

Itens explicitamente fora de escopo (não implementados por definição do desafio): autenticação/login, edição ou exclusão de itens/checklists, ordenação de itens dentro de um checklist, dashboard de relatórios, histórico de alterações.

---

## 🔭 Melhorias futuras

- Paginação nas listagens de itens e checklists.
- Confirmação/feedback visual mais rico no frontend (toasts em vez de texto inline).
- Ampliar a cobertura de testes: integração nos `repositories` contra um banco de teste, e E2E nas páginas principais do frontend.
- CI (lint + build + testes) rodando em pull requests.

---

## 🌐 Deploy

- **Banco:** [Neon](https://neon.tech) (Postgres serverless, free tier persistente) — aplicar `backend/db/schema.sql` via `npm run db:setup:prod`, com `DB_HOST`/`DB_PORT`/`DB_NAME`/`DB_USER`/`DB_PASSWORD` apontando para a instância Neon.
- **Backend:** [Render](https://render.com) (free tier) — build command `npm install && npm run build`, start command `npm run start`, variáveis de ambiente conforme `backend/.env.example`. Free tier tem cold start: a primeira requisição após um período de inatividade pode levar alguns segundos.
- **Frontend:** [Vercel](https://vercel.com) — build a partir de `frontend/`, variável `VITE_API_URL` apontando para a URL pública do backend no Render.

---

## 👨‍💻 Autor

**Lucas Hochmann Rosa**

- Repositório: <https://github.com/lucas-h-rosa/pac-checklist-web>
- GitHub: <https://github.com/lucas-h-rosa>
- LinkedIn: <https://www.linkedin.com/in/lucas-hochmann-rosa>
