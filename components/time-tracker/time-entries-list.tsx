"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { formatDuration, formatDate } from "@/lib/utils-format"
import type { TimeEntry, Task, Project } from "@/lib/types"

interface TimeEntriesListProps {
  entries: TimeEntry[]
  tasks: Task[]
  projects: Project[]
  onDelete: (id: string) => void
}

export function TimeEntriesList({ entries, tasks, projects, onDelete }: TimeEntriesListProps) {
  // Filtra apenas entradas finalizadas (não rodando e com endTime)
  const sortedEntries = [...entries]
    .filter((e) => !e.isRunning && e.endTime !== null)
    .sort((a, b) => {
      // Garante que endTime não é null (já filtrado acima)
      const timeA = a.endTime ? new Date(a.endTime).getTime() : 0
      const timeB = b.endTime ? new Date(b.endTime).getTime() : 0
      return timeB - timeA
    })

  const groupedByDate = sortedEntries.reduce(
    (acc, entry) => {
      // Garante que endTime não é null (já filtrado acima)
      if (entry.endTime) {
        const date = entry.endTime.split("T")[0]
        if (!acc[date]) acc[date] = []
        acc[date].push(entry)
      }
      return acc
    },
    {} as Record<string, TimeEntry[]>,
  )

  if (sortedEntries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Tempo</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground">Nenhum registro de tempo ainda</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Histórico de Tempo</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {Object.entries(groupedByDate).map(([date, dayEntries]) => {
          const totalDuration = dayEntries.reduce((acc, e) => acc + e.duration, 0)
          return (
            <div key={date}>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-medium">{formatDate(date)}</h3>
                <span className="text-sm text-muted-foreground">Total: {formatDuration(totalDuration)}</span>
              </div>
              <div className="space-y-2">
                {dayEntries.map((entry) => {
                  const task = tasks.find((t) => t.id === entry.taskId)
                  const project = projects.find((p) => p.id === entry.projectId)
                  return (
                    <div
                      key={entry.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between rounded-lg border border-border p-3 gap-2 sm:gap-0"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-sm sm:text-base">{entry.description || task?.title || "Sem descrição"}</p>
                        <p className="text-xs sm:text-sm text-muted-foreground truncate">{project?.name || "Sem projeto"}</p>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3 sm:ml-4">
                        <span className="font-mono text-sm font-medium">{formatDuration(entry.duration)}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                          onClick={() => onDelete(entry.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Excluir</span>
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
