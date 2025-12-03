"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { BudgetCard } from "@/components/budgets/budget-card"
import { BudgetFormDialog } from "@/components/budgets/budget-form-dialog"
import { generateBudgetPDF } from "@/components/budgets/budget-pdf-generator"
import { Plus, Search } from "lucide-react"
import { useBudgets, useClients } from "@/hooks/use-appwrite-data"
import type { Budget } from "@/lib/types"

export default function BudgetsPage() {
  const { budgets, isLoading: budgetsLoading, addBudget, deleteBudget } = useBudgets()
  const { clients, isLoading: clientsLoading } = useClients()
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const isLoaded = !budgetsLoading && !clientsLoading

  // Filtra orçamentos por busca
  const filteredBudgets = budgets.filter(
    (budget) =>
      budget.projectName.toLowerCase().includes(search.toLowerCase()) ||
      clients
        .find((c) => c.id === budget.clientId)
        ?.name.toLowerCase()
        .includes(search.toLowerCase()),
  )

  // Salva novo orçamento
  const handleSave = async (budget: Budget) => {
    try {
      await addBudget({
        clientId: budget.clientId,
        projectName: budget.projectName,
        items: budget.items,
        notes: budget.notes,
        validUntil: budget.validUntil,
      })
      setDialogOpen(false)
    } catch (error) {
      console.error("Erro ao salvar orçamento:", error)
    }
  }

  const handleDelete = async () => {
    if (deleteId) {
      try {
        setIsDeleting(true)
        await deleteBudget(deleteId)
        setDeleteId(null)
      } catch (error) {
        console.error("Erro ao deletar orçamento:", error)
      } finally {
        setIsDeleting(false)
      }
    }
  }

  // Gera PDF do orçamento
  const handleDownload = (budget: Budget) => {
    const client = clients.find((c) => c.id === budget.clientId)
    generateBudgetPDF(budget, client)
  }

  if (!isLoaded) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="relative h-8 w-8">
          <div className="absolute inset-0 rounded-full border-2 border-muted/30" />
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary" />
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Cabeçalho */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Orçamentos</h1>
          <p className="text-muted-foreground">Crie e gerencie seus orçamentos</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Orçamento
        </Button>
      </div>

      {/* Busca */}
      <div className="mb-6">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar orçamentos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Lista de orçamentos */}
      {filteredBudgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-12">
          <p className="mb-2 text-muted-foreground">
            {search ? "Nenhum orçamento encontrado" : "Nenhum orçamento criado"}
          </p>
          {!search && (
            <Button variant="outline" onClick={() => setDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Criar primeiro orçamento
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBudgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              client={clients.find((c) => c.id === budget.clientId)}
              onDownload={() => handleDownload(budget)}
              onDelete={() => setDeleteId(budget.id)}
            />
          ))}
        </div>
      )}

      {/* Dialog de formulário */}
      <BudgetFormDialog open={dialogOpen} onOpenChange={setDialogOpen} clients={clients} onSave={handleSave} />

      {/* Dialog de confirmação de exclusão */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir orçamento?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

