# WorkFlow Manager

Sistema completo de gerenciamento de projetos, tarefas, clientes e orçamentos desenvolvido com Next.js, TypeScript e Appwrite.

## 📋 Visão Geral

O **WorkFlow Manager** é uma aplicação web moderna para gerenciar projetos, tarefas, clientes, orçamentos e registro de tempo. Desenvolvido com as melhores práticas de desenvolvimento, segurança e performance.

### Funcionalidades Principais

- 📊 **Dashboard**: Visão geral com estatísticas e gráficos
- 👥 **Clientes**: Gerenciamento completo de clientes
- 🎯 **Projetos**: Criação e acompanhamento de projetos
- ✅ **Tarefas**: Sistema Kanban para gerenciamento de tarefas
- ⏱️ **Time Tracker**: Registro e acompanhamento de tempo trabalhado
- 💰 **Orçamentos**: Criação e gerenciamento de orçamentos
- 🏷️ **Etiquetas**: Sistema de etiquetas para organização

## 🚀 Tecnologias

- **Framework**: Next.js 16 (App Router)
- **Linguagem**: TypeScript
- **Backend**: Appwrite Cloud
- **UI**: Radix UI + Tailwind CSS
- **Validação**: Zod
- **Formulários**: React Hook Form
- **Gráficos**: Recharts
- **Notificações**: Sonner

## 📦 Pré-requisitos

- Node.js 18+ 
- npm ou yarn
- Conta no Appwrite Cloud (ou instalação local)

## 🔧 Instalação

### 1. Clonar o Repositório

```bash
git clone <repository-url>
cd work-flow-main
```

### 2. Instalar Dependências

```bash
npm install
```

### 3. Configurar Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
# Frontend (NEXT_PUBLIC_*)
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://nyc.cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=seu-project-id

# Server (para scripts e API routes)
APPWRITE_ENDPOINT=https://nyc.cloud.appwrite.io/v1
APPWRITE_PROJECT_ID=seu-project-id
APPWRITE_API_KEY=sua-api-key-secreta
```

**⚠️ IMPORTANTE**: 
- Veja `.env.example` para referência
- Nunca exponha `APPWRITE_API_KEY` no código do cliente
- Mantenha `.env.local` no `.gitignore`

### 4. Configurar Appwrite

#### 4.1. Criar Database

1. Acesse o console do Appwrite: https://cloud.appwrite.io
2. Crie um novo database com ID: `workflow_db`

#### 4.2. Criar Coleções

Execute o script para criar todas as coleções necessárias:

```bash
npx tsx scripts/create-collections.ts
```

Ou use o script alternativo:

```bash
npx tsx scripts/create-collections-fetch.ts
```

#### 4.3. Configurar Permissões

As coleções são criadas **sem permissões públicas** para segurança. O acesso é feito apenas via API Key do servidor.

Se você já tem coleções com permissões inseguras, execute:

```bash
npx tsx scripts/update-permissions.ts
```

Veja `docs/PERMISSIONS.md` para mais detalhes sobre a política de permissões.

### 5. Executar em Desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em: http://localhost:3000

## 🏗️ Estrutura do Projeto

```
work-flow-main/
├── app/                    # App Router do Next.js
│   ├── (dashboard)/       # Rotas do dashboard
│   ├── api/               # API Routes
│   └── layout.tsx         # Layout raiz
├── components/            # Componentes React
│   ├── ui/               # Componentes de UI (Radix UI)
│   ├── kanban/           # Componentes do Kanban
│   └── ...
├── lib/                  # Utilitários e serviços
│   ├── appwrite-config.ts    # Configuração do Appwrite
│   ├── appwrite-services.ts  # Serviços do Appwrite
│   ├── validation.ts         # Validação com Zod
│   └── ...
├── hooks/                # React Hooks customizados
├── scripts/              # Scripts de setup e manutenção
├── docs/                 # Documentação
│   ├── PERMISSIONS.md   # Política de permissões
│   └── ...
├── DEPLOY.md            # Guia de deploy
├── BACKUP.md            # Estratégia de backup
└── CHECKLIST_PRODUCAO.md # Checklist de produção
```

## 📚 Documentação

- **[DEPLOY.md](./DEPLOY.md)**: Guia completo de deploy
- **[BACKUP.md](./BACKUP.md)**: Estratégia de backup e recuperação
- **[docs/PERMISSIONS.md](./docs/PERMISSIONS.md)**: Política de permissões
- **[APPWRITE_SETUP.md](./APPWRITE_SETUP.md)**: Configuração do Appwrite
- **[CHECKLIST_PRODUCAO.md](./CHECKLIST_PRODUCAO.md)**: Checklist de produção

## 🧪 Testes

### Executar Testes

```bash
npm test
```

### Cobertura de Testes

```bash
npm run test:coverage
```

**Status**: ⚠️ Testes em desenvolvimento

## 🚀 Deploy

### Deploy na Vercel

1. Conecte seu repositório à Vercel
2. Configure as variáveis de ambiente
3. Faça deploy automático ou manual

Veja **[DEPLOY.md](./DEPLOY.md)** para instruções detalhadas.

### Health Check

Após o deploy, verifique a saúde da aplicação:

```
GET /api/health
```

Retorna o status da aplicação e suas dependências.

## 🔒 Segurança

### Implementações de Segurança

- ✅ Permissões seguras no Appwrite (sem `read("any")` ou `write("any")`)
- ✅ API Keys em variáveis de ambiente
- ✅ Validação de entrada com Zod
- ✅ Sanitização de HTML com DOMPurify
- ✅ Error Boundaries no React
- ✅ Tratamento de erros centralizado

Veja **[docs/PERMISSIONS.md](./docs/PERMISSIONS.md)** para mais detalhes.

## 📊 Monitoramento

### Health Check Endpoint

```bash
curl https://seu-dominio.com/api/health
```

Retorna:
- Status da aplicação
- Status do Appwrite
- Status do database
- Uptime

## 🛠️ Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev          # Inicia servidor de desenvolvimento

# Build
npm run build        # Cria build de produção
npm run start        # Inicia servidor de produção

# Qualidade
npm run lint         # Executa ESLint

# Scripts de Setup
npx tsx scripts/create-collections.ts        # Cria coleções no Appwrite
npx tsx scripts/update-permissions.ts       # Atualiza permissões
npx tsx scripts/test-appwrite-connection.ts # Testa conexão
```

## 🐛 Troubleshooting

### Erro: "Variável de ambiente não encontrada"

**Solução**: 
1. Verifique se o arquivo `.env.local` existe
2. Verifique se as variáveis estão corretas
3. Reinicie o servidor de desenvolvimento

### Erro: "Collection not found"

**Solução**:
1. Execute `npx tsx scripts/create-collections.ts`
2. Verifique se o `DATABASE_ID` está correto

### Erro: "Insufficient permissions"

**Solução**:
1. Execute `npx tsx scripts/update-permissions.ts`
2. Verifique se a API Key tem as permissões necessárias

Veja **[CHECKLIST_PRODUCAO.md](./CHECKLIST_PRODUCAO.md)** para mais soluções.

## 📝 Contribuindo

1. Faça fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Faça commit das mudanças (`git commit -m 'Adiciona nova feature'`)
4. Faça push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto é privado e proprietário.

## 🔗 Links Úteis

- [Next.js Documentation](https://nextjs.org/docs)
- [Appwrite Documentation](https://appwrite.io/docs)
- [Radix UI](https://www.radix-ui.com/)
- [Tailwind CSS](https://tailwindcss.com/)

## 📞 Suporte

Para problemas ou dúvidas:
1. Consulte a documentação em `docs/`
2. Verifique o **[CHECKLIST_PRODUCAO.md](./CHECKLIST_PRODUCAO.md)**
3. Abra uma issue no repositório

---

**Desenvolvido com ❤️ usando Next.js e Appwrite**
