"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreVertical, FileDown, Trash2, User, Calendar } from "lucide-react"
import type { Budget, Client } from "@/lib/types"
import { formatCurrency, formatDate } from "@/lib/utils-format"

interface BudgetCardProps {
  budget: Budget
  client?: Client
  onDownload: () => void
  onDelete: () => void
}

export function BudgetCard({ budget, client, onDownload, onDelete }: BudgetCardProps) {
  const total = budget.items.reduce((acc, item) => acc + item.hours * item.rate, 0)
  const isExpired = new Date(budget.validUntil) < new Date()

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div className="space-y-1">
          <CardTitle className="text-lg">{budget.projectName}</CardTitle>
          {isExpired && (
            <Badge variant="outline" className="border-destructive text-destructive">
              Expirado
            </Badge>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">Abrir menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onDownload}>
              <FileDown className="mr-2 h-4 w-4" />
              Baixar PDF
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDelete} className="text-destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-3">
        {client && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="h-4 w-4" />
            {client.name}
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          Válido até {formatDate(budget.validUntil)}
        </div>
        <div className="border-t border-border pt-3">
          <p className="text-sm text-muted-foreground">{budget.items.length} item(ns)</p>
          <p className="text-xl font-bold">{formatCurrency(total)}</p>
        </div>
        <Button variant="outline" className="w-full bg-transparent" onClick={onDownload}>
          <FileDown className="mr-2 h-4 w-4" />
          Baixar PDF
        </Button>
      </CardContent>
    </Card>
  )
}
