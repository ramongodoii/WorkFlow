/**
 * Script para testar a conexão com o Appwrite
 * Execute com: npx tsx scripts/test-appwrite-connection.ts
 */

import { config } from "dotenv"
import { resolve } from "path"

// Carrega variáveis de ambiente do .env.local
config({ path: resolve(process.cwd(), ".env.local") })

import { databases, DATABASE_ID, COLLECTIONS, appwriteClient } from "../lib/appwrite-config"

async function testConnection() {
  console.log("🔍 Testando conexão com Appwrite...\n")

  // Verifica variáveis de ambiente
  console.log("📋 Variáveis de Ambiente:")
  console.log(`   NEXT_PUBLIC_APPWRITE_ENDPOINT: ${process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || "NÃO DEFINIDA"}`)
  console.log(`   NEXT_PUBLIC_APPWRITE_PROJECT_ID: ${process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || "NÃO DEFINIDA"}`)
  console.log(`   DATABASE_ID: ${DATABASE_ID}\n`)

  try {
    // Testa se o database existe tentando acessar uma coleção
    console.log("🔍 Verificando se o database existe...")
    try {
      // Tenta listar documentos de uma coleção para verificar se o database existe
      await databases.listDocuments(DATABASE_ID, COLLECTIONS.clients, [])
      console.log(`✅ Database encontrado e acessível: ${DATABASE_ID}`)
    } catch (error: any) {
      if (error.code === 404) {
        console.log(`❌ Database NÃO encontrado: ${DATABASE_ID}`)
        console.log(`   Verifique se o database foi criado no console do Appwrite`)
      } else if (error.code === 401) {
        console.log(`❌ Erro de autenticação ao acessar o database`)
        console.log(`   ⚠️  Verifique as permissões do projeto e do database`)
      } else {
        console.log(`❌ Erro ao acessar database: ${error.message}`)
        console.log(`   Código: ${error.code || "N/A"}`)
      }
      // Continua para testar as coleções mesmo se o database não for encontrado
    }

    // Testa cada coleção tentando listar documentos
    console.log("\n🔍 Verificando coleções...")
    const collections = Object.values(COLLECTIONS)
    
    for (const collectionId of collections) {
      try {
        const documents = await databases.listDocuments(DATABASE_ID, collectionId, [])
        console.log(`✅ ${collectionId}: Coleção existe - ${documents.total} documentos`)
      } catch (error: any) {
        if (error.code === 404) {
          console.log(`❌ ${collectionId}: Coleção NÃO encontrada`)
          console.log(`   ⚠️  Você precisa criar esta coleção no console do Appwrite`)
        } else if (error.code === 401) {
          console.log(`❌ ${collectionId}: Erro de permissão`)
          console.log(`   ⚠️  Verifique as permissões da coleção`)
        } else {
          console.log(`❌ ${collectionId}: Erro - ${error.message}`)
        }
      }
    }

    // Testa uma operação de leitura simples
    console.log("\n🔍 Testando operação de leitura...")
    try {
      const clients = await databases.listDocuments(DATABASE_ID, COLLECTIONS.clients)
      console.log(`✅ Leitura bem-sucedida! Total de clientes: ${clients.total}`)
    } catch (error: any) {
      console.log(`❌ Erro na leitura: ${error.message}`)
      if (error.code === 401) {
        console.log("   ⚠️  Verifique as permissões da coleção 'clients'")
      }
    }

    console.log("\n✅ Teste de conexão concluído!")
  } catch (error: any) {
    console.log(`\n❌ Erro geral: ${error.message}`)
    console.log(`   Código: ${error.code || "N/A"}`)
    if (error.response) {
      console.log(`   Resposta: ${JSON.stringify(error.response, null, 2)}`)
    }
  }
}

// Executa o teste
testConnection().catch(console.error)

