"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { GripVertical, Trash2, Plus } from "lucide-react"
import type { KanbanColumn } from "@/lib/types"
import { LABEL_COLORS } from "@/lib/types"
import { generateId } from "@/lib/utils-format"
import { cn } from "@/lib/utils"

interface ColumnManagerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  columns: KanbanColumn[]
  onColumnsChange: (columns: KanbanColumn[]) => void
}

export function ColumnManager({ open, onOpenChange, columns, onColumnsChange }: ColumnManagerProps) {
  const [localColumns, setLocalColumns] = useState<KanbanColumn[]>(columns)

  const handleSave = () => {
    onColumnsChange(localColumns)
    onOpenChange(false)
  }

  const handleAddColumn = () => {
    const newColumn: KanbanColumn = {
      id: generateId(),
      title: "Nova Coluna",
      color: LABEL_COLORS[Math.floor(Math.random() * LABEL_COLORS.length)],
      order: localColumns.length,
    }
    setLocalColumns([...localColumns, newColumn])
  }

  const handleUpdateColumn = (id: string, updates: Partial<KanbanColumn>) => {
    setLocalColumns(localColumns.map((col) => (col.id === id ? { ...col, ...updates } : col)))
  }

  const handleDeleteColumn = (id: string) => {
    if (localColumns.length <= 1) return
    setLocalColumns(localColumns.filter((col) => col.id !== id).map((col, idx) => ({ ...col, order: idx })))
  }

  const handleMoveColumn = (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1
    if (newIndex < 0 || newIndex >= localColumns.length) return

    const sorted = [...localColumns].sort((a, b) => a.order - b.order)
    const [removed] = sorted.splice(index, 1)
    sorted.splice(newIndex, 0, removed)
    setLocalColumns(sorted.map((col, idx) => ({ ...col, order: idx })))
  }

  const sortedColumns = [...localColumns].sort((a, b) => a.order - b.order)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Gerenciar Colunas</DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-4">
          {sortedColumns.map((column, index) => (
            <div key={column.id} className="flex items-center gap-2 rounded-lg border bg-card p-3">
              <div className="flex flex-col gap-0.5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5"
                  onClick={() => handleMoveColumn(index, "up")}
                  disabled={index === 0}
                >
                  <GripVertical className="h-3 w-3 rotate-90" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5"
                  onClick={() => handleMoveColumn(index, "down")}
                  disabled={index === sortedColumns.length - 1}
                >
                  <GripVertical className="h-3 w-3 rotate-90" />
                </Button>
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <button
                    className="h-8 w-8 rounded-md border-2 transition-transform hover:scale-105"
                    style={{ backgroundColor: column.color }}
                  />
                </PopoverTrigger>
                <PopoverContent className="w-auto p-2" align="start">
                  <div className="grid grid-cols-6 gap-1">
                    {LABEL_COLORS.map((color) => (
                      <button
                        key={color}
                        className={cn(
                          "h-6 w-6 rounded-md transition-transform hover:scale-110",
                          column.color === color && "ring-2 ring-offset-2",
                        )}
                        style={{ backgroundColor: color }}
                        onClick={() => handleUpdateColumn(column.id, { color })}
                      />
                    ))}
                  </div>
                </PopoverContent>
              </Popover>

              <Input
                value={column.title}
                onChange={(e) => handleUpdateColumn(column.id, { title: e.target.value })}
                className="flex-1"
              />

              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={() => handleDeleteColumn(column.id)}
                disabled={localColumns.length <= 1}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        <Button variant="outline" onClick={handleAddColumn} className="w-full bg-transparent">
          <Plus className="mr-2 h-4 w-4" />
          Adicionar Coluna
        </Button>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar Alteracoes</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
