"use client"

import { useState, useMemo, useCallback } from "react"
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
import { ProjectCard } from "@/components/projects/project-card"
import { ProjectFormDialog } from "@/components/projects/project-form-dialog"
import { Plus, Search } from "lucide-react"
import { useProjects, useClients, useTimeEntries } from "@/hooks/use-appwrite-data"
import type { Project } from "@/lib/types"

export default function ProjectsPage() {
  const { projects, isLoading: projectsLoading, addProject, updateProject, deleteProject } = useProjects()
  const { clients, isLoading: clientsLoading } = useClients()
  const { timeEntries, isLoading: timeEntriesLoading } = useTimeEntries()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const isLoaded = !projectsLoading && !clientsLoading && !timeEntriesLoading

  // Mapa de clientes para acesso O(1)
  const clientsMap = useMemo(() => {
    return new Map(clients.map((c) => [c.id, c]))
  }, [clients])

  // Pré-calcula horas por projeto para evitar recálculos
  const hoursPerProject = useMemo(() => {
    const map = new Map<string, number>()
    timeEntries.forEach((e) => {
      if (!e.isRunning) {
        const current = map.get(e.projectId) || 0
        map.set(e.projectId, current + e.duration)
      }
    })
    return map
  }, [timeEntries])

  // Filtra projetos com useMemo para evitar recálculos
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch = project.name.toLowerCase().includes(search.toLowerCase())
      const matchesStatus = statusFilter === "all" || project.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [projects, search, statusFilter])

  // Salva projeto (novo ou editado)
  const handleSave = useCallback(
    async (project: Project) => {
      try {
        if (editingProject) {
          await updateProject(project)
        } else {
          await addProject({
            name: project.name,
            description: project.description,
            clientId: project.clientId,
            status: project.status,
            hourlyRate: project.hourlyRate,
            kanbanColumns: project.kanbanColumns || [],
          })
        }
        setEditingProject(null)
        setDialogOpen(false)
      } catch (error) {
        console.error("Erro ao salvar projeto:", error)
      }
    },
    [editingProject, addProject, updateProject]
  )

  const handleEdit = useCallback((project: Project) => {
    setEditingProject(project)
    setDialogOpen(true)
  }, [])

  const handleDelete = useCallback(async () => {
    if (deleteId) {
      try {
        setIsDeleting(true)
        await deleteProject(deleteId)
        setDeleteId(null)
      } catch (error) {
        console.error("Erro ao deletar projeto:", error)
      } finally {
        setIsDeleting(false)
      }
    }
  }, [deleteId, deleteProject])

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
          <h1 className="text-2xl font-bold text-foreground">Projetos</h1>
          <p className="text-muted-foreground">Gerencie seus projetos</p>
        </div>
        <Button
          onClick={() => {
            setEditingProject(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Novo Projeto
        </Button>
      </div>

      {/* Filtros */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar projetos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filtrar por status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="planejamento">Planejamento</SelectItem>
            <SelectItem value="em_andamento">Em Andamento</SelectItem>
            <SelectItem value="pausado">Pausado</SelectItem>
            <SelectItem value="concluido">Concluído</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lista de projetos */}
      {filteredProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-12">
          <p className="mb-2 text-muted-foreground">
            {search || statusFilter !== "all" ? "Nenhum projeto encontrado" : "Nenhum projeto cadastrado"}
          </p>
          {!search && statusFilter === "all" && (
            <Button variant="outline" onClick={() => setDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar primeiro projeto
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              client={clientsMap.get(project.clientId)}
              totalHours={hoursPerProject.get(project.id) || 0}
              onEdit={() => handleEdit(project)}
              onDelete={() => setDeleteId(project.id)}
            />
          ))}
        </div>
      )}

      {/* Dialog de formulário */}
      <ProjectFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        project={editingProject}
        clients={clients}
        onSave={handleSave}
      />

      {/* Dialog de confirmação de exclusão */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir projeto?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todas as tarefas e registros de tempo associados a este projeto serão
              perdidos.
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

