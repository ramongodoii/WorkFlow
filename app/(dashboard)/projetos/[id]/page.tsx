"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import dynamic from "next/dynamic"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { KanbanFilters } from "@/components/kanban/kanban-filters"
import { ArrowLeft, Clock, DollarSign, User, Plus } from "lucide-react"
import { useProjects, useTasks, useClients, useTimeEntries } from "@/hooks/use-appwrite-data"
import type { Project, Task, TimeEntry, KanbanColumn, Label } from "@/lib/types"
import { DEFAULT_KANBAN_COLUMNS } from "@/lib/types"
import { formatCurrency, formatHours } from "@/lib/utils-format"
import { cn } from "@/lib/utils"

// Dynamic imports para componentes pesados do Kanban
// Carregados sob demanda para melhorar o tempo de compilação inicial
const KanbanBoard = dynamic(() => import("@/components/kanban/kanban-board").then((mod) => ({ default: mod.KanbanBoard })), {
  loading: () => (
    <div className="flex min-h-[400px] items-center justify-center rounded-lg border border-border bg-card">
      <div className="relative h-8 w-8">
        <div className="absolute inset-0 rounded-full border-2 border-muted/30" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary" />
      </div>
    </div>
  ),
  ssr: false,
})

const ListView = dynamic(() => import("@/components/kanban/list-view").then((mod) => ({ default: mod.ListView })), {
  loading: () => (
    <div className="flex min-h-[400px] items-center justify-center rounded-lg border border-border bg-card">
      <div className="relative h-8 w-8">
        <div className="absolute inset-0 rounded-full border-2 border-muted/30" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary" />
      </div>
    </div>
  ),
  ssr: false,
})

const TaskDetailDialog = dynamic(() => import("@/components/kanban/task-detail-dialog").then((mod) => ({ default: mod.TaskDetailDialog })), {
  ssr: false,
})

const QuickAddTask = dynamic(() => import("@/components/kanban/quick-add-task").then((mod) => ({ default: mod.QuickAddTask })), {
  ssr: false,
})

const BulkActions = dynamic(() => import("@/components/kanban/bulk-actions").then((mod) => ({ default: mod.BulkActions })), {
  ssr: false,
})

// Configuração de status do projeto
const statusConfig = {
  planejamento: { label: "Planejamento", className: "bg-secondary text-secondary-foreground" },
  em_andamento: { label: "Em Andamento", className: "bg-primary text-primary-foreground" },
  pausado: { label: "Pausado", className: "bg-amber-500 text-white" },
  concluido: { label: "Concluido", className: "bg-emerald-500 text-white" },
}

export default function ProjectKanbanPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string

  const { projects, isLoading: projectsLoading, updateProject } = useProjects()
  const { tasks: allTasks, isLoading: tasksLoading, addTask, updateTask, deleteTask } = useTasks()
  const { clients, isLoading: clientsLoading } = useClients()
  const { timeEntries, isLoading: timeEntriesLoading, addTimeEntry, setActiveTimer, getActiveTimer } = useTimeEntries()

  // Filtra tarefas do projeto atual
  const tasks = useMemo(() => allTasks.filter((t) => t.projectId === projectId), [allTasks, projectId])

  // Encontra o projeto atual
  const project = useMemo(() => {
    const found = projects.find((p) => p.id === projectId)
    if (found && !found.kanbanColumns) {
      // Inicializa colunas Kanban se não existirem
      const updated = { ...found, kanbanColumns: DEFAULT_KANBAN_COLUMNS }
      updateProject(updated).catch(console.error)
      return updated
    }
    return found || null
  }, [projects, projectId, updateProject])

  const isLoaded = !projectsLoading && !tasksLoading && !clientsLoading && !timeEntriesLoading

  // Filtros
  const [search, setSearch] = useState("")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [sortBy, setSortBy] = useState("order")
  const [selectedLabels, setSelectedLabels] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban")
  const [showArchived, setShowArchived] = useState(false)

  // Seleção de tarefas
  const [selectedTasks, setSelectedTasks] = useState<string[]>([])

  // Dialogs
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [taskDetailOpen, setTaskDetailOpen] = useState(false)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [quickAddColumnId, setQuickAddColumnId] = useState("")
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)

  // Labels disponíveis extraídas das tarefas
  const availableLabels = useMemo(() => {
    const labelsMap = new Map<string, Label>()
    tasks.forEach((task) => {
      task.labels?.forEach((label) => {
        labelsMap.set(label.id, label)
      })
    })
    return Array.from(labelsMap.values())
  }, [tasks])

  // Filtra tarefas
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (!showArchived && task.isArchived) return false
      if (showArchived && !task.isArchived) return false

      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.description.toLowerCase().includes(search.toLowerCase())

      const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter

      const matchesLabels =
        selectedLabels.length === 0 || task.labels?.some((label) => selectedLabels.includes(label.id))

      return matchesSearch && matchesPriority && matchesLabels
    })
  }, [tasks, search, priorityFilter, selectedLabels, showArchived])

  // Ordena tarefas
  const sortedTasks = useMemo(() => {
    const sorted = [...filteredTasks]
    switch (sortBy) {
      case "priority":
        const priorityOrder = { alta: 0, media: 1, baixa: 2 }
        sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
        break
      case "dueDate":
        sorted.sort((a, b) => {
          if (!a.dueDate) return 1
          if (!b.dueDate) return -1
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        })
        break
      case "createdAt":
        sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        break
      default:
        sorted.sort((a, b) => (a.order || 0) - (b.order || 0))
    }
    return sorted
  }, [filteredTasks, sortBy])

  const handleTaskUpdate = useCallback(
    async (updatedTask: Task) => {
      try {
        await updateTask(updatedTask)
      } catch (error) {
        console.error("Erro ao atualizar tarefa:", error)
      }
    },
    [updateTask],
  )

  const handleTaskClick = useCallback((task: Task) => {
    setSelectedTask(task)
    setTaskDetailOpen(true)
  }, [])

  const handleAddTask = useCallback((columnId: string) => {
    setQuickAddColumnId(columnId)
    setQuickAddOpen(true)
  }, [])

  const handleQuickAddSave = useCallback(
    async (task: Task) => {
      try {
        await addTask({
          projectId: task.projectId,
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          columnId: task.columnId,
          order: task.order,
          labels: task.labels || [],
          subtasks: task.subtasks || [],
          comments: task.comments || [],
          dueDate: task.dueDate,
          estimatedHours: task.estimatedHours,
          isArchived: task.isArchived || false,
          blockedBy: task.blockedBy || [],
          attachments: task.attachments || [],
        })
      } catch (error) {
        console.error("Erro ao adicionar tarefa:", error)
      }
    },
    [addTask],
  )

  const handleTaskDelete = useCallback((taskId: string) => {
    setDeleteTaskId(taskId)
  }, [])

  const confirmDelete = useCallback(async () => {
    if (deleteTaskId) {
      try {
        await deleteTask(deleteTaskId)
        setDeleteTaskId(null)
      } catch (error) {
        console.error("Erro ao deletar tarefa:", error)
      }
    }
  }, [deleteTaskId, deleteTask])

  const handleColumnsChange = useCallback(
    async (columns: KanbanColumn[]) => {
      if (project) {
        try {
          const updatedProject = { ...project, kanbanColumns: columns }
          await updateProject(updatedProject)
        } catch (error) {
          console.error("Erro ao atualizar colunas:", error)
        }
      }
    },
    [project, updateProject],
  )

  const handleStartTimer = useCallback(
    async (task: Task) => {
      try {
        const existingTimer = await getActiveTimer()
        if (existingTimer) {
          const endTime = new Date().toISOString()
          const duration = Math.floor(
            (new Date(endTime).getTime() - new Date(existingTimer.startTime).getTime()) / 1000,
          )
          const completedEntry = {
            ...existingTimer,
            endTime,
            duration,
            isRunning: false,
          }
          await addTimeEntry(completedEntry)
          await setActiveTimer(null)
        }

        const newEntry = await addTimeEntry({
          taskId: task.id,
          projectId: task.projectId,
          startTime: new Date().toISOString(),
          endTime: null,
          duration: 0,
          description: task.title,
          isRunning: true,
        })
        await setActiveTimer(newEntry)
        router.push("/time-tracker")
      } catch (error) {
        console.error("Erro ao iniciar timer:", error)
      }
    },
    [router, getActiveTimer, addTimeEntry, setActiveTimer],
  )

  const handleDuplicateTask = useCallback(
    async (task: Task) => {
      try {
        const now = new Date().toISOString()
        await addTask({
          projectId: task.projectId,
          title: `${task.title} (copia)`,
          description: task.description,
          status: "pendente",
          priority: task.priority,
          columnId: task.columnId,
          order: task.order,
          labels: task.labels || [],
          subtasks: task.subtasks?.map((s) => ({ ...s, completed: false })) || [],
          comments: [],
          dueDate: task.dueDate,
          estimatedHours: task.estimatedHours,
          isArchived: false,
          blockedBy: task.blockedBy || [],
          attachments: task.attachments || [],
        })
      } catch (error) {
        console.error("Erro ao duplicar tarefa:", error)
      }
    },
    [addTask],
  )

  const handleArchiveTask = useCallback(
    async (task: Task) => {
      try {
        const updatedTask = { ...task, isArchived: !task.isArchived, updatedAt: new Date().toISOString() }
        await updateTask(updatedTask)
      } catch (error) {
        console.error("Erro ao arquivar tarefa:", error)
      }
    },
    [updateTask],
  )

  const handleSelectTask = useCallback((taskId: string, selected: boolean) => {
    setSelectedTasks((prev) => (selected ? [...prev, taskId] : prev.filter((id) => id !== taskId)))
  }, [])

  const handleClearSelection = useCallback(() => {
    setSelectedTasks([])
  }, [])

  const handleBulkDelete = useCallback(() => {
    setBulkDeleteOpen(true)
  }, [])

  const confirmBulkDelete = useCallback(async () => {
    try {
      await Promise.all(selectedTasks.map((taskId) => deleteTask(taskId)))
      setSelectedTasks([])
      setBulkDeleteOpen(false)
    } catch (error) {
      console.error("Erro ao deletar tarefas em massa:", error)
    }
  }, [selectedTasks, deleteTask])

  const handleBulkArchive = useCallback(async () => {
    try {
      const now = new Date().toISOString()
      await Promise.all(
        selectedTasks.map(async (taskId) => {
          const task = tasks.find((t) => t.id === taskId)
          if (task) {
            const updatedTask = { ...task, isArchived: true, updatedAt: now }
            await updateTask(updatedTask)
          }
        }),
      )
      setSelectedTasks([])
    } catch (error) {
      console.error("Erro ao arquivar tarefas em massa:", error)
    }
  }, [selectedTasks, tasks, updateTask])

  const handleBulkMoveToColumn = useCallback(
    async (columnId: string) => {
      try {
        const now = new Date().toISOString()
        await Promise.all(
          selectedTasks.map(async (taskId) => {
            const task = tasks.find((t) => t.id === taskId)
            if (task) {
              const updatedTask = {
                ...task,
                columnId,
                status: mapColumnToStatus(columnId),
                updatedAt: now,
              }
              await updateTask(updatedTask)
            }
          }),
        )
        setSelectedTasks([])
      } catch (error) {
        console.error("Erro ao mover tarefas em massa:", error)
      }
    },
    [selectedTasks, tasks, updateTask],
  )

  const handleBulkSetPriority = useCallback(
    async (priority: Task["priority"]) => {
      try {
        const now = new Date().toISOString()
        await Promise.all(
          selectedTasks.map(async (taskId) => {
            const task = tasks.find((t) => t.id === taskId)
            if (task) {
              const updatedTask = { ...task, priority, updatedAt: now }
              await updateTask(updatedTask)
            }
          }),
        )
        setSelectedTasks([])
      } catch (error) {
        console.error("Erro ao definir prioridade em massa:", error)
      }
    },
    [selectedTasks, tasks, updateTask],
  )

  // Pré-calcula tempo por tarefa e tempo total do projeto
  const { taskTimeMap, totalProjectTime } = useMemo(() => {
    const map = new Map<string, number>()
    let total = 0
    
    timeEntries.forEach((e) => {
      if (!e.isRunning) {
        if (e.taskId) {
          const current = map.get(e.taskId) || 0
          map.set(e.taskId, current + e.duration)
        }
        if (e.projectId === projectId) {
          total += e.duration
        }
      }
    })
    
    return { taskTimeMap: map, totalProjectTime: total }
  }, [timeEntries, projectId])

  const getTaskTime = useCallback(
    (taskId: string) => {
      return taskTimeMap.get(taskId) || 0
    },
    [taskTimeMap],
  )

  if (!isLoaded) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="relative h-8 w-8">
          <div className="absolute inset-0 rounded-full border-2 border-muted/30" />
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary" />
        </div>
      </div>
    )
  }

  // Projeto não encontrado
  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <h1 className="text-xl font-semibold">Projeto não encontrado</h1>
        <Button variant="link" onClick={() => router.push("/projetos")}>
          Voltar para projetos
        </Button>
      </div>
    )
  }

  const columns = project.kanbanColumns || DEFAULT_KANBAN_COLUMNS
  const client = clients.find((c) => c.id === project.clientId)
  const status = statusConfig[project.status]
  const earnings = (totalProjectTime / 3600) * project.hourlyRate

  return (
    <>
      {/* Cabeçalho do projeto */}
      <div className="mb-4 lg:mb-6">
        <Button variant="ghost" size="sm" onClick={() => router.push("/projetos")} className="mb-3 -ml-2">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl lg:text-2xl font-bold text-foreground truncate">{project.name}</h1>
              <Badge className={cn("font-normal shrink-0", status.className)}>{status.label}</Badge>
            </div>
            {project.description && (
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{project.description}</p>
            )}
          </div>

          {/* Estatísticas do projeto */}
          <div className="flex flex-wrap gap-3 lg:gap-4 rounded-lg border bg-card p-3 lg:p-4 text-sm">
            {client && (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="truncate max-w-[120px]">{client.name}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>{formatHours(totalProjectTime)}</span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <span>{formatCurrency(earnings)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="mb-4 lg:mb-6">
        <KanbanFilters
          search={search}
          onSearchChange={setSearch}
          priorityFilter={priorityFilter}
          onPriorityChange={setPriorityFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          selectedLabels={selectedLabels}
          onLabelsChange={setSelectedLabels}
          availableLabels={availableLabels}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          showArchived={showArchived}
          onShowArchivedChange={setShowArchived}
        />
      </div>

      {/* Board ou Lista */}
      {viewMode === "kanban" ? (
        <KanbanBoard
          project={project}
          tasks={sortedTasks}
          timeEntries={timeEntries}
          onTaskUpdate={handleTaskUpdate}
          onTaskClick={handleTaskClick}
          onAddTask={handleAddTask}
          onColumnsChange={handleColumnsChange}
          onDuplicateTask={handleDuplicateTask}
          onArchiveTask={handleArchiveTask}
          selectedTasks={selectedTasks}
          onSelectTask={handleSelectTask}
        />
      ) : (
        <>
          <div className="mb-4">
            <Button onClick={() => handleAddTask("todo")}>
              <Plus className="mr-2 h-4 w-4" />
              Nova Tarefa
            </Button>
          </div>
          <ListView
            tasks={sortedTasks}
            columns={columns}
            onTaskClick={handleTaskClick}
            onTaskUpdate={handleTaskUpdate}
            onDuplicateTask={handleDuplicateTask}
            onArchiveTask={handleArchiveTask}
            onStartTimer={handleStartTimer}
            selectedTasks={selectedTasks}
            onSelectTask={handleSelectTask}
            getTaskTime={getTaskTime}
          />
        </>
      )}

      {/* Ações em lote */}
      <BulkActions
        selectedCount={selectedTasks.length}
        onClearSelection={handleClearSelection}
        onBulkDelete={handleBulkDelete}
        onBulkArchive={handleBulkArchive}
        onBulkMoveToColumn={handleBulkMoveToColumn}
        onBulkSetPriority={handleBulkSetPriority}
        columns={columns}
      />

      {/* Dialog de detalhes da tarefa */}
      <TaskDetailDialog
        open={taskDetailOpen}
        onOpenChange={setTaskDetailOpen}
        task={selectedTask}
        totalTime={selectedTask ? getTaskTime(selectedTask.id) : 0}
        onSave={handleTaskUpdate}
        onDelete={handleTaskDelete}
        onStartTimer={handleStartTimer}
        onDuplicate={handleDuplicateTask}
        onArchive={handleArchiveTask}
        allTasks={tasks}
      />

      {/* Dialog de adição rápida */}
      <QuickAddTask
        open={quickAddOpen}
        onOpenChange={setQuickAddOpen}
        projectId={projectId}
        columnId={quickAddColumnId}
        onSave={handleQuickAddSave}
      />

      {/* Confirmação de exclusão */}
      <AlertDialog open={!!deleteTaskId} onOpenChange={() => setDeleteTaskId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir tarefa?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todos os registros de tempo associados a esta tarefa serão mantidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirmação de exclusão em lote */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {selectedTasks.length} tarefa(s)?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todas as tarefas selecionadas serão permanentemente removidas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmBulkDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir Todas
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

// Mapeia coluna do Kanban para status da tarefa
function mapColumnToStatus(columnId: string): Task["status"] {
  switch (columnId) {
    case "backlog":
    case "todo":
      return "pendente"
    case "in_progress":
    case "review":
      return "em_progresso"
    case "done":
      return "concluida"
    default:
      return "pendente"
  }
}

