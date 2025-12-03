"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { TimeEntry, Task, Project } from "@/lib/types"
import { generateId } from "@/lib/utils-format"

interface ManualEntryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tasks: Task[]
  projects: Project[]
  onSave: (entry: TimeEntry) => void
}

export function ManualEntryDialog({ open, onOpenChange, tasks, projects, onSave }: ManualEntryDialogProps) {
  const [formData, setFormData] = useState({
    taskId: "",
    date: new Date().toISOString().split("T")[0],
    hours: "",
    minutes: "",
    description: "",
  })

  const [filteredTasks, setFilteredTasks] = useState<Task[]>([])

  useEffect(() => {
    if (open) {
      setFormData({
        taskId: "",
        date: new Date().toISOString().split("T")[0],
        hours: "",
        minutes: "",
        description: "",
      })
      setFilteredTasks(tasks)
    }
  }, [open, tasks])

  const handleTaskChange = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId)
    setFormData({
      ...formData,
      taskId,
      description: task?.title || "",
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const task = tasks.find((t) => t.id === formData.taskId)
    if (!task) return

    const hours = Number.parseInt(formData.hours) || 0
    const minutes = Number.parseInt(formData.minutes) || 0
    const duration = hours * 3600 + minutes * 60

    const startTime = new Date(`${formData.date}T09:00:00`).toISOString()
    const endTime = new Date(new Date(startTime).getTime() + duration * 1000).toISOString()

    const entry: TimeEntry = {
      id: generateId(),
      taskId: task.id,
      projectId: task.projectId,
      startTime,
      endTime,
      duration,
      description: formData.description,
      isRunning: false,
    }

    onSave(entry)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar Tempo Manual</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="task">Tarefa *</Label>
            <Select value={formData.taskId} onValueChange={handleTaskChange} required>
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma tarefa" />
              </SelectTrigger>
              <SelectContent>
                {filteredTasks.map((task) => {
                  const project = projects.find((p) => p.id === task.projectId)
                  return (
                    <SelectItem key={task.id} value={task.id}>
                      {task.title} {project ? `(${project.name})` : ""}
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">Data *</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="hours">Horas</Label>
              <Input
                id="hours"
                type="number"
                min="0"
                max="23"
                value={formData.hours}
                onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minutes">Minutos</Label>
              <Input
                id="minutes"
                type="number"
                min="0"
                max="59"
                value={formData.minutes}
                onChange={(e) => setFormData({ ...formData, minutes: e.target.value })}
                placeholder="0"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="O que você trabalhou?"
              rows={2}
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!formData.taskId || (!formData.hours && !formData.minutes)}>
              Adicionar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
