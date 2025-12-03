"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Play } from "lucide-react"
import type { Task, Project } from "@/lib/types"

interface QuickStartProps {
  tasks: Task[]
  projects: Project[]
  onStart: (task: Task) => void
  disabled: boolean
}

export function QuickStart({ tasks, projects, onStart, disabled }: QuickStartProps) {
  const activeTasks = tasks.filter((t) => t.status !== "concluida").slice(0, 5)

  if (activeTasks.length === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Início Rápido</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 px-3 sm:px-6">
        {activeTasks.map((task) => {
          const project = projects.find((p) => p.id === task.projectId)
          return (
            <div key={task.id} className="flex flex-col sm:flex-row sm:items-center justify-between rounded-lg border border-border p-3 gap-2 sm:gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-sm sm:text-base">{task.title}</p>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">{project?.name || "Sem projeto"}</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => onStart(task)} disabled={disabled} className="w-full sm:w-auto shrink-0">
                <Play className="mr-1 h-3 w-3" />
                Iniciar
              </Button>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
