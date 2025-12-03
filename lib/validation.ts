/**
 * Schemas de Validação usando Zod
 * 
 * Este módulo define schemas de validação para todos os tipos de dados
 * que são inseridos no sistema, garantindo integridade e segurança.
 */

import { z } from "zod"

// ============================================================================
// Schemas Base e Helpers
// ============================================================================

/**
 * Validação de email
 */
const emailSchema = z.string().email("Email inválido").max(255, "Email muito longo")

/**
 * Validação de URL
 */
const urlSchema = z.string().url("URL inválida").max(2048, "URL muito longa")

/**
 * Validação de string com tamanho máximo
 */
const stringMax = (max: number) => z.string().max(max, `Máximo de ${max} caracteres`)

/**
 * Validação de string não vazia
 */
const nonEmptyString = z.string().min(1, "Campo obrigatório")

// ============================================================================
// Schemas de Cliente
// ============================================================================

export const clientSchema = z.object({
  name: nonEmptyString.max(255, "Nome muito longo"),
  email: emailSchema,
  phone: nonEmptyString.max(50, "Telefone muito longo"),
  company: z.string().max(255, "Nome da empresa muito longo").optional(),
})

export const clientUpdateSchema = clientSchema.extend({
  id: z.string().min(1, "ID obrigatório"),
})

// ============================================================================
// Schemas de Projeto
// ============================================================================

const projectStatusSchema = z.enum(["planejamento", "em_andamento", "pausado", "concluido"], {
  errorMap: () => ({ message: "Status inválido" }),
})

export const projectSchema = z.object({
  name: nonEmptyString.max(255, "Nome muito longo"),
  description: z.string().max(1000, "Descrição muito longa").optional(),
  clientId: z.string().min(1, "ID do cliente obrigatório"),
  status: projectStatusSchema,
  hourlyRate: z.number().min(0, "Taxa horária deve ser positiva"),
  kanbanColumns: z.array(z.any()).optional(), // Será validado separadamente se necessário
})

export const projectUpdateSchema = projectSchema.extend({
  id: z.string().min(1, "ID obrigatório"),
})

// ============================================================================
// Schemas de Tarefa
// ============================================================================

const taskStatusSchema = z.enum(["pendente", "em_progresso", "concluida"], {
  errorMap: () => ({ message: "Status inválido" }),
})

const taskPrioritySchema = z.enum(["baixa", "media", "alta"], {
  errorMap: () => ({ message: "Prioridade inválida" }),
})

const subtaskSchema = z.object({
  id: z.string(),
  title: nonEmptyString.max(500, "Título muito longo"),
  completed: z.boolean(),
})

const taskCommentSchema = z.object({
  id: z.string(),
  taskId: z.string(),
  content: nonEmptyString.max(2000, "Comentário muito longo"),
  createdAt: z.string(),
})

const taskAttachmentSchema = z.object({
  id: z.string(),
  name: nonEmptyString.max(255, "Nome do anexo muito longo"),
  url: urlSchema,
  type: z.enum(["link", "file"]),
  createdAt: z.string(),
})

export const taskSchema = z.object({
  projectId: z.string().min(1, "ID do projeto obrigatório"),
  title: nonEmptyString.max(255, "Título muito longo"),
  description: z.string().max(2000, "Descrição muito longa").optional(),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  columnId: z.string().optional(),
  order: z.number().int().min(0).optional(),
  labels: z.array(z.any()).optional(),
  subtasks: z.array(subtaskSchema).optional(),
  comments: z.array(taskCommentSchema).optional(),
  dueDate: z.string().optional(),
  estimatedHours: z.number().min(0).optional(),
  isArchived: z.boolean().optional(),
  blockedBy: z.array(z.string()).optional(),
  attachments: z.array(taskAttachmentSchema).optional(),
})

export const taskUpdateSchema = taskSchema.extend({
  id: z.string().min(1, "ID obrigatório"),
})

// ============================================================================
// Schemas de Time Entry
// ============================================================================

export const timeEntrySchema = z.object({
  taskId: z.string().min(1, "ID da tarefa obrigatório"),
  projectId: z.string().min(1, "ID do projeto obrigatório"),
  startTime: z.string().min(1, "Data de início obrigatória"),
  endTime: z.string().nullable(),
  duration: z.number().int().min(0, "Duração deve ser positiva"),
  description: z.string().max(500, "Descrição muito longa").optional(),
  isRunning: z.boolean(),
})

export const timeEntryUpdateSchema = timeEntrySchema.extend({
  id: z.string().min(1, "ID obrigatório"),
})

// ============================================================================
// Schemas de Orçamento
// ============================================================================

const budgetItemSchema = z.object({
  id: z.string(),
  description: nonEmptyString.max(500, "Descrição muito longa"),
  hours: z.number().min(0, "Horas devem ser positivas"),
  rate: z.number().min(0, "Taxa deve ser positiva"),
})

export const budgetSchema = z.object({
  clientId: z.string().min(1, "ID do cliente obrigatório"),
  projectName: nonEmptyString.max(255, "Nome do projeto muito longo"),
  items: z.array(budgetItemSchema).min(1, "Pelo menos um item é obrigatório"),
  notes: z.string().max(2000, "Notas muito longas").optional(),
  validUntil: z.string().min(1, "Data de validade obrigatória"),
})

export const budgetUpdateSchema = budgetSchema.extend({
  id: z.string().min(1, "ID obrigatório"),
})

// ============================================================================
// Schemas de Label
// ============================================================================

const colorSchema = z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Cor deve ser um código hexadecimal válido (ex: #FF0000)")

export const labelSchema = z.object({
  name: nonEmptyString.max(100, "Nome muito longo"),
  color: colorSchema,
})

export const labelUpdateSchema = labelSchema.extend({
  id: z.string().min(1, "ID obrigatório"),
})

// ============================================================================
// Funções de Validação
// ============================================================================

/**
 * Valida dados usando um schema Zod
 * Retorna os dados validados ou lança um erro
 */
export function validate<T>(schema: z.ZodSchema<T>, data: unknown): T {
  return schema.parse(data)
}

/**
 * Valida dados usando um schema Zod de forma segura
 * Retorna um objeto com success e data/error
 */
export function safeValidate<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean
  data?: T
  error?: z.ZodError
} {
  const result = schema.safeParse(data)
  if (result.success) {
    return { success: true, data: result.data }
  }
  return { success: false, error: result.error }
}

/**
 * Formata erros de validação para exibição ao usuário
 */
export function formatValidationError(error: z.ZodError): string {
  return error.errors
    .map((err) => {
      const path = err.path.join(".")
      return path ? `${path}: ${err.message}` : err.message
    })
    .join("\n")
}

