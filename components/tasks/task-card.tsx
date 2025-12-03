"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreVertical, Pencil, Trash2, FolderKanban, Clock, Play } from "lucide-react"
import type { Task, Project } from "@/lib/types"
import { formatHours } from "@/lib/utils-format"
import { cn } from "@/lib/utils"

interface TaskCardProps {
  task: Task
  project?: Project
  totalTime: number
  onEdit: () => void
  onDelete: () => void
  onStartTimer: () => void
}

const statusConfig = {
  pendente: { label: "Pendente", className: "bg-secondary text-secondary-foreground" },
  em_progresso: { label: "Em Progresso", className: "bg-primary text-primary-foreground" },
  concluida: { label: "Concluída", className: "bg-emerald-500 text-white" },
}

const priorityConfig = {
  baixa: { label: "Baixa", className: "border-emerald-500 text-emerald-600" },
  media: { label: "Média", className: "border-amber-500 text-amber-600" },
  alta: { label: "Alta", className: "border-red-500 text-red-600" },
}

export function TaskCard({ task, project, totalTime, onEdit, onDelete, onStartTimer }: TaskCardProps) {
  const status = statusConfig[task.status]
  const priority = priorityConfig[task.priority]

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
        <div className="space-y-1 min-w-0 flex-1 pr-2">
          <CardTitle className="text-sm sm:text-base truncate">{task.title}</CardTitle>
          <div className="flex flex-wrap gap-1 sm:gap-2">
            <Badge className={cn("font-normal text-xs", status.className)}>{status.label}</Badge>
            <Badge variant="outline" className={cn("font-normal text-xs", priority.className)}>
              {priority.label}
            </Badge>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">Abrir menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDelete} className="text-destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-3 px-3 sm:px-6 pb-3 sm:pb-6">
        {task.description && <p className="line-clamp-2 text-xs sm:text-sm text-muted-foreground">{task.description}</p>}
        {project && (
          <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <FolderKanban className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" />
            <span className="truncate">{project.name}</span>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-border pt-3 gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground shrink-0" />
            <span>{formatHours(totalTime)}</span>
          </div>
          <Button size="sm" variant="outline" onClick={onStartTimer} disabled={task.status === "concluida"} className="shrink-0">
            <Play className="mr-1 h-3 w-3" />
            <span className="hidden sm:inline">Iniciar</span>
            <span className="sm:hidden">▶</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
