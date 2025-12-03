/**
 * Health Check Endpoint
 * 
 * Este endpoint verifica a saúde da aplicação e suas dependências.
 * Útil para monitoramento e verificação de disponibilidade.
 * 
 * GET /api/health
 */

import { NextResponse } from "next/server"

interface HealthStatus {
  status: "healthy" | "degraded" | "unhealthy"
  timestamp: string
  uptime: number
  checks: {
    appwrite: {
      status: "healthy" | "unhealthy"
      message?: string
    }
    database: {
      status: "healthy" | "unhealthy"
      message?: string
    }
  }
}

const startTime = Date.now()

/**
 * Verifica conexão com o Appwrite
 */
async function checkAppwrite(): Promise<{ status: "healthy" | "unhealthy"; message?: string }> {
  try {
    const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT
    const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID

    if (!endpoint || !projectId) {
      return {
        status: "unhealthy",
        message: "Variáveis de ambiente do Appwrite não configuradas",
      }
    }

    // Verificar se as variáveis estão configuradas corretamente
    // Não fazemos requisição real para evitar sobrecarga
    // A verificação real é feita no checkDatabase()
    if (endpoint.includes("appwrite.io") && projectId.length > 0) {
      return { status: "healthy" }
    } else {
      return {
        status: "unhealthy",
        message: "Configuração do Appwrite inválida",
      }
    }
  } catch (error) {
    return {
      status: "unhealthy",
      message: error instanceof Error ? error.message : "Erro desconhecido ao verificar Appwrite",
    }
  }
}

/**
 * Verifica acesso ao database
 */
async function checkDatabase(): Promise<{ status: "healthy" | "unhealthy"; message?: string }> {
  try {
    // Importar apenas no servidor para evitar problemas de bundle
    const { databases, DATABASE_ID } = await import("@/lib/appwrite-config")

    // Tentar listar coleções (operação leve)
    await databases.listCollections(DATABASE_ID, [], 1)

    return { status: "healthy" }
  } catch (error) {
    return {
      status: "unhealthy",
      message: error instanceof Error ? error.message : "Erro desconhecido ao acessar database",
    }
  }
}

/**
 * GET /api/health
 * 
 * Retorna o status de saúde da aplicação
 */
export async function GET() {
  try {
    // Executar checks em paralelo
    const [appwriteCheck, databaseCheck] = await Promise.all([
      checkAppwrite(),
      checkDatabase(),
    ])

    // Determinar status geral
    const allHealthy =
      appwriteCheck.status === "healthy" && databaseCheck.status === "healthy"

    const status: HealthStatus = {
      status: allHealthy ? "healthy" : "unhealthy",
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - startTime) / 1000), // segundos
      checks: {
        appwrite: appwriteCheck,
        database: databaseCheck,
      },
    }

    // Retornar status HTTP apropriado
    const httpStatus = status.status === "healthy" ? 200 : 503

    return NextResponse.json(status, { status: httpStatus })
  } catch (error) {
    // Erro crítico - sistema não está funcionando
    const errorStatus: HealthStatus = {
      status: "unhealthy",
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - startTime) / 1000),
      checks: {
        appwrite: {
          status: "unhealthy",
          message: "Erro ao executar health check",
        },
        database: {
          status: "unhealthy",
          message: error instanceof Error ? error.message : "Erro desconhecido",
        },
      },
    }

    return NextResponse.json(errorStatus, { status: 503 })
  }
}

