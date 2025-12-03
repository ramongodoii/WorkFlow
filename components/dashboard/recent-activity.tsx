"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDateTime, formatDuration } from "@/lib/utils-format"
import type { TimeEntry, Project, Task } from "@/lib/types"

interface RecentActivityProps {
  entries: TimeEntry[]
  projects: Project[]
  tasks: Task[]
}

export function RecentActivity({ entries, projects, tasks }: RecentActivityProps) {
  const recentEntries = entries
    .filter((e) => !e.isRunning)
    .sort((a, b) => new Date(b.endTime!).getTime() - new Date(a.endTime!).getTime())
    .slice(0, 5)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Atividade Recente</CardTitle>
      </CardHeader>
      <CardContent>
        {recentEntries.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma atividade registrada</p>
        ) : (
          <div className="space-y-4">
            {recentEntries.map((entry) => {
              const project = projects.find((p) => p.id === entry.projectId)
              const task = tasks.find((t) => t.id === entry.taskId)
              return (
                <div key={entry.id} className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{task?.title || "Sem tarefa"}</p>
                    <p className="truncate text-xs text-muted-foreground">{project?.name || "Sem projeto"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{formatDuration(entry.duration)}</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(entry.endTime!)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
