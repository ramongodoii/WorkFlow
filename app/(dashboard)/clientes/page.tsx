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
import { ClientCard } from "@/components/clients/client-card"
import { ClientFormDialog } from "@/components/clients/client-form-dialog"
import { Plus, Search } from "lucide-react"
import { useClients, useProjects } from "@/hooks/use-appwrite-data"
import type { Client } from "@/lib/types"

export default function ClientsPage() {
  const { clients, isLoading: clientsLoading, addClient, updateClient, deleteClient } = useClients()
  const { projects, isLoading: projectsLoading } = useProjects()
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const isLoaded = !clientsLoading && !projectsLoading

  // Filtra clientes por busca
  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(search.toLowerCase()) ||
      client.email.toLowerCase().includes(search.toLowerCase()) ||
      client.company?.toLowerCase().includes(search.toLowerCase()),
  )

  // Salva cliente (novo ou editado)
  const handleSave = async (client: Client) => {
    try {
      if (editingClient) {
        await updateClient(client)
      } else {
        await addClient({
          name: client.name,
          email: client.email,
          phone: client.phone,
          company: client.company,
        })
      }
      setEditingClient(null)
      setDialogOpen(false)
    } catch (error) {
      console.error("Erro ao salvar cliente:", error)
      // Você pode adicionar um toast de erro aqui se quiser
    }
  }

  const handleEdit = (client: Client) => {
    setEditingClient(client)
    setDialogOpen(true)
  }

  const handleDelete = async () => {
    if (deleteId) {
      try {
        setIsDeleting(true)
        await deleteClient(deleteId)
        setDeleteId(null)
      } catch (error) {
        console.error("Erro ao deletar cliente:", error)
        // Você pode adicionar um toast de erro aqui se quiser
      } finally {
        setIsDeleting(false)
      }
    }
  }

  // Conta projetos de um cliente
  const getProjectCount = (clientId: string) => {
    return projects.filter((p) => p.clientId === clientId).length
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
          <h1 className="text-2xl font-bold text-foreground">Clientes</h1>
          <p className="text-muted-foreground">Gerencie seus clientes</p>
        </div>
        <Button
          onClick={() => {
            setEditingClient(null)
            setDialogOpen(true)
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Novo Cliente
        </Button>
      </div>

      {/* Busca */}
      <div className="mb-6">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar clientes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Lista de clientes */}
      {filteredClients.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-12">
          <p className="mb-2 text-muted-foreground">
            {search ? "Nenhum cliente encontrado" : "Nenhum cliente cadastrado"}
          </p>
          {!search && (
            <Button variant="outline" onClick={() => setDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar primeiro cliente
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredClients.map((client) => (
            <ClientCard
              key={client.id}
              client={client}
              projectCount={getProjectCount(client.id)}
              onEdit={() => handleEdit(client)}
              onDelete={() => setDeleteId(client.id)}
            />
          ))}
        </div>
      )}

      {/* Dialog de formulário */}
      <ClientFormDialog open={dialogOpen} onOpenChange={setDialogOpen} client={editingClient} onSave={handleSave} />

      {/* Dialog de confirmação de exclusão */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir cliente?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todos os projetos associados a este cliente permanecerão, mas sem cliente
              vinculado.
            </AlertDialogDescription>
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

