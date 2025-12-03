# Configuração do MCP do Appwrite no Cursor

Este guia vai te ajudar a conectar o MCP (Model Context Protocol) do Appwrite no Cursor para que a IA possa criar e gerenciar databases e coleções automaticamente.

## Passo 1: Gerar API Key no Appwrite

1. Acesse o console do Appwrite: https://cloud.appwrite.io
2. Selecione seu projeto (ID: `69283576000f1a4188a0`)
3. Vá em **Settings** → **API Keys** (ou **API** → **Keys**)
4. Clique em **Create API Key**
5. Configure:
   - **Name**: `MCP Server Key` (ou qualquer nome)
   - **Scopes**: Selecione pelo menos:
     - `databases.read`
     - `databases.write`
     - `collections.read`
     - `collections.write`
     - `attributes.read`
     - `attributes.write`
     - `documents.read`
     - `documents.write`
   - **Expiration**: Escolha uma data ou deixe sem expiração
6. Clique em **Create**
7. **IMPORTANTE**: Copie a API Key imediatamente (ela só aparece uma vez!)

## Passo 2: Instalar o Servidor MCP do Appwrite

Você precisa ter Python e `uv` instalados. Se não tiver:

### Instalar uv (recomendado)

**Windows (PowerShell):**
```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

**Ou usando pip:**
```bash
pip install mcp-server-appwrite
```

## Passo 3: Configurar no Cursor

1. Abra o Cursor
2. Vá em **Settings** (ou `Ctrl + ,`)
3. Procure por **MCP** ou **Model Context Protocol**
4. Clique em **Add new MCP server** ou **Edit MCP Config**
5. Adicione a seguinte configuração:

### Opção A: Usando uv (recomendado)

```json
{
  "mcpServers": {
    "appwrite": {
      "command": "uvx",
      "args": [
        "mcp-server-appwrite",
        "--all"
      ],
      "env": {
        "APPWRITE_PROJECT_ID": "69283576000f1a4188a0",
        "APPWRITE_API_KEY": "SUA_API_KEY_AQUI",
        "APPWRITE_ENDPOINT": "https://nyc.cloud.appwrite.io/v1"
      }
    }
  }
}
```

### Opção B: Usando pip/python

```json
{
  "mcpServers": {
    "appwrite": {
      "command": "python",
      "args": [
        "-m",
        "mcp_server_appwrite",
        "--all"
      ],
      "env": {
        "APPWRITE_PROJECT_ID": "69283576000f1a4188a0",
        "APPWRITE_API_KEY": "SUA_API_KEY_AQUI",
        "APPWRITE_ENDPOINT": "https://nyc.cloud.appwrite.io/v1"
      }
    }
  }
}
```

**⚠️ IMPORTANTE**: Substitua `SUA_API_KEY_AQUI` pela API Key que você copiou no Passo 1.

## Passo 4: Reiniciar o Cursor

Após salvar a configuração, reinicie o Cursor completamente para que as mudanças tenham efeito.

## Passo 5: Verificar a Conexão

Após reiniciar, você pode verificar se o MCP está funcionando perguntando à IA:
- "Liste os databases do Appwrite"
- "Crie um database chamado workflow_db"

## Troubleshooting

### Erro: "uvx não encontrado"
- Instale o `uv` seguindo as instruções acima
- Ou use a opção B com `pip`

### Erro: "API Key inválida"
- Verifique se copiou a API Key corretamente
- Certifique-se de que a API Key tem as permissões necessárias
- Gere uma nova API Key se necessário

### Erro: "MCP server não responde"
- Verifique se o Python está instalado e no PATH
- Tente executar manualmente: `uvx mcp-server-appwrite --all` no terminal
- Verifique se as variáveis de ambiente estão corretas

## Próximos Passos

Após configurar o MCP, você pode pedir à IA para:
- Criar o database `workflow_db`
- Criar todas as coleções necessárias
- Configurar os atributos de cada coleção
- Configurar as permissões

