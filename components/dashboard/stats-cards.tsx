"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FolderKanban, Users, Clock, DollarSign } from "lucide-react"
import { formatCurrency, formatHours } from "@/lib/utils-format"

interface StatsCardsProps {
  totalProjects: number
  activeProjects: number
  totalClients: number
  totalHours: number
  totalEarnings: number
}

export function StatsCards({
  totalProjects,
  activeProjects,
  totalClients,
  totalHours,
  totalEarnings,
}: StatsCardsProps) {
  const stats = [
    {
      title: "Projetos Ativos",
      value: `${activeProjects}/${totalProjects}`,
      icon: FolderKanban,
      description: "projetos em andamento",
    },
    {
      title: "Clientes",
      value: totalClients.toString(),
      icon: Users,
      description: "clientes cadastrados",
    },
    {
      title: "Horas Trabalhadas",
      value: formatHours(totalHours),
      icon: Clock,
      description: "este mês",
    },
    {
      title: "Faturamento",
      value: formatCurrency(totalEarnings),
      icon: DollarSign,
      description: "este mês",
    },
  ]

  return (
    <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-1 sm:pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground truncate pr-2">{stat.title}</CardTitle>
            <stat.icon className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            <div className="text-lg sm:text-2xl font-bold truncate">{stat.value}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground truncate">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
