"use client"

import { memo, useMemo } from "react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Calendar, Clock, MessageSquare, CheckSquare, MoreHorizontal, Copy, Archive, AlertTriangle } from "lucide-react"
import type { Task } from "@/lib/types"
import { formatHours } from "@/lib/utils-format"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface KanbanCardProps {
  task: Task
  totalTime: number
  onClick: () => void
  isDragging?: boolean
  onDuplicate?: () => void
  onArchive?: () => void
  isSelected?: boolean
  onSelect?: (selected: boolean) => void
  allTasks: Task[]
}

const priorityConfig = {
  baixa: { className: "bg-emerald-100 text-emerald-700", label: "Baixa" },
  media: { className: "bg-amber-100 text-amber-700", label: "Media" },
  alta: { className: "bg-red-100 text-red-700", label: "Alta" },
}

// Memoizado para evitar re-renderizações quando outras tarefas mudam
export const KanbanCard = memo(function KanbanCard({
  task,
  totalTime,
  onClick,
  isDragging,
  onDuplicate,
  onArchive,
  isSelected,
  onSelect,
  allTasks,
}: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: task.id })

  const isBeingDragged = isDragging || isSortableDragging

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  // Memoiza cálculos de subtarefas
  const { completedSubtasks, totalSubtasks, subtaskProgress } = useMemo(() => {
    const completed = task.subtasks?.filter((s) => s.completed).length || 0
    const total = task.subtasks?.length || 0
    return {
      completedSubtasks: completed,
      totalSubtasks: total,
      subtaskProgress: total > 0 ? (completed / total) * 100 : 0,
    }
  }, [task.subtasks])

  const commentsCount = task.comments?.length || 0

  // Memoiza verificação de atraso
  const isOverdue = useMemo(() => {
    return task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "concluida"
  }, [task.dueDate, task.status])

  // Memoiza verificação de bloqueios
  const { hasActiveBlockers, blockingTasksCount } = useMemo(() => {
    if (!task.blockedBy || task.blockedBy.length === 0) {
      return { hasActiveBlockers: false, blockingTasksCount: 0 }
    }
    const blockers = allTasks.filter((t) => task.blockedBy?.includes(t.id) && t.status !== "concluida")
    return { hasActiveBlockers: blockers.length > 0, blockingTasksCount: blockers.length }
  }, [task.blockedBy, allTasks])

  // Handler de clique - só abre se não estiver arrastando
  const handleCardClick = () => {
    if (!isBeingDragged) {
      onClick()
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={handleCardClick}
      className={cn(
        // Base styles
        "relative rounded-lg border bg-card p-3 select-none cursor-grab active:cursor-grabbing",
        // Touch action para mobile
        "touch-none",
        // Transições suaves
        "transition-shadow duration-150",
        // Hover
        "hover:shadow-md hover:border-muted-foreground/30",
        // Dragging state
        isBeingDragged && "z-50 rotate-2 scale-105 shadow-2xl border-primary opacity-90",
        // Selected state
        isSelected && "ring-2 ring-primary",
        // Blocked state
        hasActiveBlockers && "opacity-70 border-amber-500/50",
        // Grupo para hover effects
        "group",
      )}
    >
      {/* Header com checkbox, labels e menu */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {onSelect && (
            <Checkbox
              checked={isSelected}
              onCheckedChange={(checked) => onSelect(checked as boolean)}
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              className="mt-0.5 cursor-pointer"
            />
          )}

          {/* Labels */}
          {task.labels && task.labels.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {task.labels.slice(0, 3).map((label) => (
                <div
                  key={label.id}
                  className="h-2 w-6 rounded-full"
                  style={{ backgroundColor: label.color }}
                  title={label.name}
                />
              ))}
              {task.labels.length > 3 && (
                <span className="text-xs text-muted-foreground">+{task.labels.length - 3}</span>
              )}
            </div>
          )}
        </div>

        {(onDuplicate || onArchive) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button 
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-muted rounded cursor-pointer"
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              {onDuplicate && (
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation()
                    onDuplicate()
                  }}
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Duplicar
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              {onArchive && (
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation()
                    onArchive()
                  }}
                  className="text-amber-600"
                >
                  <Archive className="mr-2 h-4 w-4" />
                  Arquivar
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Alerta de bloqueio */}
      {hasActiveBlockers && (
        <div className="flex items-center gap-1 mb-2 text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
          <AlertTriangle className="h-3 w-3" />
          <span>Bloqueada por {blockingTasksCount} tarefa(s)</span>
        </div>
      )}

      {/* Título */}
      <h4 className="mb-2 text-sm font-medium text-foreground line-clamp-2">{task.title}</h4>

      {/* Descrição */}
      {task.description && (
        <p className="mb-2 text-xs text-muted-foreground line-clamp-2">{task.description}</p>
      )}

      {/* Subtarefas */}
      {totalSubtasks > 0 && (
        <div className="mb-2 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <CheckSquare className="h-3 w-3" />
              Subtarefas
            </span>
            <span>
              {completedSubtasks}/{totalSubtasks}
            </span>
          </div>
          <Progress value={subtaskProgress} className="h-1.5" />
        </div>
      )}

      {/* Badge de prioridade */}
      <Badge variant="secondary" className={cn("text-xs", priorityConfig[task.priority].className)}>
        {priorityConfig[task.priority].label}
      </Badge>

      {/* Meta info */}
      <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-muted-foreground">
        {/* Tempo */}
        {(totalTime > 0 || task.estimatedHours) && (
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>
              {formatHours(totalTime)}
              {task.estimatedHours && <span className="text-muted-foreground/70">/{task.estimatedHours}h</span>}
            </span>
          </div>
        )}

        {/* Data de vencimento */}
        {task.dueDate && (
          <div className={cn("flex items-center gap-1", isOverdue && "text-destructive font-medium")}>
            <Calendar className="h-3 w-3" />
            <span>{format(new Date(task.dueDate), "dd MMM", { locale: ptBR })}</span>
          </div>
        )}

        {/* Comentários */}
        {commentsCount > 0 && (
          <div className="flex items-center gap-1">
            <MessageSquare className="h-3 w-3" />
            <span>{commentsCount}</span>
          </div>
        )}
      </div>
    </div>
  )
})
