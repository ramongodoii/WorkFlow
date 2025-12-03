"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Calendar, Clock, MoreHorizontal, Copy, Archive, Play, CheckSquare } from "lucide-react"
import type { Task, KanbanColumn } from "@/lib/types"
import { formatHours } from "@/lib/utils-format"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface ListViewProps {
  tasks: Task[]
  columns: KanbanColumn[]
  onTaskClick: (task: Task) => void
  onTaskUpdate: (task: Task) => void
  onDuplicateTask: (task: Task) => void
  onArchiveTask: (task: Task) => void
  onStartTimer: (task: Task) => void
  selectedTasks: string[]
  onSelectTask: (taskId: string, selected: boolean) => void
  getTaskTime: (taskId: string) => number
}

const priorityConfig = {
  baixa: { className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300", label: "Baixa" },
  media: { className: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300", label: "Media" },
  alta: { className: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300", label: "Alta" },
}

export function ListView({
  tasks,
  columns,
  onTaskClick,
  onTaskUpdate,
  onDuplicateTask,
  onArchiveTask,
  onStartTimer,
  selectedTasks,
  onSelectTask,
  getTaskTime,
}: ListViewProps) {
  const getColumnForTask = (task: Task) => {
    return columns.find((col) => col.id === task.columnId) || columns[0]
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <CheckSquare className="h-12 w-12 mb-4 opacity-50" />
        <p>Nenhuma tarefa encontrada</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {/* Header - hidden on mobile */}
      <div className="hidden sm:grid sm:grid-cols-12 gap-4 px-4 py-2 text-xs font-medium text-muted-foreground uppercase">
        <div className="col-span-1"></div>
        <div className="col-span-4">Tarefa</div>
        <div className="col-span-2">Coluna</div>
        <div className="col-span-1">Prioridade</div>
        <div className="col-span-2">Prazo</div>
        <div className="col-span-1">Tempo</div>
        <div className="col-span-1"></div>
      </div>

      {tasks.map((task) => {
        const column = getColumnForTask(task)
        const totalTime = getTaskTime(task.id)
        const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "concluida"
        const completedSubtasks = task.subtasks?.filter((s) => s.completed).length || 0
        const totalSubtasks = task.subtasks?.length || 0
        const subtaskProgress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0

        return (
          <Card
            key={task.id}
            className={cn(
              "p-3 sm:p-4 hover:shadow-md transition-shadow cursor-pointer",
              task.isArchived && "opacity-60",
              selectedTasks.includes(task.id) && "ring-2 ring-primary",
            )}
            onClick={() => onTaskClick(task)}
          >
            {/* Mobile layout */}
            <div className="sm:hidden space-y-2">
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={selectedTasks.includes(task.id)}
                  onCheckedChange={(checked) => onSelectTask(task.id, checked as boolean)}
                  onClick={(e) => e.stopPropagation()}
                  className="mt-1"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm line-clamp-2">{task.title}</h4>
                  {task.description && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{task.description}</p>
                  )}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation()
                        onStartTimer(task)
                      }}
                    >
                      <Play className="mr-2 h-4 w-4" />
                      Iniciar Timer
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation()
                        onDuplicateTask(task)
                      }}
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Duplicar
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation()
                        onArchiveTask(task)
                      }}
                      className="text-amber-600"
                    >
                      <Archive className="mr-2 h-4 w-4" />
                      {task.isArchived ? "Desarquivar" : "Arquivar"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="flex flex-wrap items-center gap-2 pl-7">
                <Badge variant="outline" className="text-xs" style={{ borderColor: column.color, color: column.color }}>
                  {column.title}
                </Badge>
                <Badge variant="secondary" className={cn("text-xs", priorityConfig[task.priority].className)}>
                  {priorityConfig[task.priority].label}
                </Badge>
                {task.dueDate && (
                  <span className={cn("text-xs flex items-center gap-1", isOverdue && "text-destructive")}>
                    <Calendar className="h-3 w-3" />
                    {format(new Date(task.dueDate), "dd/MM", { locale: ptBR })}
                  </span>
                )}
                {totalTime > 0 && (
                  <span className="text-xs flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {formatHours(totalTime)}
                  </span>
                )}
              </div>

              {totalSubtasks > 0 && (
                <div className="pl-7">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                    <CheckSquare className="h-3 w-3" />
                    <span>
                      {completedSubtasks}/{totalSubtasks}
                    </span>
                  </div>
                  <Progress value={subtaskProgress} className="h-1" />
                </div>
              )}
            </div>

            {/* Desktop layout */}
            <div className="hidden sm:grid sm:grid-cols-12 gap-4 items-center">
              <div className="col-span-1">
                <Checkbox
                  checked={selectedTasks.includes(task.id)}
                  onCheckedChange={(checked) => onSelectTask(task.id, checked as boolean)}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              <div className="col-span-4 min-w-0">
                <h4 className="font-medium text-sm truncate">{task.title}</h4>
                {task.labels && task.labels.length > 0 && (
                  <div className="flex gap-1 mt-1">
                    {task.labels.slice(0, 3).map((label) => (
                      <div
                        key={label.id}
                        className="h-2 w-4 rounded-full"
                        style={{ backgroundColor: label.color }}
                        title={label.name}
                      />
                    ))}
                  </div>
                )}
                {totalSubtasks > 0 && (
                  <div className="flex items-center gap-2 mt-1">
                    <Progress value={subtaskProgress} className="h-1 w-16" />
                    <span className="text-xs text-muted-foreground">
                      {completedSubtasks}/{totalSubtasks}
                    </span>
                  </div>
                )}
              </div>
              <div className="col-span-2">
                <Badge variant="outline" className="text-xs" style={{ borderColor: column.color, color: column.color }}>
                  {column.title}
                </Badge>
              </div>
              <div className="col-span-1">
                <Badge variant="secondary" className={cn("text-xs", priorityConfig[task.priority].className)}>
                  {priorityConfig[task.priority].label}
                </Badge>
              </div>
              <div className="col-span-2">
                {task.dueDate ? (
                  <span className={cn("text-sm flex items-center gap-1", isOverdue && "text-destructive")}>
                    <Calendar className="h-3 w-3" />
                    {format(new Date(task.dueDate), "dd MMM yyyy", { locale: ptBR })}
                  </span>
                ) : (
                  <span className="text-sm text-muted-foreground">-</span>
                )}
              </div>
              <div className="col-span-1">
                <span className="text-sm flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {formatHours(totalTime)}
                </span>
              </div>
              <div className="col-span-1 flex justify-end">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation()
                        onStartTimer(task)
                      }}
                    >
                      <Play className="mr-2 h-4 w-4" />
                      Iniciar Timer
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation()
                        onDuplicateTask(task)
                      }}
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Duplicar
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation()
                        onArchiveTask(task)
                      }}
                      className="text-amber-600"
                    >
                      <Archive className="mr-2 h-4 w-4" />
                      {task.isArchived ? "Desarquivar" : "Arquivar"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
