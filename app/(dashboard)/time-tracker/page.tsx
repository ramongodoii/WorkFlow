"use client"

import { useState, useEffect, useCallback } from "react"
import dynamic from "next/dynamic"
import { Button } from "@/components/ui/button"
import { TimerDisplay } from "@/components/time-tracker/timer-display"
import { TimeEntriesList } from "@/components/time-tracker/time-entries-list"
import { QuickStart } from "@/components/time-tracker/quick-start"
import { Plus } from "lucide-react"
import { useTasks, useProjects, useTimeEntries } from "@/hooks/use-appwrite-data"
import type { TimeEntry } from "@/lib/types"

// Dynamic import para o dialog de entrada manual (carregado apenas quando necessário)
const ManualEntryDialog = dynamic(() => import("@/components/time-tracker/manual-entry-dialog").then((mod) => ({ default: mod.ManualEntryDialog })), {
  ssr: false,
})

export default function TimeTrackerPage() {
  const { tasks, isLoading: tasksLoading } = useTasks()
  const { projects, isLoading: projectsLoading } = useProjects()
  const {
    timeEntries,
    isLoading: timeEntriesLoading,
    addTimeEntry,
    updateTimeEntry,
    deleteTimeEntry,
    getActiveTimer,
    setActiveTimer,
  } = useTimeEntries()
  const [activeEntry, setActiveEntry] = useState<TimeEntry | null>(null)
  const [manualDialogOpen, setManualDialogOpen] = useState(false)

  // Carrega o timer ativo
  useEffect(() => {
    const loadActiveTimer = async () => {
      if (!timeEntriesLoading) {
        const active = await getActiveTimer()
        setActiveEntry(active)
      }
    }
    loadActiveTimer()
  }, [timeEntriesLoading, getActiveTimer])

  const isLoaded = !tasksLoading && !projectsLoading && !timeEntriesLoading

  // Inicia o timer para uma tarefa
  const handleStartTimer = useCallback(
    async (task: { id: string; projectId: string; title: string }) => {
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
        setActiveEntry(newEntry)
      } catch (error) {
        console.error("Erro ao iniciar timer:", error)
      }
    },
    [addTimeEntry, setActiveTimer],
  )

  // Para o timer
  const handleStopTimer = useCallback(
    async (entry: TimeEntry) => {
      try {
        const stoppedEntry = { ...entry, isRunning: false, endTime: new Date().toISOString() }
        await updateTimeEntry(stoppedEntry)
        await setActiveTimer(null)
        setActiveEntry(null)
      } catch (error) {
        console.error("Erro ao parar timer:", error)
      }
    },
    [updateTimeEntry, setActiveTimer],
  )

  const handlePauseTimer = useCallback(() => {
    // Lógica de pausa implementada no TimerDisplay
  }, [])

  const handleResumeTimer = useCallback(() => {
    // Lógica de retomada implementada no TimerDisplay
  }, [])

  // Adiciona entrada manual de tempo
  const handleManualEntry = useCallback(
    async (entry: Omit<TimeEntry, "id">) => {
      try {
        await addTimeEntry(entry)
      } catch (error) {
        console.error("Erro ao adicionar entrada manual:", error)
      }
    },
    [addTimeEntry],
  )

  // Deleta entrada de tempo
  const handleDeleteEntry = useCallback(
    async (id: string) => {
      try {
        await deleteTimeEntry(id)
      } catch (error) {
        console.error("Erro ao deletar entrada:", error)
      }
    },
    [deleteTimeEntry],
  )

  const activeTask = activeEntry ? tasks.find((t) => t.id === activeEntry.taskId) : undefined
  const activeProject = activeEntry ? projects.find((p) => p.id === activeEntry.projectId) : undefined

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
          <h1 className="text-2xl font-bold text-foreground">Time Tracker</h1>
          <p className="text-muted-foreground">Controle o tempo das suas tarefas</p>
        </div>
        <Button onClick={() => setManualDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Adicionar Tempo
        </Button>
      </div>

      {/* Conteúdo principal */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <TimerDisplay
            activeEntry={activeEntry}
            task={activeTask}
            project={activeProject}
            onStop={handleStopTimer}
            onPause={handlePauseTimer}
            onResume={handleResumeTimer}
          />
          <QuickStart tasks={tasks} projects={projects} onStart={handleStartTimer} disabled={!!activeEntry} />
        </div>
        <TimeEntriesList entries={timeEntries} tasks={tasks} projects={projects} onDelete={handleDeleteEntry} />
      </div>

      {/* Dialog de entrada manual */}
      <ManualEntryDialog
        open={manualDialogOpen}
        onOpenChange={setManualDialogOpen}
        tasks={tasks}
        projects={projects}
        onSave={handleManualEntry}
      />
    </>
  )
}

