"use client"

import { cn } from "@/lib/utils"

/**
 * Componente de loading minimalista para transições entre páginas
 * Design inspirado no Notion, com animação suave e discreta
 */
export function PageLoading() {
  return (
    <div className="flex min-h-[400px] items-center justify-center">
      <div className="relative h-8 w-8">
        <div className="absolute inset-0 rounded-full border-2 border-muted/30" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary" />
      </div>
    </div>
  )
}

/**
 * Variante ainda mais minimalista - apenas o spinner
 */
export function MinimalLoading({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <div className="relative h-6 w-6">
        <div className="absolute inset-0 rounded-full border-2 border-muted/30" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary" />
      </div>
    </div>
  )
}

/**
 * Loading inline para uso dentro de componentes
 */
export function InlineLoading() {
  return (
    <div className="flex items-center justify-center py-8">
      <div className="relative h-5 w-5">
        <div className="absolute inset-0 rounded-full border-2 border-muted/20" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary" />
      </div>
    </div>
  )
}

