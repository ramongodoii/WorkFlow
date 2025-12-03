"use client"

import { useState, useCallback, useMemo } from "react"
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core"
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import { KanbanColumn } from "./kanban-column"
import { KanbanCard } from "./kanban-card"
import { ColumnManager } from "./column-manager"
import { Button } from "@/components/ui/button"
import { Plus, Settings } from "lucide-react"
import type { Task, Project, KanbanColumn as KanbanColumnType, TimeEntry } from "@/lib/types"
import { DEFAULT_KANBAN_COLUMNS } from "@/lib/types"
import { generateId } from "@/lib/utils-format"

interface KanbanBoardProps {
  project: Project
  tasks: Task[]
  timeEntries: TimeEntry[]
  onTaskUpdate: (task: Task) => void
  onTaskClick: (task: Task) => void
  onAddTask: (columnId: string) => void
  onColumnsChange: (columns: KanbanColumnType[]) => void
  onDuplicateTask: (task: Task) => void
  onArchiveTask: (task: Task) => void
  selectedTasks: string[]
  onSelectTask: (taskId: string, selected: boolean) => void
}

export function KanbanBoard({
  project,
  tasks,
  timeEntries,
  onTaskUpdate,
  onTaskClick,
  onAddTask,
  onColumnsChange,
  onDuplicateTask,
  onArchiveTask,
  selectedTasks,
  onSelectTask,
}: KanbanBoardProps) {
  const columns = project.kanbanColumns || DEFAULT_KANBAN_COLUMNS
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [columnManagerOpen, setColumnManagerOpen] = useState(false)

  // Sensores otimizados para ativação rápida do drag
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        // Distância mínima muito pequena - ativa quase instantaneamente
        distance: 3,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        // Touch ativa imediatamente com movimento mínimo
        delay: 0,
        tolerance: 3,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  // Pré-calcula tarefas por coluna para evitar recálculos em cada render
  const tasksByColumn = useMemo(() => {
    const map = new Map<string, Task[]>()
    columns.forEach((col) => map.set(col.id, []))
    
    tasks.forEach((task) => {
      if (task.isArchived) return
      const columnId = task.columnId || mapStatusToColumn(task.status)
      const columnTasks = map.get(columnId) || []
      columnTasks.push(task)
      map.set(columnId, columnTasks)
    })
    
    // Ordena as tarefas em cada coluna
    map.forEach((columnTasks, columnId) => {
      columnTasks.sort((a, b) => (a.order || 0) - (b.order || 0))
    })
    
    return map
  }, [tasks, columns])

  // Pré-calcula tempo por tarefa
  const taskTimeMap = useMemo(() => {
    const map = new Map<string, number>()
    timeEntries.forEach((e) => {
      if (!e.isRunning && e.taskId) {
        const current = map.get(e.taskId) || 0
        map.set(e.taskId, current + e.duration)
      }
    })
    return map
  }, [timeEntries])

  const getTasksByColumn = useCallback(
    (columnId: string) => {
      return tasksByColumn.get(columnId) || []
    },
    [tasksByColumn],
  )

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id)
    if (task) setActiveTask(task)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const activeTask = tasks.find((t) => t.id === activeId)
    if (!activeTask) return

    const isOverColumn = columns.some((col) => col.id === overId)
    if (isOverColumn) {
      const activeColumnId = activeTask.columnId || mapStatusToColumn(activeTask.status)
      if (activeColumnId !== overId) {
        const updatedTask = {
          ...activeTask,
          columnId: overId,
          status: mapColumnToStatus(overId),
          updatedAt: new Date().toISOString(),
        }
        onTaskUpdate(updatedTask)
      }
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTask(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    if (activeId === overId) return

    const activeTask = tasks.find((t) => t.id === activeId)
    const overTask = tasks.find((t) => t.id === overId)

    if (!activeTask) return

    if (overTask) {
      const activeColumnId = activeTask.columnId || mapStatusToColumn(activeTask.status)
      const overColumnId = overTask.columnId || mapStatusToColumn(overTask.status)

      if (activeColumnId === overColumnId) {
        const columnTasks = getTasksByColumn(activeColumnId)
        const oldIndex = columnTasks.findIndex((t) => t.id === activeId)
        const newIndex = columnTasks.findIndex((t) => t.id === overId)

        const reorderedTasks = arrayMove(columnTasks, oldIndex, newIndex)
        reorderedTasks.forEach((task, index) => {
          if (task.order !== index) {
            onTaskUpdate({ ...task, order: index, updatedAt: new Date().toISOString() })
          }
        })
      } else {
        const updatedTask = {
          ...activeTask,
          columnId: overColumnId,
          status: mapColumnToStatus(overColumnId),
          updatedAt: new Date().toISOString(),
        }
        onTaskUpdate(updatedTask)
      }
    }
  }

  // Usa o mapa pré-calculado ao invés de filtrar toda vez
  const getTaskTime = useCallback((taskId: string) => {
    return taskTimeMap.get(taskId) || 0
  }, [taskTimeMap])

  const handleToggleCollapse = (columnId: string) => {
    const updatedColumns = columns.map((col) => (col.id === columnId ? { ...col, isCollapsed: !col.isCollapsed } : col))
    onColumnsChange(updatedColumns)
  }

  const handleAddColumn = () => {
    const newColumn: KanbanColumnType = {
      id: generateId(),
      title: "Nova Coluna",
      color: "#6b7280",
      order: columns.length,
    }
    onColumnsChange([...columns, newColumn])
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-3 overflow-x-auto pb-4 snap-x snap-mandatory md:snap-none">
          {columns
            .sort((a, b) => a.order - b.order)
            .map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={getTasksByColumn(column.id)}
                timeEntries={timeEntries}
                onTaskClick={onTaskClick}
                onAddTask={() => onAddTask(column.id)}
                getTaskTime={getTaskTime}
                onToggleCollapse={() => handleToggleCollapse(column.id)}
                onDuplicateTask={onDuplicateTask}
                onArchiveTask={onArchiveTask}
                selectedTasks={selectedTasks}
                onSelectTask={onSelectTask}
                allTasks={tasks}
              />
            ))}

          <div className="flex shrink-0 flex-col gap-2 snap-center">
            <Button variant="outline" className="h-10 w-64 border-dashed bg-transparent" onClick={handleAddColumn}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Coluna
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setColumnManagerOpen(true)}>
              <Settings className="mr-2 h-4 w-4" />
              Gerenciar Colunas
            </Button>
          </div>
        </div>

        <DragOverlay dropAnimation={{
          duration: 150,
          easing: "cubic-bezier(0.25, 1, 0.5, 1)",
        }}>
          {activeTask && (
            <KanbanCard
              task={activeTask}
              totalTime={getTaskTime(activeTask.id)}
              onClick={() => {}}
              isDragging
              allTasks={tasks}
            />
          )}
        </DragOverlay>
      </DndContext>

      <ColumnManager
        open={columnManagerOpen}
        onOpenChange={setColumnManagerOpen}
        columns={columns}
        onColumnsChange={onColumnsChange}
      />
    </>
  )
}

function mapStatusToColumn(status: Task["status"]): string {
  switch (status) {
    case "pendente":
      return "todo"
    case "em_progresso":
      return "in_progress"
    case "concluida":
      return "done"
    default:
      return "todo"
  }
}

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
