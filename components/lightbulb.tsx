"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface LightbulbProps {
  isOn: boolean
  size?: "sm" | "md" | "lg"
}

export function Lightbulb({ isOn, size = "md" }: LightbulbProps) {
  const sizes = {
    sm: "w-8 h-10",
    md: "w-12 h-16",
    lg: "w-16 h-20",
  }

  return (
    <div className={cn("relative flex items-center justify-center", sizes[size])}>
      {isOn && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute inset-0 bg-logic-true/20 rounded-full blur-lg"
        />
      )}
      <svg
        viewBox="0 0 24 32"
        className={cn("relative z-10 transition-all duration-300", sizes[size])}
      >
        {/* Bulb glass */}
        <motion.path
          d="M12 2C7.58 2 4 5.58 4 10c0 3.03 1.72 5.65 4.24 7H8v4h8v-4h-.24C18.28 15.65 20 13.03 20 10c0-4.42-3.58-8-8-8z"
          fill={isOn ? "#4ade80" : "#374151"}
          stroke={isOn ? "#4ade80" : "#4b5563"}
          strokeWidth="1"
          initial={false}
          animate={{
            filter: "none",
          }}
          transition={{ duration: 0.3 }}
        />
        {/* Filament */}
        <motion.path
          d="M10 13c0-1 0.5-2 2-2s2 1 2 2"
          fill="none"
          stroke={isOn ? "#fef3c7" : "#6b7280"}
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={false}
          animate={{
            stroke: isOn ? "#fef3c7" : "#6b7280",
          }}
        />
        {/* Base */}
        <rect x="8" y="21" width="8" height="2" fill="#6b7280" rx="0.5" />
        <rect x="9" y="23" width="6" height="2" fill="#4b5563" rx="0.5" />
        <rect x="10" y="25" width="4" height="2" fill="#374151" rx="0.5" />
        {/* Screw threads */}
        <path d="M8 22h8M9 24h6M10 26h4" stroke="#52525b" strokeWidth="0.5" />
      </svg>
    </div>
  )
}
