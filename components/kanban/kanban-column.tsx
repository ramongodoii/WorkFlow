"use client"

import { memo, useMemo, useCallback } from "react"
import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, ChevronDown, ChevronRight } from "lucide-react"
import { KanbanCard } from "./kanban-card"
import type { Task, KanbanColumn as KanbanColumnType, TimeEntry } from "@/lib/types"
import { cn } from "@/lib/utils"

interface KanbanColumnProps {
  column: KanbanColumnType
  tasks: Task[]
  timeEntries: TimeEntry[]
  onTaskClick: (task: Task) => void
  onAddTask: () => void
  getTaskTime: (taskId: string) => number
  onToggleCollapse: () => void
  onDuplicateTask: (task: Task) => void
  onArchiveTask: (task: Task) => void
  selectedTasks: string[]
  onSelectTask: (taskId: string, selected: boolean) => void
  allTasks: Task[]
}

// Memoizado para evitar re-renderizações quando outras colunas mudam
export const KanbanColumn = memo(function KanbanColumn({
  column,
  tasks,
  onTaskClick,
  onAddTask,
  getTaskTime,
  onToggleCollapse,
  onDuplicateTask,
  onArchiveTask,
  selectedTasks,
  onSelectTask,
  allTasks,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  })

  const isCollapsed = column.isCollapsed

  // Memoiza IDs das tarefas para o SortableContext
  const taskIds = useMemo(() => tasks.map((t) => t.id), [tasks])

  if (isCollapsed) {
    return (
      <div
        className="flex h-fit w-12 shrink-0 cursor-pointer flex-col items-center rounded-lg bg-muted/50 p-2 snap-center"
        onClick={onToggleCollapse}
      >
        <div className="mb-2 h-3 w-3 rounded-full" style={{ backgroundColor: column.color }} />
        <span className="writing-mode-vertical text-sm font-medium text-foreground whitespace-nowrap [writing-mode:vertical-lr] rotate-180">
          {column.title}
        </span>
        <Badge variant="secondary" className="mt-2 text-xs">
          {tasks.length}
        </Badge>
        <ChevronRight className="mt-2 h-4 w-4 text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex w-[85vw] min-w-[280px] max-w-[320px] shrink-0 flex-col rounded-lg bg-muted/50 snap-center sm:w-72 md:w-80 md:max-w-none">
      <div
        className="flex items-center justify-between rounded-t-lg px-3 py-2"
        style={{ backgroundColor: `${column.color}20` }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button onClick={onToggleCollapse} className="hover:opacity-70 shrink-0">
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>
          <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: column.color }} />
          <h3 className="font-medium text-foreground text-sm sm:text-base truncate">{column.title}</h3>
          <Badge variant="secondary" className="text-xs shrink-0">
            {tasks.length}
          </Badge>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={onAddTask}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-[200px] flex-1 flex-col gap-2 p-2 transition-colors",
          "max-h-[60vh] sm:max-h-[calc(100vh-300px)] overflow-y-auto",
          isOver && "bg-primary/5",
        )}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <KanbanCard
              key={task.id}
              task={task}
              totalTime={getTaskTime(task.id)}
              onClick={() => onTaskClick(task)}
              onDuplicate={() => onDuplicateTask(task)}
              onArchive={() => onArchiveTask(task)}
              isSelected={selectedTasks.includes(task.id)}
              onSelect={(selected) => onSelectTask(task.id, selected)}
              allTasks={allTasks}
            />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/20 py-8">
            <p className="text-xs sm:text-sm text-muted-foreground text-center px-2">Arraste tarefas aqui</p>
          </div>
        )}
      </div>
    </div>
  )
})
