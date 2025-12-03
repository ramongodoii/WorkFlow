# Política de Permissões - WorkFlow Manager

## 📋 Visão Geral

Este documento descreve a política de permissões implementada no **WorkFlow Manager** para garantir segurança em produção.

## 🔒 Estratégia de Segurança

Como o aplicativo será usado apenas por um único usuário e não há sistema de autenticação de usuários, a segurança é garantida através de:

1. **API Key do Servidor**: Todas as operações são realizadas usando a API Key do servidor do Appwrite
2. **Sem Permissões Públicas**: As coleções não possuem permissões `read("any")` ou `write("any")`
3. **Acesso Restrito**: Apenas requisições autenticadas com a API Key do servidor podem acessar os dados

## 🚫 Permissões Removidas

As seguintes permissões inseguras foram **removidas** de todas as coleções:

- ❌ `read("any")` - Permissão pública de leitura
- ❌ `write("any")` - Permissão pública de escrita

## ✅ Permissões Configuradas

Todas as coleções são criadas **sem permissões públicas**:

```typescript
permissions: [] // Array vazio - acesso apenas via API Key
```

## 📦 Coleções Afetadas

As seguintes coleções seguem esta política de segurança:

- `clients` - Dados de clientes
- `projects` - Dados de projetos
- `tasks` - Dados de tarefas
- `time_entries` - Registros de tempo
- `budgets` - Orçamentos
- `labels` - Etiquetas

## 🔧 Como Funciona

### Desenvolvimento

Durante o desenvolvimento, os scripts usam a API Key do servidor para criar e acessar as coleções:

```typescript
const client = new Client()
  .setEndpoint(endpoint)
  .setProject(projectId)
  .setKey(apiKey) // API Key do servidor
```

### Produção

Em produção, todas as operações são realizadas através de:

1. **Server-Side**: API Routes do Next.js que usam a API Key do servidor
2. **Client-Side**: Não há acesso direto às coleções - todas as operações passam pelo servidor

## 📝 Scripts de Configuração

### Criar Coleções com Permissões Seguras

```bash
npx tsx scripts/create-collections.ts
```

Este script cria todas as coleções **sem permissões públicas**.

### Atualizar Permissões de Coleções Existentes

Se você já tem coleções criadas com permissões inseguras, use:

```bash
npx tsx scripts/update-permissions.ts
```

Este script remove todas as permissões públicas das coleções existentes.

## ⚠️ Importante

1. **Nunca** adicione permissões `read("any")` ou `write("any")` em produção
2. **Sempre** use a API Key do servidor para operações administrativas
3. **Mantenha** a API Key segura e nunca a exponha no código do cliente
4. **Valide** que as permissões estão corretas antes de fazer deploy

## 🔍 Verificação

Para verificar se as permissões estão corretas:

1. Acesse o console do Appwrite
2. Vá em **Databases** > Selecione o database > Selecione uma coleção
3. Verifique a aba **Settings** > **Permissions**
4. Deve estar vazio ou sem permissões públicas

## 📚 Referências

- [Appwrite Permissions Documentation](https://appwrite.io/docs/permissions)
- [Appwrite Server SDK](https://appwrite.io/docs/server/getting-started)
- [Security Best Practices](https://appwrite.io/docs/security)

## 🆘 Troubleshooting

### Erro: "Insufficient permissions"

**Causa**: A API Key não tem as permissões necessárias ou as coleções têm permissões incorretas.

**Solução**:
1. Verifique se a API Key tem escopo `databases.read` e `databases.write`
2. Execute o script `update-permissions.ts` para corrigir as permissões
3. Verifique se a API Key está correta no arquivo `.env.local`

### Erro: "Collection not found"

**Causa**: A coleção não existe ou o ID está incorreto.

**Solução**:
1. Execute o script `create-collections.ts` para criar as coleções
2. Verifique se o `DATABASE_ID` está correto

### Erro: "Access denied"

**Causa**: Tentativa de acesso sem autenticação adequada.

**Solução**:
1. Certifique-se de que está usando a API Key do servidor
2. Verifique se as permissões da coleção estão vazias (sem permissões públicas)
3. Verifique se a requisição está sendo feita do servidor (não do cliente)

---

**Última atualização**: {{ data atual }}
**Versão**: 1.0

