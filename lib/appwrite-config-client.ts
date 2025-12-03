/**
 * Configuração do Appwrite para o cliente (browser)
 * 
 * Este módulo fornece uma forma de inicializar o cliente Appwrite
 * mesmo quando o Next.js não carrega as variáveis NEXT_PUBLIC_* corretamente.
 * 
 * Usa uma API route como fallback para obter as configurações.
 */

import { Client, Databases, Account, ID } from "appwrite"

// Cache para configurações
let _config: { endpoint: string; projectId: string } | null = null
let _configPromise: Promise<{ endpoint: string; projectId: string }> | null = null

/**
 * Carrega configurações via API route
 */
async function loadConfig(): Promise<{ endpoint: string; projectId: string }> {
  if (_config) {
    return _config
  }

  if (_configPromise) {
    return _configPromise
  }

  _configPromise = (async () => {
    try {
      // Tentar usar variáveis de ambiente primeiro (se disponíveis)
      const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT
      const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID

      if (endpoint && projectId) {
        _config = { endpoint, projectId }
        return _config
      }

      // Fallback: buscar via API route
      const response = await fetch("/api/config")
      if (!response.ok) {
        throw new Error(`API retornou status ${response.status}`)
      }
      const config = await response.json()
      _config = config
      return config
    } catch (error) {
      _configPromise = null
      throw new Error(
        `Não foi possível carregar configurações do Appwrite: ${error instanceof Error ? error.message : String(error)}\n\n` +
        `💡 Verifique se:\n` +
        `   1. O arquivo .env.local existe e contém NEXT_PUBLIC_APPWRITE_ENDPOINT e NEXT_PUBLIC_APPWRITE_PROJECT_ID\n` +
        `   2. O servidor Next.js está rodando\n` +
        `   3. A API route /api/config está funcionando`
      )
    }
  })()

  return _configPromise
}

// Instâncias do cliente e serviços
let _appwriteClient: Client | null = null
let _databases: Databases | null = null
let _account: Account | null = null

/**
 * Inicializa o cliente Appwrite de forma assíncrona
 */
export async function getAppwriteClient(): Promise<Client> {
  if (_appwriteClient) {
    return _appwriteClient
  }

  const config = await loadConfig()
  _appwriteClient = new Client().setEndpoint(config.endpoint).setProject(config.projectId)
  return _appwriteClient
}

/**
 * Obtém a instância de Databases
 */
export async function getDatabases(): Promise<Databases> {
  if (_databases) {
    return _databases
  }

  const client = await getAppwriteClient()
  _databases = new Databases(client)
  return _databases
}

/**
 * Obtém a instância de Account
 */
export async function getAccount(): Promise<Account> {
  if (_account) {
    return _account
  }

  const client = await getAppwriteClient()
  _account = new Account(client)
  return _account
}

// IDs das coleções
export const DATABASE_ID = "69283d800023a19a6e9f"
export const COLLECTIONS = {
  clients: "clients",
  projects: "projects",
  tasks: "tasks",
  timeEntries: "time_entries",
  budgets: "budgets",
  labels: "labels",
} as const

export { ID }

