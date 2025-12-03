export interface Client {
  id: string
  name: string
  email: string
  phone: string
  company?: string
  createdAt: string
}

export interface Project {
  id: string
  name: string
  description: string
  clientId: string
  status: "planejamento" | "em_andamento" | "pausado" | "concluido"
  hourlyRate: number
  createdAt: string
  updatedAt: string
  kanbanColumns?: KanbanColumn[]
}

export interface KanbanColumn {
  id: string
  title: string
  color: string
  order: number
  isCollapsed?: boolean // Added collapse state
}

export interface Label {
  id: string
  name: string
  color: string
}

export interface Subtask {
  id: string
  title: string
  completed: boolean
}

export interface TaskComment {
  id: string
  taskId: string
  content: string
  createdAt: string
}

export interface Task {
  id: string
  projectId: string
  title: string
  description: string
  status: "pendente" | "em_progresso" | "concluida"
  priority: "baixa" | "media" | "alta"
  createdAt: string
  updatedAt: string
  columnId?: string
  order?: number
  labels?: Label[]
  subtasks?: Subtask[]
  comments?: TaskComment[]
  dueDate?: string
  estimatedHours?: number
  isArchived?: boolean
  blockedBy?: string[] // IDs of tasks that block this one
  attachments?: TaskAttachment[]
}

export interface TaskAttachment {
  id: string
  name: string
  url: string
  type: "link" | "file"
  createdAt: string
}

export interface TimeEntry {
  id: string
  taskId: string
  projectId: string
  startTime: string
  endTime: string | null
  duration: number
  description: string
  isRunning: boolean
}

export interface BudgetItem {
  id: string
  description: string
  hours: number
  rate: number
}

export interface Budget {
  id: string
  clientId: string
  projectName: string
  items: BudgetItem[]
  notes: string
  validUntil: string
  createdAt: string
}

export const DEFAULT_KANBAN_COLUMNS: KanbanColumn[] = [
  { id: "backlog", title: "Backlog", color: "#6b7280", order: 0 },
  { id: "todo", title: "A Fazer", color: "#3b82f6", order: 1 },
  { id: "in_progress", title: "Em Progresso", color: "#f59e0b", order: 2 },
  { id: "review", title: "Em Revisão", color: "#8b5cf6", order: 3 },
  { id: "done", title: "Concluído", color: "#10b981", order: 4 },
]

export const LABEL_COLORS = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#84cc16",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#d946ef",
  "#ec4899",
]
