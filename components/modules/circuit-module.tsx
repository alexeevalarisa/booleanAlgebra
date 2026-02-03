"use client"

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { LogicToggle } from "@/components/logic-toggle"
import { Lightbulb } from "@/components/lightbulb"
import { Info, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

type GateType = "AND" | "OR" | "NOT" | "XOR" | "NAND" | "NOR"

interface CircuitState {
  inputA: boolean
  inputB: boolean
}

// Wire component for visual connections
function Wire({ 
  from, 
  to, 
  isHigh 
}: { 
  from: { x: number; y: number }
  to: { x: number; y: number }
  isHigh: boolean 
}) {
  const midX = (from.x + to.x) / 2
  const path = `M ${from.x} ${from.y} L ${midX} ${from.y} L ${midX} ${to.y} L ${to.x} ${to.y}`
  
  return (
    <motion.path
      d={path}
      fill="none"
      stroke={isHigh ? "var(--color-wire-high)" : "var(--color-wire-low)"}
      strokeWidth="3"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.5 }}
      style={{
        filter: isHigh ? "drop-shadow(0 0 6px var(--color-wire-high))" : "none"
      }}
    />
  )
}

// Gate component
function Gate({ 
  type, 
  x, 
  y, 
  inputs, 
  output 
}: { 
  type: GateType
  x: number
  y: number
  inputs: boolean[]
  output: boolean
}) {
  const getGateSymbol = () => {
    switch (type) {
      case "AND": return "∧"
      case "OR": return "∨"
      case "NOT": return "¬"
      case "XOR": return "⊕"
      case "NAND": return "⊼"
      case "NOR": return "⊽"
    }
  }

  const width = 60
  const height = 50

  return (
    <g transform={`translate(${x - width/2}, ${y - height/2})`}>
      <motion.rect
        width={width}
        height={height}
        rx="8"
        fill="var(--color-card)"
        stroke={output ? "var(--color-wire-high)" : "var(--color-border)"}
        strokeWidth="2"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        style={{
          filter: output ? "drop-shadow(0 0 8px var(--color-wire-high))" : "none"
        }}
      />
      <text
        x={width / 2}
        y={height / 2 - 6}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="var(--color-foreground)"
        fontSize="20"
        fontFamily="monospace"
      >
        {getGateSymbol()}
      </text>
      <text
        x={width / 2}
        y={height / 2 + 12}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="var(--color-muted-foreground)"
        fontSize="10"
        fontFamily="sans-serif"
      >
        {type}
      </text>
      {inputs.map((input, i) => (
        <circle
          key={i}
          cx={0}
          cy={type === "NOT" ? height / 2 : (i + 1) * height / (inputs.length + 1)}
          r="4"
          fill={input ? "var(--color-wire-high)" : "var(--color-wire-low)"}
        />
      ))}
      <circle
        cx={width}
        cy={height / 2}
        r="4"
        fill={output ? "var(--color-wire-high)" : "var(--color-wire-low)"}
      />
    </g>
  )
}

// Interactive Half Adder Circuit
function HalfAdderCircuit({ state, onStateChange }: { state: CircuitState; onStateChange: (state: CircuitState) => void }) {
  const { inputA, inputB } = state
  
  const xorOutput = inputA !== inputB  // Sum
  const andOutput = inputA && inputB   // Carry

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Схема полусумматора</h3>
          <p className="text-sm text-muted-foreground">
            Складывает два однобитных числа: Сумма = A ⊕ B, Перенос = A ∧ B
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onStateChange({ inputA: false, inputB: false })}
          className="gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Сброс
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-center lg:items-start">
        {/* Input Controls */}
        <div className="flex lg:flex-col gap-6">
          <div className="flex flex-col items-center gap-2 p-4 bg-secondary/50 rounded-xl">
            <span className="text-xs font-mono text-muted-foreground">Вход A</span>
            <LogicToggle
              value={inputA}
              onChange={(v) => onStateChange({ ...state, inputA: v })}
              size="lg"
            />
          </div>
          <div className="flex flex-col items-center gap-2 p-4 bg-secondary/50 rounded-xl">
            <span className="text-xs font-mono text-muted-foreground">Вход B</span>
            <LogicToggle
              value={inputB}
              onChange={(v) => onStateChange({ ...state, inputB: v })}
              size="lg"
            />
          </div>
        </div>

        {/* Circuit Diagram */}
        <div className="flex-1 w-full">
          <div className="relative bg-secondary/30 rounded-2xl border border-border p-4 overflow-hidden">
            <div 
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(59, 130, 246, 0.3) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(59, 130, 246, 0.3) 1px, transparent 1px)
                `,
                backgroundSize: "20px 20px"
              }}
            />
            
            <svg 
              viewBox="0 0 500 250" 
              className="w-full h-auto min-h-[200px] relative z-10"
              preserveAspectRatio="xMidYMid meet"
            >
              {/* Wires */}
              <Wire from={{ x: 60, y: 75 }} to={{ x: 180, y: 100 }} isHigh={inputA} />
              <Wire from={{ x: 60, y: 75 }} to={{ x: 180, y: 175 }} isHigh={inputA} />
              <Wire from={{ x: 60, y: 175 }} to={{ x: 180, y: 130 }} isHigh={inputB} />
              <Wire from={{ x: 60, y: 175 }} to={{ x: 180, y: 195 }} isHigh={inputB} />
              <Wire from={{ x: 270, y: 115 }} to={{ x: 400, y: 75 }} isHigh={xorOutput} />
              <Wire from={{ x: 270, y: 185 }} to={{ x: 400, y: 175 }} isHigh={andOutput} />

              {/* Input labels */}
              <g transform="translate(30, 75)">
                <circle r="15" fill="var(--color-secondary)" stroke={inputA ? "var(--color-wire-high)" : "var(--color-border)"} strokeWidth="2" />
                <text textAnchor="middle" dominantBaseline="middle" fill="var(--color-foreground)" fontSize="14" fontFamily="monospace" fontWeight="bold">A</text>
              </g>
              <g transform="translate(30, 175)">
                <circle r="15" fill="var(--color-secondary)" stroke={inputB ? "var(--color-wire-high)" : "var(--color-border)"} strokeWidth="2" />
                <text textAnchor="middle" dominantBaseline="middle" fill="var(--color-foreground)" fontSize="14" fontFamily="monospace" fontWeight="bold">B</text>
              </g>

              {/* Gates */}
              <Gate type="XOR" x={220} y={115} inputs={[inputA, inputB]} output={xorOutput} />
              <Gate type="AND" x={220} y={185} inputs={[inputA, inputB]} output={andOutput} />

              {/* Output labels */}
              <g transform="translate(440, 75)">
                <rect x="-40" y="-20" width="80" height="40" rx="8" fill="var(--color-secondary)" stroke={xorOutput ? "var(--color-wire-high)" : "var(--color-border)"} strokeWidth="2" />
                <text x="0" y="-4" textAnchor="middle" dominantBaseline="middle" fill="var(--color-muted-foreground)" fontSize="10">СУММА</text>
                <text x="0" y="10" textAnchor="middle" dominantBaseline="middle" fill={xorOutput ? "var(--color-logic-true)" : "var(--color-logic-false)"} fontSize="16" fontFamily="monospace" fontWeight="bold">
                  {xorOutput ? "1" : "0"}
                </text>
              </g>
              <g transform="translate(440, 175)">
                <rect x="-40" y="-20" width="80" height="40" rx="8" fill="var(--color-secondary)" stroke={andOutput ? "var(--color-wire-high)" : "var(--color-border)"} strokeWidth="2" />
                <text x="0" y="-4" textAnchor="middle" dominantBaseline="middle" fill="var(--color-muted-foreground)" fontSize="10">ПЕРЕНОС</text>
                <text x="0" y="10" textAnchor="middle" dominantBaseline="middle" fill={andOutput ? "var(--color-logic-true)" : "var(--color-logic-false)"} fontSize="16" fontFamily="monospace" fontWeight="bold">
                  {andOutput ? "1" : "0"}
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Output Visualization */}
        <div className="flex lg:flex-col gap-6">
          <div className="flex flex-col items-center gap-2 p-4 bg-secondary/50 rounded-xl">
            <span className="text-xs font-mono text-muted-foreground">Сумма (S)</span>
            <Lightbulb isOn={xorOutput} size="md" />
            <span className={`text-sm font-mono font-bold ${xorOutput ? "text-logic-true" : "text-logic-false"}`}>
              {xorOutput ? "1" : "0"}
            </span>
          </div>
          <div className="flex flex-col items-center gap-2 p-4 bg-secondary/50 rounded-xl">
            <span className="text-xs font-mono text-muted-foreground">Перенос (C)</span>
            <Lightbulb isOn={andOutput} size="md" />
            <span className={`text-sm font-mono font-bold ${andOutput ? "text-logic-true" : "text-logic-false"}`}>
              {andOutput ? "1" : "0"}
            </span>
          </div>
        </div>
      </div>

      {/* Result interpretation */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-4 bg-primary/10 border border-primary/30 rounded-xl"
      >
        <div className="flex items-center gap-2 mb-2">
          <Info className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-foreground">Результат двоичного сложения</span>
        </div>
        <p className="text-sm font-mono text-muted-foreground">
          <span className={inputA ? "text-logic-true" : "text-logic-false"}>{inputA ? "1" : "0"}</span>
          <span className="text-foreground"> + </span>
          <span className={inputB ? "text-logic-true" : "text-logic-false"}>{inputB ? "1" : "0"}</span>
          <span className="text-foreground"> = </span>
          <span className={andOutput ? "text-logic-true" : "text-logic-false"}>{andOutput ? "1" : "0"}</span>
          <span className={xorOutput ? "text-logic-true" : "text-logic-false"}>{xorOutput ? "1" : "0"}</span>
          <span className="text-muted-foreground"> (двоичное) = </span>
          <span className="text-foreground font-bold">{(inputA ? 1 : 0) + (inputB ? 1 : 0)}</span>
          <span className="text-muted-foreground"> (десятичное)</span>
        </p>
      </motion.div>
    </div>
  )
}

// Simple gate demonstration
function SimpleGateDemo() {
  const [gate, setGate] = useState<GateType>("AND")
  const [inputA, setInputA] = useState(false)
  const [inputB, setInputB] = useState(false)

  const output = useMemo(() => {
    switch (gate) {
      case "AND": return inputA && inputB
      case "OR": return inputA || inputB
      case "NOT": return !inputA
      case "XOR": return inputA !== inputB
      case "NAND": return !(inputA && inputB)
      case "NOR": return !(inputA || inputB)
    }
  }, [gate, inputA, inputB])

  const gateInfo: Record<GateType, { description: string; formula: string }> = {
    AND: { description: "Истина только когда оба входа истинны", formula: "A ∧ B" },
    OR: { description: "Истина когда хотя бы один вход истинен", formula: "A ∨ B" },
    NOT: { description: "Инвертирует входное значение", formula: "¬A" },
    XOR: { description: "Истина когда входы различны", formula: "A ⊕ B" },
    NAND: { description: "Отрицание И (NOT AND)", formula: "¬(A ∧ B)" },
    NOR: { description: "Отрицание ИЛИ (NOT OR)", formula: "¬(A ∨ B)" },
  }

  const gates: GateType[] = ["AND", "OR", "NOT", "XOR", "NAND", "NOR"]

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground">Тестер логических вентилей</h3>
      
      {/* Gate selector */}
      <div className="flex flex-wrap gap-2">
        {gates.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGate(g)}
              className={`px-4 py-2 rounded-lg font-mono text-sm transition-all ${
                gate === g
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-foreground hover:bg-secondary/80"
              }`}
            >
            {g}
          </button>
        ))}
      </div>

      {/* Gate info */}
      <div className="p-3 bg-secondary/50 rounded-xl text-sm">
        <p className="text-muted-foreground">{gateInfo[gate].description}</p>
        <p className="font-mono text-primary mt-1">Формула: {gateInfo[gate].formula}</p>
      </div>

      <div className="flex items-center justify-center gap-8 p-6 bg-secondary/30 rounded-2xl border border-border">
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground">A</span>
          <LogicToggle value={inputA} onChange={setInputA} size="md" />
        </div>
        
        {gate !== "NOT" && (
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-mono text-muted-foreground">B</span>
            <LogicToggle value={inputB} onChange={setInputB} size="md" />
          </div>
        )}

        <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-card border-2 border-border">
          <span className="text-2xl font-mono text-primary">
            {gate === "AND" ? "∧" : gate === "OR" ? "∨" : gate === "NOT" ? "¬" : gate === "XOR" ? "⊕" : gate === "NAND" ? "⊼" : "⊽"}
          </span>
        </div>

        <div className="flex flex-col items-center gap-2">
          <Lightbulb isOn={output} size="md" />
          <span className={`text-lg font-mono font-bold ${output ? "text-logic-true" : "text-logic-false"}`}>
            {output ? "1" : "0"}
          </span>
        </div>
      </div>
    </div>
  )
}

export function CircuitModule() {
  const [circuitState, setCircuitState] = useState<CircuitState>({
    inputA: false,
    inputB: false,
  })

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">Конструктор схем</h2>
        <p className="text-muted-foreground">
          Исследуйте, как логические вентили работают вместе для создания схем. Переключайте входы, чтобы видеть поток сигналов!
        </p>
      </div>

      <SimpleGateDemo />

      <div className="border-t border-border pt-8">
        <HalfAdderCircuit state={circuitState} onStateChange={setCircuitState} />
      </div>
    </div>
  )
}
