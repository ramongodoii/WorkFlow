"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Search, Filter, SortAsc, X, LayoutGrid, List, Archive } from "lucide-react"
import type { Label } from "@/lib/types"

interface KanbanFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  priorityFilter: string
  onPriorityChange: (value: string) => void
  sortBy: string
  onSortChange: (value: string) => void
  selectedLabels: string[]
  onLabelsChange: (labels: string[]) => void
  availableLabels: Label[]
  viewMode: "kanban" | "list"
  onViewModeChange: (mode: "kanban" | "list") => void
  showArchived: boolean
  onShowArchivedChange: (show: boolean) => void
}

export function KanbanFilters({
  search,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
  sortBy,
  onSortChange,
  selectedLabels,
  onLabelsChange,
  availableLabels,
  viewMode,
  onViewModeChange,
  showArchived,
  onShowArchivedChange,
}: KanbanFiltersProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const hasActiveFilters = search || priorityFilter !== "all" || selectedLabels.length > 0 || showArchived

  const clearFilters = () => {
    onSearchChange("")
    onPriorityChange("all")
    onLabelsChange([])
    onShowArchivedChange(false)
  }

  const FilterContent = () => (
    <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-3">
      {/* Priority Filter */}
      <Select value={priorityFilter} onValueChange={onPriorityChange}>
        <SelectTrigger className="w-full sm:w-[140px]">
          <Filter className="mr-2 h-4 w-4 shrink-0" />
          <SelectValue placeholder="Prioridade" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas</SelectItem>
          <SelectItem value="alta">Alta</SelectItem>
          <SelectItem value="media">Media</SelectItem>
          <SelectItem value="baixa">Baixa</SelectItem>
        </SelectContent>
      </Select>

      {/* Labels Filter */}
      {availableLabels.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full sm:w-auto bg-transparent justify-start">
              <Filter className="mr-2 h-4 w-4 shrink-0" />
              <span className="truncate">Etiquetas</span>
              {selectedLabels.length > 0 && (
                <Badge variant="secondary" className="ml-2 shrink-0">
                  {selectedLabels.length}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {availableLabels.map((label) => (
              <DropdownMenuCheckboxItem
                key={label.id}
                checked={selectedLabels.includes(label.id)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    onLabelsChange([...selectedLabels, label.id])
                  } else {
                    onLabelsChange(selectedLabels.filter((id) => id !== label.id))
                  }
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: label.color }} />
                  <span className="truncate">{label.name}</span>
                </div>
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {/* Sort */}
      <Select value={sortBy} onValueChange={onSortChange}>
        <SelectTrigger className="w-full sm:w-[160px]">
          <SortAsc className="mr-2 h-4 w-4 shrink-0" />
          <SelectValue placeholder="Ordenar" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="order">Ordem Manual</SelectItem>
          <SelectItem value="priority">Prioridade</SelectItem>
          <SelectItem value="dueDate">Data de Entrega</SelectItem>
          <SelectItem value="createdAt">Data de Criacao</SelectItem>
        </SelectContent>
      </Select>

      <Button
        variant={showArchived ? "secondary" : "outline"}
        className="w-full sm:w-auto"
        onClick={() => onShowArchivedChange(!showArchived)}
      >
        <Archive className="mr-2 h-4 w-4 shrink-0" />
        Arquivadas
      </Button>
    </div>
  )

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar tarefas..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* View mode toggle */}
        <div className="flex items-center border rounded-md shrink-0">
          <Button
            variant={viewMode === "kanban" ? "secondary" : "ghost"}
            size="sm"
            className="rounded-r-none px-2 sm:px-3"
            onClick={() => onViewModeChange("kanban")}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "secondary" : "ghost"}
            size="sm"
            className="rounded-l-none px-2 sm:px-3"
            onClick={() => onViewModeChange("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>

        {/* Mobile filter button */}
        <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="sm:hidden shrink-0 bg-transparent relative">
              <Filter className="h-4 w-4" />
              {hasActiveFilters && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-primary" />}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-auto max-h-[80vh]">
            <SheetHeader>
              <SheetTitle>Filtros</SheetTitle>
            </SheetHeader>
            <div className="py-4">
              <FilterContent />
              {hasActiveFilters && (
                <Button variant="ghost" onClick={clearFilters} className="w-full mt-3">
                  <X className="mr-1.5 h-4 w-4" />
                  Limpar Filtros
                </Button>
              )}
            </div>
          </SheetContent>
        </Sheet>

        {/* Desktop clear filters */}
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="hidden sm:flex shrink-0">
            <X className="mr-1 h-4 w-4" />
            Limpar
          </Button>
        )}
      </div>

      {/* Desktop filters */}
      <div className="hidden sm:block">
        <FilterContent />
      </div>
    </div>
  )
}
