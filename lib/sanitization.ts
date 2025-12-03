/**
 * Funções de Sanitização
 * 
 * Este módulo fornece funções para sanitizar dados de entrada,
 * prevenindo XSS (Cross-Site Scripting) e outros ataques.
 */

// Verificar se estamos no navegador (DOMPurify requer DOM)
const isBrowser = typeof window !== "undefined"

// Importar DOMPurify apenas no navegador
let DOMPurify: typeof import("dompurify").default | null = null

if (isBrowser) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    DOMPurify = require("dompurify").default as typeof import("dompurify").default
  } catch {
    // Se falhar, DOMPurify será null e usaremos fallback
  }
}

// ============================================================================
// Sanitização de HTML
// ============================================================================

/**
 * Configuração padrão do DOMPurify para sanitização segura
 */
const DOMPURIFY_CONFIG = {
  ALLOWED_TAGS: [
    "p",
    "br",
    "strong",
    "em",
    "u",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "ul",
    "ol",
    "li",
    "a",
    "code",
    "pre",
    "blockquote",
  ],
  ALLOWED_ATTR: ["href", "title"],
  ALLOW_DATA_ATTR: false,
}

/**
 * Sanitiza HTML removendo scripts e conteúdo malicioso
 * 
 * @param html - String HTML a ser sanitizada
 * @returns HTML sanitizado e seguro
 */
export function sanitizeHTML(html: string): string {
  if (!html || typeof html !== "string") {
    return ""
  }

  if (!isBrowser) {
    // No servidor, remover todas as tags HTML como fallback seguro
    return html.replace(/<[^>]*>/g, "")
  }

  if (!DOMPurify) {
    // Fallback: remover todas as tags HTML se DOMPurify não estiver disponível
    return html.replace(/<[^>]*>/g, "")
  }

  try {
    return DOMPurify.sanitize(html, DOMPURIFY_CONFIG)
  } catch (error) {
    console.error("Erro ao sanitizar HTML:", error)
    // Em caso de erro, remover todas as tags HTML
    return html.replace(/<[^>]*>/g, "")
  }
}

/**
 * Sanitiza HTML permitindo apenas texto puro (remove todas as tags)
 */
export function sanitizeToPlainText(html: string): string {
  if (!html || typeof html !== "string") {
    return ""
  }

  if (!isBrowser) {
    return html.replace(/<[^>]*>/g, "")
  }

  if (!DOMPurify) {
    // Fallback: remover todas as tags HTML se DOMPurify não estiver disponível
    return html.replace(/<[^>]*>/g, "")
  }

  try {
    // Configuração que remove todas as tags
    return DOMPurify.sanitize(html, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
  } catch (error) {
    console.error("Erro ao sanitizar texto:", error)
    return html.replace(/<[^>]*>/g, "")
  }
}

// ============================================================================
// Sanitização de Strings
// ============================================================================

/**
 * Remove caracteres de controle e normaliza espaços em branco
 */
export function sanitizeString(input: string): string {
  if (!input || typeof input !== "string") {
    return ""
  }

  return input
    .replace(/[\x00-\x1F\x7F]/g, "") // Remove caracteres de controle
    .replace(/\s+/g, " ") // Normaliza espaços em branco
    .trim()
}

/**
 * Sanitiza uma string removendo caracteres especiais perigosos
 */
export function sanitizeInput(input: string): string {
  if (!input || typeof input !== "string") {
    return ""
  }

  return sanitizeString(input)
    .replace(/[<>]/g, "") // Remove < e > que podem ser usados em XSS
    .trim()
}

// ============================================================================
// Sanitização de URLs
// ============================================================================

/**
 * Valida e sanitiza uma URL
 * 
 * @param url - URL a ser validada
 * @returns URL sanitizada ou string vazia se inválida
 */
export function sanitizeURL(url: string): string {
  if (!url || typeof url !== "string") {
    return ""
  }

  try {
    const parsed = new URL(url)
    
    // Permitir apenas protocolos seguros
    const allowedProtocols = ["http:", "https:", "mailto:"]
    if (!allowedProtocols.includes(parsed.protocol)) {
      return ""
    }

    return parsed.toString()
  } catch {
    // Se não for uma URL válida, retornar string vazia
    return ""
  }
}

/**
 * Valida se uma string é uma URL válida e segura
 */
export function isValidURL(url: string): boolean {
  return sanitizeURL(url) !== ""
}

// ============================================================================
// Sanitização de Email
// ============================================================================

/**
 * Valida e sanitiza um endereço de email
 */
export function sanitizeEmail(email: string): string {
  if (!email || typeof email !== "string") {
    return ""
  }

  const sanitized = email.trim().toLowerCase()
  
  // Validação básica de formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(sanitized)) {
    return ""
  }

  return sanitized
}

/**
 * Valida se uma string é um email válido
 */
export function isValidEmail(email: string): boolean {
  return sanitizeEmail(email) !== ""
}

// ============================================================================
// Sanitização de Objetos
// ============================================================================

/**
 * Sanitiza recursivamente strings em um objeto
 * 
 * @param obj - Objeto a ser sanitizado
 * @param options - Opções de sanitização
 */
export function sanitizeObject<T extends Record<string, any>>(
  obj: T,
  options: {
    sanitizeHTML?: boolean
    sanitizeURLs?: boolean
    sanitizeEmails?: boolean
  } = {}
): T {
  const {
    sanitizeHTML: shouldSanitizeHTML = false,
    sanitizeURLs: shouldSanitizeURLs = false,
    sanitizeEmails: shouldSanitizeEmails = false,
  } = options

  if (!obj || typeof obj !== "object") {
    return obj
  }

  if (Array.isArray(obj)) {
    return (obj.map((item) => sanitizeObject(item, options)) as unknown) as T
  }

  const sanitized: any = { ...obj }

  for (const [key, value] of Object.entries(sanitized)) {
    if (typeof value === "string") {
      if (shouldSanitizeHTML && (key.includes("html") || key.includes("content") || key.includes("description"))) {
        sanitized[key] = sanitizeHTML(value)
      } else if (shouldSanitizeURLs && (key.includes("url") || key.includes("link"))) {
        sanitized[key] = sanitizeURL(value)
      } else if (shouldSanitizeEmails && key.includes("email")) {
        sanitized[key] = sanitizeEmail(value)
      } else {
        sanitized[key] = sanitizeInput(value)
      }
    } else if (typeof value === "object" && value !== null) {
      sanitized[key] = sanitizeObject(value, options)
    }
  }

  return sanitized as T
}

