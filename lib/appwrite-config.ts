import { Client, Databases, Account, ID } from "appwrite"

/**
 * Carrega variáveis de ambiente manualmente se o Next.js não as carregou
 * APENAS NO SERVIDOR - no cliente, as variáveis NEXT_PUBLIC_* devem estar disponíveis via Next.js
 */
function loadEnvManually(): void {
  // Apenas no servidor - no cliente não podemos usar require
  if (typeof window !== "undefined") {
    // No cliente, as variáveis NEXT_PUBLIC_* devem estar disponíveis via Next.js
    // Se não estiverem, é um problema de configuração do Next.js
    return
  }
  
  // Se já carregado pelo Next.js, não precisa fazer nada
  if (process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT) {
    return
  }
  
  // Tentar carregar manualmente apenas no servidor
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require("fs")
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require("path")
    
    // Tentar carregar .env.local primeiro (maior prioridade)
    const envLocalPath = path.join(process.cwd(), ".env.local")
    const envPath = path.join(process.cwd(), ".env")
    
    let envContent = ""
    
    // Ler .env.local se existir
    if (fs.existsSync(envLocalPath)) {
      envContent = fs.readFileSync(envLocalPath, "utf-8")
    } else if (fs.existsSync(envPath)) {
      // Fallback para .env
      envContent = fs.readFileSync(envPath, "utf-8")
    } else {
      return
    }
    
    if (envContent) {
      // Parsear manualmente o arquivo .env
      const lines = envContent.split(/\r?\n/)
      
      for (const line of lines) {
        const trimmed = line.trim()
        // Ignorar comentários e linhas vazias
        if (!trimmed || trimmed.startsWith("#")) continue
        
        const match = trimmed.match(/^([^=]+)=(.*)$/)
        if (match) {
          const key = match[1].trim()
          const value = match[2].trim()
          
          // Carregar apenas variáveis NEXT_PUBLIC_* se não estiverem definidas
          if (key.startsWith("NEXT_PUBLIC_") && !process.env[key]) {
            process.env[key] = value
          }
        }
      }
    }
  } catch (error) {
    // Ignorar erros silenciosamente - o Next.js deve carregar
  }
}

// Flag para evitar múltiplos carregamentos
let envLoaded = false

/**
 * Valores padrão hardcoded como fallback (apenas para desenvolvimento)
 * Estes valores são do arquivo .env.local e são usados quando o Next.js não carrega as variáveis
 * 
 * ⚠️ ATENÇÃO: Estes valores são públicos e seguros para o cliente.
 * NUNCA coloque API keys ou secrets aqui!
 */
const FALLBACK_CONFIG = {
  NEXT_PUBLIC_APPWRITE_ENDPOINT: "https://nyc.cloud.appwrite.io/v1",
  NEXT_PUBLIC_APPWRITE_PROJECT_ID: "69283576000f1a4188a0",
} as const

/**
 * Obtém variável de ambiente do frontend com validação
 * Tenta carregar manualmente se o Next.js não carregou (apenas no servidor)
 * Usa valores fallback no cliente se necessário (apenas em desenvolvimento)
 */
function getEnvVar(key: string): string {
  // Tentar carregar manualmente se a variável não existe (apenas no servidor)
  if (typeof window === "undefined" && !process.env[key]) {
    if (!envLoaded) {
      loadEnvManually()
      envLoaded = true
    }
  }
  
  // No Next.js, variáveis NEXT_PUBLIC_* são injetadas durante o build
  // No cliente, elas devem estar disponíveis via process.env
  // No servidor, podem ser carregadas do arquivo
  let value = process.env[key]
  
  // Se não encontrou e estamos no cliente em desenvolvimento, usar fallback
  if ((!value || value.trim() === "") && typeof window !== "undefined" && process.env.NODE_ENV === "development") {
    // Verificar se temos um fallback para esta variável
    if (key in FALLBACK_CONFIG) {
      const fallbackValue = FALLBACK_CONFIG[key as keyof typeof FALLBACK_CONFIG]
      console.warn(
        `⚠️  Variável ${key} não encontrada no process.env. Usando valor fallback.\n` +
        `   Isso indica que o Next.js/Turbopack não carregou as variáveis corretamente.\n` +
        `   O aplicativo funcionará, mas você deve reiniciar o servidor para corrigir.`
      )
      return fallbackValue
    }
  }
  
  // Verificar se a variável existe e não está vazia
  if (!value || value.trim() === "") {
    const isClient = typeof window !== "undefined"
    const contextInfo = isClient 
      ? "\n⚠️  Executando no CLIENTE (browser)\n" +
        "   O Next.js deve injetar variáveis NEXT_PUBLIC_* durante o build.\n" +
        "   Se não estão disponíveis, pode ser um problema com Turbopack.\n\n" +
        "   💡 SOLUÇÃO: Pare o servidor, limpe o cache (.next) e reinicie."
      : "\n⚠️  Executando no SERVIDOR (Node.js)\n" +
        "   Tentou carregar manualmente do arquivo .env.local mas não encontrou a variável."
    
    const errorMessage = 
      `❌ Variável de ambiente obrigatória não encontrada: ${key}${contextInfo}\n\n` +
      `📋 CHECKLIST DE SOLUÇÃO:\n` +
      `   [ ] Arquivo .env.local existe na raiz do projeto?\n` +
      `   [ ] Linha ${key}=... existe no arquivo e tem valor?\n` +
      `   [ ] Servidor foi PARADO e REINICIADO após criar/editar .env.local?\n` +
      `   [ ] Cache foi limpo? (Remove-Item -Recurse -Force .next)\n` +
      `   [ ] Não há espaços antes ou depois do = no arquivo?\n\n` +
      `🔧 PASSOS PARA CORRIGIR:\n` +
      `   1. Pare TODOS os processos Node.js (Ctrl+C no terminal)\n` +
      `   2. Execute: Remove-Item -Recurse -Force .next\n` +
      `   3. Verifique o arquivo .env.local:\n` +
      `      - Caminho: D:\\work-flow-main\\.env.local\n` +
      `      - Deve conter EXATAMENTE: ${key}=https://nyc.cloud.appwrite.io/v1\n` +
      `      - Sem espaços ao redor do =\n` +
      `      - Sem aspas ao redor do valor\n` +
      `   4. Reinicie: npm run dev\n\n` +
      `📝 Execute o diagnóstico: node scripts/check-env.js\n\n` +
      `🔍 Debug Info:\n` +
      `   - process.env.${key} = "${value || "(undefined)"}"\n` +
      `   - Contexto: ${isClient ? "CLIENTE (browser)" : "SERVIDOR (Node.js)"}\n` +
      `   - NODE_ENV: ${process.env.NODE_ENV || "(undefined)"}`
    
    throw new Error(errorMessage)
  }
  
  const trimmedValue = value.trim()
  
  // Validação adicional: verificar se não é apenas espaços ou caracteres inválidos
  if (trimmedValue === "" || trimmedValue === "undefined" || trimmedValue === "null") {
    throw new Error(
      `❌ Variável de ambiente ${key} tem um valor inválido: "${trimmedValue}"\n\n` +
      `💡 Verifique o arquivo .env.local e certifique-se de que o valor está correto.`
    )
  }
  
  return trimmedValue
}

// Configuração do cliente Appwrite com inicialização lazy
// Valida variáveis apenas quando o cliente é realmente usado
// Isso evita erros durante o carregamento do módulo antes do Next.js carregar .env.local

let _appwriteClient: Client | null = null
let _initializationError: Error | null = null

function initializeClient(): Client {
  if (_initializationError) {
    throw _initializationError
  }
  
  if (!_appwriteClient) {
    try {
      const endpoint = getEnvVar("NEXT_PUBLIC_APPWRITE_ENDPOINT")
      const projectId = getEnvVar("NEXT_PUBLIC_APPWRITE_PROJECT_ID")
      
      _appwriteClient = new Client()
        .setEndpoint(endpoint)
        .setProject(projectId)
    } catch (error) {
      // Armazenar erro para evitar múltiplas tentativas
      _initializationError = error instanceof Error ? error : new Error(String(error))
      throw _initializationError
    }
  }
  return _appwriteClient
}


// Exporta o cliente com inicialização lazy usando Proxy
export const appwriteClient = new Proxy({} as Client, {
  get(target, prop) {
    const client = initializeClient()
    const value = client[prop as keyof Client]
    // Se for uma função, bind ao cliente
    if (typeof value === "function") {
      return value.bind(client)
    }
    return value
  }
}) as Client

// Instâncias dos serviços com inicialização lazy
let _databases: Databases | null = null
let _account: Account | null = null

export const databases = new Proxy({} as Databases, {
  get(target, prop) {
    if (!_databases) {
      _databases = new Databases(appwriteClient)
    }
    const value = _databases[prop as keyof Databases]
    if (typeof value === "function") {
      return value.bind(_databases)
    }
    return value
  }
}) as Databases

export const account = new Proxy({} as Account, {
  get(target, prop) {
    if (!_account) {
      _account = new Account(appwriteClient)
    }
    const value = _account[prop as keyof Account]
    if (typeof value === "function") {
      return value.bind(_account)
    }
    return value
  }
}) as Account

// IDs das coleções (você precisará criar essas coleções no Appwrite)
// ATENÇÃO: Se você criou o database com um ID diferente, atualize este valor
export const DATABASE_ID = "69283d800023a19a6e9f" // ID real do database criado
export const COLLECTIONS = {
  clients: "clients",
  projects: "projects",
  tasks: "tasks",
  timeEntries: "time_entries",
  budgets: "budgets",
  labels: "labels",
} as const

// Helper para criar IDs únicos
export { ID }

