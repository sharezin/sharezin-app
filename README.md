# Sharezin - Sistema de Divisão de Recibos

Sharezin é uma aplicação web moderna para gerenciar recibos compartilhados e calcular automaticamente quanto cada pessoa deve pagar. Ideal para dividir contas de restaurantes, bares e eventos em grupo.

## 📋 Sobre o Projeto

O Sharezin permite que grupos de pessoas criem recibos compartilhados, adicionem produtos/items consumidos e calcule automaticamente a divisão justa considerando:
- **Itens individuais**: Cada pessoa paga pelos produtos que consumiu
- **Taxa de serviço**: Dividida proporcionalmente ao consumo de cada um
- **Cover/Couvert**: Dividido igualmente entre todos os participantes

## ✨ Funcionalidades Principais

- 🔐 **Autenticação completa**: Login, registro, logout e troca de senha
- 📝 **Criação de recibos**: Crie recibos com título, taxa de serviço e cover
- 👥 **Gerenciamento de participantes**:
  - Adicione participantes via código de convite
  - Aprove/rejeite solicitações de participação
  - Feche participações individuais
- 🛒 **Adição de produtos**: Cada participante pode adicionar produtos que consumiu
- 🗑️ **Sistema de solicitações**: Participantes podem solicitar exclusão de seus produtos (aprovado pelo criador)
- 💰 **Cálculo automático**: Divisão proporcional e igual dos valores
- 📊 **Visualização de totais**: Veja quanto cada pessoa deve pagar
- 📈 **Dashboard**: Gastos fechados por mês e por dia
- 📱 **Interface mobile-first**: Design responsivo e otimizado para dispositivos móveis
- 🔄 **Pull-to-refresh**: Atualize os dados deslizando para baixo
- 🌙 **Dark mode**: Suporte a tema escuro
- 📄 **Geração de PDF**: Exporte recibos em PDF

## 🛠️ Stack Tecnológica

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS
- **Backend**: servidor separado em `backend/` com Fastify 5, TypeScript e Prisma 7
- **Banco de dados**: PostgreSQL (hospedado na nuvem)
- **Autenticação**: JWT (HS256) com bcryptjs; logout invalida o token via `token_version`
- **Testes (backend)**: Vitest + `Fastify.inject()`
- **Bibliotecas do frontend**:
  - jsPDF para geração de PDFs
  - Recharts para o dashboard

## 📁 Estrutura do Projeto

```
sharezin/
├── app/                          # Páginas Next.js (App Router)
│   ├── groups/                   # Página de grupos
│   ├── history/                  # Histórico de recibos fechados
│   ├── login/                    # Página de login
│   ├── profile/                  # Perfil do usuário
│   ├── receipt/                  # Páginas de recibos
│   │   ├── [id]/                 # Detalhes do recibo
│   │   └── new/                  # Criar novo recibo
│   ├── layout.tsx                # Layout raiz
│   └── page.tsx                  # Página inicial (home)
│
├── components/                   # Componentes React reutilizáveis
│   ├── receipt/                  # Componentes específicos de recibos
│   ├── ui/                       # Componentes de UI genéricos
│   ├── Modal.tsx                 # Modais reutilizáveis
│   ├── ProductForm.tsx           # Formulário de produtos
│   └── RouteGuard.tsx            # Proteção de rotas
│
├── contexts/                     # Contextos React
│   ├── AuthContext.tsx           # Autenticação
│   ├── NotificationsContext.tsx  # Notificações (polling)
│   └── ReceiptsContext.tsx       # Recibos (polling)
│
├── hooks/                        # Custom Hooks
│   ├── useAuth.ts
│   ├── useReceipts.ts            # Recibos (chamadas à API)
│   └── useDashboardStats.ts      # Estatísticas do dashboard
│
├── lib/                          # Utilitários do frontend
│   ├── api.ts                    # Cliente HTTP (apiRequest) e conversão snake/camel
│   ├── calculations.ts           # Funções de cálculo
│   ├── services/pdfService.ts    # Geração de PDFs
│   └── transformers/             # Transformadores API ↔ Frontend
│
├── types/                        # Definições TypeScript
│   └── index.ts                  # Tipos principais
│
└── backend/                      # Servidor da API (Fastify + Prisma)
    ├── prisma/
    │   ├── schema.prisma         # Modelos do banco
    │   └── migrations/           # Migrations SQL geradas pelo Prisma
    └── src/
        ├── app.ts                # Registro de plugins e rotas
        ├── server.ts             # Inicialização do servidor
        ├── config.ts             # Variáveis de ambiente
        ├── lib/                  # Prisma (singleton), auth (JWT), utilitários
        ├── routes/               # Rotas (auth, receipts, receiptActions, notifications, participants, dashboard)
        ├── services/             # Regras de negócio (permissões, notificações, expenses)
        └── serializers/          # Conversão do modelo para o JSON em snake_case
```

## 🏗️ Arquitetura e Organização

### Camadas da Aplicação

1. **Camada de Apresentação** (`app/`, `components/`)
   - Páginas e componentes React
   - Interface do usuário e interações

2. **Camada de Lógica do Cliente** (`hooks/`, `contexts/`)
   - Custom hooks e contextos que chamam a API

3. **Camada de Comunicação** (`lib/api.ts`, `lib/transformers/`)
   - `apiRequest` envia o JWT e monta a URL a partir de `NEXT_PUBLIC_API_URL`
   - Transformação de dados (snake_case ↔ camelCase)

4. **Backend** (`backend/`)
   - `routes/`: validação de entrada, autenticação e resposta HTTP
   - `services/`: regras de negócio e permissões
   - `lib/prisma.ts`: acesso ao PostgreSQL

5. **Autenticação** (`contexts/AuthContext.tsx`, `backend/src/lib/auth.ts`)
   - Sessão no `localStorage` (`auth_token`)
   - Proteção de rotas no frontend (`RouteGuard`) e no backend (`authenticate`)

### Fluxo de Dados

```
Componente → Hook → apiRequest (lib/api.ts) → Rota Fastify → Service → Prisma → PostgreSQL
                ↓
         Transformação de dados (snake_case ↔ camelCase)
                ↓
         Retorno ao componente
```

## 🔑 Conceitos Principais

### Recibos (Receipts)
- **Criador**: Usuário que criou o recibo (tem permissões totais)
- **Participantes**: Usuários que participam do recibo
- **Status**: Aberto (permite adições) ou Fechado (somente leitura)
- **Participação Fechada**: Participante que não pode mais adicionar produtos (o status é por recibo)

### Sistema de Permissões
- **Criador pode**:
  - Fechar o recibo
  - Aprovar/rejeitar solicitações de participação
  - Aprovar/rejeitar solicitações de exclusão de produtos
  - Remover participantes
  - Fechar participações de outros participantes
  - Transferir a responsabilidade do recibo

- **Participante pode**:
  - Adicionar produtos
  - Solicitar exclusão de seus próprios produtos
  - Fechar sua própria participação
  - Visualizar totais

### Notificações
- Criadas pelo backend nas ações de recibo (ex: solicitação de entrada, transferência de criador)
- Um usuário só pode notificar outro dentro de um recibo que os dois compartilham: participantes só notificam o criador; o criador notifica participantes e solicitantes pendentes

### Cálculos
- **Total por participante** =
  - Itens consumidos +
  - Taxa de serviço (proporcional ao consumo) +
  - Cover (dividido igualmente)

### Planos
- Os limites de plano (participantes, recibos por mês, histórico) são aplicados no backend
- As telas de plano e assinatura estão ocultas no frontend por enquanto

## 🚀 Como Executar

### Pré-requisitos
- Node.js 18+
- npm, yarn, pnpm ou bun
- Um PostgreSQL acessível (ex: Neon, Railway, Render ou RDS)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Preencha no `backend/.env`:

```env
DATABASE_URL=postgresql://USUARIO:SENHA@HOST:5432/BANCO?sslmode=require
JWT_SECRET=uma_chave_aleatoria_longa
```

Aplique as migrations e inicie o servidor (porta 3001 por padrão):

```bash
npm run db:deploy
npm run dev
```

### 2. Frontend

```bash
cd ..            # raiz do projeto
npm install
cp .env.example .env.local
```

O `.env.local` aponta o frontend para o backend:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Execute o servidor de desenvolvimento:

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

### Scripts Disponíveis

Frontend (raiz):

```bash
npm run dev      # Inicia servidor de desenvolvimento
npm run build    # Cria build de produção
npm run start    # Inicia servidor de produção
npm run lint     # Executa o linter
```

Backend (`backend/`):

```bash
npm run dev        # Servidor com recarga automática
npm run typecheck  # Checagem de tipos
npm test           # Testes (Vitest)
npm run db:migrate # Cria nova migration em desenvolvimento
npm run db:deploy  # Aplica migrations pendentes
npm run db:studio  # Interface do Prisma para o banco
```

## 📝 Notas de Desenvolvimento

- **Transformação de dados**: A API retorna dados em `snake_case`, mas o frontend usa `camelCase`. A conversão é feita por `transformToCamelCase` e `transformToSnakeCase` (ou pelos transformers específicos). Query params e corpos enviados à API também são `snake_case`.

- **Atualização em tempo real**: Não há conexão em tempo real. Recibos (15s), notificações (30s) e a página de recibo são atualizados por polling, apenas com a aba visível.

- **Pull-to-refresh**: Implementado para melhorar a experiência mobile, permitindo atualizar dados deslizando para baixo.

- **Dynamic imports**: Alguns componentes são carregados dinamicamente para melhorar performance inicial.

## 📄 Licença

Este projeto é privado e de uso pessoal.

---

Desenvolvido com ❤️ usando Next.js, Fastify e Prisma
