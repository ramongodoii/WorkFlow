"use client"

import { useEffect, useState, useRef } from "react"
import { usePathname } from "next/navigation"
import { MinimalLoading } from "@/components/ui/page-loading"

/**
 * Wrapper de transição de página que adiciona animações suaves
 * entre mudanças de rota
 * 
 * Restaurado para ter loading mais visível e evitar "jumps" e "piscadas"
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [displayChildren, setDisplayChildren] = useState(children)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [showLoading, setShowLoading] = useState(false)
  const prevPathnameRef = useRef(pathname)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Limpa timeouts anteriores se existirem
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current)
    }

    // Se a rota mudou, inicia a transição
    if (pathname !== prevPathnameRef.current) {
      prevPathnameRef.current = pathname
      
      // Mostra loading imediatamente para evitar "jumps" e "piscadas"
      setShowLoading(true)
      setIsTransitioning(true)
      
      // Fade out do conteúdo atual (200ms)
      timeoutRef.current = setTimeout(() => {
        // Atualiza o conteúdo após fade out
        setDisplayChildren(children)
        
        // Pequeno delay para garantir que o novo conteúdo está pronto
        timeoutRef.current = setTimeout(() => {
          // Fade in do novo conteúdo (200ms)
          setIsTransitioning(false)
          
          // Esconde o loading após fade in completo (250ms)
          loadingTimeoutRef.current = setTimeout(() => {
            setShowLoading(false)
          }, 250)
        }, 50)
      }, 200)
    } else {
      // Se é a mesma rota, apenas atualiza o conteúdo sem transição
      setDisplayChildren(children)
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current)
      }
    }
  }, [pathname, children])

  return (
    <>
      {showLoading && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-background/80 backdrop-blur-sm transition-opacity duration-300">
          <MinimalLoading />
        </div>
      )}
      <div
        className={`transition-opacity duration-200 ease-in-out ${
          isTransitioning ? "opacity-0" : "opacity-100"
        }`}
        style={{ minHeight: "inherit" }}
      >
        {displayChildren}
      </div>
    </>
  )
}

