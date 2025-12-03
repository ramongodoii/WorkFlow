# Configuração do Appwrite

Este projeto está configurado para usar o Appwrite como backend. Siga os passos abaixo para configurar corretamente.

## 1. Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto com as seguintes variáveis:

```env
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://nyc.cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=69283576000f1a4188a0
```

## 2. Configuração no Appwrite Console

### 2.0. Acessar o Console

1. Acesse o console do Appwrite em: **https://cloud.appwrite.io**
2. Faça login com sua conta (ou crie uma nova se necessário)
3. Selecione o projeto com ID `69283576000f1a4188a0` na lista de projetos
   - Se o projeto não existir, você pode criar um novo e usar o ID fornecido
   - O ID do projeto pode ser encontrado nas configurações do projeto no console

Você precisa criar o seguinte no console do Appwrite:

### 2.1. Criar Database

1. Acesse o console do Appwrite
2. Vá em **Databases**
3. Crie um novo database com o ID: `workflow_db`

### 2.2. Criar Coleções

Crie as seguintes coleções dentro do database `workflow_db`:

#### Coleção: `clients`
- **ID da Coleção:** `clients`
- **Permissões:** Configure conforme necessário (ex: `read("any")`, `write("any")` para desenvolvimento)

**Atributos:**
- `name` (String, 255, obrigatório)
- `email` (String, 255, obrigatório)
- `phone` (String, 50, obrigatório)
- `company` (String, 255, opcional)
- `createdAt` (String, 255, obrigatório)

#### Coleção: `projects`
- **ID da Coleção:** `projects`
- **Permissões:** Configure conforme necessário

**Atributos:**
- `name` (String, 255, obrigatório)
- `description` (String, 1000, opcional)
- `clientId` (String, 255, obrigatório)
- `status` (String, 50, obrigatório) - Valores: `planejamento`, `em_andamento`, `pausado`, `concluido`
- `hourlyRate` (Double, obrigatório)
- `createdAt` (String, 255, obrigatório)
- `updatedAt` (String, 255, obrigatório)
- `kanbanColumns` (String, opcional) - Armazenar como JSON string

#### Coleção: `tasks`
- **ID da Coleção:** `tasks`
- **Permissões:** Configure conforme necessário

**Atributos:**
- `projectId` (String, 255, obrigatório)
- `title` (String, 255, obrigatório)
- `description` (String, 2000, opcional)
- `status` (String, 50, obrigatório) - Valores: `pendente`, `em_progresso`, `concluida`
- `priority` (String, 50, obrigatório) - Valores: `baixa`, `media`, `alta`
- `createdAt` (String, 255, obrigatório)
- `updatedAt` (String, 255, obrigatório)
- `columnId` (String, 255, opcional)
- `order` (Integer, opcional)
- `labels` (String, opcional) - Armazenar como JSON string
- `subtasks` (String, opcional) - Armazenar como JSON string
- `comments` (String, opcional) - Armazenar como JSON string
- `dueDate` (String, 255, opcional)
- `estimatedHours` (Double, opcional)
- `isArchived` (Boolean, opcional, padrão: false)
- `blockedBy` (String, opcional) - Armazenar como JSON string (array)
- `attachments` (String, opcional) - Armazenar como JSON string

#### Coleção: `time_entries`
- **ID da Coleção:** `time_entries`
- **Permissões:** Configure conforme necessário

**Atributos:**
- `taskId` (String, 255, obrigatório)
- `projectId` (String, 255, obrigatório)
- `startTime` (String, 255, obrigatório)
- `endTime` (String, 255, opcional)
- `duration` (Integer, obrigatório) - Duração em segundos
- `description` (String, 500, opcional)
- `isRunning` (Boolean, obrigatório, padrão: false)

#### Coleção: `budgets`
- **ID da Coleção:** `budgets`
- **Permissões:** Configure conforme necessário

**Atributos:**
- `clientId` (String, 255, obrigatório)
- `projectName` (String, 255, obrigatório)
- `items` (String, obrigatório) - Armazenar como JSON string
- `notes` (String, 2000, opcional)
- `validUntil` (String, 255, obrigatório)
- `createdAt` (String, 255, obrigatório)

#### Coleção: `labels`
- **ID da Coleção:** `labels`
- **Permissões:** Configure conforme necessário

**Atributos:**
- `name` (String, 100, obrigatório)
- `color` (String, 50, obrigatório) - Código hexadecimal da cor

## 3. Permissões

Para desenvolvimento, você pode configurar as permissões como:
- **Read:** `read("any")` - Permite leitura para qualquer usuário
- **Write:** `write("any")` - Permite escrita para qualquer usuário

**⚠️ IMPORTANTE:** Para produção, configure permissões adequadas baseadas em autenticação de usuários.

## 4. Uso no Código

Os serviços do Appwrite estão disponíveis em `lib/appwrite-services.ts`. Você pode importar e usar assim:

```typescript
import { getClients, addClient, updateClient, deleteClient } from "@/lib/appwrite-services"

// Buscar clientes
const clients = await getClients()

// Adicionar cliente
const newClient = await addClient({
  name: "João Silva",
  email: "joao@example.com",
  phone: "+5511999999999",
  company: "Empresa XYZ"
})

// Atualizar cliente
await updateClient({ ...newClient, name: "João Santos" })

// Deletar cliente
await deleteClient(newClient.id)
```

## 5. Migração de Dados

Se você já tem dados no localStorage, você precisará criar um script de migração para transferir os dados para o Appwrite. Os dados antigos continuam disponíveis em `lib/storage.ts` caso precise fazer a migração.

## 6. Próximos Passos

1. Crie o database e as coleções no console do Appwrite
2. Configure as permissões adequadas
3. Teste as operações CRUD básicas
4. Configure autenticação se necessário (usando o serviço `account` do Appwrite)

