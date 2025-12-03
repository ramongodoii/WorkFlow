import type { Client, Project, Task, TimeEntry, Budget, Label } from "./types"

const STORAGE_KEYS = {
  clients: "workflow_clients",
  projects: "workflow_projects",
  tasks: "workflow_tasks",
  timeEntries: "workflow_time_entries",
  budgets: "workflow_budgets",
  activeTimer: "workflow_active_timer",
  labels: "workflow_labels",
} as const

function getItem<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue
  const item = localStorage.getItem(key)
  return item ? JSON.parse(item) : defaultValue
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") return
  localStorage.setItem(key, JSON.stringify(value))
}

// Clients
export function getClients(): Client[] {
  return getItem<Client[]>(STORAGE_KEYS.clients, [])
}

export function saveClients(clients: Client[]): void {
  setItem(STORAGE_KEYS.clients, clients)
}

export function addClient(client: Client): void {
  const clients = getClients()
  clients.push(client)
  saveClients(clients)
}

export function updateClient(client: Client): void {
  const clients = getClients()
  const index = clients.findIndex((c) => c.id === client.id)
  if (index !== -1) {
    clients[index] = client
    saveClients(clients)
  }
}

export function deleteClient(id: string): void {
  const clients = getClients().filter((c) => c.id !== id)
  saveClients(clients)
}

// Projects
export function getProjects(): Project[] {
  return getItem<Project[]>(STORAGE_KEYS.projects, [])
}

export function saveProjects(projects: Project[]): void {
  setItem(STORAGE_KEYS.projects, projects)
}

export function addProject(project: Project): void {
  const projects = getProjects()
  projects.push(project)
  saveProjects(projects)
}

export function updateProject(project: Project): void {
  const projects = getProjects()
  const index = projects.findIndex((p) => p.id === project.id)
  if (index !== -1) {
    projects[index] = project
    saveProjects(projects)
  }
}

export function deleteProject(id: string): void {
  const projects = getProjects().filter((p) => p.id !== id)
  saveProjects(projects)
}

// Tasks
export function getTasks(): Task[] {
  return getItem<Task[]>(STORAGE_KEYS.tasks, [])
}

export function saveTasks(tasks: Task[]): void {
  setItem(STORAGE_KEYS.tasks, tasks)
}

export function addTask(task: Task): void {
  const tasks = getTasks()
  tasks.push(task)
  saveTasks(tasks)
}

export function updateTask(task: Task): void {
  const tasks = getTasks()
  const index = tasks.findIndex((t) => t.id === task.id)
  if (index !== -1) {
    tasks[index] = task
    saveTasks(tasks)
  }
}

export function deleteTask(id: string): void {
  const tasks = getTasks().filter((t) => t.id !== id)
  saveTasks(tasks)
}

// Time Entries
export function getTimeEntries(): TimeEntry[] {
  return getItem<TimeEntry[]>(STORAGE_KEYS.timeEntries, [])
}

export function saveTimeEntries(entries: TimeEntry[]): void {
  setItem(STORAGE_KEYS.timeEntries, entries)
}

export function addTimeEntry(entry: TimeEntry): void {
  const entries = getTimeEntries()
  entries.push(entry)
  saveTimeEntries(entries)
}

export function updateTimeEntry(entry: TimeEntry): void {
  const entries = getTimeEntries()
  const index = entries.findIndex((e) => e.id === entry.id)
  if (index !== -1) {
    entries[index] = entry
    saveTimeEntries(entries)
  }
}

export function deleteTimeEntry(id: string): void {
  const entries = getTimeEntries().filter((e) => e.id !== id)
  saveTimeEntries(entries)
}

export function getActiveTimer(): TimeEntry | null {
  return getItem<TimeEntry | null>(STORAGE_KEYS.activeTimer, null)
}

export function setActiveTimer(entry: TimeEntry | null): void {
  setItem(STORAGE_KEYS.activeTimer, entry)
}

// Budgets
export function getBudgets(): Budget[] {
  return getItem<Budget[]>(STORAGE_KEYS.budgets, [])
}

export function saveBudgets(budgets: Budget[]): void {
  setItem(STORAGE_KEYS.budgets, budgets)
}

export function addBudget(budget: Budget): void {
  const budgets = getBudgets()
  budgets.push(budget)
  saveBudgets(budgets)
}

export function deleteBudget(id: string): void {
  const budgets = getBudgets().filter((b) => b.id !== id)
  saveBudgets(budgets)
}

// Labels
export function getLabels(): Label[] {
  return getItem<Label[]>(STORAGE_KEYS.labels, [])
}

export function saveLabels(labels: Label[]): void {
  setItem(STORAGE_KEYS.labels, labels)
}

export function addLabel(label: Label): void {
  const labels = getLabels()
  labels.push(label)
  saveLabels(labels)
}

export function deleteLabel(id: string): void {
  const labels = getLabels().filter((l) => l.id !== id)
  saveLabels(labels)
}
