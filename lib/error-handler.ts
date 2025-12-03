/**
 * Sistema de Tratamento de Erros Centralizado
 * 
 * Este módulo fornece funções utilitárias para tratamento de erros,
 * incluindo detecção de erros de rede, retry automático e mapeamento
 * de erros do Appwrite para mensagens amigáveis ao usuário.
 */

import { logger, type LogContext } from "./logger"

/**
 * Tipos de erro conhecidos
 */
export enum ErrorType {
  NETWORK = "network",
  AUTHENTICATION = "authentication",
  AUTHORIZATION = "authorization",
  VALIDATION = "validation",
  NOT_FOUND = "not_found",
  SERVER = "server",
  UNKNOWN = "unknown",
}

/**
 * Erro customizado com tipo e contexto
 */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly type: ErrorType,
    public readonly code?: string | number,
    public readonly originalError?: Error,
    public readonly context?: LogContext
  ) {
    super(message)
    this.name = "AppError"
    // Mantém o stack trace original se disponível
    if (originalError?.stack) {
      this.stack = originalError.stack
    }
  }
}

/**
 * Verifica se o navegador está online
 */
export function isOnline(): boolean {
  if (typeof window === "undefined") {
    return true // Assumir online no servidor
  }
  return navigator.onLine
}

/**
 * Verifica se um erro é um erro de rede
 */
export function isNetworkError(error: unknown): boolean {
  if (!isOnline()) {
    return true
  }

  if (error instanceof Error) {
    const message = error.message.toLowerCase()
    return (
      message.includes("network") ||
      message.includes("fetch") ||
      message.includes("connection") ||
      message.includes("timeout") ||
      message.includes("failed to fetch")
    )
  }

  // Verificar erros do Appwrite
  if (typeof error === "object" && error !== null) {
    const appwriteError = error as { code?: number; type?: string }
    // Códigos de erro do Appwrite relacionados a rede
    return appwriteError.code === 0 || appwriteError.code === 408
  }

  return false
}

/**
 * Verifica se um erro é um erro de autenticação
 */
export function isAuthenticationError(error: unknown): boolean {
  if (typeof error === "object" && error !== null) {
    const appwriteError = error as { code?: number; type?: string }
    // Códigos de erro do Appwrite relacionados a autenticação
    return appwriteError.code === 401 || appwriteError.type === "authentication"
  }
  return false
}

/**
 * Verifica se um erro é um erro de autorização
 */
export function isAuthorizationError(error: unknown): boolean {
  if (typeof error === "object" && error !== null) {
    const appwriteError = error as { code?: number; type?: string }
    // Códigos de erro do Appwrite relacionados a autorização
    return appwriteError.code === 403 || appwriteError.type === "authorization"
  }
  return false
}

/**
 * Verifica se um erro é um erro de validação
 */
export function isValidationError(error: unknown): boolean {
  if (typeof error === "object" && error !== null) {
    const appwriteError = error as { code?: number; type?: string }
    return appwriteError.code === 400 || appwriteError.type === "validation"
  }
  return false
}

/**
 * Verifica se um erro é um erro de não encontrado
 */
export function isNotFoundError(error: unknown): boolean {
  if (typeof error === "object" && error !== null) {
    const appwriteError = error as { code?: number; type?: string }
    return appwriteError.code === 404 || appwriteError.type === "document_not_found"
  }
  return false
}

/**
 * Mapeia erros do Appwrite para mensagens amigáveis
 */
export function getErrorMessage(error: unknown): string {
  // Erro de rede
  if (isNetworkError(error)) {
    if (!isOnline()) {
      return "Você está offline. Verifique sua conexão com a internet."
    }
    return "Erro de conexão. Verifique sua internet e tente novamente."
  }

  // Erro de autenticação
  if (isAuthenticationError(error)) {
    return "Sua sessão expirou. Por favor, faça login novamente."
  }

  // Erro de autorização
  if (isAuthorizationError(error)) {
    return "Você não tem permissão para realizar esta ação."
  }

  // Erro de validação
  if (isValidationError(error)) {
    if (typeof error === "object" && error !== null) {
      const appwriteError = error as { message?: string }
      if (appwriteError.message) {
        return `Dados inválidos: ${appwriteError.message}`
      }
    }
    return "Os dados fornecidos são inválidos. Verifique e tente novamente."
  }

  // Erro de não encontrado
  if (isNotFoundError(error)) {
    return "O recurso solicitado não foi encontrado."
  }

  // Erro genérico do Appwrite
  if (typeof error === "object" && error !== null) {
    const appwriteError = error as { message?: string; code?: number }
    if (appwriteError.message) {
      return appwriteError.message
    }
  }

  // Erro padrão do JavaScript
  if (error instanceof Error) {
    return error.message
  }

  // Erro desconhecido
  return "Ocorreu um erro inesperado. Tente novamente mais tarde."
}

/**
 * Classifica um erro e retorna um AppError
 */
export function classifyError(error: unknown, context?: LogContext): AppError {
  let type = ErrorType.UNKNOWN
  let code: string | number | undefined
  let message = "Ocorreu um erro inesperado"

  if (isNetworkError(error)) {
    type = ErrorType.NETWORK
    message = getErrorMessage(error)
  } else if (isAuthenticationError(error)) {
    type = ErrorType.AUTHENTICATION
    message = getErrorMessage(error)
    if (typeof error === "object" && error !== null) {
      code = (error as { code?: number }).code
    }
  } else if (isAuthorizationError(error)) {
    type = ErrorType.AUTHORIZATION
    message = getErrorMessage(error)
    if (typeof error === "object" && error !== null) {
      code = (error as { code?: number }).code
    }
  } else if (isValidationError(error)) {
    type = ErrorType.VALIDATION
    message = getErrorMessage(error)
    if (typeof error === "object" && error !== null) {
      code = (error as { code?: number }).code
    }
  } else if (isNotFoundError(error)) {
    type = ErrorType.NOT_FOUND
    message = getErrorMessage(error)
    if (typeof error === "object" && error !== null) {
      code = (error as { code?: number }).code
    }
  } else {
    message = getErrorMessage(error)
    if (error instanceof Error) {
      return new AppError(message, type, code, error, context)
    }
  }

  const originalError = error instanceof Error ? error : new Error(String(error))
  return new AppError(message, type, code, originalError, context)
}

/**
 * Retry com backoff exponencial
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number
    initialDelay?: number
    maxDelay?: number
    backoffMultiplier?: number
    retryable?: (error: unknown) => boolean
  } = {}
): Promise<T> {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    backoffMultiplier = 2,
    retryable = isNetworkError,
  } = options

  let lastError: unknown
  let delay = initialDelay

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error

      // Se não for um erro retryable, não tenta novamente
      if (!retryable(error)) {
        throw error
      }

      // Se foi a última tentativa, lança o erro
      if (attempt === maxRetries) {
        logger.warn(`Retry falhou após ${maxRetries} tentativas`, {
          error: error instanceof Error ? error.message : String(error),
          attempts: attempt + 1,
        })
        throw error
      }

      // Aguarda antes da próxima tentativa
      logger.debug(`Tentativa ${attempt + 1} falhou, tentando novamente em ${delay}ms`, {
        error: error instanceof Error ? error.message : String(error),
      })

      await new Promise((resolve) => setTimeout(resolve, delay))

      // Aumenta o delay para a próxima tentativa (backoff exponencial)
      delay = Math.min(delay * backoffMultiplier, maxDelay)
    }
  }

  throw lastError
}

/**
 * Cache de requisições falhadas (para retry posterior)
 */
const failedRequestsCache = new Map<string, { error: unknown; timestamp: number }>()
const FAILED_REQUEST_TTL = 5 * 60 * 1000 // 5 minutos

/**
 * Limpa requisições falhadas antigas do cache
 */
function cleanFailedRequestsCache(): void {
  const now = Date.now()
  for (const [key, value] of failedRequestsCache.entries()) {
    if (now - value.timestamp > FAILED_REQUEST_TTL) {
      failedRequestsCache.delete(key)
    }
  }
}

/**
 * Armazena uma requisição falhada no cache
 */
export function cacheFailedRequest(key: string, error: unknown): void {
  cleanFailedRequestsCache()
  failedRequestsCache.set(key, { error, timestamp: Date.now() })
}

/**
 * Retorna requisições falhadas do cache
 */
export function getFailedRequests(): Array<{ key: string; error: unknown; timestamp: number }> {
  cleanFailedRequestsCache()
  return Array.from(failedRequestsCache.entries()).map(([key, value]) => ({
    key,
    error: value.error,
    timestamp: value.timestamp,
  }))
}

/**
 * Limpa o cache de requisições falhadas
 */
export function clearFailedRequestsCache(): void {
  failedRequestsCache.clear()
}

