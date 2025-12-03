import { NextResponse } from "next/server"

/**
 * API Route para fornecer configurações do Appwrite ao cliente
 * Isso resolve problemas com Turbopack que pode não carregar NEXT_PUBLIC_* corretamente
 */
export async function GET() {
  // No servidor, sempre temos acesso às variáveis de ambiente
  const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || process.env.APPWRITE_ENDPOINT
  const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || process.env.APPWRITE_PROJECT_ID

  if (!endpoint || !projectId) {
    return NextResponse.json(
      { error: "Variáveis de ambiente não configuradas" },
      { status: 500 }
    )
  }

  return NextResponse.json({
    endpoint,
    projectId,
  })
}

