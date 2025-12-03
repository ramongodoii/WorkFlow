import { databases, DATABASE_ID, COLLECTIONS, ID } from "./appwrite-config"
import type { Client, Project, Task, TimeEntry, Budget, Label } from "./types"
import {
  clientSchema,
  projectSchema,
  taskSchema,
  timeEntrySchema,
  budgetSchema,
  labelSchema,
  safeValidate,
  formatValidationError,
} from "./validation"
import {
  sanitizeObject,
  sanitizeHTML,
  sanitizeEmail,
  sanitizeInput,
} from "./sanitization"
import { logger } from "./logger"
import { classifyError, retryWithBackoff, isNetworkError } from "./error-handler"

// ============================================================================
// HELPERS - Conversão de arrays/objetos para strings JSON
// ============================================================================

/**
 * Converte um valor para string JSON se for array/objeto, caso contrário retorna o valor
 */
function stringifyIfNeeded(value: any): string {
  if (value === null || value === undefined) {
    return JSON.stringify([])
  }
  if (typeof value === "string") {
    return value
  }
  return JSON.stringify(value)
}

/**
 * Faz parse de uma string JSON para array/objeto, ou retorna o valor original
 */
function parseIfString(value: any): any {
  if (value === null || value === undefined) {
    return []
  }
  if (typeof value === "string") {
    try {
      return JSON.parse(value)
    } catch {
      return []
    }
  }
  return value
}

// ============================================================================
// CLIENTES
// ============================================================================

/**
 * Busca todos os clientes do Appwrite
 */
export async function getClients(): Promise<Client[]> {
  try {
    const response = await retryWithBackoff(
      () => databases.listDocuments(DATABASE_ID, COLLECTIONS.clients),
      { retryable: isNetworkError }
    )
    return response.documents.map((doc) => ({
      id: doc.$id,
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      company: doc.company,
      createdAt: doc.createdAt,
    })) as Client[]
  } catch (error) {
    const appError = classifyError(error, { component: "getClients", action: "list" })
    logger.error("Erro ao buscar clientes", appError.originalError, {
      component: "getClients",
      action: "list",
    })
    return []
  }
}

/**
 * Adiciona um novo cliente no Appwrite
 */
export async function addClient(client: Omit<Client, "id" | "createdAt">): Promise<Client> {
  // Validação dos dados de entrada
  const validation = safeValidate(clientSchema, client)
  if (!validation.success) {
    const errorMessage = formatValidationError(validation.error!)
    logger.warn("Validação falhou ao adicionar cliente", {
      component: "addClient",
      errors: errorMessage,
    })
    throw new Error(`Dados inválidos: ${errorMessage}`)
  }

  // Sanitização dos dados
  const sanitizedClient = sanitizeObject(client, {
    sanitizeHTML: false,
    sanitizeURLs: false,
    sanitizeEmails: true,
  })

  try {
    const newClient = {
      ...sanitizedClient,
      email: sanitizeEmail(sanitizedClient.email),
      name: sanitizeInput(sanitizedClient.name),
      phone: sanitizeInput(sanitizedClient.phone),
      company: sanitizedClient.company ? sanitizeInput(sanitizedClient.company) : undefined,
      createdAt: new Date().toISOString(),
    }
    
    const response = (await retryWithBackoff(
      () =>
        databases.createDocument(DATABASE_ID, COLLECTIONS.clients, ID.unique(), newClient),
      { retryable: isNetworkError }
    )) as any
    
    logger.info("Cliente adicionado com sucesso", {
      component: "addClient",
      clientId: response.$id,
    })
    
    return {
      id: response.$id,
      name: response.name,
      email: response.email,
      phone: response.phone,
      company: response.company,
      createdAt: response.createdAt,
    } as Client
  } catch (error) {
    const appError = classifyError(error, { component: "addClient", action: "create" })
    logger.error("Erro ao adicionar cliente", appError.originalError, {
      component: "addClient",
      action: "create",
    })
    throw appError
  }
}

/**
 * Atualiza um cliente existente no Appwrite
 */
export async function updateClient(client: Client): Promise<Client> {
  // Validação dos dados de entrada
  const validation = safeValidate(clientSchema, client)
  if (!validation.success) {
    const errorMessage = formatValidationError(validation.error!)
    logger.warn("Validação falhou ao atualizar cliente", {
      component: "updateClient",
      clientId: client.id,
      errors: errorMessage,
    })
    throw new Error(`Dados inválidos: ${errorMessage}`)
  }

  // Sanitização dos dados
  const sanitizedClient = sanitizeObject(client, {
    sanitizeHTML: false,
    sanitizeURLs: false,
    sanitizeEmails: true,
  })

  try {
    const updateData = {
      name: sanitizeInput(sanitizedClient.name),
      email: sanitizeEmail(sanitizedClient.email),
      phone: sanitizeInput(sanitizedClient.phone),
      company: sanitizedClient.company ? sanitizeInput(sanitizedClient.company) : undefined,
    }
    
    const response = (await retryWithBackoff(
      () =>
        databases.updateDocument(
          DATABASE_ID,
          COLLECTIONS.clients,
          client.id,
          updateData
        ),
      { retryable: isNetworkError }
    )) as any
    
    logger.info("Cliente atualizado com sucesso", {
      component: "updateClient",
      clientId: client.id,
    })
    
    return {
      id: response.$id,
      name: response.name,
      email: response.email,
      phone: response.phone,
      company: response.company,
      createdAt: response.createdAt,
    } as Client
  } catch (error) {
    const appError = classifyError(error, { component: "updateClient", action: "update", clientId: client.id })
    logger.error("Erro ao atualizar cliente", appError.originalError, {
      component: "updateClient",
      action: "update",
      clientId: client.id,
    })
    throw appError
  }
}

/**
 * Deleta um cliente do Appwrite
 */
export async function deleteClient(id: string): Promise<void> {
  if (!id || typeof id !== "string" || id.trim() === "") {
    const error = new Error("ID do cliente é obrigatório")
    logger.warn("Tentativa de deletar cliente com ID inválido", {
      component: "deleteClient",
      id,
    })
    throw error
  }

  try {
    await retryWithBackoff(
      () => databases.deleteDocument(DATABASE_ID, COLLECTIONS.clients, id),
      { retryable: isNetworkError }
    )
    logger.info("Cliente deletado com sucesso", {
      component: "deleteClient",
      clientId: id,
    })
  } catch (error) {
    const appError = classifyError(error, { component: "deleteClient", action: "delete", clientId: id })
    logger.error("Erro ao deletar cliente", appError.originalError, {
      component: "deleteClient",
      action: "delete",
      clientId: id,
    })
    throw appError
  }
}

// ============================================================================
// PROJETOS
// ============================================================================

/**
 * Busca todos os projetos do Appwrite
 */
export async function getProjects(): Promise<Project[]> {
  try {
    const response = await retryWithBackoff(
      () => databases.listDocuments(DATABASE_ID, COLLECTIONS.projects),
      { retryable: isNetworkError }
    )
    return response.documents.map((doc) => ({
      id: doc.$id,
      name: doc.name,
      description: doc.description,
      clientId: doc.clientId,
      status: doc.status,
      hourlyRate: doc.hourlyRate,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      kanbanColumns: parseIfString(doc.kanbanColumns),
    })) as Project[]
  } catch (error) {
    const appError = classifyError(error, { component: "getProjects", action: "list" })
    logger.error("Erro ao buscar projetos", appError.originalError, {
      component: "getProjects",
      action: "list",
    })
    return []
  }
}

/**
 * Adiciona um novo projeto no Appwrite
 */
export async function addProject(project: Omit<Project, "id" | "createdAt" | "updatedAt">): Promise<Project> {
  // Validação dos dados de entrada
  const validation = safeValidate(projectSchema, project)
  if (!validation.success) {
    const errorMessage = formatValidationError(validation.error!)
    logger.warn("Validação falhou ao adicionar projeto", {
      component: "addProject",
      errors: errorMessage,
    })
    throw new Error(`Dados inválidos: ${errorMessage}`)
  }

  // Sanitização dos dados
  const sanitizedProject = sanitizeObject(project, {
    sanitizeHTML: true,
    sanitizeURLs: false,
    sanitizeEmails: false,
  })

  try {
    const now = new Date().toISOString()
    const newProject = {
      ...sanitizedProject,
      name: sanitizeInput(sanitizedProject.name),
      description: sanitizedProject.description ? sanitizeHTML(sanitizedProject.description) : undefined,
      kanbanColumns: stringifyIfNeeded(sanitizedProject.kanbanColumns),
      createdAt: now,
      updatedAt: now,
    }
    
    const response = (await retryWithBackoff(
      () =>
        databases.createDocument(DATABASE_ID, COLLECTIONS.projects, ID.unique(), newProject),
      { retryable: isNetworkError }
    )) as any
    
    logger.info("Projeto adicionado com sucesso", {
      component: "addProject",
      projectId: response.$id,
    })
    
    return {
      id: response.$id,
      name: response.name,
      description: response.description,
      clientId: response.clientId,
      status: response.status,
      hourlyRate: response.hourlyRate,
      createdAt: response.createdAt,
      updatedAt: response.updatedAt,
      kanbanColumns: parseIfString(response.kanbanColumns),
    } as Project
  } catch (error) {
    const appError = classifyError(error, { component: "addProject", action: "create" })
    logger.error("Erro ao adicionar projeto", appError.originalError, {
      component: "addProject",
      action: "create",
    })
    throw appError
  }
}

/**
 * Atualiza um projeto existente no Appwrite
 */
export async function updateProject(project: Project): Promise<Project> {
  // Validação dos dados de entrada
  const validation = safeValidate(projectSchema, project)
  if (!validation.success) {
    const errorMessage = formatValidationError(validation.error!)
    logger.warn("Validação falhou ao atualizar projeto", {
      component: "updateProject",
      projectId: project.id,
      errors: errorMessage,
    })
    throw new Error(`Dados inválidos: ${errorMessage}`)
  }

  // Sanitização dos dados
  const sanitizedProject = sanitizeObject(project, {
    sanitizeHTML: true,
    sanitizeURLs: false,
    sanitizeEmails: false,
  })

  try {
    const updateData = {
      name: sanitizeInput(sanitizedProject.name),
      description: sanitizedProject.description ? sanitizeHTML(sanitizedProject.description) : undefined,
      clientId: sanitizedProject.clientId,
      status: sanitizedProject.status,
      hourlyRate: sanitizedProject.hourlyRate,
      updatedAt: new Date().toISOString(),
      kanbanColumns: stringifyIfNeeded(sanitizedProject.kanbanColumns),
    }
    
    const response = (await retryWithBackoff(
      () =>
        databases.updateDocument(DATABASE_ID, COLLECTIONS.projects, project.id, updateData),
      { retryable: isNetworkError }
    )) as any
    
    logger.info("Projeto atualizado com sucesso", {
      component: "updateProject",
      projectId: project.id,
    })
    
    return {
      id: response.$id,
      name: response.name,
      description: response.description,
      clientId: response.clientId,
      status: response.status,
      hourlyRate: response.hourlyRate,
      createdAt: response.createdAt,
      updatedAt: response.updatedAt,
      kanbanColumns: parseIfString(response.kanbanColumns),
    } as Project
  } catch (error) {
    const appError = classifyError(error, { component: "updateProject", action: "update", projectId: project.id })
    logger.error("Erro ao atualizar projeto", appError.originalError, {
      component: "updateProject",
      action: "update",
      projectId: project.id,
    })
    throw appError
  }
}

/**
 * Deleta um projeto do Appwrite
 */
export async function deleteProject(id: string): Promise<void> {
  if (!id || typeof id !== "string" || id.trim() === "") {
    const error = new Error("ID do projeto é obrigatório")
    logger.warn("Tentativa de deletar projeto com ID inválido", {
      component: "deleteProject",
      id,
    })
    throw error
  }

  try {
    await retryWithBackoff(
      () => databases.deleteDocument(DATABASE_ID, COLLECTIONS.projects, id),
      { retryable: isNetworkError }
    )
    logger.info("Projeto deletado com sucesso", {
      component: "deleteProject",
      projectId: id,
    })
  } catch (error) {
    const appError = classifyError(error, { component: "deleteProject", action: "delete", projectId: id })
    logger.error("Erro ao deletar projeto", appError.originalError, {
      component: "deleteProject",
      action: "delete",
      projectId: id,
    })
    throw appError
  }
}

// ============================================================================
// TAREFAS
// ============================================================================

/**
 * Busca todas as tarefas do Appwrite
 */
export async function getTasks(): Promise<Task[]> {
  try {
    const response = await retryWithBackoff(
      () => databases.listDocuments(DATABASE_ID, COLLECTIONS.tasks),
      { retryable: isNetworkError }
    )
    return response.documents.map((doc) => ({
      id: doc.$id,
      projectId: doc.projectId,
      title: doc.title,
      description: doc.description,
      status: doc.status,
      priority: doc.priority,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      columnId: doc.columnId,
      order: doc.order,
      labels: parseIfString(doc.labels),
      subtasks: parseIfString(doc.subtasks),
      comments: parseIfString(doc.comments),
      dueDate: doc.dueDate,
      estimatedHours: doc.estimatedHours,
      isArchived: doc.isArchived,
      blockedBy: parseIfString(doc.blockedBy),
      attachments: parseIfString(doc.attachments),
    })) as Task[]
  } catch (error) {
    const appError = classifyError(error, { component: "getTasks", action: "list" })
    logger.error("Erro ao buscar tarefas", appError.originalError, {
      component: "getTasks",
      action: "list",
    })
    return []
  }
}

/**
 * Adiciona uma nova tarefa no Appwrite
 */
export async function addTask(task: Omit<Task, "id" | "createdAt" | "updatedAt">): Promise<Task> {
  // Validação dos dados de entrada
  const validation = safeValidate(taskSchema, task)
  if (!validation.success) {
    const errorMessage = formatValidationError(validation.error!)
    logger.warn("Validação falhou ao adicionar tarefa", {
      component: "addTask",
      errors: errorMessage,
    })
    throw new Error(`Dados inválidos: ${errorMessage}`)
  }

  // Sanitização dos dados
  const sanitizedTask = sanitizeObject(task, {
    sanitizeHTML: true,
    sanitizeURLs: true,
    sanitizeEmails: false,
  })

  try {
    const now = new Date().toISOString()
    const newTask = {
      ...sanitizedTask,
      title: sanitizeInput(sanitizedTask.title),
      description: sanitizedTask.description ? sanitizeHTML(sanitizedTask.description) : undefined,
      labels: stringifyIfNeeded(sanitizedTask.labels),
      subtasks: stringifyIfNeeded(sanitizedTask.subtasks),
      comments: stringifyIfNeeded(sanitizedTask.comments),
      blockedBy: stringifyIfNeeded(sanitizedTask.blockedBy),
      attachments: stringifyIfNeeded(sanitizedTask.attachments),
      createdAt: now,
      updatedAt: now,
    }
    
    const response = (await retryWithBackoff(
      () =>
        databases.createDocument(DATABASE_ID, COLLECTIONS.tasks, ID.unique(), newTask),
      { retryable: isNetworkError }
    )) as any
    
    logger.info("Tarefa adicionada com sucesso", {
      component: "addTask",
      taskId: response.$id,
    })
    
    return {
      id: response.$id,
      projectId: response.projectId,
      title: response.title,
      description: response.description,
      status: response.status,
      priority: response.priority,
      createdAt: response.createdAt,
      updatedAt: response.updatedAt,
      columnId: response.columnId,
      order: response.order,
      labels: parseIfString(response.labels),
      subtasks: parseIfString(response.subtasks),
      comments: parseIfString(response.comments),
      dueDate: response.dueDate,
      estimatedHours: response.estimatedHours,
      isArchived: response.isArchived,
      blockedBy: parseIfString(response.blockedBy),
      attachments: parseIfString(response.attachments),
    } as Task
  } catch (error) {
    const appError = classifyError(error, { component: "addTask", action: "create" })
    logger.error("Erro ao adicionar tarefa", appError.originalError, {
      component: "addTask",
      action: "create",
    })
    throw appError
  }
}

/**
 * Atualiza uma tarefa existente no Appwrite
 */
export async function updateTask(task: Task): Promise<Task> {
  try {
    const response = (await databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.tasks,
      task.id,
      {
        projectId: task.projectId,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        updatedAt: new Date().toISOString(),
        columnId: task.columnId,
        order: task.order,
        labels: stringifyIfNeeded(task.labels),
        subtasks: stringifyIfNeeded(task.subtasks),
        comments: stringifyIfNeeded(task.comments),
        dueDate: task.dueDate,
        estimatedHours: task.estimatedHours,
        isArchived: task.isArchived,
        blockedBy: stringifyIfNeeded(task.blockedBy),
        attachments: stringifyIfNeeded(task.attachments),
      }
    )) as any
    return {
      id: response.$id,
      projectId: response.projectId,
      title: response.title,
      description: response.description,
      status: response.status,
      priority: response.priority,
      createdAt: response.createdAt,
      updatedAt: response.updatedAt,
      columnId: response.columnId,
      order: response.order,
      labels: parseIfString(response.labels),
      subtasks: parseIfString(response.subtasks),
      comments: parseIfString(response.comments),
      dueDate: response.dueDate,
      estimatedHours: response.estimatedHours,
      isArchived: response.isArchived,
      blockedBy: parseIfString(response.blockedBy),
      attachments: parseIfString(response.attachments),
    } as Task
  } catch (error) {
    const appError = classifyError(error, { component: "updateTask", action: "update", taskId: task.id })
    logger.error("Erro ao atualizar tarefa", appError.originalError, {
      component: "updateTask",
      action: "update",
      taskId: task.id,
    })
    throw appError
  }
}

/**
 * Deleta uma tarefa do Appwrite
 */
export async function deleteTask(id: string): Promise<void> {
  if (!id || typeof id !== "string" || id.trim() === "") {
    const error = new Error("ID da tarefa é obrigatório")
    logger.warn("Tentativa de deletar tarefa com ID inválido", {
      component: "deleteTask",
      id,
    })
    throw error
  }

  try {
    await retryWithBackoff(
      () => databases.deleteDocument(DATABASE_ID, COLLECTIONS.tasks, id),
      { retryable: isNetworkError }
    )
    logger.info("Tarefa deletada com sucesso", {
      component: "deleteTask",
      taskId: id,
    })
  } catch (error) {
    const appError = classifyError(error, { component: "deleteTask", action: "delete", taskId: id })
    logger.error("Erro ao deletar tarefa", appError.originalError, {
      component: "deleteTask",
      action: "delete",
      taskId: id,
    })
    throw appError
  }
}

// ============================================================================
// TIME ENTRIES
// ============================================================================

/**
 * Busca todas as entradas de tempo do Appwrite
 */
export async function getTimeEntries(): Promise<TimeEntry[]> {
  try {
    const response = await retryWithBackoff(
      () => databases.listDocuments(DATABASE_ID, COLLECTIONS.timeEntries),
      { retryable: isNetworkError }
    )
    return response.documents.map((doc) => ({
      id: doc.$id,
      taskId: doc.taskId,
      projectId: doc.projectId,
      startTime: doc.startTime,
      endTime: doc.endTime,
      duration: doc.duration,
      description: doc.description,
      isRunning: doc.isRunning,
    })) as TimeEntry[]
  } catch (error) {
    const appError = classifyError(error, { component: "getTimeEntries", action: "list" })
    logger.error("Erro ao buscar entradas de tempo", appError.originalError, {
      component: "getTimeEntries",
      action: "list",
    })
    return []
  }
}

/**
 * Adiciona uma nova entrada de tempo no Appwrite
 */
export async function addTimeEntry(entry: Omit<TimeEntry, "id">): Promise<TimeEntry> {
  // Validação dos dados de entrada
  const validation = safeValidate(timeEntrySchema, entry)
  if (!validation.success) {
    const errorMessage = formatValidationError(validation.error!)
    logger.warn("Validação falhou ao adicionar entrada de tempo", {
      component: "addTimeEntry",
      errors: errorMessage,
    })
    throw new Error(`Dados inválidos: ${errorMessage}`)
  }

  // Sanitização dos dados
  const sanitizedEntry = sanitizeObject(entry, {
    sanitizeHTML: true,
    sanitizeURLs: false,
    sanitizeEmails: false,
  })

  try {
    const response = await retryWithBackoff(
      () =>
        databases.createDocument(
          DATABASE_ID,
          COLLECTIONS.timeEntries,
          ID.unique(),
          {
            ...sanitizedEntry,
            description: sanitizedEntry.description ? sanitizeHTML(sanitizedEntry.description) : undefined,
          }
        ),
      { retryable: isNetworkError }
    ) as any
    
    logger.info("Entrada de tempo adicionada com sucesso", {
      component: "addTimeEntry",
      entryId: response.$id,
    })
    
    return {
      id: response.$id,
      taskId: response.taskId,
      projectId: response.projectId,
      startTime: response.startTime,
      endTime: response.endTime,
      duration: response.duration,
      description: response.description,
      isRunning: response.isRunning,
    } as TimeEntry
  } catch (error) {
    const appError = classifyError(error, { component: "addTimeEntry", action: "create" })
    logger.error("Erro ao adicionar entrada de tempo", appError.originalError, {
      component: "addTimeEntry",
      action: "create",
    })
    throw appError
  }
}

/**
 * Atualiza uma entrada de tempo existente no Appwrite
 */
export async function updateTimeEntry(entry: TimeEntry): Promise<TimeEntry> {
  // Validação dos dados de entrada
  const validation = safeValidate(timeEntrySchema, entry)
  if (!validation.success) {
    const errorMessage = formatValidationError(validation.error!)
    logger.warn("Validação falhou ao atualizar entrada de tempo", {
      component: "updateTimeEntry",
      entryId: entry.id,
      errors: errorMessage,
    })
    throw new Error(`Dados inválidos: ${errorMessage}`)
  }

  // Sanitização dos dados
  const sanitizedEntry = sanitizeObject(entry, {
    sanitizeHTML: true,
    sanitizeURLs: false,
    sanitizeEmails: false,
  })

  try {
    const response = await retryWithBackoff(
      () =>
        databases.updateDocument(
          DATABASE_ID,
          COLLECTIONS.timeEntries,
          entry.id,
          {
            taskId: sanitizedEntry.taskId,
            projectId: sanitizedEntry.projectId,
            startTime: sanitizedEntry.startTime,
            endTime: sanitizedEntry.endTime,
            duration: sanitizedEntry.duration,
            description: sanitizedEntry.description ? sanitizeHTML(sanitizedEntry.description) : undefined,
            isRunning: sanitizedEntry.isRunning,
          }
        ),
      { retryable: isNetworkError }
    ) as any
    
    logger.info("Entrada de tempo atualizada com sucesso", {
      component: "updateTimeEntry",
      entryId: entry.id,
    })
    
    return {
      id: response.$id,
      taskId: response.taskId,
      projectId: response.projectId,
      startTime: response.startTime,
      endTime: response.endTime,
      duration: response.duration,
      description: response.description,
      isRunning: response.isRunning,
    } as TimeEntry
  } catch (error) {
    const appError = classifyError(error, { component: "updateTimeEntry", action: "update", entryId: entry.id })
    logger.error("Erro ao atualizar entrada de tempo", appError.originalError, {
      component: "updateTimeEntry",
      action: "update",
      entryId: entry.id,
    })
    throw appError
  }
}

/**
 * Deleta uma entrada de tempo do Appwrite
 */
export async function deleteTimeEntry(id: string): Promise<void> {
  if (!id || typeof id !== "string" || id.trim() === "") {
    const error = new Error("ID da entrada de tempo é obrigatório")
    logger.warn("Tentativa de deletar entrada de tempo com ID inválido", {
      component: "deleteTimeEntry",
      id,
    })
    throw error
  }

  try {
    await retryWithBackoff(
      () => databases.deleteDocument(DATABASE_ID, COLLECTIONS.timeEntries, id),
      { retryable: isNetworkError }
    )
    logger.info("Entrada de tempo deletada com sucesso", {
      component: "deleteTimeEntry",
      entryId: id,
    })
  } catch (error) {
    const appError = classifyError(error, { component: "deleteTimeEntry", action: "delete", entryId: id })
    logger.error("Erro ao deletar entrada de tempo", appError.originalError, {
      component: "deleteTimeEntry",
      action: "delete",
      entryId: id,
    })
    throw appError
  }
}

/**
 * Busca o timer ativo (última entrada de tempo com isRunning = true)
 */
export async function getActiveTimer(): Promise<TimeEntry | null> {
  try {
    const entries = await getTimeEntries()
    return entries.find((e) => e.isRunning) || null
  } catch (error) {
    const appError = classifyError(error, { component: "getActiveTimer", action: "read" })
    logger.error("Erro ao buscar timer ativo", appError.originalError, {
      component: "getActiveTimer",
      action: "read",
    })
    return null
  }
}

/**
 * Define o timer ativo (atualiza todas as entradas para isRunning = false, exceto a especificada)
 */
export async function setActiveTimer(entry: TimeEntry | null): Promise<void> {
  try {
    // Primeiro, desativa todos os timers
    const allEntries = await getTimeEntries()
    const activeEntries = allEntries.filter((e) => e.isRunning)
    
    for (const activeEntry of activeEntries) {
      await updateTimeEntry({ ...activeEntry, isRunning: false })
    }

    // Se uma entrada foi fornecida, ativa ela
    if (entry) {
      await updateTimeEntry({ ...entry, isRunning: true })
    }
    
    logger.info("Timer ativo definido com sucesso", {
      component: "setActiveTimer",
      entryId: entry?.id || null,
    })
  } catch (error) {
    const appError = classifyError(error, { component: "setActiveTimer", action: "update" })
    logger.error("Erro ao definir timer ativo", appError.originalError, {
      component: "setActiveTimer",
      action: "update",
    })
    throw appError
  }
}

// ============================================================================
// ORÇAMENTOS
// ============================================================================

/**
 * Busca todos os orçamentos do Appwrite
 */
export async function getBudgets(): Promise<Budget[]> {
  try {
    const response = await retryWithBackoff(
      () => databases.listDocuments(DATABASE_ID, COLLECTIONS.budgets),
      { retryable: isNetworkError }
    )
    return response.documents.map((doc) => ({
      id: doc.$id,
      clientId: doc.clientId,
      projectName: doc.projectName,
      items: parseIfString(doc.items),
      notes: doc.notes,
      validUntil: doc.validUntil,
      createdAt: doc.createdAt,
    })) as Budget[]
  } catch (error) {
    const appError = classifyError(error, { component: "getBudgets", action: "list" })
    logger.error("Erro ao buscar orçamentos", appError.originalError, {
      component: "getBudgets",
      action: "list",
    })
    return []
  }
}

/**
 * Adiciona um novo orçamento no Appwrite
 */
export async function addBudget(budget: Omit<Budget, "id" | "createdAt">): Promise<Budget> {
  // Validação dos dados de entrada
  const validation = safeValidate(budgetSchema, budget)
  if (!validation.success) {
    const errorMessage = formatValidationError(validation.error!)
    logger.warn("Validação falhou ao adicionar orçamento", {
      component: "addBudget",
      errors: errorMessage,
    })
    throw new Error(`Dados inválidos: ${errorMessage}`)
  }

  // Sanitização dos dados
  const sanitizedBudget = sanitizeObject(budget, {
    sanitizeHTML: true,
    sanitizeURLs: false,
    sanitizeEmails: false,
  })

  try {
    const newBudget = {
      ...sanitizedBudget,
      projectName: sanitizeInput(sanitizedBudget.projectName),
      notes: sanitizedBudget.notes ? sanitizeHTML(sanitizedBudget.notes) : undefined,
      items: stringifyIfNeeded(sanitizedBudget.items),
      createdAt: new Date().toISOString(),
    }
    
    const response = (await retryWithBackoff(
      () =>
        databases.createDocument(DATABASE_ID, COLLECTIONS.budgets, ID.unique(), newBudget),
      { retryable: isNetworkError }
    )) as any
    
    logger.info("Orçamento adicionado com sucesso", {
      component: "addBudget",
      budgetId: response.$id,
    })
    
    return {
      id: response.$id,
      clientId: response.clientId,
      projectName: response.projectName,
      items: parseIfString(response.items),
      notes: response.notes,
      validUntil: response.validUntil,
      createdAt: response.createdAt,
    } as Budget
  } catch (error) {
    const appError = classifyError(error, { component: "addBudget", action: "create" })
    logger.error("Erro ao adicionar orçamento", appError.originalError, {
      component: "addBudget",
      action: "create",
    })
    throw appError
  }
}

/**
 * Deleta um orçamento do Appwrite
 */
export async function deleteBudget(id: string): Promise<void> {
  if (!id || typeof id !== "string" || id.trim() === "") {
    const error = new Error("ID do orçamento é obrigatório")
    logger.warn("Tentativa de deletar orçamento com ID inválido", {
      component: "deleteBudget",
      id,
    })
    throw error
  }

  try {
    await retryWithBackoff(
      () => databases.deleteDocument(DATABASE_ID, COLLECTIONS.budgets, id),
      { retryable: isNetworkError }
    )
    logger.info("Orçamento deletado com sucesso", {
      component: "deleteBudget",
      budgetId: id,
    })
  } catch (error) {
    const appError = classifyError(error, { component: "deleteBudget", action: "delete", budgetId: id })
    logger.error("Erro ao deletar orçamento", appError.originalError, {
      component: "deleteBudget",
      action: "delete",
      budgetId: id,
    })
    throw appError
  }
}

// ============================================================================
// LABELS
// ============================================================================

/**
 * Busca todas as labels do Appwrite
 */
export async function getLabels(): Promise<Label[]> {
  try {
    const response = await retryWithBackoff(
      () => databases.listDocuments(DATABASE_ID, COLLECTIONS.labels),
      { retryable: isNetworkError }
    )
    return response.documents.map((doc) => ({
      id: doc.$id,
      name: doc.name,
      color: doc.color,
    })) as Label[]
  } catch (error) {
    const appError = classifyError(error, { component: "getLabels", action: "list" })
    logger.error("Erro ao buscar labels", appError.originalError, {
      component: "getLabels",
      action: "list",
    })
    return []
  }
}

/**
 * Adiciona uma nova label no Appwrite
 */
export async function addLabel(label: Omit<Label, "id">): Promise<Label> {
  // Validação dos dados de entrada
  const validation = safeValidate(labelSchema, label)
  if (!validation.success) {
    const errorMessage = formatValidationError(validation.error!)
    logger.warn("Validação falhou ao adicionar label", {
      component: "addLabel",
      errors: errorMessage,
    })
    throw new Error(`Dados inválidos: ${errorMessage}`)
  }

  // Sanitização dos dados
  const sanitizedLabel = sanitizeObject(label, {
    sanitizeHTML: false,
    sanitizeURLs: false,
    sanitizeEmails: false,
  })

  try {
    const response = (await retryWithBackoff(
      () =>
        databases.createDocument(
          DATABASE_ID,
          COLLECTIONS.labels,
          ID.unique(),
          {
            ...sanitizedLabel,
            name: sanitizeInput(sanitizedLabel.name),
          }
        ),
      { retryable: isNetworkError }
    )) as any
    
    logger.info("Label adicionada com sucesso", {
      component: "addLabel",
      labelId: response.$id,
    })
    
    return {
      id: response.$id,
      name: response.name,
      color: response.color,
    } as Label
  } catch (error) {
    const appError = classifyError(error, { component: "addLabel", action: "create" })
    logger.error("Erro ao adicionar label", appError.originalError, {
      component: "addLabel",
      action: "create",
    })
    throw appError
  }
}

/**
 * Deleta uma label do Appwrite
 */
export async function deleteLabel(id: string): Promise<void> {
  if (!id || typeof id !== "string" || id.trim() === "") {
    const error = new Error("ID da label é obrigatório")
    logger.warn("Tentativa de deletar label com ID inválido", {
      component: "deleteLabel",
      id,
    })
    throw error
  }

  try {
    await retryWithBackoff(
      () => databases.deleteDocument(DATABASE_ID, COLLECTIONS.labels, id),
      { retryable: isNetworkError }
    )
    logger.info("Label deletada com sucesso", {
      component: "deleteLabel",
      labelId: id,
    })
  } catch (error) {
    const appError = classifyError(error, { component: "deleteLabel", action: "delete", labelId: id })
    logger.error("Erro ao deletar label", appError.originalError, {
      component: "deleteLabel",
      action: "delete",
      labelId: id,
    })
    throw appError
  }
}

