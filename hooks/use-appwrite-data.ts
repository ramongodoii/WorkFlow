"use client"

import { useState, useEffect, useCallback } from "react"
import type { Client, Project, Task, TimeEntry, Budget, Label } from "@/lib/types"
import * as appwriteServices from "@/lib/appwrite-services"
import { logger } from "@/lib/logger"
import { handleError, showSuccessNotification } from "@/lib/error-utils"

/**
 * Hook customizado para gerenciar dados do Appwrite com cache local
 * e sincronização automática
 */

// Cache em memória para evitar múltiplas requisições
const cache = new Map<string, { data: any; timestamp: number }>()
const CACHE_DURATION = 30000 // 30 segundos

function getCachedData<T>(key: string): T | null {
  const cached = cache.get(key)
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data as T
  }
  return null
}

function setCachedData<T>(key: string, data: T): void {
  cache.set(key, { data, timestamp: Date.now() })
}

function invalidateCache(key: string): void {
  cache.delete(key)
}

// Hook para clientes
export function useClients() {
  const [clients, setClients] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const loadClients = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const cached = getCachedData<Client[]>("clients")
      if (cached) {
        setClients(cached)
        setIsLoading(false)
      }
      const data = await appwriteServices.getClients()
      setClients(data)
      setCachedData("clients", data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Erro ao carregar clientes")
      setError(error)
      handleError(err, {
        context: { component: "useClients", action: "loadClients" },
        showNotification: false, // Não mostrar notificação em carregamento inicial
      })
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadClients()
  }, [loadClients])

  const addClient = useCallback(
    async (client: Omit<Client, "id" | "createdAt">) => {
      try {
        const newClient = await appwriteServices.addClient(client)
        setClients((prev) => [...prev, newClient])
        invalidateCache("clients")
        showSuccessNotification("Cliente adicionado com sucesso!")
        return newClient
      } catch (err) {
        const error = handleError(err, {
          context: { component: "useClients", action: "addClient" },
        })
        setError(error)
        throw error
      }
    },
    []
  )

  const updateClient = useCallback(async (client: Client) => {
    try {
      const updated = await appwriteServices.updateClient(client)
      setClients((prev) => prev.map((c) => (c.id === client.id ? updated : c)))
      invalidateCache("clients")
      showSuccessNotification("Cliente atualizado com sucesso!")
      return updated
    } catch (err) {
      const error = handleError(err, {
        context: { component: "useClients", action: "updateClient", clientId: client.id },
      })
      setError(error)
      throw error
    }
  }, [])

  const deleteClient = useCallback(async (id: string) => {
    try {
      await appwriteServices.deleteClient(id)
      setClients((prev) => prev.filter((c) => c.id !== id))
      invalidateCache("clients")
      showSuccessNotification("Cliente removido com sucesso!")
    } catch (err) {
      const error = handleError(err, {
        context: { component: "useClients", action: "deleteClient", clientId: id },
      })
      setError(error)
      throw error
    }
  }, [])

  return { clients, isLoading, error, addClient, updateClient, deleteClient, refetch: loadClients }
}

// Hook para projetos
export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const loadProjects = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const cached = getCachedData<Project[]>("projects")
      if (cached) {
        setProjects(cached)
        setIsLoading(false)
      }
      const data = await appwriteServices.getProjects()
      setProjects(data)
      setCachedData("projects", data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Erro ao carregar projetos")
      setError(error)
      handleError(err, {
        context: { component: "useProjects", action: "loadProjects" },
        showNotification: false, // Não mostrar notificação em carregamento inicial
      })
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProjects()
  }, [loadProjects])

  const addProject = useCallback(
    async (project: Omit<Project, "id" | "createdAt" | "updatedAt">) => {
      try {
        const newProject = await appwriteServices.addProject(project)
        setProjects((prev) => [...prev, newProject])
        invalidateCache("projects")
        showSuccessNotification("Projeto adicionado com sucesso!")
        return newProject
      } catch (err) {
        const error = handleError(err, {
          context: { component: "useProjects", action: "addProject" },
        })
        setError(error)
        throw error
      }
    },
    []
  )

  const updateProject = useCallback(async (project: Project) => {
    try {
      const updated = await appwriteServices.updateProject(project)
      setProjects((prev) => prev.map((p) => (p.id === project.id ? updated : p)))
      invalidateCache("projects")
      showSuccessNotification("Projeto atualizado com sucesso!")
      return updated
    } catch (err) {
      const error = handleError(err, {
        context: { component: "useProjects", action: "updateProject", projectId: project.id },
      })
      setError(error)
      throw error
    }
  }, [])

  const deleteProject = useCallback(async (id: string) => {
    try {
      await appwriteServices.deleteProject(id)
      setProjects((prev) => prev.filter((p) => p.id !== id))
      invalidateCache("projects")
      showSuccessNotification("Projeto removido com sucesso!")
    } catch (err) {
      const error = handleError(err, {
        context: { component: "useProjects", action: "deleteProject", projectId: id },
      })
      setError(error)
      throw error
    }
  }, [])

  return { projects, isLoading, error, addProject, updateProject, deleteProject, refetch: loadProjects }
}

// Hook para tarefas
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const loadTasks = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const cached = getCachedData<Task[]>("tasks")
      if (cached) {
        setTasks(cached)
        setIsLoading(false)
      }
      const data = await appwriteServices.getTasks()
      setTasks(data)
      setCachedData("tasks", data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Erro ao carregar tarefas")
      setError(error)
      handleError(err, {
        context: { component: "useTasks", action: "loadTasks" },
        showNotification: false, // Não mostrar notificação em carregamento inicial
      })
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  const addTask = useCallback(
    async (task: Omit<Task, "id" | "createdAt" | "updatedAt">) => {
      try {
        const newTask = await appwriteServices.addTask(task)
        setTasks((prev) => [...prev, newTask])
        invalidateCache("tasks")
        showSuccessNotification("Tarefa adicionada com sucesso!")
        return newTask
      } catch (err) {
        const error = handleError(err, {
          context: { component: "useTasks", action: "addTask" },
        })
        setError(error)
        throw error
      }
    },
    []
  )

  const updateTask = useCallback(async (task: Task) => {
    try {
      const updated = await appwriteServices.updateTask(task)
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)))
      invalidateCache("tasks")
      showSuccessNotification("Tarefa atualizada com sucesso!")
      return updated
    } catch (err) {
      const error = handleError(err, {
        context: { component: "useTasks", action: "updateTask", taskId: task.id },
      })
      setError(error)
      throw error
    }
  }, [])

  const deleteTask = useCallback(async (id: string) => {
    try {
      await appwriteServices.deleteTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
      invalidateCache("tasks")
      showSuccessNotification("Tarefa removida com sucesso!")
    } catch (err) {
      const error = handleError(err, {
        context: { component: "useTasks", action: "deleteTask", taskId: id },
      })
      setError(error)
      throw error
    }
  }, [])

  return { tasks, isLoading, error, addTask, updateTask, deleteTask, refetch: loadTasks }
}

// Hook para time entries
export function useTimeEntries() {
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const loadTimeEntries = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const cached = getCachedData<TimeEntry[]>("timeEntries")
      if (cached) {
        setTimeEntries(cached)
        setIsLoading(false)
      }
      const data = await appwriteServices.getTimeEntries()
      setTimeEntries(data)
      setCachedData("timeEntries", data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Erro ao carregar entradas de tempo")
      setError(error)
      handleError(err, {
        context: { component: "useTimeEntries", action: "loadTimeEntries" },
        showNotification: false, // Não mostrar notificação em carregamento inicial
      })
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTimeEntries()
  }, [loadTimeEntries])

  const addTimeEntry = useCallback(async (entry: Omit<TimeEntry, "id">) => {
    try {
      const newEntry = await appwriteServices.addTimeEntry(entry)
      setTimeEntries((prev) => [...prev, newEntry])
      invalidateCache("timeEntries")
      showSuccessNotification("Entrada de tempo registrada com sucesso!")
      return newEntry
    } catch (err) {
      const error = handleError(err, {
        context: { component: "useTimeEntries", action: "addTimeEntry" },
      })
      setError(error)
      throw error
    }
  }, [])

  const updateTimeEntry = useCallback(async (entry: TimeEntry) => {
    try {
      const updated = await appwriteServices.updateTimeEntry(entry)
      setTimeEntries((prev) => prev.map((e) => (e.id === entry.id ? updated : e)))
      invalidateCache("timeEntries")
      showSuccessNotification("Entrada de tempo atualizada com sucesso!")
      return updated
    } catch (err) {
      const error = handleError(err, {
        context: { component: "useTimeEntries", action: "updateTimeEntry", entryId: entry.id },
      })
      setError(error)
      throw error
    }
  }, [])

  const deleteTimeEntry = useCallback(async (id: string) => {
    try {
      await appwriteServices.deleteTimeEntry(id)
      setTimeEntries((prev) => prev.filter((e) => e.id !== id))
      invalidateCache("timeEntries")
      showSuccessNotification("Entrada de tempo removida com sucesso!")
    } catch (err) {
      const error = handleError(err, {
        context: { component: "useTimeEntries", action: "deleteTimeEntry", entryId: id },
      })
      setError(error)
      throw error
    }
  }, [])

  const getActiveTimer = useCallback(async (): Promise<TimeEntry | null> => {
    try {
      return await appwriteServices.getActiveTimer()
    } catch (err) {
      handleError(err, {
        context: { component: "useTimeEntries", action: "getActiveTimer" },
        showNotification: false, // Não mostrar notificação para leitura silenciosa
      })
      return null
    }
  }, [])

  const setActiveTimer = useCallback(
    async (entry: TimeEntry | null) => {
      try {
        await appwriteServices.setActiveTimer(entry)
        await loadTimeEntries() // Recarrega para atualizar o estado
        showSuccessNotification(entry ? "Timer iniciado!" : "Timer pausado!")
      } catch (err) {
        const error = handleError(err, {
          context: { component: "useTimeEntries", action: "setActiveTimer" },
        })
        setError(error)
        throw error
      }
    },
    [loadTimeEntries],
  )

  return {
    timeEntries,
    isLoading,
    error,
    addTimeEntry,
    updateTimeEntry,
    deleteTimeEntry,
    getActiveTimer,
    setActiveTimer,
    refetch: loadTimeEntries,
  }
}

// Hook para orçamentos
export function useBudgets() {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const loadBudgets = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const cached = getCachedData<Budget[]>("budgets")
      if (cached) {
        setBudgets(cached)
        setIsLoading(false)
      }
      const data = await appwriteServices.getBudgets()
      setBudgets(data)
      setCachedData("budgets", data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Erro ao carregar orçamentos")
      setError(error)
      handleError(err, {
        context: { component: "useBudgets", action: "loadBudgets" },
        showNotification: false, // Não mostrar notificação em carregamento inicial
      })
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadBudgets()
  }, [loadBudgets])

  const addBudget = useCallback(
    async (budget: Omit<Budget, "id" | "createdAt">) => {
      try {
        const newBudget = await appwriteServices.addBudget(budget)
        setBudgets((prev) => [...prev, newBudget])
        invalidateCache("budgets")
        showSuccessNotification("Orçamento criado com sucesso!")
        return newBudget
      } catch (err) {
        const error = handleError(err, {
          context: { component: "useBudgets", action: "addBudget" },
        })
        setError(error)
        throw error
      }
    },
    []
  )

  const deleteBudget = useCallback(async (id: string) => {
    try {
      await appwriteServices.deleteBudget(id)
      setBudgets((prev) => prev.filter((b) => b.id !== id))
      invalidateCache("budgets")
      showSuccessNotification("Orçamento removido com sucesso!")
    } catch (err) {
      const error = handleError(err, {
        context: { component: "useBudgets", action: "deleteBudget", budgetId: id },
      })
      setError(error)
      throw error
    }
  }, [])

  return { budgets, isLoading, error, addBudget, deleteBudget, refetch: loadBudgets }
}

