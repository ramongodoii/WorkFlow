"use client"

import type React from "react"
import { Sidebar } from "@/components/sidebar"
import { PageTransition } from "@/components/page-transition"

// Layout compartilhado do Dashboard
// O Sidebar é renderizado apenas uma vez aqui, evitando re-renderizações
// a cada navegação entre páginas
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar renderizado uma única vez para todas as páginas do dashboard */}
      <Sidebar />
      
      {/* Área de conteúdo principal com padding para o sidebar */}
      <main className="min-h-screen transition-all duration-300 lg:pl-64">
        <div className="p-4 pt-20 sm:p-6 sm:pt-20 lg:p-8 lg:pt-8">
          <PageTransition>{children}</PageTransition>
        </div>
      </main>
    </div>
  )
}

