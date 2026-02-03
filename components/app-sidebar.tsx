"use client"

import { BookOpen, Calculator, Cpu, Trophy, Binary, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

export type Module = "theory" | "truth-table" | "circuit" | "practice"

interface AppSidebarProps {
  activeModule: Module
  onModuleChange: (module: Module) => void
  isOpen: boolean
  onToggle: () => void
}

const modules = [
  { id: "theory" as Module, label: "Теория и операторы", icon: BookOpen, description: "Основы логики" },
  { id: "truth-table" as Module, label: "Таблицы истинности", icon: Calculator, description: "Генератор" },
  { id: "circuit" as Module, label: "Конструктор схем", icon: Cpu, description: "Визуальная логика" },
  { id: "practice" as Module, label: "Практика", icon: Trophy, description: "Тренажёр" },
]

export function AppSidebar({ activeModule, onModuleChange, isOpen, onToggle }: AppSidebarProps) {
  return (
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={onToggle}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-card border border-border text-foreground"
        aria-label={isOpen ? "Close menu" : "Open menu"}
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay for mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onToggle}
            className="lg:hidden fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : "-100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-40 w-72 bg-sidebar border-r border-sidebar-border flex flex-col",
          "lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Binary className="w-8 h-8 text-primary" />
              <motion.div
                className="absolute inset-0 bg-primary/20 rounded-lg blur-lg"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">LogicLab</h1>
              <p className="text-xs text-muted-foreground">Булева алгебра</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {modules.map((module) => {
            const Icon = module.icon
            const isActive = activeModule === module.id
            return (
              <button
                key={module.id}
                type="button"
                onClick={() => {
                  onModuleChange(module.id)
                  if (window.innerWidth < 1024) onToggle()
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left group",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-primary"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                )}
              >
                <div className={cn(
                  "p-2 rounded-lg transition-all duration-200",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "bg-sidebar-accent text-muted-foreground group-hover:text-foreground"
                )}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    "font-medium truncate",
                    isActive && "text-foreground"
                  )}>
                    {module.label}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {module.description}
                  </p>
                </div>
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="w-1 h-8 bg-primary rounded-full"
                  />
                )}
              </button>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-sidebar-border">
          <div className="px-4 py-3 rounded-xl bg-sidebar-accent/50">
          <p className="text-xs text-muted-foreground">
            <span className="text-logic-false font-mono">0</span> = Ложь, <span className="text-logic-true font-mono">1</span> = Истина
          </p>
          </div>
        </div>
      </motion.aside>
    </>
  )
}
