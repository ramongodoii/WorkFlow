/**
 * Script para criar todas as coleções necessárias no Appwrite usando fetch
 * Execute com: npx tsx scripts/create-collections-fetch.ts
 * 
 * REQUER variáveis de ambiente:
 * - APPWRITE_ENDPOINT: Endpoint do Appwrite (ex: https://nyc.cloud.appwrite.io/v1)
 * - APPWRITE_PROJECT_ID: ID do Projeto no Appwrite
 * - APPWRITE_API_KEY: API Key do Appwrite (obtida em Settings > API Keys)
 */

import { validateServerEnv, getServerEnvVar } from "../lib/env-validation"

// Validar variáveis de ambiente antes de continuar
try {
  validateServerEnv()
} catch (error) {
  console.error("❌ Erro de configuração:")
  console.error(error instanceof Error ? error.message : String(error))
  console.error("\n💡 Configure as variáveis de ambiente necessárias:")
  console.error("   - Crie um arquivo .env.local na raiz do projeto")
  console.error("   - Ou exporte as variáveis no terminal antes de executar o script")
  console.error("\n📝 Veja .env.example para referência")
  process.exit(1)
}

const endpoint = getServerEnvVar("APPWRITE_ENDPOINT")
const projectId = getServerEnvVar("APPWRITE_PROJECT_ID")
const apiKey = getServerEnvVar("APPWRITE_API_KEY")
const databaseId = "workflow_db"

// Função auxiliar para fazer requisições
async function appwriteRequest(method: string, path: string, body?: any) {
  const url = `${endpoint}${path}`
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Appwrite-Project": projectId,
    "X-Appwrite-Key": apiKey,
  }

  const options: RequestInit = {
    method,
    headers,
  }

  if (body) {
    options.body = JSON.stringify(body)
  }

  try {
    const response = await fetch(url, options)
    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.message || `HTTP ${response.status}`)
    }
    
    return data
  } catch (error: any) {
    throw error
  }
}

// Função para criar coleção
// ⚠️ IMPORTANTE: Sem permissões públicas - acesso apenas via API Key do servidor
// Isso garante segurança em produção, já que não há autenticação de usuários
async function createCollection(collectionId: string, name: string) {
  try {
    // Criar coleção sem permissões públicas - acesso apenas via API Key do servidor
    await appwriteRequest("POST", `/databases/${databaseId}/collections`, {
      collectionId,
      name,
      permissions: [], // Sem permissões públicas - acesso apenas via API Key
    })
    console.log(`✓ Coleção ${collectionId} criada (sem permissões públicas - acesso via API Key)`)
    return true
  } catch (error: any) {
    if (error.message?.includes("409") || error.message?.includes("already exists")) {
      console.log(`  Coleção ${collectionId} já existe, continuando...`)
      return true
    } else {
      console.error(`  Erro ao criar coleção ${collectionId}:`, error.message)
      return false
    }
  }
}

// Função para criar atributo string
async function createStringAttribute(collectionId: string, key: string, size: number, required: boolean) {
  try {
    await appwriteRequest("POST", `/databases/${databaseId}/collections/${collectionId}/attributes/string`, {
      key,
      size,
      required,
    })
    console.log(`✓ Atributo ${key} (string, ${size}) criado`)
    return true
  } catch (error: any) {
    if (error.message?.includes("409") || error.message?.includes("already exists")) {
      console.log(`  Atributo ${key} já existe, pulando...`)
      return true
    } else {
      console.error(`  Erro ao criar atributo ${key}:`, error.message)
      return false
    }
  }
}

// Função para criar atributo integer
async function createIntegerAttribute(collectionId: string, key: string, required: boolean) {
  try {
    await appwriteRequest("POST", `/databases/${databaseId}/collections/${collectionId}/attributes/integer`, {
      key,
      required,
    })
    console.log(`✓ Atributo ${key} (integer) criado`)
    return true
  } catch (error: any) {
    if (error.message?.includes("409") || error.message?.includes("already exists")) {
      console.log(`  Atributo ${key} já existe, pulando...`)
      return true
    } else {
      console.error(`  Erro ao criar atributo ${key}:`, error.message)
      return false
    }
  }
}

// Função para criar atributo float/double
async function createFloatAttribute(collectionId: string, key: string, required: boolean) {
  try {
    await appwriteRequest("POST", `/databases/${databaseId}/collections/${collectionId}/attributes/float`, {
      key,
      required,
    })
    console.log(`✓ Atributo ${key} (float) criado`)
    return true
  } catch (error: any) {
    if (error.message?.includes("409") || error.message?.includes("already exists")) {
      console.log(`  Atributo ${key} já existe, pulando...`)
      return true
    } else {
      console.error(`  Erro ao criar atributo ${key}:`, error.message)
      return false
    }
  }
}

// Função para criar atributo boolean
async function createBooleanAttribute(collectionId: string, key: string, required: boolean, defaultVal: boolean = false) {
  try {
    await appwriteRequest("POST", `/databases/${databaseId}/collections/${collectionId}/attributes/boolean`, {
      key,
      required,
      default: defaultVal,
    })
    console.log(`✓ Atributo ${key} (boolean) criado`)
    return true
  } catch (error: any) {
    if (error.message?.includes("409") || error.message?.includes("already exists")) {
      console.log(`  Atributo ${key} já existe, pulando...`)
      return true
    } else {
      console.error(`  Erro ao criar atributo ${key}:`, error.message)
      return false
    }
  }
}

// Função principal
async function main() {
  console.log("🚀 Iniciando criação das coleções no Appwrite...\n")

  // 1. Coleção: clients
  console.log("📦 Criando coleção: clients")
  await createCollection("clients", "Clients")
  await createStringAttribute("clients", "name", 255, true)
  await createStringAttribute("clients", "email", 255, true)
  await createStringAttribute("clients", "phone", 50, true)
  await createStringAttribute("clients", "company", 255, false)
  await createStringAttribute("clients", "createdAt", 255, true)
  console.log("")

  // 2. Coleção: projects
  console.log("📦 Criando coleção: projects")
  await createCollection("projects", "Projects")
  await createStringAttribute("projects", "name", 255, true)
  await createStringAttribute("projects", "description", 1000, false)
  await createStringAttribute("projects", "clientId", 255, true)
  await createStringAttribute("projects", "status", 50, true)
  await createFloatAttribute("projects", "hourlyRate", true)
  await createStringAttribute("projects", "createdAt", 255, true)
  await createStringAttribute("projects", "updatedAt", 255, true)
  await createStringAttribute("projects", "kanbanColumns", 0, false)
  console.log("")

  // 3. Coleção: tasks
  console.log("📦 Criando coleção: tasks")
  await createCollection("tasks", "Tasks")
  await createStringAttribute("tasks", "projectId", 255, true)
  await createStringAttribute("tasks", "title", 255, true)
  await createStringAttribute("tasks", "description", 2000, false)
  await createStringAttribute("tasks", "status", 50, true)
  await createStringAttribute("tasks", "priority", 50, true)
  await createStringAttribute("tasks", "createdAt", 255, true)
  await createStringAttribute("tasks", "updatedAt", 255, true)
  await createStringAttribute("tasks", "columnId", 255, false)
  await createIntegerAttribute("tasks", "order", false)
  await createStringAttribute("tasks", "labels", 0, false)
  await createStringAttribute("tasks", "subtasks", 0, false)
  await createStringAttribute("tasks", "comments", 0, false)
  await createStringAttribute("tasks", "dueDate", 255, false)
  await createFloatAttribute("tasks", "estimatedHours", false)
  await createBooleanAttribute("tasks", "isArchived", false, false)
  await createStringAttribute("tasks", "blockedBy", 0, false)
  await createStringAttribute("tasks", "attachments", 0, false)
  console.log("")

  // 4. Coleção: time_entries
  console.log("📦 Criando coleção: time_entries")
  await createCollection("time_entries", "Time Entries")
  await createStringAttribute("time_entries", "taskId", 255, true)
  await createStringAttribute("time_entries", "projectId", 255, true)
  await createStringAttribute("time_entries", "startTime", 255, true)
  await createStringAttribute("time_entries", "endTime", 255, false)
  await createIntegerAttribute("time_entries", "duration", true)
  await createStringAttribute("time_entries", "description", 500, false)
  await createBooleanAttribute("time_entries", "isRunning", true, false)
  console.log("")

  // 5. Coleção: budgets
  console.log("📦 Criando coleção: budgets")
  await createCollection("budgets", "Budgets")
  await createStringAttribute("budgets", "clientId", 255, true)
  await createStringAttribute("budgets", "projectName", 255, true)
  await createStringAttribute("budgets", "items", 0, true)
  await createStringAttribute("budgets", "notes", 2000, false)
  await createStringAttribute("budgets", "validUntil", 255, true)
  await createStringAttribute("budgets", "createdAt", 255, true)
  console.log("")

  // 6. Coleção: labels
  console.log("📦 Criando coleção: labels")
  await createCollection("labels", "Labels")
  await createStringAttribute("labels", "name", 100, true)
  await createStringAttribute("labels", "color", 50, true)
  console.log("")

  console.log("✅ Todas as coleções foram criadas com sucesso!")
  console.log("\n⚠️  IMPORTANTE: Aguarde alguns segundos para que o Appwrite finalize a criação dos atributos.")
  console.log("   Você pode verificar o status no console do Appwrite.")
}

main().catch(console.error)

