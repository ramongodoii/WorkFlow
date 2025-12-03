/**
 * Script para atualizar permissões de coleções existentes no Appwrite
 * Remove permissões inseguras (read("any"), write("any")) e configura acesso apenas via API Key
 * 
 * Execute com: npx tsx scripts/update-permissions.ts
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

// Lista de coleções que precisam ter permissões atualizadas
const COLLECTIONS = [
  "clients",
  "projects",
  "tasks",
  "time_entries",
  "budgets",
  "labels",
]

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

// Função para atualizar permissões de uma coleção
async function updateCollectionPermissions(collectionId: string) {
  try {
    // Primeiro, obter informações da coleção
    const collection = await appwriteRequest(
      "GET",
      `/databases/${databaseId}/collections/${collectionId}`
    )

    // Atualizar permissões - remover todas as permissões públicas
    await appwriteRequest(
      "PUT",
      `/databases/${databaseId}/collections/${collectionId}`,
      {
        name: collection.name,
        permissions: [], // Sem permissões públicas - acesso apenas via API Key
        enabled: collection.enabled,
        documentSecurity: collection.documentSecurity,
      }
    )
    
    console.log(`✓ Permissões da coleção ${collectionId} atualizadas (sem permissões públicas)`)
    return true
  } catch (error: any) {
    if (error.message?.includes("404") || error.message?.includes("not found")) {
      console.log(`  ⚠️  Coleção ${collectionId} não encontrada, pulando...`)
      return false
    } else {
      console.error(`  ❌ Erro ao atualizar permissões da coleção ${collectionId}:`, error.message)
      return false
    }
  }
}

// Função principal
async function main() {
  console.log("🔒 Iniciando atualização de permissões das coleções no Appwrite...\n")
  console.log("⚠️  IMPORTANTE: Este script remove permissões públicas (read(\"any\"), write(\"any\"))")
  console.log("   e configura acesso apenas via API Key do servidor.\n")

  let successCount = 0
  let errorCount = 0

  for (const collectionId of COLLECTIONS) {
    const success = await updateCollectionPermissions(collectionId)
    if (success) {
      successCount++
    } else {
      errorCount++
    }
    // Pequeno delay entre requisições
    await new Promise(resolve => setTimeout(resolve, 500))
  }

  console.log("\n" + "=".repeat(60))
  console.log(`✅ Processo concluído:`)
  console.log(`   - ${successCount} coleção(ões) atualizada(s) com sucesso`)
  if (errorCount > 0) {
    console.log(`   - ${errorCount} coleção(ões) com erro(s)`)
  }
  console.log("\n📋 PRÓXIMOS PASSOS:")
  console.log("   1. Verifique no console do Appwrite que as permissões foram atualizadas")
  console.log("   2. Teste o acesso aos dados via API Key do servidor")
  console.log("   3. Certifique-se de que todas as operações funcionam corretamente")
  console.log("\n🔐 SEGURANÇA:")
  console.log("   - As coleções agora só podem ser acessadas via API Key do servidor")
  console.log("   - Não há mais permissões públicas que permitam acesso não autorizado")
  console.log("   - Isso garante segurança em produção mesmo sem autenticação de usuários")
}

main().catch((error) => {
  console.error("❌ Erro fatal:", error)
  process.exit(1)
})

