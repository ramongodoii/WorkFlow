"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2 } from "lucide-react"
import type { Budget, BudgetItem, Client } from "@/lib/types"
import { generateId, formatCurrency } from "@/lib/utils-format"

interface BudgetFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clients: Client[]
  onSave: (budget: Budget) => void
}

export function BudgetFormDialog({ open, onOpenChange, clients, onSave }: BudgetFormDialogProps) {
  const [formData, setFormData] = useState({
    clientId: "",
    projectName: "",
    notes: "",
    validUntil: "",
  })

  const [items, setItems] = useState<BudgetItem[]>([{ id: generateId(), description: "", hours: 0, rate: 0 }])

  useEffect(() => {
    if (open) {
      const defaultDate = new Date()
      defaultDate.setDate(defaultDate.getDate() + 30)
      setFormData({
        clientId: "",
        projectName: "",
        notes: "",
        validUntil: defaultDate.toISOString().split("T")[0],
      })
      setItems([{ id: generateId(), description: "", hours: 0, rate: 0 }])
    }
  }, [open])

  const addItem = () => {
    setItems([...items, { id: generateId(), description: "", hours: 0, rate: 0 }])
  }

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter((item) => item.id !== id))
    }
  }

  const updateItem = (id: string, field: keyof BudgetItem, value: string | number) => {
    setItems(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
  }

  const total = items.reduce((acc, item) => acc + item.hours * item.rate, 0)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const budget: Budget = {
      id: generateId(),
      clientId: formData.clientId,
      projectName: formData.projectName,
      items: items.filter((item) => item.description && item.hours > 0),
      notes: formData.notes,
      validUntil: formData.validUntil,
      createdAt: new Date().toISOString(),
    }
    onSave(budget)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Novo Orçamento</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="client">Cliente *</Label>
              <Select
                value={formData.clientId}
                onValueChange={(value) => setFormData({ ...formData, clientId: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="projectName">Nome do Projeto *</Label>
              <Input
                id="projectName"
                value={formData.projectName}
                onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                placeholder="Nome do projeto"
                required
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Itens do Orçamento</Label>
              <Button type="button" variant="outline" size="sm" onClick={addItem}>
                <Plus className="mr-1 h-4 w-4" />
                Adicionar Item
              </Button>
            </div>
            <div className="space-y-3">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-border p-3"
                >
                  {/* Mobile: layout empilhado */}
                  <div className="space-y-3 sm:hidden">
                    <div className="space-y-1">
                      <Label className="text-xs">Descrição</Label>
                      <Input
                        value={item.description}
                        onChange={(e) => updateItem(item.id, "description", e.target.value)}
                        placeholder="Descrição do serviço"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Horas</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.5"
                          value={item.hours || ""}
                          onChange={(e) => updateItem(item.id, "hours", Number.parseFloat(e.target.value) || 0)}
                          placeholder="0"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Valor/Hora</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.rate || ""}
                          onChange={(e) => updateItem(item.id, "rate", Number.parseFloat(e.target.value) || 0)}
                          placeholder="R$ 0,00"
                        />
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-1">
                      <span className="text-xs text-muted-foreground">
                        Subtotal: {formatCurrency(item.hours * item.rate)}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 text-muted-foreground hover:text-destructive"
                        onClick={() => removeItem(item.id)}
                        disabled={items.length === 1}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Remover
                      </Button>
                    </div>
                  </div>
                  
                  {/* Desktop: layout em grid */}
                  <div className="hidden sm:grid gap-3 sm:grid-cols-[1fr_80px_100px_40px]">
                    <div className="space-y-1">
                      <Label className="text-xs">Descrição</Label>
                      <Input
                        value={item.description}
                        onChange={(e) => updateItem(item.id, "description", e.target.value)}
                        placeholder="Descrição do serviço"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Horas</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.5"
                        value={item.hours || ""}
                        onChange={(e) => updateItem(item.id, "hours", Number.parseFloat(e.target.value) || 0)}
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Valor/Hora</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.rate || ""}
                        onChange={(e) => updateItem(item.id, "rate", Number.parseFloat(e.target.value) || 0)}
                        placeholder="R$ 0,00"
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-muted-foreground hover:text-destructive"
                        onClick={() => removeItem(item.id)}
                        disabled={items.length === 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end border-t border-border pt-3">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-xl font-bold">{formatCurrency(total)}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="validUntil">Válido até</Label>
            <Input
              id="validUntil"
              type="date"
              value={formData.validUntil}
              onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Condições de pagamento, prazo de entrega, etc."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!formData.clientId || !formData.projectName}>
              Criar Orçamento
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
