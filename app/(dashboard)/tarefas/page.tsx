"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { TaskCard } from "@/components/tasks/task-card"
import { Plus, Search } from "lucide-react"
import { useTasks, useProjects, useTimeEntries } from "@/hooks/use-appwrite-data"
import type { Task } from "@/lib/types"
import { ID } from "@/lib/appwrite-config"

// Dynamic import para o dialog de formulário (carregado apenas quando necessário)
const TaskFormDialog = dynamic(() => import("@/components/tasks/task-form-dialog").then((mod) => ({ default: mod.TaskFormDialog })), {
  ssr: false,
})

export default function TasksPage() {
  const router = useRouter()
  const { tasks, isLoading: tasksLoading, addTask, updateTask, deleteTask } = useTasks()
  const { projects, isLoading: projectsLoading } = useProjects()
  const { timeEntries, isLoading: timeEntriesLoading, addTimeEntry, setActiveTimer } = useTimeEntries()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [projectFilter, setProjectFilter] = useState("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const isLoaded = !tasksLoading && !projectsLoading && !timeEntriesLoading

  // Filtra tarefas por busca, status e projeto
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === "all" || task.status === statusFilter
    const matchesProject = projectFilter === "all" || task.projectId === projectFilter
    return matchesSearch && matchesStatus && matchesProject
  })

  // Salva tarefa (nova ou editada)
  const handleSave = async (task: Task) => {
    try {
      if (editingTask) {
        await updateTask(task)
      } else {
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
      }
      setEditingTask(null)
      setDialogOpen(false)
    } catch (error) {
      console.error("Erro ao salvar tarefa:", error)
    }
  }

  const handleEdit = (task: Task) => {
    setEditingTask(task)
    setDialogOpen(true)
  }

  const handleDelete = async () => {
    if (deleteId) {
      try {
        setIsDeleting(true)
        await deleteTask(deleteId)
        setDeleteId(null)
      } catch (error) {
        console.error("Erro ao deletar tarefa:", error)
      } finally {
        setIsDeleting(false)
      }
    }
  }

  // Inicia timer para uma tarefa
  const handleStartTimer = async (task: Task) => {
    try {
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
  }

  // Calcula tempo total de uma tarefa
  const getTotalTime = (taskId: string) => {
    return timeEntries.filter((e) => e.taskId === taskId && !e.isRunning).reduce((acc, e) => acc + e.duration, 0)
  }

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

  return (
    <>
      {/* Cabeçalho */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tarefas</h1>
          <p className="text-muted-foreground">Gerencie suas tarefas</p>
        </div>
        <Button
          onClick={() => {
            setEditingTask(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Nova Tarefa
        </Button>
      </div>

      {/* Filtros */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar tarefas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="pendente">Pendente</SelectItem>
            <SelectItem value="em_progresso">Em Progresso</SelectItem>
            <SelectItem value="concluida">Concluída</SelectItem>
          </SelectContent>
        </Select>
        <Select value={projectFilter} onValueChange={setProjectFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Projeto" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os projetos</SelectItem>
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Lista de tarefas */}
      {filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-12">
          <p className="mb-2 text-muted-foreground">
            {search || statusFilter !== "all" || projectFilter !== "all"
              ? "Nenhuma tarefa encontrada"
              : "Nenhuma tarefa cadastrada"}
          </p>
          {!search && statusFilter === "all" && projectFilter === "all" && (
            <Button variant="outline" onClick={() => setDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar primeira tarefa
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              project={projects.find((p) => p.id === task.projectId)}
              totalTime={getTotalTime(task.id)}
              onEdit={() => handleEdit(task)}
              onDelete={() => setDeleteId(task.id)}
              onStartTimer={() => handleStartTimer(task)}
            />
          ))}
        </div>
      )}

      {/* Dialog de formulário */}
      <TaskFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        task={editingTask}
        projects={projects}
        onSave={handleSave}
      />

      {/* Dialog de confirmação de exclusão */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir tarefa?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todos os registros de tempo associados a esta tarefa serão perdidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

