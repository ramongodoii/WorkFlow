import type { Client, Project, Task, TimeEntry, Budget, Label, KanbanColumn } from "./types"

// Helper para gerar IDs únicos
const generateId = () => Math.random().toString(36).substring(2, 15)

// Datas auxiliares
const now = new Date()
const today = now.toISOString().split("T")[0]
const yesterday = new Date(now.getTime() - 86400000).toISOString().split("T")[0]
const lastWeek = new Date(now.getTime() - 7 * 86400000).toISOString().split("T")[0]
const nextWeek = new Date(now.getTime() + 7 * 86400000).toISOString().split("T")[0]
const nextMonth = new Date(now.getTime() + 30 * 86400000).toISOString().split("T")[0]

// Labels de exemplo
export const sampleLabels: Label[] = [
  { id: "label-1", name: "Frontend", color: "#3b82f6" },
  { id: "label-2", name: "Backend", color: "#10b981" },
  { id: "label-3", name: "Design", color: "#8b5cf6" },
  { id: "label-4", name: "Bug", color: "#ef4444" },
  { id: "label-5", name: "Urgente", color: "#f97316" },
  { id: "label-6", name: "Melhoria", color: "#06b6d4" },
  { id: "label-7", name: "Documentação", color: "#84cc16" },
  { id: "label-8", name: "API", color: "#f59e0b" },
]

// Clientes de exemplo
export const sampleClients: Client[] = [
  {
    id: "client-1",
    name: "TechCorp Solutions",
    email: "contato@techcorp.com.br",
    phone: "(11) 99999-1234",
    company: "TechCorp Solutions Ltda",
    createdAt: lastWeek,
  },
  {
    id: "client-2",
    name: "Marina Costa",
    email: "marina@designstudio.com",
    phone: "(21) 98888-5678",
    company: "Design Studio",
    createdAt: lastWeek,
  },
  {
    id: "client-3",
    name: "Roberto Almeida",
    email: "roberto@startupx.io",
    phone: "(31) 97777-9012",
    company: "StartupX",
    createdAt: yesterday,
  },
]

// Colunas Kanban customizadas para um projeto
const customKanbanColumns: KanbanColumn[] = [
  { id: "ideas", title: "Ideias", color: "#6b7280", order: 0 },
  { id: "backlog", title: "Backlog", color: "#3b82f6", order: 1 },
  { id: "in_progress", title: "Em Desenvolvimento", color: "#f59e0b", order: 2 },
  { id: "testing", title: "Testes", color: "#8b5cf6", order: 3 },
  { id: "review", title: "Code Review", color: "#ec4899", order: 4 },
  { id: "done", title: "Finalizado", color: "#10b981", order: 5 },
]

// Projetos de exemplo
export const sampleProjects: Project[] = [
  {
    id: "project-1",
    name: "E-commerce Premium",
    description:
      "Desenvolvimento de plataforma de e-commerce completa com painel administrativo, integração de pagamentos, gestão de estoque e relatórios avançados.",
    clientId: "client-1",
    status: "em_andamento",
    hourlyRate: 150,
    createdAt: lastWeek,
    updatedAt: today,
    kanbanColumns: customKanbanColumns,
  },
  {
    id: "project-2",
    name: "App Mobile Fitness",
    description:
      "Aplicativo mobile para academia com treinos personalizados, acompanhamento de evolução e integração com wearables.",
    clientId: "client-3",
    status: "em_andamento",
    hourlyRate: 180,
    createdAt: lastWeek,
    updatedAt: yesterday,
  },
  {
    id: "project-3",
    name: "Redesign Portal Institucional",
    description: "Redesign completo do portal institucional com foco em UX/UI e acessibilidade.",
    clientId: "client-2",
    status: "planejamento",
    hourlyRate: 120,
    createdAt: yesterday,
    updatedAt: yesterday,
  },
]

// Tarefas de exemplo para o Projeto 1 (E-commerce)
export const sampleTasks: Task[] = [
  // Projeto 1 - E-commerce
  {
    id: "task-1",
    projectId: "project-1",
    title: "Configurar ambiente de desenvolvimento",
    description:
      "Configurar Next.js, TypeScript, Tailwind CSS, ESLint e Prettier. Criar estrutura de pastas e configurar variáveis de ambiente.",
    status: "concluida",
    priority: "alta",
    createdAt: lastWeek,
    updatedAt: yesterday,
    columnId: "done",
    order: 0,
    labels: [sampleLabels[0], sampleLabels[1]],
    subtasks: [
      { id: "st-1", title: "Instalar dependências", completed: true },
      { id: "st-2", title: "Configurar ESLint", completed: true },
      { id: "st-3", title: "Configurar Prettier", completed: true },
      { id: "st-4", title: "Criar estrutura de pastas", completed: true },
    ],
    comments: [{ id: "c-1", taskId: "task-1", content: "Ambiente configurado com sucesso!", createdAt: yesterday }],
    estimatedHours: 4,
  },
  {
    id: "task-2",
    projectId: "project-1",
    title: "Design do sistema de autenticação",
    description: "Criar wireframes e protótipos para login, registro, recuperação de senha e perfil do usuário.",
    status: "concluida",
    priority: "alta",
    createdAt: lastWeek,
    updatedAt: yesterday,
    columnId: "done",
    order: 1,
    labels: [sampleLabels[2]],
    subtasks: [
      { id: "st-5", title: "Wireframe login", completed: true },
      { id: "st-6", title: "Wireframe registro", completed: true },
      { id: "st-7", title: "Protótipo interativo", completed: true },
    ],
    estimatedHours: 8,
    dueDate: lastWeek,
  },
  {
    id: "task-3",
    projectId: "project-1",
    title: "Implementar autenticação JWT",
    description: "Desenvolver sistema de autenticação com JWT, refresh tokens e middleware de proteção de rotas.",
    status: "em_progresso",
    priority: "alta",
    createdAt: lastWeek,
    updatedAt: today,
    columnId: "review",
    order: 0,
    labels: [sampleLabels[1], sampleLabels[7]],
    subtasks: [
      { id: "st-8", title: "Criar endpoints de auth", completed: true },
      { id: "st-9", title: "Implementar JWT", completed: true },
      { id: "st-10", title: "Middleware de proteção", completed: true },
      { id: "st-11", title: "Testes unitários", completed: false },
    ],
    comments: [{ id: "c-2", taskId: "task-3", content: "JWT implementado, falta adicionar testes", createdAt: today }],
    estimatedHours: 16,
    dueDate: nextWeek,
  },
  {
    id: "task-4",
    projectId: "project-1",
    title: "Criar componentes do catálogo de produtos",
    description: "Desenvolver componentes reutilizáveis: ProductCard, ProductGrid, ProductFilter, ProductSort.",
    status: "em_progresso",
    priority: "media",
    createdAt: yesterday,
    updatedAt: today,
    columnId: "in_progress",
    order: 0,
    labels: [sampleLabels[0]],
    subtasks: [
      { id: "st-12", title: "ProductCard", completed: true },
      { id: "st-13", title: "ProductGrid", completed: true },
      { id: "st-14", title: "ProductFilter", completed: false },
      { id: "st-15", title: "ProductSort", completed: false },
      { id: "st-16", title: "Responsividade", completed: false },
    ],
    estimatedHours: 12,
    dueDate: nextWeek,
  },
  {
    id: "task-5",
    projectId: "project-1",
    title: "Integrar gateway de pagamento",
    description: "Integrar Stripe para processamento de pagamentos com cartão de crédito, PIX e boleto.",
    status: "pendente",
    priority: "alta",
    createdAt: yesterday,
    updatedAt: yesterday,
    columnId: "backlog",
    order: 0,
    labels: [sampleLabels[1], sampleLabels[7], sampleLabels[4]],
    subtasks: [
      { id: "st-17", title: "Configurar Stripe", completed: false },
      { id: "st-18", title: "Checkout com cartão", completed: false },
      { id: "st-19", title: "Integrar PIX", completed: false },
      { id: "st-20", title: "Webhooks de confirmação", completed: false },
    ],
    estimatedHours: 20,
    dueDate: nextMonth,
    blockedBy: ["task-3"],
  },
  {
    id: "task-6",
    projectId: "project-1",
    title: "Bug: Carrinho não persiste após refresh",
    description: "O carrinho de compras está perdendo os itens quando o usuário atualiza a página.",
    status: "em_progresso",
    priority: "alta",
    createdAt: today,
    updatedAt: today,
    columnId: "in_progress",
    order: 1,
    labels: [sampleLabels[3], sampleLabels[4]],
    estimatedHours: 2,
    comments: [
      {
        id: "c-3",
        taskId: "task-6",
        content: "Identificado: localStorage não está sendo chamado corretamente",
        createdAt: today,
      },
    ],
  },
  {
    id: "task-7",
    projectId: "project-1",
    title: "Implementar sistema de busca",
    description: "Criar busca com autocomplete, filtros avançados e ordenação por relevância.",
    status: "pendente",
    priority: "media",
    createdAt: today,
    updatedAt: today,
    columnId: "backlog",
    order: 1,
    labels: [sampleLabels[0], sampleLabels[1]],
    estimatedHours: 14,
  },
  {
    id: "task-8",
    projectId: "project-1",
    title: "Dashboard administrativo",
    description: "Criar painel admin com métricas de vendas, gestão de pedidos e relatórios.",
    status: "pendente",
    priority: "media",
    createdAt: today,
    updatedAt: today,
    columnId: "ideas",
    order: 0,
    labels: [sampleLabels[0], sampleLabels[5]],
    estimatedHours: 30,
  },
  {
    id: "task-9",
    projectId: "project-1",
    title: "Otimização de performance",
    description: "Implementar lazy loading, code splitting e otimização de imagens.",
    status: "pendente",
    priority: "baixa",
    createdAt: today,
    updatedAt: today,
    columnId: "ideas",
    order: 1,
    labels: [sampleLabels[5]],
    estimatedHours: 10,
  },
  {
    id: "task-10",
    projectId: "project-1",
    title: "Documentação da API",
    description: "Criar documentação completa da API usando Swagger/OpenAPI.",
    status: "pendente",
    priority: "baixa",
    createdAt: today,
    updatedAt: today,
    columnId: "backlog",
    order: 2,
    labels: [sampleLabels[6], sampleLabels[7]],
    estimatedHours: 8,
  },

  // Projeto 2 - App Fitness
  {
    id: "task-11",
    projectId: "project-2",
    title: "Pesquisa de UX com usuários",
    description: "Realizar entrevistas com potenciais usuários para entender necessidades e dores.",
    status: "concluida",
    priority: "alta",
    createdAt: lastWeek,
    updatedAt: lastWeek,
    columnId: "done",
    order: 0,
    labels: [sampleLabels[2]],
    estimatedHours: 12,
  },
  {
    id: "task-12",
    projectId: "project-2",
    title: "Protótipo de alta fidelidade",
    description: "Criar protótipo navegável no Figma com todas as telas principais do app.",
    status: "em_progresso",
    priority: "alta",
    createdAt: lastWeek,
    updatedAt: today,
    columnId: "in_progress",
    order: 0,
    labels: [sampleLabels[2]],
    subtasks: [
      { id: "st-21", title: "Tela de login/onboarding", completed: true },
      { id: "st-22", title: "Home e dashboard", completed: true },
      { id: "st-23", title: "Lista de treinos", completed: true },
      { id: "st-24", title: "Detalhes do exercício", completed: false },
      { id: "st-25", title: "Perfil do usuário", completed: false },
    ],
    estimatedHours: 20,
    dueDate: nextWeek,
  },
  {
    id: "task-13",
    projectId: "project-2",
    title: "Configurar React Native",
    description: "Inicializar projeto React Native com Expo, configurar navegação e tema.",
    status: "pendente",
    priority: "alta",
    createdAt: yesterday,
    updatedAt: yesterday,
    columnId: "todo",
    order: 0,
    labels: [sampleLabels[0]],
    estimatedHours: 6,
    blockedBy: ["task-12"],
  },
  {
    id: "task-14",
    projectId: "project-2",
    title: "API de treinos",
    description: "Desenvolver endpoints para CRUD de treinos e exercícios.",
    status: "pendente",
    priority: "media",
    createdAt: yesterday,
    updatedAt: yesterday,
    columnId: "backlog",
    order: 0,
    labels: [sampleLabels[1], sampleLabels[7]],
    estimatedHours: 16,
  },

  // Projeto 3 - Redesign Portal
  {
    id: "task-15",
    projectId: "project-3",
    title: "Análise do site atual",
    description: "Fazer análise heurística do portal atual e documentar problemas de usabilidade.",
    status: "em_progresso",
    priority: "alta",
    createdAt: yesterday,
    updatedAt: today,
    columnId: "in_progress",
    order: 0,
    labels: [sampleLabels[2], sampleLabels[6]],
    estimatedHours: 8,
    dueDate: nextWeek,
  },
  {
    id: "task-16",
    projectId: "project-3",
    title: "Benchmark de concorrentes",
    description: "Analisar portais de empresas similares e identificar boas práticas.",
    status: "pendente",
    priority: "media",
    createdAt: yesterday,
    updatedAt: yesterday,
    columnId: "todo",
    order: 0,
    labels: [sampleLabels[2]],
    estimatedHours: 6,
  },
]

// Entradas de tempo de exemplo
export const sampleTimeEntries: TimeEntry[] = [
  {
    id: "time-1",
    taskId: "task-1",
    projectId: "project-1",
    startTime: new Date(now.getTime() - 7 * 86400000 + 9 * 3600000).toISOString(),
    endTime: new Date(now.getTime() - 7 * 86400000 + 13 * 3600000).toISOString(),
    duration: 4 * 3600000,
    description: "Configuração inicial do ambiente",
    isRunning: false,
  },
  {
    id: "time-2",
    taskId: "task-2",
    projectId: "project-1",
    startTime: new Date(now.getTime() - 6 * 86400000 + 9 * 3600000).toISOString(),
    endTime: new Date(now.getTime() - 6 * 86400000 + 17 * 3600000).toISOString(),
    duration: 8 * 3600000,
    description: "Design das telas de autenticação",
    isRunning: false,
  },
  {
    id: "time-3",
    taskId: "task-3",
    projectId: "project-1",
    startTime: new Date(now.getTime() - 5 * 86400000 + 10 * 3600000).toISOString(),
    endTime: new Date(now.getTime() - 5 * 86400000 + 18 * 3600000).toISOString(),
    duration: 8 * 3600000,
    description: "Implementação do JWT",
    isRunning: false,
  },
  {
    id: "time-4",
    taskId: "task-3",
    projectId: "project-1",
    startTime: new Date(now.getTime() - 4 * 86400000 + 9 * 3600000).toISOString(),
    endTime: new Date(now.getTime() - 4 * 86400000 + 15 * 3600000).toISOString(),
    duration: 6 * 3600000,
    description: "Middleware e refresh tokens",
    isRunning: false,
  },
  {
    id: "time-5",
    taskId: "task-4",
    projectId: "project-1",
    startTime: new Date(now.getTime() - 3 * 86400000 + 9 * 3600000).toISOString(),
    endTime: new Date(now.getTime() - 3 * 86400000 + 14 * 3600000).toISOString(),
    duration: 5 * 3600000,
    description: "ProductCard e ProductGrid",
    isRunning: false,
  },
  {
    id: "time-6",
    taskId: "task-11",
    projectId: "project-2",
    startTime: new Date(now.getTime() - 6 * 86400000 + 14 * 3600000).toISOString(),
    endTime: new Date(now.getTime() - 6 * 86400000 + 18 * 3600000).toISOString(),
    duration: 4 * 3600000,
    description: "Entrevistas com usuários",
    isRunning: false,
  },
  {
    id: "time-7",
    taskId: "task-11",
    projectId: "project-2",
    startTime: new Date(now.getTime() - 5 * 86400000 + 9 * 3600000).toISOString(),
    endTime: new Date(now.getTime() - 5 * 86400000 + 17 * 3600000).toISOString(),
    duration: 8 * 3600000,
    description: "Análise e relatório de pesquisa",
    isRunning: false,
  },
  {
    id: "time-8",
    taskId: "task-12",
    projectId: "project-2",
    startTime: new Date(now.getTime() - 2 * 86400000 + 9 * 3600000).toISOString(),
    endTime: new Date(now.getTime() - 2 * 86400000 + 17 * 3600000).toISOString(),
    duration: 8 * 3600000,
    description: "Protótipo das telas principais",
    isRunning: false,
  },
  {
    id: "time-9",
    taskId: "task-12",
    projectId: "project-2",
    startTime: new Date(now.getTime() - 1 * 86400000 + 10 * 3600000).toISOString(),
    endTime: new Date(now.getTime() - 1 * 86400000 + 16 * 3600000).toISOString(),
    duration: 6 * 3600000,
    description: "Refinamento do protótipo",
    isRunning: false,
  },
  {
    id: "time-10",
    taskId: "task-15",
    projectId: "project-3",
    startTime: new Date(now.getTime() - 1 * 86400000 + 9 * 3600000).toISOString(),
    endTime: new Date(now.getTime() - 1 * 86400000 + 13 * 3600000).toISOString(),
    duration: 4 * 3600000,
    description: "Análise heurística do portal",
    isRunning: false,
  },
  {
    id: "time-11",
    taskId: "task-6",
    projectId: "project-1",
    startTime: new Date(now.getTime() + 9 * 3600000).toISOString(),
    endTime: new Date(now.getTime() + 10 * 3600000).toISOString(),
    duration: 1 * 3600000,
    description: "Debug do carrinho",
    isRunning: false,
  },
]

// Orçamentos de exemplo
export const sampleBudgets: Budget[] = [
  {
    id: "budget-1",
    clientId: "client-1",
    projectName: "E-commerce Premium",
    items: [
      { id: "bi-1", description: "Configuração e Setup do Projeto", hours: 8, rate: 150 },
      { id: "bi-2", description: "Design UI/UX (wireframes + protótipos)", hours: 40, rate: 150 },
      { id: "bi-3", description: "Frontend - Catálogo e Carrinho", hours: 60, rate: 150 },
      { id: "bi-4", description: "Backend - API e Autenticação", hours: 40, rate: 150 },
      { id: "bi-5", description: "Integração de Pagamentos", hours: 24, rate: 150 },
      { id: "bi-6", description: "Painel Administrativo", hours: 40, rate: 150 },
      { id: "bi-7", description: "Testes e QA", hours: 20, rate: 150 },
      { id: "bi-8", description: "Deploy e Documentação", hours: 8, rate: 150 },
    ],
    notes: "Prazo estimado: 8 semanas. Inclui 2 rodadas de revisão por fase. Suporte técnico por 30 dias após entrega.",
    validUntil: nextMonth,
    createdAt: lastWeek,
  },
  {
    id: "budget-2",
    clientId: "client-3",
    projectName: "App Mobile Fitness",
    items: [
      { id: "bi-9", description: "Pesquisa UX e Entrevistas", hours: 16, rate: 180 },
      { id: "bi-10", description: "Design de Interface (Figma)", hours: 48, rate: 180 },
      { id: "bi-11", description: "Desenvolvimento React Native", hours: 120, rate: 180 },
      { id: "bi-12", description: "Backend e API", hours: 60, rate: 180 },
      { id: "bi-13", description: "Integração com Wearables", hours: 24, rate: 180 },
      { id: "bi-14", description: "Testes em dispositivos", hours: 16, rate: 180 },
    ],
    notes: "App para iOS e Android. Inclui publicação nas lojas. Manutenção mensal disponível sob contrato separado.",
    validUntil: nextMonth,
    createdAt: lastWeek,
  },
]

// Função para popular os dados
export function seedSampleData() {
  if (typeof window === "undefined") return

  localStorage.setItem("workflow_labels", JSON.stringify(sampleLabels))
  localStorage.setItem("workflow_clients", JSON.stringify(sampleClients))
  localStorage.setItem("workflow_projects", JSON.stringify(sampleProjects))
  localStorage.setItem("workflow_tasks", JSON.stringify(sampleTasks))
  localStorage.setItem("workflow_time_entries", JSON.stringify(sampleTimeEntries))
  localStorage.setItem("workflow_budgets", JSON.stringify(sampleBudgets))
}

// Função para limpar todos os dados
export function clearAllData() {
  if (typeof window === "undefined") return

  localStorage.removeItem("workflow_labels")
  localStorage.removeItem("workflow_clients")
  localStorage.removeItem("workflow_projects")
  localStorage.removeItem("workflow_tasks")
  localStorage.removeItem("workflow_time_entries")
  localStorage.removeItem("workflow_budgets")
  localStorage.removeItem("workflow_active_timer")
}

// Verificar se já existem dados
export function hasExistingData(): boolean {
  if (typeof window === "undefined") return false

  const clients = localStorage.getItem("workflow_clients")
  const projects = localStorage.getItem("workflow_projects")

  return !!(clients && JSON.parse(clients).length > 0) || !!(projects && JSON.parse(projects).length > 0)
}
