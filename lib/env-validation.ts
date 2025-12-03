/**
 * Validação de Variáveis de Ambiente
 * 
 * Este módulo valida todas as variáveis de ambiente necessárias
 * e fornece mensagens de erro claras caso alguma esteja faltando.
 */

/**
 * Lista de variáveis de ambiente obrigatórias para o frontend
 */
const FRONTEND_ENV_VARS = {
  NEXT_PUBLIC_APPWRITE_ENDPOINT: "Endpoint do Appwrite (ex: https://nyc.cloud.appwrite.io/v1)",
  NEXT_PUBLIC_APPWRITE_PROJECT_ID: "ID do Projeto no Appwrite",
} as const

/**
 * Lista de variáveis de ambiente obrigatórias para scripts server-side
 */
const SERVER_ENV_VARS = {
  APPWRITE_ENDPOINT: "Endpoint do Appwrite para scripts",
  APPWRITE_PROJECT_ID: "ID do Projeto para scripts",
  APPWRITE_API_KEY: "API Key do Appwrite (obtida em Settings > API Keys)",
} as const

/**
 * Tipo para variáveis de ambiente
 */
type EnvVar = keyof typeof FRONTEND_ENV_VARS | keyof typeof SERVER_ENV_VARS

/**
 * Erro customizado para variáveis de ambiente faltando
 */
export class MissingEnvVarError extends Error {
  constructor(public readonly varName: string, public readonly description: string) {
    super(`Variável de ambiente obrigatória não encontrada: ${varName}\n${description}`)
    this.name = "MissingEnvVarError"
  }
}

/**
 * Valida uma variável de ambiente
 */
function validateEnvVar(varName: EnvVar, description: string): string {
  const value = process.env[varName]
  
  if (!value || value.trim() === "") {
    throw new MissingEnvVarError(varName, description)
  }
  
  return value.trim()
}

/**
 * Valida todas as variáveis de ambiente do frontend
 * Deve ser chamado apenas no lado do cliente ou durante o build
 */
export function validateFrontendEnv(): void {
  if (typeof window === "undefined") {
    // No servidor, validar apenas variáveis NEXT_PUBLIC_*
    for (const [varName, description] of Object.entries(FRONTEND_ENV_VARS)) {
      validateEnvVar(varName as EnvVar, description)
    }
  }
}

/**
 * Valida todas as variáveis de ambiente necessárias para scripts server-side
 * Deve ser chamado apenas em scripts Node.js (não no frontend)
 */
export function validateServerEnv(): void {
  // Validar variáveis do frontend também (podem ser usadas em scripts)
  for (const [varName, description] of Object.entries(FRONTEND_ENV_VARS)) {
    validateEnvVar(varName as EnvVar, description)
  }
  
  // Validar variáveis específicas do servidor
  for (const [varName, description] of Object.entries(SERVER_ENV_VARS)) {
    validateEnvVar(varName as EnvVar, description)
  }
}

/**
 * Obtém uma variável de ambiente validada (frontend)
 * Lança erro se a variável não existir
 */
export function getFrontendEnvVar(varName: keyof typeof FRONTEND_ENV_VARS): string {
  const description = FRONTEND_ENV_VARS[varName]
  return validateEnvVar(varName, description)
}

/**
 * Obtém uma variável de ambiente validada (server)
 * Lança erro se a variável não existir
 */
export function getServerEnvVar(varName: keyof typeof SERVER_ENV_VARS): string {
  const description = SERVER_ENV_VARS[varName]
  return validateEnvVar(varName, description)
}

/**
 * Validação automática no carregamento do módulo (apenas no servidor)
 * Isso garante que variáveis críticas estejam presentes antes de usar
 */
if (typeof window === "undefined") {
  try {
    // Validar apenas variáveis do frontend no carregamento do módulo
    // Validação completa de servidor deve ser feita explicitamente em scripts
    validateFrontendEnv()
  } catch (error) {
    // Em desenvolvimento, mostrar erro mas não bloquear
    if (process.env.NODE_ENV === "development") {
      console.warn("⚠️  Aviso de variáveis de ambiente:", error instanceof Error ? error.message : String(error))
      console.warn("💡 Certifique-se de criar um arquivo .env.local com as variáveis necessárias")
    } else {
      // Em produção, falhar imediatamente
      throw error
    }
  }
}

