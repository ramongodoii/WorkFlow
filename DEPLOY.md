# Guia de Deploy - WorkFlow Manager

## 📋 Visão Geral

Este documento descreve o processo completo de deploy do **WorkFlow Manager** para produção.

## 🔴 Checklist Pré-Deploy

Antes de fazer o deploy, certifique-se de que todos os itens abaixo estão concluídos:

### Segurança
- [x] Permissões inseguras removidas (`read("any")`, `write("any")`)
- [x] API Keys movidas para variáveis de ambiente
- [x] Validação de entrada implementada
- [x] Sanitização de inputs implementada

### Configuração
- [x] Variáveis de ambiente configuradas
- [x] `.env.example` criado e atualizado
- [x] Validação de variáveis no startup implementada

### Build
- [x] `ignoreBuildErrors: true` removido
- [x] Build sem erros ou warnings
- [x] TypeScript sem erros

### Tratamento de Erros
- [x] Sistema de logging implementado
- [x] Error Boundaries configurados
- [x] Tratamento de erros de rede implementado

### Testes
- [ ] Testes unitários implementados
- [ ] Testes de componentes implementados
- [ ] Cobertura de testes adequada (>70%)

### Documentação
- [x] Documentação de permissões criada
- [ ] README.md atualizado
- [ ] Documentação de API criada

## 🚀 Processo de Deploy

### 1. Preparação do Ambiente

#### 1.1. Variáveis de Ambiente

Configure todas as variáveis de ambiente necessárias na plataforma de deploy (Vercel, etc.):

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
- Nunca exponha `APPWRITE_API_KEY` no código do cliente
- Use apenas variáveis `NEXT_PUBLIC_*` no frontend
- Variáveis sem `NEXT_PUBLIC_` são apenas para o servidor

#### 1.2. Configuração do Appwrite

1. Acesse o console do Appwrite
2. Verifique que o database e as coleções existem
3. Execute o script para atualizar permissões (se necessário):
   ```bash
   npx tsx scripts/update-permissions.ts
   ```
4. Verifique que as permissões estão corretas (sem `read("any")` ou `write("any")`)

### 2. Build Local (Teste)

Antes de fazer deploy, teste o build localmente:

```bash
# Instalar dependências
npm install

# Executar build
npm run build

# Verificar se não há erros
npm run lint
```

### 3. Deploy na Vercel

#### 3.1. Configuração Inicial

1. Conecte seu repositório GitHub à Vercel
2. Configure as variáveis de ambiente na Vercel:
   - Vá em **Settings** > **Environment Variables**
   - Adicione todas as variáveis necessárias
   - Configure para **Production**, **Preview** e **Development**

#### 3.2. Configuração do Projeto

- **Framework Preset**: Next.js
- **Build Command**: `npm run build` (padrão)
- **Output Directory**: `.next` (padrão)
- **Install Command**: `npm install` (padrão)

#### 3.3. Deploy

1. Faça push das mudanças para o branch `main`
2. A Vercel fará deploy automático
3. Ou faça deploy manual através do dashboard da Vercel

### 4. Verificação Pós-Deploy

Após o deploy, verifique:

#### 4.1. Funcionalidades Básicas
- [ ] Página inicial carrega corretamente
- [ ] Navegação funciona
- [ ] Dados são carregados do Appwrite
- [ ] Operações CRUD funcionam

#### 4.2. Logs e Erros
- [ ] Verificar logs na Vercel
- [ ] Verificar se há erros no console do navegador
- [ ] Verificar se há erros no servidor

#### 4.3. Performance
- [ ] Tempo de carregamento adequado
- [ ] Core Web Vitals dentro do esperado
- [ ] Sem erros de rede

## 🔄 Rollback Procedure

Se algo der errado após o deploy:

### Opção 1: Rollback pela Vercel

1. Acesse o dashboard da Vercel
2. Vá em **Deployments**
3. Encontre o deployment anterior que funcionava
4. Clique em **"..."** > **Promote to Production**

### Opção 2: Rollback via Git

1. Identifique o commit anterior que funcionava
2. Faça checkout desse commit:
   ```bash
   git checkout <commit-hash>
   ```
3. Force push (cuidado!):
   ```bash
   git push origin main --force
   ```

### Opção 3: Hotfix

1. Crie um branch de hotfix:
   ```bash
   git checkout -b hotfix/critical-fix
   ```
2. Corrija o problema
3. Faça commit e push
4. Crie um PR e faça merge rápido

## 📊 Monitoramento

Após o deploy, monitore:

### Métricas Importantes
- **Uptime**: Disponibilidade do site
- **Response Time**: Tempo de resposta das requisições
- **Error Rate**: Taxa de erros
- **Build Time**: Tempo de build

### Ferramentas
- **Vercel Analytics**: Métricas de performance
- **Vercel Logs**: Logs do servidor
- **Browser Console**: Erros do cliente

## 🔐 Segurança em Produção

### Checklist de Segurança
- [x] Variáveis de ambiente configuradas corretamente
- [x] API Keys não expostas no código
- [x] Permissões do Appwrite configuradas corretamente
- [ ] HTTPS habilitado (automático na Vercel)
- [ ] Headers de segurança configurados

### Headers de Segurança

A Vercel já configura alguns headers automaticamente. Para adicionar mais, crie `next.config.mjs`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ]
  },
}

export default nextConfig
```

## 🐛 Troubleshooting

### Erro: "Environment variable not found"

**Causa**: Variável de ambiente não configurada na Vercel.

**Solução**:
1. Vá em **Settings** > **Environment Variables** na Vercel
2. Adicione a variável faltante
3. Faça um novo deploy

### Erro: "Build failed"

**Causa**: Erro de TypeScript ou build.

**Solução**:
1. Verifique os logs do build na Vercel
2. Teste o build localmente: `npm run build`
3. Corrija os erros antes de fazer deploy

### Erro: "API Key invalid"

**Causa**: API Key incorreta ou sem permissões adequadas.

**Solução**:
1. Verifique a API Key no console do Appwrite
2. Certifique-se de que tem escopo `databases.read` e `databases.write`
3. Atualize a variável de ambiente na Vercel

### Erro: "Collection not found"

**Causa**: Coleção não existe no Appwrite.

**Solução**:
1. Execute o script de criação de coleções:
   ```bash
   npx tsx scripts/create-collections.ts
   ```
2. Verifique se o `DATABASE_ID` está correto

## 📝 Notas Importantes

1. **Sempre** teste localmente antes de fazer deploy
2. **Nunca** faça deploy direto para produção sem testar
3. **Sempre** verifique os logs após o deploy
4. **Mantenha** backups antes de mudanças importantes
5. **Documente** mudanças significativas

## 🔗 Referências

- [Vercel Deployment Documentation](https://vercel.com/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Appwrite Server SDK](https://appwrite.io/docs/server/getting-started)

---

**Última atualização**: {{ data atual }}
**Versão**: 1.0

