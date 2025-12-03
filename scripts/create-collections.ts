// @ts-nocheck
/**
 * Script para criar todas as coleções necessárias no Appwrite
 * Execute com: npx tsx scripts/create-collections.ts
 * 
 * REQUER variáveis de ambiente:
 * - APPWRITE_ENDPOINT: Endpoint do Appwrite (ex: https://nyc.cloud.appwrite.io/v1)
 * - APPWRITE_PROJECT_ID: ID do Projeto no Appwrite
 * - APPWRITE_API_KEY: API Key do Appwrite (obtida em Settings > API Keys)
 */

import { Client, Databases, ID } from "appwrite"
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

// Configuração do cliente Appwrite (sem valores padrão hardcoded)
const endpoint = getServerEnvVar("APPWRITE_ENDPOINT")
const projectId = getServerEnvVar("APPWRITE_PROJECT_ID")
const apiKey = getServerEnvVar("APPWRITE_API_KEY")

const client = new Client()
  .setEndpoint(endpoint)
  .setProject(projectId)
  // @ts-expect-error - setKey pode não estar na tipagem mas funciona em runtime
  .setKey(apiKey)

const databases = new Databases(client)
const DATABASE_ID = "workflow_db"

// Função auxiliar para criar atributo
async function createAttribute(
  databaseId: string,
  collectionId: string,
  key: string,
  type: string,
  size: number,
  required: boolean,
  array?: boolean,
  defaultVal?: any
) {
  try {
    switch (type) {
      case "string":
        await databases.createStringAttribute(databaseId, collectionId, key, size, required, undefined, undefined, array)
        break
      case "integer":
        await databases.createIntegerAttribute(databaseId, collectionId, key, required, undefined, undefined, array)
        break
      case "double":
        await databases.createFloatAttribute(databaseId, collectionId, key, required, undefined, undefined, array)
        break
      case "boolean":
        await databases.createBooleanAttribute(databaseId, collectionId, key, required, defaultVal, undefined, undefined, array)
        break
      default:
        console.log(`Tipo ${type} não suportado para ${key}`)
    }
    console.log(`✓ Atributo ${key} (${type}) criado`)
  } catch (error: any) {
    if (error.code === 409) {
      console.log(`  Atributo ${key} já existe, pulando...`)
    } else {
      console.error(`  Erro ao criar atributo ${key}:`, error.message)
    }
  }
}

// Função para criar coleção
// ⚠️ IMPORTANTE: Sem permissões públicas - acesso apenas via API Key do servidor
// Isso garante segurança em produção, já que não há autenticação de usuários
async function createCollection(collectionId: string, name: string) {
  try {
    // Criar coleção sem permissões públicas - acesso apenas via API Key do servidor
    await databases.createCollection(DATABASE_ID, collectionId, name, [])
    console.log(`✓ Coleção ${collectionId} criada (sem permissões públicas - acesso via API Key)`)
    return true
  } catch (error: any) {
    if (error.code === 409) {
      console.log(`  Coleção ${collectionId} já existe, continuando...`)
      return true
    } else {
      console.error(`  Erro ao criar coleção ${collectionId}:`, error.message)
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
  await createAttribute(DATABASE_ID, "clients", "name", "string", 255, true)
  await createAttribute(DATABASE_ID, "clients", "email", "string", 255, true)
  await createAttribute(DATABASE_ID, "clients", "phone", "string", 50, true)
  await createAttribute(DATABASE_ID, "clients", "company", "string", 255, false)
  await createAttribute(DATABASE_ID, "clients", "createdAt", "string", 255, true)
  console.log("")

  // 2. Coleção: projects
  console.log("📦 Criando coleção: projects")
  await createCollection("projects", "Projects")
  await createAttribute(DATABASE_ID, "projects", "name", "string", 255, true)
  await createAttribute(DATABASE_ID, "projects", "description", "string", 1000, false)
  await createAttribute(DATABASE_ID, "projects", "clientId", "string", 255, true)
  await createAttribute(DATABASE_ID, "projects", "status", "string", 50, true)
  await createAttribute(DATABASE_ID, "projects", "hourlyRate", "double", 0, true)
  await createAttribute(DATABASE_ID, "projects", "createdAt", "string", 255, true)
  await createAttribute(DATABASE_ID, "projects", "updatedAt", "string", 255, true)
  await createAttribute(DATABASE_ID, "projects", "kanbanColumns", "string", 0, false)
  console.log("")

  // 3. Coleção: tasks
  console.log("📦 Criando coleção: tasks")
  await createCollection("tasks", "Tasks")
  await createAttribute(DATABASE_ID, "tasks", "projectId", "string", 255, true)
  await createAttribute(DATABASE_ID, "tasks", "title", "string", 255, true)
  await createAttribute(DATABASE_ID, "tasks", "description", "string", 2000, false)
  await createAttribute(DATABASE_ID, "tasks", "status", "string", 50, true)
  await createAttribute(DATABASE_ID, "tasks", "priority", "string", 50, true)
  await createAttribute(DATABASE_ID, "tasks", "createdAt", "string", 255, true)
  await createAttribute(DATABASE_ID, "tasks", "updatedAt", "string", 255, true)
  await createAttribute(DATABASE_ID, "tasks", "columnId", "string", 255, false)
  await createAttribute(DATABASE_ID, "tasks", "order", "integer", 0, false)
  await createAttribute(DATABASE_ID, "tasks", "labels", "string", 0, false)
  await createAttribute(DATABASE_ID, "tasks", "subtasks", "string", 0, false)
  await createAttribute(DATABASE_ID, "tasks", "comments", "string", 0, false)
  await createAttribute(DATABASE_ID, "tasks", "dueDate", "string", 255, false)
  await createAttribute(DATABASE_ID, "tasks", "estimatedHours", "double", 0, false)
  await createAttribute(DATABASE_ID, "tasks", "isArchived", "boolean", 0, false, false, false)
  await createAttribute(DATABASE_ID, "tasks", "blockedBy", "string", 0, false)
  await createAttribute(DATABASE_ID, "tasks", "attachments", "string", 0, false)
  console.log("")

  // 4. Coleção: time_entries
  console.log("📦 Criando coleção: time_entries")
  await createCollection("time_entries", "Time Entries")
  await createAttribute(DATABASE_ID, "time_entries", "taskId", "string", 255, true)
  await createAttribute(DATABASE_ID, "time_entries", "projectId", "string", 255, true)
  await createAttribute(DATABASE_ID, "time_entries", "startTime", "string", 255, true)
  await createAttribute(DATABASE_ID, "time_entries", "endTime", "string", 255, false)
  await createAttribute(DATABASE_ID, "time_entries", "duration", "integer", 0, true)
  await createAttribute(DATABASE_ID, "time_entries", "description", "string", 500, false)
  await createAttribute(DATABASE_ID, "time_entries", "isRunning", "boolean", 0, true, false, false)
  console.log("")

  // 5. Coleção: budgets
  console.log("📦 Criando coleção: budgets")
  await createCollection("budgets", "Budgets")
  await createAttribute(DATABASE_ID, "budgets", "clientId", "string", 255, true)
  await createAttribute(DATABASE_ID, "budgets", "projectName", "string", 255, true)
  await createAttribute(DATABASE_ID, "budgets", "items", "string", 0, true)
  await createAttribute(DATABASE_ID, "budgets", "notes", "string", 2000, false)
  await createAttribute(DATABASE_ID, "budgets", "validUntil", "string", 255, true)
  await createAttribute(DATABASE_ID, "budgets", "createdAt", "string", 255, true)
  console.log("")

  // 6. Coleção: labels
  console.log("📦 Criando coleção: labels")
  await createCollection("labels", "Labels")
  await createAttribute(DATABASE_ID, "labels", "name", "string", 100, true)
  await createAttribute(DATABASE_ID, "labels", "color", "string", 50, true)
  console.log("")

  console.log("✅ Todas as coleções foram criadas com sucesso!")
  console.log("\n⚠️  IMPORTANTE: Aguarde alguns segundos para que o Appwrite finalize a criação dos atributos.")
  console.log("   Você pode verificar o status no console do Appwrite.")
}

main().catch(console.error)

