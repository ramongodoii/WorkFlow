/**
 * Sistema de Logging Estruturado
 * 
 * Este módulo fornece um sistema de logging simples e estruturado
 * que pode ser facilmente expandido para usar bibliotecas como Winston ou Pino.
 * 
 * Por enquanto, usa console.log com formatação estruturada.
 * Em produção, pode ser integrado com serviços de logging como:
 * - Sentry (error tracking)
 * - LogRocket (session replay + logging)
 * - Datadog (APM + logging)
 * - CloudWatch (AWS)
 */

/**
 * Níveis de log disponíveis
 */
export enum LogLevel {
  DEBUG = "debug",
  INFO = "info",
  WARN = "warn",
  ERROR = "error",
}

/**
 * Contexto adicional para logs (userId, requestId, etc.)
 */
export interface LogContext {
  userId?: string
  requestId?: string
  component?: string
  action?: string
  [key: string]: unknown
}

/**
 * Configuração do logger
 */
interface LoggerConfig {
  level: LogLevel
  enableConsole: boolean
  enableFile?: boolean
  enableRemote?: boolean
  context?: LogContext
}

/**
 * Classe Logger
 */
class Logger {
  private config: LoggerConfig

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = {
      level: config.level || (process.env.NODE_ENV === "production" ? LogLevel.INFO : LogLevel.DEBUG),
      enableConsole: config.enableConsole ?? true,
      enableFile: config.enableFile ?? false,
      enableRemote: config.enableRemote ?? false,
      context: config.context || {},
    }
  }

  /**
   * Verifica se um nível de log deve ser registrado
   */
  private shouldLog(level: LogLevel): boolean {
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR]
    const currentLevelIndex = levels.indexOf(this.config.level)
    const messageLevelIndex = levels.indexOf(level)
    return messageLevelIndex >= currentLevelIndex
  }

  /**
   * Formata uma mensagem de log
   */
  private formatMessage(level: LogLevel, message: string, context?: LogContext): string {
    const timestamp = new Date().toISOString()
    const contextStr = JSON.stringify({ ...this.config.context, ...context })
    return `[${timestamp}] [${level.toUpperCase()}] ${message} ${contextStr}`
  }

  /**
   * Registra um log
   */
  private log(level: LogLevel, message: string, context?: LogContext, error?: Error): void {
    if (!this.shouldLog(level)) {
      return
    }

    const formattedMessage = this.formatMessage(level, message, context)

    if (this.config.enableConsole) {
      switch (level) {
        case LogLevel.DEBUG:
          console.debug(formattedMessage, error || "")
          break
        case LogLevel.INFO:
          console.info(formattedMessage, error || "")
          break
        case LogLevel.WARN:
          console.warn(formattedMessage, error || "")
          break
        case LogLevel.ERROR:
          console.error(formattedMessage, error || "")
          if (error) {
            console.error("Stack trace:", error.stack)
          }
          break
      }
    }

    // TODO: Implementar logging em arquivo quando necessário
    if (this.config.enableFile) {
      // logToFile(formattedMessage, error)
    }

    // TODO: Implementar logging remoto quando necessário
    if (this.config.enableRemote && level === LogLevel.ERROR) {
      // logToRemote(formattedMessage, error, context)
    }
  }

  /**
   * Define o contexto padrão do logger
   */
  setContext(context: LogContext): void {
    this.config.context = { ...this.config.context, ...context }
  }

  /**
   * Adiciona ao contexto existente
   */
  addContext(context: LogContext): void {
    this.config.context = { ...this.config.context, ...context }
  }

  /**
   * Limpa o contexto
   */
  clearContext(): void {
    this.config.context = {}
  }

  /**
   * Log de debug (apenas em desenvolvimento)
   */
  debug(message: string, context?: LogContext): void {
    this.log(LogLevel.DEBUG, message, context)
  }

  /**
   * Log de informação
   */
  info(message: string, context?: LogContext): void {
    this.log(LogLevel.INFO, message, context)
  }

  /**
   * Log de aviso
   */
  warn(message: string, context?: LogContext): void {
    this.log(LogLevel.WARN, message, context)
  }

  /**
   * Log de erro
   */
  error(message: string, error?: Error, context?: LogContext): void {
    this.log(LogLevel.ERROR, message, context, error)
  }

  /**
   * Cria um logger filho com contexto adicional
   */
  child(context: LogContext): Logger {
    return new Logger({
      ...this.config,
      context: { ...this.config.context, ...context },
    })
  }
}

// Instância padrão do logger
const defaultLogger = new Logger({
  level: process.env.NODE_ENV === "production" ? LogLevel.INFO : LogLevel.DEBUG,
  enableConsole: true,
})

// Exporta a instância padrão e a classe
export const logger = defaultLogger
export { Logger }

/**
 * Funções de conveniência para uso direto
 */
export function logDebug(message: string, context?: LogContext): void {
  logger.debug(message, context)
}

export function logInfo(message: string, context?: LogContext): void {
  logger.info(message, context)
}

export function logWarn(message: string, context?: LogContext): void {
  logger.warn(message, context)
}

export function logError(message: string, error?: Error, context?: LogContext): void {
  logger.error(message, error, context)
}

