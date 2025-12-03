"use client"

import { useState, useMemo } from "react"
import dynamic from "next/dynamic"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { DateFilter } from "@/components/dashboard/date-filter"
import { SeedDataButton } from "@/components/seed-data-button"
import { useProjects, useClients, useTasks, useTimeEntries } from "@/hooks/use-appwrite-data"
import type { DateRange } from "react-day-picker"

// Dynamic imports para componentes pesados (gráficos com recharts)
// Carregados sob demanda para melhorar o tempo de compilação inicial
const HoursChart = dynamic(() => import("@/components/dashboard/hours-chart").then((mod) => ({ default: mod.HoursChart })), {
  loading: () => (
    <div className="col-span-full flex h-[300px] items-center justify-center rounded-lg border border-border bg-card lg:col-span-2">
      <div className="relative h-8 w-8">
        <div className="absolute inset-0 rounded-full border-2 border-muted/30" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary" />
      </div>
    </div>
  ),
  ssr: false,
})

const WeeklyChart = dynamic(() => import("@/components/dashboard/weekly-chart").then((mod) => ({ default: mod.WeeklyChart })), {
  loading: () => (
    <div className="flex h-[300px] items-center justify-center rounded-lg border border-border bg-card">
      <div className="relative h-8 w-8">
        <div className="absolute inset-0 rounded-full border-2 border-muted/30" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary" />
      </div>
    </div>
  ),
  ssr: false,
})
import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  subMonths,
  startOfYear,
  endOfYear,
  isWithinInterval,
  eachDayOfInterval,
  format,
} from "date-fns"
import { ptBR } from "date-fns/locale"

export default function DashboardPage() {
  const { projects, isLoading: projectsLoading } = useProjects()
  const { clients, isLoading: clientsLoading } = useClients()
  const { tasks, isLoading: tasksLoading } = useTasks()
  const { timeEntries, isLoading: timeEntriesLoading } = useTimeEntries()
  const [preset, setPreset] = useState("this_month")
  const [dateRange, setDateRange] = useState<DateRange | undefined>()

  const isLoaded = !projectsLoading && !clientsLoading && !tasksLoading && !timeEntriesLoading

  // Calcula o intervalo de datas baseado no preset selecionado
  const { start, end } = useMemo(() => {
    const now = new Date()
    switch (preset) {
      case "this_week":
        return { start: startOfWeek(now, { locale: ptBR }), end: endOfWeek(now, { locale: ptBR }) }
      case "this_month":
        return { start: startOfMonth(now), end: endOfMonth(now) }
      case "last_month":
        const lastMonth = subMonths(now, 1)
        return { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) }
      case "this_year":
        return { start: startOfYear(now), end: endOfYear(now) }
      case "custom":
        return {
          start: dateRange?.from || startOfMonth(now),
          end: dateRange?.to || endOfMonth(now),
        }
      default:
        return { start: startOfMonth(now), end: endOfMonth(now) }
    }
  }, [preset, dateRange])

  // Filtra entradas de tempo pelo intervalo de datas
  const filteredEntries = useMemo(() => {
    return timeEntries.filter((entry) => {
      if (!entry.endTime) return false
      const entryDate = new Date(entry.endTime)
      return isWithinInterval(entryDate, { start, end })
    })
  }, [timeEntries, start, end])

  // Calcula estatísticas gerais
  const stats = useMemo(() => {
    const totalHours = filteredEntries.reduce((acc, e) => acc + e.duration, 0)
    const activeProjects = projects.filter((p) => p.status === "em_andamento").length

    const earningsByProject = filteredEntries.reduce((acc, entry) => {
      const project = projects.find((p) => p.id === entry.projectId)
      if (project) {
        const hours = entry.duration / 3600
        acc += hours * project.hourlyRate
      }
      return acc
    }, 0)

    return {
      totalProjects: projects.length,
      activeProjects,
      totalClients: clients.length,
      totalHours,
      totalEarnings: earningsByProject,
    }
  }, [projects, clients, filteredEntries])

  // Calcula horas por projeto para o gráfico
  const hoursPerProject = useMemo(() => {
    const hoursByProject = new Map<string, number>()
    filteredEntries.forEach((entry) => {
      const current = hoursByProject.get(entry.projectId) || 0
      hoursByProject.set(entry.projectId, current + entry.duration / 3600)
    })

    return Array.from(hoursByProject.entries())
      .map(([projectId, hours]) => {
        const project = projects.find((p) => p.id === projectId)
        return { name: project?.name || "Sem projeto", horas: hours }
      })
      .sort((a, b) => b.horas - a.horas)
      .slice(0, 5)
  }, [filteredEntries, projects])

  // Calcula dados semanais para o gráfico
  const weeklyData = useMemo(() => {
    const days = eachDayOfInterval({ start, end }).slice(-7)
    return days.map((day) => {
      const dayStart = new Date(day.setHours(0, 0, 0, 0))
      const dayEnd = new Date(day.setHours(23, 59, 59, 999))
      const hours = filteredEntries
        .filter((e) => {
          if (!e.endTime) return false
          const entryDate = new Date(e.endTime)
          return entryDate >= dayStart && entryDate <= dayEnd
        })
        .reduce((acc, e) => acc + e.duration / 3600, 0)
      return { dia: format(day, "EEE", { locale: ptBR }), horas: hours }
    })
  }, [filteredEntries, start, end])

  // Estado de loading enquanto carrega dados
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
      {/* Cabeçalho da página */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Dashboard</h1>
            <p className="mt-1 text-sm text-muted-foreground sm:text-base">Visão geral do seu trabalho</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <SeedDataButton />
            <DateFilter
              preset={preset}
              onPresetChange={setPreset}
              dateRange={dateRange}
              onDateRangeChange={setDateRange}
            />
          </div>
        </div>
      </div>

      {/* Cards de estatísticas e gráficos */}
      <div className="space-y-6">
        <StatsCards {...stats} />

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
          <HoursChart data={hoursPerProject} />
          <WeeklyChart data={weeklyData} />
        </div>

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
          <RecentActivity entries={timeEntries} projects={projects} tasks={tasks} />
        </div>
      </div>
    </>
  )
}

