"use client"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { ChevronDown, Trash2, Archive, Tag, MoveRight, X } from "lucide-react"
import type { KanbanColumn } from "@/lib/types"

interface BulkActionsProps {
  selectedCount: number
  onClearSelection: () => void
  onBulkDelete: () => void
  onBulkArchive: () => void
  onBulkMoveToColumn: (columnId: string) => void
  onBulkSetPriority: (priority: "baixa" | "media" | "alta") => void
  columns: KanbanColumn[]
}

export function BulkActions({
  selectedCount,
  onClearSelection,
  onBulkDelete,
  onBulkArchive,
  onBulkMoveToColumn,
  onBulkSetPriority,
  columns,
}: BulkActionsProps) {
  if (selectedCount === 0) return null

  return (
    <>
      <div className="fixed bottom-4 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50 rounded-lg border bg-background/95 backdrop-blur-sm shadow-lg">
        {/* Mobile: layout vertical compacto */}
        <div className="sm:hidden p-3 space-y-3">
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="font-medium">
              {selectedCount} selecionada{selectedCount > 1 ? "s" : ""}
            </Badge>
            <Button variant="ghost" size="sm" onClick={onClearSelection}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {/* Move to column */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="w-full justify-between bg-transparent">
                  <span className="flex items-center">
                    <MoveRight className="mr-1.5 h-4 w-4" />
                    Mover
                  </span>
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {columns.map((column) => (
                  <DropdownMenuItem key={column.id} onClick={() => onBulkMoveToColumn(column.id)}>
                    <div className="h-3 w-3 rounded-full mr-2" style={{ backgroundColor: column.color }} />
                    {column.title}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Set priority */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="w-full justify-between bg-transparent">
                  <span className="flex items-center">
                    <Tag className="mr-1.5 h-4 w-4" />
                    Prioridade
                  </span>
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => onBulkSetPriority("alta")}>
                  <Badge className="bg-red-100 text-red-700">Alta</Badge>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onBulkSetPriority("media")}>
                  <Badge className="bg-amber-100 text-amber-700">Media</Badge>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onBulkSetPriority("baixa")}>
                  <Badge className="bg-emerald-100 text-emerald-700">Baixa</Badge>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Archive */}
            <Button variant="outline" size="sm" onClick={onBulkArchive} className="w-full bg-transparent">
              <Archive className="mr-1.5 h-4 w-4" />
              Arquivar
            </Button>

            {/* Delete */}
            <Button
              variant="outline"
              size="sm"
              onClick={onBulkDelete}
              className="w-full text-destructive hover:text-destructive bg-transparent"
            >
              <Trash2 className="mr-1.5 h-4 w-4" />
              Excluir
            </Button>
          </div>
        </div>

        {/* Desktop: layout horizontal */}
        <div className="hidden sm:flex items-center gap-2 p-3">
          <Badge variant="secondary" className="font-medium">
            {selectedCount} selecionada{selectedCount > 1 ? "s" : ""}
          </Badge>

          <div className="h-4 w-px bg-border" />

          {/* Move to column */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                <MoveRight className="h-4 w-4" />
                Mover
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {columns.map((column) => (
                <DropdownMenuItem key={column.id} onClick={() => onBulkMoveToColumn(column.id)}>
                  <div className="h-3 w-3 rounded-full mr-2" style={{ backgroundColor: column.color }} />
                  {column.title}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Set priority */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1 bg-transparent">
                <Tag className="h-4 w-4" />
                Prioridade
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => onBulkSetPriority("alta")}>
                <Badge className="bg-red-100 text-red-700">Alta</Badge>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onBulkSetPriority("media")}>
                <Badge className="bg-amber-100 text-amber-700">Media</Badge>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onBulkSetPriority("baixa")}>
                <Badge className="bg-emerald-100 text-emerald-700">Baixa</Badge>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Archive */}
          <Button variant="outline" size="sm" onClick={onBulkArchive} className="gap-1 bg-transparent">
            <Archive className="h-4 w-4" />
            Arquivar
          </Button>

          {/* Delete */}
          <Button
            variant="outline"
            size="sm"
            onClick={onBulkDelete}
            className="gap-1 text-destructive hover:text-destructive bg-transparent"
          >
            <Trash2 className="h-4 w-4" />
            Excluir
          </Button>

          <div className="h-4 w-px bg-border" />

          {/* Clear selection */}
          <Button variant="ghost" size="sm" onClick={onClearSelection}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </>
  )
}
