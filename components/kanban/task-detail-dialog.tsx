"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  CalendarIcon,
  Clock,
  Plus,
  Tag,
  Trash2,
  X,
  Send,
  CheckSquare,
  Copy,
  Archive,
  Link as LinkIcon,
  AlertTriangle,
  MoreHorizontal,
  Loader2,
} from "lucide-react"
import type { Task, Label as LabelType, Subtask, TaskComment, TaskAttachment } from "@/lib/types"
import { LABEL_COLORS } from "@/lib/types"
import { generateId, formatHours } from "@/lib/utils-format"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { cn } from "@/lib/utils"

interface TaskDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: Task | null
  totalTime: number
  onSave: (task: Task) => void
  onDelete: (taskId: string) => void
  onStartTimer: (task: Task) => void
  onDuplicate: (task: Task) => void
  onArchive: (task: Task) => void
  allTasks: Task[]
}

/**
 * Componente de diálogo para visualizar e editar detalhes de uma tarefa
 * Refatorado completamente para melhor UX, responsividade e funcionalidade
 */
export function TaskDetailDialog({
  open,
  onOpenChange,
  task,
  totalTime,
  onSave,
  onDelete,
  onStartTimer,
  onDuplicate,
  onArchive,
  allTasks,
}: TaskDetailDialogProps) {
  // Estado principal do formulário
  const [formData, setFormData] = useState<Task | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Estados para inputs temporários
  const [newSubtask, setNewSubtask] = useState("")
  const [newComment, setNewComment] = useState("")
  const [newLabelName, setNewLabelName] = useState("")
  const [newLabelColor, setNewLabelColor] = useState(LABEL_COLORS[0])
  const [showLabelForm, setShowLabelForm] = useState(false)
  const [newAttachmentUrl, setNewAttachmentUrl] = useState("")
  const [newAttachmentName, setNewAttachmentName] = useState("")

  // Inicializa formData quando task muda
  useEffect(() => {
    if (task) {
      // Garante que arrays sejam inicializados como arrays vazios se undefined
      setFormData({
        ...task,
        labels: task.labels || [],
        subtasks: task.subtasks || [],
        comments: task.comments || [],
        attachments: task.attachments || [],
        blockedBy: task.blockedBy || [],
      })
      // Limpa estados temporários
      setNewSubtask("")
      setNewComment("")
      setNewLabelName("")
      setNewAttachmentUrl("")
      setNewAttachmentName("")
      setShowLabelForm(false)
      setErrors({})
    } else {
      setFormData(null)
    }
  }, [task, open])

  // Ajusta altura do textarea quando formData muda
  useEffect(() => {
    if (formData && open) {
      const textarea = document.getElementById("task-description") as HTMLTextAreaElement
      if (textarea) {
        textarea.style.height = "auto"
        textarea.style.height = `${textarea.scrollHeight}px`
      }
    }
  }, [formData?.description, open])

  // Validação do formulário
  const validateForm = useCallback((): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData) {
      return false
    }

    if (!formData.title?.trim()) {
      newErrors.title = "Título é obrigatório"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData])

  // Handler para salvar
  const handleSave = useCallback(async () => {
    if (!formData) return

    if (!validateForm()) {
      return
    }

    setIsSaving(true)
    try {
      await onSave({
        ...formData,
        updatedAt: new Date().toISOString(),
      })
      onOpenChange(false)
    } catch (error) {
      console.error("Erro ao salvar tarefa:", error)
      setErrors({ save: "Erro ao salvar tarefa. Tente novamente." })
    } finally {
      setIsSaving(false)
    }
  }, [formData, validateForm, onSave, onOpenChange])

  // Handlers para subtarefas
  const handleAddSubtask = useCallback(() => {
    if (!formData || !newSubtask.trim()) return

    const subtask: Subtask = {
      id: generateId(),
      title: newSubtask.trim(),
      completed: false,
    }

    setFormData({
      ...formData,
      subtasks: [...(formData.subtasks || []), subtask],
    })
    setNewSubtask("")
  }, [formData, newSubtask])

  const handleToggleSubtask = useCallback(
    (subtaskId: string) => {
      if (!formData) return

      setFormData({
        ...formData,
        subtasks: (formData.subtasks || []).map((s) =>
          s.id === subtaskId ? { ...s, completed: !s.completed } : s
        ),
      })
    },
    [formData]
  )

  const handleDeleteSubtask = useCallback(
    (subtaskId: string) => {
      if (!formData) return

      setFormData({
        ...formData,
        subtasks: (formData.subtasks || []).filter((s) => s.id !== subtaskId),
      })
    },
    [formData]
  )

  // Handlers para comentários
  const handleAddComment = useCallback(() => {
    if (!formData || !newComment.trim()) return

    const comment: TaskComment = {
      id: generateId(),
      taskId: formData.id,
      content: newComment.trim(),
      createdAt: new Date().toISOString(),
    }

    setFormData({
      ...formData,
      comments: [...(formData.comments || []), comment],
    })
    setNewComment("")
  }, [formData, newComment])

  // Handlers para labels
  const handleAddLabel = useCallback(() => {
    if (!formData || !newLabelName.trim()) return

    const label: LabelType = {
      id: generateId(),
      name: newLabelName.trim(),
      color: newLabelColor,
    }

    setFormData({
      ...formData,
      labels: [...(formData.labels || []), label],
    })
    setNewLabelName("")
    setShowLabelForm(false)
    setNewLabelColor(LABEL_COLORS[0])
  }, [formData, newLabelName, newLabelColor])

  const handleRemoveLabel = useCallback(
    (labelId: string) => {
      if (!formData) return

      setFormData({
        ...formData,
        labels: (formData.labels || []).filter((l) => l.id !== labelId),
      })
    },
    [formData]
  )

  // Handlers para anexos
  const handleAddAttachment = useCallback(() => {
    if (!formData || !newAttachmentUrl.trim()) return

    // Validação básica de URL
    try {
      new URL(newAttachmentUrl.trim())
    } catch {
      setErrors({ attachment: "URL inválida" })
      return
    }

    const attachment: TaskAttachment = {
      id: generateId(),
      name: newAttachmentName.trim() || newAttachmentUrl.trim(),
      url: newAttachmentUrl.trim(),
      type: "link",
      createdAt: new Date().toISOString(),
    }

    setFormData({
      ...formData,
      attachments: [...(formData.attachments || []), attachment],
    })
    setNewAttachmentUrl("")
    setNewAttachmentName("")
    setErrors({})
  }, [formData, newAttachmentUrl, newAttachmentName])

  const handleRemoveAttachment = useCallback(
    (attachmentId: string) => {
      if (!formData) return

      setFormData({
        ...formData,
        attachments: (formData.attachments || []).filter((a) => a.id !== attachmentId),
      })
    },
    [formData]
  )

  // Handler para dependências
  const handleToggleBlocker = useCallback(
    (blockerId: string) => {
      if (!formData) return

      const currentBlockers = formData.blockedBy || []
      const newBlockers = currentBlockers.includes(blockerId)
        ? currentBlockers.filter((id) => id !== blockerId)
        : [...currentBlockers, blockerId]

      setFormData({ ...formData, blockedBy: newBlockers })
    },
    [formData]
  )

  // Cálculos derivados
  const completedSubtasks = useMemo(
    () => (formData?.subtasks || []).filter((s) => s.completed).length,
    [formData?.subtasks]
  )
  const totalSubtasks = useMemo(() => (formData?.subtasks || []).length, [formData?.subtasks])
  const subtaskProgress = useMemo(
    () => (totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0),
    [completedSubtasks, totalSubtasks]
  )

  const availableBlockers = useMemo(
    () =>
      allTasks.filter(
        (t) => t.projectId === formData?.projectId && t.id !== formData?.id && !t.isArchived
      ),
    [allTasks, formData?.projectId, formData?.id]
  )

  if (!formData) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="h-[90vh] max-h-[800px] w-[95vw] max-w-3xl p-0 flex flex-col sm:h-[85vh] sm:max-h-[700px] overflow-hidden"
        showCloseButton={false}
      >
        {/* Header Fixo */}
        <DialogHeader className="border-b px-4 py-3 sm:px-6 shrink-0 relative bg-card">
          <div className="flex items-center gap-3 pr-10">
            <DialogTitle className="text-base font-semibold sm:text-lg flex-1 truncate">
              {formData.title || "Detalhes da Tarefa"}
            </DialogTitle>

            {/* Desktop: botões de ação visíveis */}
            <div className="hidden lg:flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onStartTimer(formData)}
                disabled={formData.status === "concluida"}
                className="h-8 px-3 text-xs"
              >
                <Clock className="mr-1.5 h-3.5 w-3.5" />
                Timer
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onDuplicate(formData)
                  onOpenChange(false)
                }}
                className="h-8 px-3 text-xs"
              >
                <Copy className="mr-1.5 h-3.5 w-3.5" />
                Duplicar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onArchive(formData)
                  onOpenChange(false)
                }}
                className="h-8 px-3 text-xs text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950"
              >
                <Archive className="mr-1.5 h-3.5 w-3.5" />
                Arquivar
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  onDelete(formData.id)
                  onOpenChange(false)
                }}
                className="h-8 w-8 p-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Mobile/Tablet: menu dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild className="lg:hidden">
                <Button variant="outline" size="icon" className="shrink-0 h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={() => onStartTimer(formData)}
                  disabled={formData.status === "concluida"}
                >
                  <Clock className="mr-2 h-4 w-4" />
                  Iniciar Timer
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    onDuplicate(formData)
                    onOpenChange(false)
                  }}
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Duplicar
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    onArchive(formData)
                    onOpenChange(false)
                  }}
                  className="text-amber-600"
                >
                  <Archive className="mr-2 h-4 w-4" />
                  Arquivar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    onDelete(formData.id)
                    onOpenChange(false)
                  }}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Excluir
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Botão de fechar */}
          <DialogPrimitive.Close className="absolute top-3 right-3 sm:top-4 sm:right-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none z-10">
            <X className="h-4 w-4" />
            <span className="sr-only">Fechar</span>
          </DialogPrimitive.Close>
        </DialogHeader>

        {/* Tabs e Conteúdo */}
        <Tabs defaultValue="details" className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Tabs List - Fixo */}
          <div className="border-b shrink-0 bg-card">
            <TabsList className="w-full justify-start rounded-none bg-transparent h-auto p-0">
              <TabsTrigger
                value="details"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium"
              >
                Detalhes
              </TabsTrigger>
              <TabsTrigger
                value="subtasks"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium"
              >
                Subtarefas
                {totalSubtasks > 0 && (
                  <Badge variant="secondary" className="ml-2 text-xs">
                    {completedSubtasks}/{totalSubtasks}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="activity"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium"
              >
                Atividade
                {(formData.comments?.length || 0) > 0 && (
                  <Badge variant="secondary" className="ml-2 text-xs">
                    {(formData.comments?.length || 0)}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="advanced"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium"
              >
                Avançado
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Conteúdo Scrollável */}
          <div className="flex-1 min-h-0 overflow-hidden relative">
            <ScrollArea className="h-full w-full">
              <div className="p-4 sm:p-6">
              {/* Tab: Detalhes */}
              <TabsContent value="details" className="space-y-5 mt-0">
                {/* Título */}
                <div className="space-y-2">
                  <Label htmlFor="task-title" className="text-sm font-medium">
                    Título <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="task-title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Título da tarefa"
                    className={cn("text-sm", errors.title && "border-destructive")}
                  />
                  {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
                </div>

                {/* Descrição */}
                <div className="space-y-2">
                  <Label htmlFor="task-description" className="text-sm font-medium">
                    Descrição
                  </Label>
                  <Textarea
                    id="task-description"
                    value={formData.description || ""}
                    onChange={(e) => {
                      setFormData({ ...formData, description: e.target.value })
                      // Auto-resize textarea
                      e.target.style.height = "auto"
                      e.target.style.height = `${e.target.scrollHeight}px`
                    }}
                    placeholder="Descreva a tarefa..."
                    rows={3}
                    className="text-sm resize-none min-h-[80px]"
                    style={{ maxHeight: "400px", overflowY: "auto" }}
                  />
                </div>

                {/* Status e Prioridade */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="task-status" className="text-sm font-medium">
                      Status
                    </Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) =>
                        setFormData({ ...formData, status: value as Task["status"] })
                      }
                    >
                      <SelectTrigger id="task-status" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pendente">Pendente</SelectItem>
                        <SelectItem value="em_progresso">Em Progresso</SelectItem>
                        <SelectItem value="concluida">Concluída</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="task-priority" className="text-sm font-medium">
                      Prioridade
                    </Label>
                    <Select
                      value={formData.priority}
                      onValueChange={(value) =>
                        setFormData({ ...formData, priority: value as Task["priority"] })
                      }
                    >
                      <SelectTrigger id="task-priority" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="baixa">Baixa</SelectItem>
                        <SelectItem value="media">Média</SelectItem>
                        <SelectItem value="alta">Alta</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Data de Entrega - Desabilitado por enquanto */}
                {/* <div className="space-y-2">
                  <Label className="text-sm font-medium">Data de Entrega</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !formData.dueDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.dueDate
                          ? format(new Date(formData.dueDate), "dd 'de' MMMM 'de' yyyy", {
                              locale: ptBR,
                            })
                          : "Selecionar data de entrega"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formData.dueDate ? new Date(formData.dueDate) : undefined}
                        onSelect={(date) =>
                          setFormData({ ...formData, dueDate: date?.toISOString() })
                        }
                        locale={ptBR}
                      />
                    </PopoverContent>
                  </Popover>
                </div> */}

                {/* Tempo Registrado */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Tempo Registrado</Label>
                  <div className="flex h-10 items-center rounded-md border bg-muted/50 px-3 gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-sm font-medium">{formatHours(totalTime)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Tempo registrado através do timer da tarefa
                  </p>
                </div>

                <Separator />

                {/* Labels */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium flex items-center gap-2">
                      <Tag className="h-4 w-4" />
                      Etiquetas
                    </Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowLabelForm(!showLabelForm)}
                      className="h-8 w-8 p-0"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {showLabelForm && (
                    <div className="space-y-3 rounded-lg border bg-card p-3 animate-in fade-in slide-in-from-top-2">
                      <Input
                        value={newLabelName}
                        onChange={(e) => setNewLabelName(e.target.value)}
                        placeholder="Nome da etiqueta"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            handleAddLabel()
                          }
                          if (e.key === "Escape") {
                            setShowLabelForm(false)
                            setNewLabelName("")
                          }
                        }}
                        className="text-sm"
                        autoFocus
                      />
                      <div className="flex items-center justify-between gap-2">
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" size="sm" className="gap-2">
                              <div
                                className="h-4 w-4 rounded-full border shrink-0"
                                style={{ backgroundColor: newLabelColor }}
                              />
                              Cor
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-2" align="start">
                            <div className="grid grid-cols-6 gap-2">
                              {LABEL_COLORS.map((color) => (
                                <button
                                  key={color}
                                  type="button"
                                  className={cn(
                                    "h-7 w-7 rounded-md transition-transform hover:scale-110",
                                    newLabelColor === color && "ring-2 ring-offset-2 ring-primary"
                                  )}
                                  style={{ backgroundColor: color }}
                                  onClick={() => setNewLabelColor(color)}
                                />
                              ))}
                            </div>
                          </PopoverContent>
                        </Popover>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setShowLabelForm(false)
                              setNewLabelName("")
                            }}
                          >
                            Cancelar
                          </Button>
                          <Button size="sm" onClick={handleAddLabel} disabled={!newLabelName.trim()}>
                            Adicionar
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 min-h-[32px]">
                    {formData.labels && formData.labels.length > 0 ? (
                      formData.labels.map((label) => (
                        <Badge
                          key={label.id}
                          style={{ backgroundColor: label.color }}
                          className="gap-1.5 text-white text-xs px-2.5 py-1"
                        >
                          {label.name}
                          <button
                            onClick={() => handleRemoveLabel(label.id)}
                            className="ml-0.5 hover:opacity-70 shrink-0 rounded-full p-0.5"
                            type="button"
                            aria-label={`Remover etiqueta ${label.name}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))
                    ) : (
                      !showLabelForm && (
                        <p className="text-sm text-muted-foreground">Nenhuma etiqueta</p>
                      )
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Tab: Subtarefas */}
              <TabsContent value="subtasks" className="space-y-5 mt-0">
                {totalSubtasks > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">Progresso das Subtarefas</span>
                      <span className="font-semibold">{Math.round(subtaskProgress)}%</span>
                    </div>
                    <Progress value={subtaskProgress} className="h-2" />
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    placeholder="Adicionar subtarefa..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        handleAddSubtask()
                      }
                    }}
                    className="flex-1"
                  />
                  <Button onClick={handleAddSubtask} disabled={!newSubtask.trim()} className="sm:w-auto">
                    <Plus className="h-4 w-4 sm:mr-2" />
                    <span className="hidden sm:inline">Adicionar</span>
                  </Button>
                </div>

                {totalSubtasks > 0 ? (
                  <div className="space-y-2">
                    {formData.subtasks?.map((subtask) => (
                      <div
                        key={subtask.id}
                        className="flex items-center gap-3 rounded-lg border bg-card p-3 hover:bg-accent/50 transition-colors"
                      >
                        <Checkbox
                          checked={subtask.completed}
                          onCheckedChange={() => handleToggleSubtask(subtask.id)}
                          className="shrink-0"
                        />
                        <span
                          className={cn(
                            "flex-1 text-sm",
                            subtask.completed && "text-muted-foreground line-through"
                          )}
                        >
                          {subtask.title}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 shrink-0"
                          onClick={() => handleDeleteSubtask(subtask.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <CheckSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">Nenhuma subtarefa adicionada</p>
                  </div>
                )}
              </TabsContent>

              {/* Tab: Atividade (Comentários) */}
              <TabsContent value="activity" className="space-y-5 mt-0">
                <div className="space-y-4">
                  <Label className="text-sm font-medium flex items-center gap-2">
                    <Send className="h-4 w-4" />
                    Comentários
                  </Label>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Adicionar comentário..."
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                          e.preventDefault()
                          handleAddComment()
                        }
                      }}
                      className="flex-1"
                    />
                    <Button onClick={handleAddComment} disabled={!newComment.trim()} className="sm:w-auto">
                      <Send className="h-4 w-4 sm:mr-2" />
                      <span className="hidden sm:inline">Enviar</span>
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Pressione Ctrl+Enter (ou Cmd+Enter) para enviar
                  </p>

                  {formData.comments && formData.comments.length > 0 ? (
                    <div className="space-y-3">
                      {formData.comments.map((comment) => (
                        <div key={comment.id} className="rounded-lg border bg-card p-4">
                          <p className="text-sm whitespace-pre-wrap wrap-break-word">{comment.content}</p>
                          <p className="mt-2 text-xs text-muted-foreground">
                            {format(new Date(comment.createdAt), "dd/MM/yyyy 'às' HH:mm", {
                              locale: ptBR,
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <Send className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">Nenhum comentário</p>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Tab: Avançado */}
              <TabsContent value="advanced" className="space-y-6 mt-0">
                {/* Anexos */}
                <div className="space-y-4">
                  <Label className="text-sm font-medium flex items-center gap-2">
                    <LinkIcon className="h-4 w-4" />
                    Links e Anexos
                  </Label>

                  <div className="space-y-3">
                    <Input
                      value={newAttachmentName}
                      onChange={(e) => setNewAttachmentName(e.target.value)}
                      placeholder="Nome (opcional)"
                      className="text-sm"
                    />
                    <div className="flex gap-2">
                      <Input
                        value={newAttachmentUrl}
                        onChange={(e) => {
                          setNewAttachmentUrl(e.target.value)
                          setErrors({})
                        }}
                        placeholder="https://..."
                        className="flex-1"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            handleAddAttachment()
                          }
                        }}
                      />
                      <Button onClick={handleAddAttachment} disabled={!newAttachmentUrl.trim()}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    {errors.attachment && (
                      <p className="text-xs text-destructive">{errors.attachment}</p>
                    )}
                  </div>

                  {formData.attachments && formData.attachments.length > 0 ? (
                    <div className="space-y-2">
                      {formData.attachments.map((attachment) => (
                        <div
                          key={attachment.id}
                          className="flex items-center gap-3 rounded-lg border bg-card p-3"
                        >
                          <LinkIcon className="h-4 w-4 text-muted-foreground shrink-0" />
                          <a
                            href={attachment.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 text-sm text-primary hover:underline truncate min-w-0"
                          >
                            {attachment.name}
                          </a>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 shrink-0"
                            onClick={() => handleRemoveAttachment(attachment.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Nenhum anexo adicionado</p>
                  )}
                </div>

                <Separator />

                {/* Dependências */}
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      Dependências (Bloqueada por)
                    </Label>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Selecione tarefas que precisam ser concluídas antes desta
                    </p>
                  </div>

                  {availableBlockers.length > 0 ? (
                    <ScrollArea className="h-[200px] rounded-lg border p-2">
                      <div className="space-y-2">
                        {availableBlockers.map((blocker) => (
                          <div
                            key={blocker.id}
                            className="flex items-center gap-3 rounded-md border bg-card p-2.5 hover:bg-accent/50 transition-colors"
                          >
                            <Checkbox
                              checked={formData.blockedBy?.includes(blocker.id) || false}
                              onCheckedChange={() => handleToggleBlocker(blocker.id)}
                              className="shrink-0"
                            />
                            <span className="flex-1 text-sm truncate min-w-0">{blocker.title}</span>
                            <Badge variant="secondary" className="text-xs shrink-0">
                              {blocker.status === "concluida"
                                ? "Concluída"
                                : blocker.status === "em_progresso"
                                  ? "Em Prog."
                                  : "Pendente"}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  ) : (
                    <p className="text-sm text-muted-foreground">Nenhuma outra tarefa disponível</p>
                  )}
                </div>
              </TabsContent>
              </div>
            </ScrollArea>
          </div>
        </Tabs>

        {/* Footer Fixo */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 border-t px-4 py-3 sm:px-6 shrink-0 bg-card">
          {errors.save && (
            <p className="text-sm text-destructive mb-2 sm:mb-0 sm:mr-auto">{errors.save}</p>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={isSaving} className="w-full sm:w-auto">
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : (
              "Salvar Alterações"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
