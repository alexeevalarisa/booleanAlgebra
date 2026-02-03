"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface LogicToggleProps {
  value: boolean
  onChange: (value: boolean) => void
  size?: "sm" | "md" | "lg"
  disabled?: boolean
}

export function LogicToggle({ value, onChange, size = "md", disabled = false }: LogicToggleProps) {
  const sizes = {
    sm: { width: 48, height: 24, knob: 18, offset: 3 },
    md: { width: 64, height: 32, knob: 24, offset: 4 },
    lg: { width: 80, height: 40, knob: 32, offset: 4 },
  }

  const s = sizes[size]

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => !disabled && onChange(!value)}
      className={cn(
        "relative rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/50",
        disabled && "opacity-50 cursor-not-allowed",
        value 
          ? "bg-logic-true" 
          : "bg-logic-false"
      )}
      style={{ width: s.width, height: s.height }}
    >
      <motion.div
        className="absolute top-1/2 -translate-y-1/2 rounded-full bg-white shadow-lg flex items-center justify-center font-mono font-bold"
        initial={false}
        animate={{
          x: value ? s.width - s.knob - s.offset : s.offset,
        }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        style={{ width: s.knob, height: s.knob }}
      >
        <span className={cn(
          "text-xs",
          value ? "text-logic-true" : "text-logic-false"
        )}>
          {value ? "1" : "0"}
        </span>
      </motion.div>
    </button>
  )
}
