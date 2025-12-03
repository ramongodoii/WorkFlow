"use client"

import { memo } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreVertical, Pencil, Trash2, User, Clock, Kanban } from "lucide-react"
import type { Project, Client } from "@/lib/types"
import { formatCurrency, formatHours } from "@/lib/utils-format"
import { cn } from "@/lib/utils"

interface ProjectCardProps {
  project: Project
  client?: Client
  totalHours: number
  onEdit: () => void
  onDelete: () => void
}

const statusConfig = {
  planejamento: { label: "Planejamento", className: "bg-secondary text-secondary-foreground" },
  em_andamento: { label: "Em Andamento", className: "bg-primary text-primary-foreground" },
  pausado: { label: "Pausado", className: "bg-amber-500 text-white" },
  concluido: { label: "Concluído", className: "bg-emerald-500 text-white" },
}

// Memoizado para evitar re-renderizações desnecessárias
export const ProjectCard = memo(function ProjectCard({ project, client, totalHours, onEdit, onDelete }: ProjectCardProps) {
  const status = statusConfig[project.status]
  const earnings = (totalHours / 3600) * project.hourlyRate

  return (
    <Card className="group relative transition-shadow hover:shadow-md">
      <Link href={`/projetos/${project.id}`} className="absolute inset-0 z-0" />

      <CardHeader className="flex flex-row items-start justify-between pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
        <div className="space-y-1 min-w-0 flex-1 pr-2">
          <CardTitle className="text-base sm:text-lg truncate">{project.name}</CardTitle>
          <Badge className={cn("font-normal text-xs", status.className)}>{status.label}</Badge>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative z-10 h-8 w-8 shrink-0">
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">Abrir menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDelete} className="text-destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-3 px-3 sm:px-6 pb-3 sm:pb-6">
        {project.description && <p className="line-clamp-2 text-xs sm:text-sm text-muted-foreground">{project.description}</p>}
        {client && (
          <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <User className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" />
            <span className="truncate">{client.name}</span>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-border pt-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground shrink-0" />
            <span>{formatHours(totalHours)}</span>
          </div>
          <div className="text-xs sm:text-sm font-medium">{formatCurrency(earnings)}</div>
        </div>
        <div className="flex items-center justify-between">
          <div className="text-[10px] sm:text-xs text-muted-foreground">{formatCurrency(project.hourlyRate)}/hora</div>
          <div className="flex items-center gap-1 text-[10px] sm:text-xs text-primary opacity-100 sm:opacity-0 transition-opacity group-hover:opacity-100">
            <Kanban className="h-3 w-3" />
            <span>Ver Kanban</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
})
