"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import { Database, Trash2, RefreshCw, CheckCircle, AlertTriangle } from "lucide-react"
import { seedSampleData, clearAllData } from "@/lib/seed-data"

export function SeedDataButton() {
  const [open, setOpen] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  const handleSeedData = () => {
    seedSampleData()
    setSuccess("Dados de exemplo carregados com sucesso!")
    setTimeout(() => {
      setSuccess(null)
      setOpen(false)
      window.location.reload()
    }, 1500)
  }

  const handleClearData = () => {
    clearAllData()
    setConfirmClear(false)
    setSuccess("Todos os dados foram removidos!")
    setTimeout(() => {
      setSuccess(null)
      setOpen(false)
      window.location.reload()
    }, 1500)
  }

  const handleResetData = () => {
    clearAllData()
    seedSampleData()
    setSuccess("Dados resetados com sucesso!")
    setTimeout(() => {
      setSuccess(null)
      setOpen(false)
      window.location.reload()
    }, 1500)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2 bg-transparent">
            <Database className="h-4 w-4" />
            <span className="hidden sm:inline">Dados de Exemplo</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Gerenciar Dados</DialogTitle>
            <DialogDescription>
              Carregue dados de exemplo para testar o sistema ou limpe todos os dados existentes.
            </DialogDescription>
          </DialogHeader>

          {success ? (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <CheckCircle className="h-12 w-12 text-green-500" />
              <p className="text-center font-medium">{success}</p>
            </div>
          ) : (
            <div className="space-y-4 py-4">
              <div className="rounded-lg border p-4 space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <Database className="h-4 w-4" />
                  Dados de Exemplo
                </h4>
                <p className="text-sm text-muted-foreground">
                  Inclui 3 clientes, 3 projetos com tarefas organizadas em Kanban, entradas de tempo e orçamentos para
                  você testar todas as funcionalidades.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={handleSeedData} className="gap-2">
                    <Database className="h-4 w-4" />
                    Carregar Dados
                  </Button>
                  <Button onClick={handleResetData} variant="secondary" className="gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Resetar Dados
                  </Button>
                </div>
              </div>

              <div className="rounded-lg border border-destructive/50 p-4 space-y-3">
                <h4 className="font-medium flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-4 w-4" />
                  Zona de Perigo
                </h4>
                <p className="text-sm text-muted-foreground">
                  Remove permanentemente todos os clientes, projetos, tarefas, entradas de tempo e orçamentos.
                </p>
                <Button variant="destructive" onClick={() => setConfirmClear(true)} className="gap-2">
                  <Trash2 className="h-4 w-4" />
                  Limpar Tudo
                </Button>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tem certeza absoluta?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todos os seus dados serão permanentemente removidos do armazenamento
              local.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleClearData}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Sim, limpar tudo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
