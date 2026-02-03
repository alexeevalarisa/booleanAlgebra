"use client"

import { useState } from "react"
import { AppSidebar, type Module } from "@/components/app-sidebar"
import { TheoryModule } from "@/components/modules/theory-module"
import { TruthTableModule } from "@/components/modules/truth-table-module"
import { CircuitModule } from "@/components/modules/circuit-module"
import { PracticeModule } from "@/components/modules/practice-module"
import { motion, AnimatePresence } from "framer-motion"

export default function LogicLabPage() {
  const [activeModule, setActiveModule] = useState<Module>("theory")
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const renderModule = () => {
    switch (activeModule) {
      case "theory":
        return <TheoryModule />
      case "truth-table":
        return <TruthTableModule />
      case "circuit":
        return <CircuitModule />
      case "practice":
        return <PracticeModule />
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar
        activeModule={activeModule}
        onModuleChange={setActiveModule}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-6 lg:p-8 pt-16 lg:pt-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {renderModule()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}
