"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Play, Pause, Square } from "lucide-react"
import { formatDuration } from "@/lib/utils-format"
import type { TimeEntry, Task, Project } from "@/lib/types"

interface TimerDisplayProps {
  activeEntry: TimeEntry | null
  task?: Task
  project?: Project
  onStop: (entry: TimeEntry) => void
  onPause: () => void
  onResume: () => void
}

export function TimerDisplay({ activeEntry, task, project, onStop, onPause, onResume }: TimerDisplayProps) {
  const [elapsed, setElapsed] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (!activeEntry) {
      setElapsed(0)
      return
    }

    const startTime = new Date(activeEntry.startTime).getTime()
    const initialElapsed = Math.floor((Date.now() - startTime) / 1000) + (activeEntry.duration || 0)
    setElapsed(initialElapsed)

    if (isPaused) return

    const interval = setInterval(() => {
      const now = Date.now()
      const newElapsed = Math.floor((now - startTime) / 1000) + (activeEntry.duration || 0)
      setElapsed(newElapsed)
    }, 1000)

    return () => clearInterval(interval)
  }, [activeEntry, isPaused])

  const handleStop = useCallback(() => {
    if (activeEntry) {
      const now = new Date().toISOString()
      onStop({
        ...activeEntry,
        endTime: now,
        duration: elapsed,
        isRunning: false,
      })
    }
  }, [activeEntry, elapsed, onStop])

  const handlePauseToggle = useCallback(() => {
    if (isPaused) {
      onResume()
    } else {
      onPause()
    }
    setIsPaused(!isPaused)
  }, [isPaused, onPause, onResume])

  if (!activeEntry) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Cronômetro</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-8">
          <p className="mb-4 text-center text-muted-foreground">
            Nenhum cronômetro ativo. Selecione uma tarefa para iniciar.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-2 sm:pb-4">
        <CardTitle className="text-base sm:text-lg">Cronômetro Ativo</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center px-3 sm:px-6">
        <div className="mb-2 text-center">
          <p className="font-medium text-sm sm:text-base truncate max-w-full">{task?.title || "Sem tarefa"}</p>
          <p className="text-xs sm:text-sm text-muted-foreground truncate max-w-full">{project?.name || "Sem projeto"}</p>
        </div>
        <div className="my-4 sm:my-6 font-mono text-3xl sm:text-5xl font-bold tabular-nums tracking-tight">
          {formatDuration(elapsed)}
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
          <Button size="default" className="w-full sm:w-auto sm:size-lg" variant="outline" onClick={handlePauseToggle}>
            {isPaused ? (
              <>
                <Play className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                Continuar
              </>
            ) : (
              <>
                <Pause className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                Pausar
              </>
            )}
          </Button>
          <Button size="default" className="w-full sm:w-auto sm:size-lg" variant="destructive" onClick={handleStop}>
            <Square className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
            Parar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
