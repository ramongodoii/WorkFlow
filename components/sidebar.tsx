"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  ListTodo,
  FileText,
  Timer,
  Menu,
  X,
  ChevronLeft,
} from "lucide-react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard, description: "Visão geral" },
  { name: "Projetos", href: "/projetos", icon: FolderKanban, description: "Gerenciar projetos" },
  { name: "Clientes", href: "/clientes", icon: Users, description: "Base de clientes" },
  { name: "Tarefas", href: "/tarefas", icon: ListTodo, description: "Lista de tarefas" },
  { name: "Time Tracker", href: "/time-tracker", icon: Timer, description: "Controle de tempo" },
  { name: "Orçamentos", href: "/orcamentos", icon: FileText, description: "Propostas" },
]

export function Sidebar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [mobileOpen])

  if (!mounted) return null

  return (
    <>
      {/* Mobile Header Bar */}
      <header className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-border/50 bg-background/80 px-4 backdrop-blur-xl lg:hidden">
        <Button
          variant="ghost"
          size="icon"
          className="relative h-10 w-10 rounded-xl"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <div className="relative h-8 w-8 flex-shrink-0">
            <Image
              src="/icon.svg"
              alt="WorkFlow Manager Logo"
              width={32}
              height={32}
              className="h-full w-full"
              priority
            />
          </div>
          <span className="text-lg font-bold">WorkFlow</span>
        </div>
        <div className="w-10" /> {/* Spacer for centering */}
      </header>

      {/* Mobile Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setMobileOpen(false)}
      />

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 flex h-full w-[280px] flex-col bg-card shadow-2xl transition-transform duration-300 ease-out lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Mobile Header */}
        <div className="flex h-16 items-center justify-between border-b border-border/50 px-4">
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 flex-shrink-0">
              <Image
                src="/icon.svg"
                alt="WorkFlow Manager Logo"
                width={40}
                height={40}
                className="h-full w-full"
                priority
              />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">WorkFlow</h1>
              <p className="text-xs text-muted-foreground">Manager</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl" onClick={() => setMobileOpen(false)}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Mobile Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <div className="space-y-1">
            {navigation.map((item, index) => {
              const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  prefetch={true}
                  style={{ animationDelay: `${index * 50}ms` }}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                    mobileOpen && "animate-in slide-in-from-left-4 fade-in",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <item.icon
                    className={cn("h-5 w-5 transition-transform duration-200", !isActive && "group-hover:scale-110")}
                  />
                  <div className="flex flex-col">
                    <span>{item.name}</span>
                    <span className={cn("text-xs", isActive ? "text-primary-foreground/70" : "text-muted-foreground")}>
                      {item.description}
                    </span>
                  </div>
                  {isActive && <div className="absolute right-3 h-2 w-2 rounded-full bg-primary-foreground/50" />}
                </Link>
              )
            })}
          </div>
        </nav>

        {/* Mobile Footer */}
        <div className="border-t border-border/50 p-4">
          <div className="rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 p-4">
            <p className="text-xs font-medium text-foreground">Dica do dia</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Use atalhos de teclado para navegar mais rápido pelo app.
            </p>
          </div>
        </div>
      </aside>

      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-30 hidden h-full flex-col border-r border-border/50 bg-card/50 backdrop-blur-xl transition-all duration-300 ease-out lg:flex",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        {/* Desktop Header */}
        <div
          className={cn(
            "flex h-16 items-center border-b border-border/50 transition-all duration-300",
            collapsed ? "justify-center px-2" : "justify-between px-4",
          )}
        >
          <div className={cn("flex items-center gap-3 transition-all duration-300", collapsed && "justify-center")}>
            <div className="relative h-10 w-10 flex-shrink-0">
              <Image
                src="/icon.svg"
                alt="WorkFlow Manager Logo"
                width={40}
                height={40}
                className="h-full w-full"
                priority
              />
            </div>
            <div
              className={cn(
                "overflow-hidden transition-all duration-300",
                collapsed ? "w-0 opacity-0" : "w-auto opacity-100",
              )}
            >
              <h1 className="whitespace-nowrap text-lg font-bold text-foreground">WorkFlow</h1>
              <p className="whitespace-nowrap text-xs text-muted-foreground">Manager</p>
            </div>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="flex-1 overflow-y-auto p-3">
          <div className="space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  prefetch={true}
                  className={cn(
                    "group relative flex items-center rounded-xl transition-all duration-200",
                    collapsed ? "justify-center p-3" : "gap-3 px-4 py-3",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <item.icon
                    className={cn(
                      "h-5 w-5 flex-shrink-0 transition-transform duration-200",
                      !isActive && "group-hover:scale-110",
                    )}
                  />
                  <span
                    className={cn("text-sm font-medium transition-all duration-300", collapsed ? "hidden" : "block")}
                  >
                    {item.name}
                  </span>
                  {isActive && !collapsed && (
                    <div className="absolute right-3 h-2 w-2 rounded-full bg-primary-foreground/50" />
                  )}

                  {/* Tooltip for collapsed state */}
                  {collapsed && (
                    <div className="pointer-events-none absolute left-full ml-2 whitespace-nowrap rounded-lg bg-popover px-3 py-2 text-sm font-medium text-popover-foreground opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100">
                      {item.name}
                      <div className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 bg-popover" />
                    </div>
                  )}
                </Link>
              )
            })}
          </div>
        </nav>

        {/* Collapse Button */}
        <div className="border-t border-border/50 p-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              "w-full justify-center rounded-xl transition-all duration-200 hover:bg-accent",
              collapsed ? "px-0" : "px-4",
            )}
          >
            <ChevronLeft className={cn("h-4 w-4 transition-transform duration-300", collapsed && "rotate-180")} />
            <span className={cn("ml-2 text-sm transition-all duration-300", collapsed ? "hidden" : "block")}>
              Recolher
            </span>
          </Button>
        </div>
      </aside>
    </>
  )
}
