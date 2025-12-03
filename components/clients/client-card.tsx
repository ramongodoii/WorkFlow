"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreVertical, Pencil, Trash2, Mail, Phone, Building } from "lucide-react"
import type { Client } from "@/lib/types"
import { formatDate } from "@/lib/utils-format"

interface ClientCardProps {
  client: Client
  projectCount: number
  onEdit: () => void
  onDelete: () => void
}

export function ClientCard({ client, projectCount, onEdit, onDelete }: ClientCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
        <div className="min-w-0 flex-1 pr-2">
          <CardTitle className="text-base sm:text-lg truncate">{client.name}</CardTitle>
          {client.company && (
            <div className="mt-1 flex items-center gap-1 text-xs sm:text-sm text-muted-foreground">
              <Building className="h-3 w-3 shrink-0" />
              <span className="truncate">{client.company}</span>
            </div>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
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
      <CardContent className="space-y-2 px-3 sm:px-6 pb-3 sm:pb-6">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
          <Mail className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" />
          <a href={`mailto:${client.email}`} className="hover:text-foreground truncate">
            {client.email}
          </a>
        </div>
        {client.phone && (
          <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <Phone className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" />
            <a href={`tel:${client.phone}`} className="hover:text-foreground">
              {client.phone}
            </a>
          </div>
        )}
        <div className="flex items-center justify-between pt-2 text-[10px] sm:text-xs text-muted-foreground">
          <span>{projectCount} projeto(s)</span>
          <span className="truncate ml-2">Desde {formatDate(client.createdAt)}</span>
        </div>
      </CardContent>
    </Card>
  )
}
