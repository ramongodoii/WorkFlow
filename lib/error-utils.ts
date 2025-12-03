/**
 * Utilitários Centralizados para Tratamento de Erros
 * 
 * Este módulo fornece funções utilitárias para tratamento de erros,
 * incluindo exibição de notificações toast e mapeamento de erros
 * para mensagens amigáveis ao usuário.
 */

import { toast } from "sonner"
import { getErrorMessage, classifyError, ErrorType, type AppError } from "./error-handler"
import { logger } from "./logger"
import type { LogContext } from "./logger"

/**
 * Opções para exibição de notificação de erro
 */
export interface ErrorNotificationOptions {
  /**
   * Mensagem customizada (sobrescreve a mensagem padrão do erro)
   */
  message?: string
  /**
   * Duração da notificação em milissegundos
   */
  duration?: number
  /**
   * Ação sugerida para o usuário
   */
  action?: {
    label: string
    onClick: () => void
  }
  /**
   * Se deve logar o erro
   */
  logError?: boolean
  /**
   * Contexto adicional para logging
   */
  context?: LogContext
}

/**
 * Exibe uma notificação de erro usando toast
 */
export function showErrorNotification(
  error: unknown,
  options: ErrorNotificationOptions = {}
): void {
  const {
    message,
    duration = 5000,
    action,
    logError = true,
    context,
  } = options

  // Classifica o erro
  const appError = classifyError(error, context)

  // Obtém mensagem amigável
  const errorMessage = message || getErrorMessage(error)

  // Loga o erro se solicitado
  if (logError) {
    logger.error(errorMessage, appError.originalError, {
      ...context,
      component: context?.component || "error-utils",
      action: context?.action || "showErrorNotification",
    })
  }

  // Exibe toast de erro
  toast.error(errorMessage, {
    duration,
    description: getErrorDescription(appError),
    action: action
      ? {
          label: action.label,
          onClick: action.onClick,
        }
      : undefined,
  })
}

/**
 * Exibe uma notificação de sucesso
 */
export function showSuccessNotification(
  message: string,
  options: {
    duration?: number
    description?: string
  } = {}
): void {
  const { duration = 3000, description } = options

  toast.success(message, {
    duration,
    description,
  })
}

/**
 * Exibe uma notificação de aviso
 */
export function showWarningNotification(
  message: string,
  options: {
    duration?: number
    description?: string
  } = {}
): void {
  const { duration = 4000, description } = options

  toast.warning(message, {
    duration,
    description,
  })
}

/**
 * Exibe uma notificação de informação
 */
export function showInfoNotification(
  message: string,
  options: {
    duration?: number
    description?: string
  } = {}
): void {
  const { duration = 3000, description } = options

  toast.info(message, {
    duration,
    description,
  })
}

/**
 * Obtém uma descrição adicional baseada no tipo de erro
 */
function getErrorDescription(error: AppError): string | undefined {
  switch (error.type) {
    case ErrorType.NETWORK:
      return "Verifique sua conexão com a internet e tente novamente."
    case ErrorType.AUTHENTICATION:
      return "Você será redirecionado para a página de login."
    case ErrorType.AUTHORIZATION:
      return "Entre em contato com o administrador se precisar de acesso."
    case ErrorType.VALIDATION:
      return "Verifique os dados informados e tente novamente."
    case ErrorType.NOT_FOUND:
      return "O recurso pode ter sido removido ou não existe mais."
    case ErrorType.SERVER:
      return "Nosso servidor está com problemas. Tente novamente em alguns instantes."
    default:
      return undefined
  }
}

/**
 * Obtém ação sugerida baseada no tipo de erro
 */
export function getSuggestedAction(error: AppError): {
  label: string
  onClick: () => void
} | null {
  switch (error.type) {
    case ErrorType.NETWORK:
      return {
        label: "Tentar novamente",
        onClick: () => {
          window.location.reload()
        },
      }
    case ErrorType.AUTHENTICATION:
      return {
        label: "Fazer login",
        onClick: () => {
          // TODO: Redirecionar para página de login quando implementada
          window.location.href = "/"
        },
      }
    default:
      return null
  }
}

/**
 * Trata um erro e exibe notificação automaticamente
 * Útil para usar em catch blocks
 */
export function handleError(
  error: unknown,
  options: ErrorNotificationOptions & {
    /**
     * Se deve mostrar notificação (padrão: true)
     */
    showNotification?: boolean
  } = {}
): AppError {
  const { showNotification = true, ...notificationOptions } = options

  const appError = classifyError(error, notificationOptions.context)

  if (showNotification) {
    const suggestedAction = getSuggestedAction(appError)
    showErrorNotification(error, {
      ...notificationOptions,
      action: notificationOptions.action || suggestedAction || undefined,
    })
  }

  return appError
}

/**
 * Wrapper para funções assíncronas que trata erros automaticamente
 */
export async function withErrorHandling<T>(
  fn: () => Promise<T>,
  options: ErrorNotificationOptions & {
    /**
     * Mensagem de sucesso a ser exibida
     */
    successMessage?: string
    /**
     * Se deve mostrar notificação de sucesso
     */
    showSuccess?: boolean
  } = {}
): Promise<T | null> {
  try {
    const result = await fn()

    if (options.showSuccess && options.successMessage) {
      showSuccessNotification(options.successMessage)
    }

    return result
  } catch (error) {
    handleError(error, options)
    return null
  }
}

/**
 * Mapeia códigos de erro do Appwrite para mensagens amigáveis
 */
export function mapAppwriteError(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    const appwriteError = error as { code?: number; message?: string; type?: string }

    // Mapear códigos específicos do Appwrite
    switch (appwriteError.code) {
      case 400:
        return "Dados inválidos. Verifique as informações e tente novamente."
      case 401:
        return "Sua sessão expirou. Por favor, faça login novamente."
      case 403:
        return "Você não tem permissão para realizar esta ação."
      case 404:
        return "O recurso solicitado não foi encontrado."
      case 409:
        return "Já existe um recurso com essas informações."
      case 429:
        return "Muitas requisições. Aguarde um momento e tente novamente."
      case 500:
      case 502:
      case 503:
        return "Erro no servidor. Tente novamente em alguns instantes."
      default:
        if (appwriteError.message) {
          return appwriteError.message
        }
    }
  }

  return getErrorMessage(error)
}

