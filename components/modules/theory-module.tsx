"use client"

import React from "react"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { LogicToggle } from "@/components/logic-toggle"
import { Lightbulb } from "@/components/lightbulb"
import { BookOpen, ChevronDown, ChevronUp, Info, Zap, History, Calculator } from "lucide-react"

interface OperatorCardProps {
  name: string
  russianName: string
  symbol: string
  altSymbols: string[]
  description: string
  formula: string
  example: string
  truthTable: { inputs: boolean[]; output: boolean }[]
  inputCount: 1 | 2
}

function OperatorCard({ name, russianName, symbol, altSymbols, description, formula, example, truthTable, inputCount }: OperatorCardProps) {
  const [inputs, setInputs] = useState<boolean[]>(inputCount === 1 ? [false] : [false, false])

  const getOutput = () => {
    switch (name) {
      case "NOT":
        return !inputs[0]
      case "AND":
        return inputs[0] && inputs[1]
      case "OR":
        return inputs[0] || inputs[1]
      case "XOR":
        return inputs[0] !== inputs[1]
      case "IMPLICATION":
        return !inputs[0] || inputs[1]
      case "EQUIVALENCE":
        return inputs[0] === inputs[1]
      default:
        return false
    }
  }

  const output = getOutput()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-card border border-border rounded-2xl p-6 hover:border-primary/50 transition-all duration-300"
    >
      <div className="absolute inset-0 bg-primary/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">{russianName}</h3>
            <p className="text-xs text-muted-foreground font-mono">{name}</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-secondary text-2xl font-mono text-primary">
              {symbol}
            </div>
            <p className="text-[10px] text-muted-foreground mt-1">
              {altSymbols.join(", ")}
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground mb-2">{description}</p>
        
        {/* Formula */}
        <div className="p-2 bg-secondary/50 rounded-lg mb-4">
          <p className="text-xs text-muted-foreground">Формула: <span className="font-mono text-foreground">{formula}</span></p>
          <p className="text-xs text-muted-foreground mt-1">Пример: <span className="font-mono text-primary">{example}</span></p>
        </div>

        {/* Interactive Demo */}
        <div className="flex items-center justify-between gap-4 p-4 bg-secondary/50 rounded-xl mb-4">
          <div className="flex flex-col items-center gap-2">
            {inputCount === 1 ? (
              <div className="flex flex-col items-center gap-1">
                <span className="text-xs text-muted-foreground font-mono">A</span>
                <LogicToggle
                  value={inputs[0]}
                  onChange={(v) => setInputs([v])}
                  size="sm"
                />
              </div>
            ) : (
              <div className="flex gap-4">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs text-muted-foreground font-mono">A</span>
                  <LogicToggle
                    value={inputs[0]}
                    onChange={(v) => setInputs([v, inputs[1]])}
                    size="sm"
                  />
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs text-muted-foreground font-mono">B</span>
                  <LogicToggle
                    value={inputs[1]}
                    onChange={(v) => setInputs([inputs[0], v])}
                    size="sm"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="text-2xl text-muted-foreground font-mono">{symbol}</div>

          <Lightbulb isOn={output} size="sm" />
        </div>

        {/* Truth Table */}
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm font-mono">
            <thead>
              <tr className="bg-secondary">
                {inputCount === 2 && (
                  <>
                    <th className="px-3 py-2 text-center text-muted-foreground">A</th>
                    <th className="px-3 py-2 text-center text-muted-foreground">B</th>
                  </>
                )}
                {inputCount === 1 && (
                  <th className="px-3 py-2 text-center text-muted-foreground">A</th>
                )}
                <th className="px-3 py-2 text-center text-muted-foreground">Результат</th>
              </tr>
            </thead>
            <tbody>
              {truthTable.map((row, idx) => {
                const isCurrentRow = inputCount === 1
                  ? row.inputs[0] === inputs[0]
                  : row.inputs[0] === inputs[0] && row.inputs[1] === inputs[1]
                return (
                  <tr
                    key={idx}
                    className={`border-t border-border transition-colors ${
                      isCurrentRow ? "bg-primary/10" : ""
                    }`}
                  >
                    {row.inputs.map((input, i) => (
                      <td
                        key={i}
                        className={`px-3 py-2 text-center ${
                          input ? "text-logic-true" : "text-logic-false"
                        }`}
                      >
                        {input ? "1" : "0"}
                      </td>
                    ))}
                    <td
                      className={`px-3 py-2 text-center font-bold ${
                        row.output ? "text-logic-true" : "text-logic-false"
                      }`}
                    >
                      {row.output ? "1" : "0"}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  )
}

const operators: OperatorCardProps[] = [
  {
    name: "NOT",
    russianName: "Отрицание (НЕ)",
    symbol: "¬",
    altSymbols: ["!", "~", "NOT"],
    description: "Инвертирует значение: истина становится ложью, ложь — истиной.",
    formula: "¬A = 1 - A",
    example: "¬1 = 0, ¬0 = 1",
    inputCount: 1,
    truthTable: [
      { inputs: [false], output: true },
      { inputs: [true], output: false },
    ],
  },
  {
    name: "AND",
    russianName: "Конъюнкция (И)",
    symbol: "∧",
    altSymbols: ["&", "·", "AND"],
    description: "Истина только когда ОБА операнда истинны. Как логическое умножение.",
    formula: "A ∧ B = min(A, B)",
    example: "1 ∧ 1 = 1, 1 ∧ 0 = 0",
    inputCount: 2,
    truthTable: [
      { inputs: [false, false], output: false },
      { inputs: [false, true], output: false },
      { inputs: [true, false], output: false },
      { inputs: [true, true], output: true },
    ],
  },
  {
    name: "OR",
    russianName: "Дизъюнкция (ИЛИ)",
    symbol: "∨",
    altSymbols: ["|", "+", "OR"],
    description: "Истина когда ХОТЯ БЫ ОДИН операнд истинен. Как логическое сложение.",
    formula: "A ∨ B = max(A, B)",
    example: "0 ∨ 1 = 1, 0 ∨ 0 = 0",
    inputCount: 2,
    truthTable: [
      { inputs: [false, false], output: false },
      { inputs: [false, true], output: true },
      { inputs: [true, false], output: true },
      { inputs: [true, true], output: true },
    ],
  },
  {
    name: "XOR",
    russianName: "Исключающее ИЛИ",
    symbol: "⊕",
    altSymbols: ["^", "XOR"],
    description: "Истина когда операнды РАЗЛИЧНЫ. Ложь когда они одинаковы.",
    formula: "A ⊕ B = (A ∧ ¬B) ∨ (¬A ∧ B)",
    example: "1 ⊕ 0 = 1, 1 ⊕ 1 = 0",
    inputCount: 2,
    truthTable: [
      { inputs: [false, false], output: false },
      { inputs: [false, true], output: true },
      { inputs: [true, false], output: true },
      { inputs: [true, true], output: false },
    ],
  },
  {
    name: "IMPLICATION",
    russianName: "Импликация (ЕСЛИ-ТО)",
    symbol: "→",
    altSymbols: ["->", "⊃", "IMPL"],
    description: "Ложь ТОЛЬКО когда из истины следует ложь. \"Из лжи следует всё.\"",
    formula: "A → B = ¬A ∨ B",
    example: "1 → 0 = 0, 0 → 0 = 1",
    inputCount: 2,
    truthTable: [
      { inputs: [false, false], output: true },
      { inputs: [false, true], output: true },
      { inputs: [true, false], output: false },
      { inputs: [true, true], output: true },
    ],
  },
  {
    name: "EQUIVALENCE",
    russianName: "Эквивалентность (ТОГДА И ТОЛЬКО ТОГДА)",
    symbol: "≡",
    altSymbols: ["<->", "↔", "EQ"],
    description: "Истина когда оба операнда РАВНЫ (оба истинны или оба ложны).",
    formula: "A ≡ B = (A → B) ∧ (B → A)",
    example: "1 ≡ 1 = 1, 1 ≡ 0 = 0",
    inputCount: 2,
    truthTable: [
      { inputs: [false, false], output: true },
      { inputs: [false, true], output: false },
      { inputs: [true, false], output: false },
      { inputs: [true, true], output: true },
    ],
  },
]

// Theory Section Component
function TheorySection({ title, icon: Icon, children, defaultOpen = false }: { 
  title: string
  icon: typeof BookOpen
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Icon className="w-5 h-5 text-primary" />
          </div>
          <span className="font-semibold text-foreground">{title}</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-5 h-5 text-muted-foreground" />
        )}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 pt-0 border-t border-border">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function TheoryModule() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">Теория и операторы</h2>
        <p className="text-muted-foreground">
          Изучите основы булевой алгебры. Переключайте значения, чтобы увидеть, как работает каждый оператор!
        </p>
      </div>

      {/* Introduction Theory */}
      <div className="space-y-4">
        <TheorySection title="Что такое булева алгебра?" icon={BookOpen} defaultOpen={true}>
          <div className="space-y-4 text-sm text-muted-foreground">
            <p>
              <span className="text-foreground font-medium">Булева алгебра</span> — это раздел математики, 
              который оперирует только двумя значениями: <span className="text-logic-true font-mono">1 (ИСТИНА)</span> и{" "}
              <span className="text-logic-false font-mono">0 (ЛОЖЬ)</span>.
            </p>
            <p>
              Названа в честь английского математика <span className="text-foreground">Джорджа Буля</span> (1815-1864), 
              который разработал математическую систему для формализации логических рассуждений.
            </p>
            <div className="p-4 bg-secondary/50 rounded-xl">
              <p className="text-foreground font-medium mb-2">Где применяется?</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Цифровая электроника и микропроцессоры</li>
                <li>Программирование (условия if/else, циклы while)</li>
                <li>Базы данных (SQL запросы с AND, OR, NOT)</li>
                <li>Поисковые системы (фильтры поиска)</li>
                <li>Криптография и защита информации</li>
              </ul>
            </div>
          </div>
        </TheorySection>

        <TheorySection title="Законы булевой алгебры" icon={Calculator}>
          <div className="space-y-4 text-sm">
            <div className="grid gap-3">
              <div className="p-3 bg-secondary/50 rounded-lg">
                <p className="text-foreground font-medium">Закон двойного отрицания</p>
                <p className="font-mono text-primary mt-1">¬(¬A) = A</p>
                <p className="text-xs text-muted-foreground mt-1">Двойное отрицание возвращает исходное значение</p>
              </div>
              <div className="p-3 bg-secondary/50 rounded-lg">
                <p className="text-foreground font-medium">Законы де Моргана</p>
                <p className="font-mono text-primary mt-1">¬(A ∧ B) = ¬A ∨ ¬B</p>
                <p className="font-mono text-primary">¬(A ∨ B) = ¬A ∧ ¬B</p>
                <p className="text-xs text-muted-foreground mt-1">Отрицание конъюнкции = дизъюнкция отрицаний и наоборот</p>
              </div>
              <div className="p-3 bg-secondary/50 rounded-lg">
                <p className="text-foreground font-medium">Закон поглощения</p>
                <p className="font-mono text-primary mt-1">A ∨ (A ∧ B) = A</p>
                <p className="font-mono text-primary">A ∧ (A ∨ B) = A</p>
              </div>
              <div className="p-3 bg-secondary/50 rounded-lg">
                <p className="text-foreground font-medium">Дистрибутивные законы</p>
                <p className="font-mono text-primary mt-1">A ∧ (B ∨ C) = (A ∧ B) ∨ (A ∧ C)</p>
                <p className="font-mono text-primary">A ∨ (B ∧ C) = (A ∨ B) ∧ (A ∨ C)</p>
              </div>
              <div className="p-3 bg-secondary/50 rounded-lg">
                <p className="text-foreground font-medium">Законы с константами</p>
                <p className="font-mono text-primary mt-1">A ∧ 1 = A, A ∧ 0 = 0</p>
                <p className="font-mono text-primary">A ∨ 0 = A, A ∨ 1 = 1</p>
                <p className="font-mono text-primary">A ∧ ¬A = 0, A ∨ ¬A = 1</p>
              </div>
            </div>
          </div>
        </TheorySection>

        <TheorySection title="Приоритет операций" icon={Zap}>
          <div className="space-y-4 text-sm">
            <p className="text-muted-foreground">
              При вычислении сложных выражений операции выполняются в определённом порядке (от высшего к низшему):
            </p>
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-secondary">
                    <th className="px-4 py-2 text-left text-muted-foreground">Приоритет</th>
                    <th className="px-4 py-2 text-left text-muted-foreground">Операция</th>
                    <th className="px-4 py-2 text-left text-muted-foreground">Символ</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-border">
                    <td className="px-4 py-2 font-mono text-logic-true">1 (высший)</td>
                    <td className="px-4 py-2">Скобки</td>
                    <td className="px-4 py-2 font-mono">( )</td>
                  </tr>
                  <tr className="border-t border-border">
                    <td className="px-4 py-2 font-mono text-logic-true">2</td>
                    <td className="px-4 py-2">Отрицание</td>
                    <td className="px-4 py-2 font-mono">¬</td>
                  </tr>
                  <tr className="border-t border-border">
                    <td className="px-4 py-2 font-mono text-foreground">3</td>
                    <td className="px-4 py-2">Конъюнкция</td>
                    <td className="px-4 py-2 font-mono">∧</td>
                  </tr>
                  <tr className="border-t border-border">
                    <td className="px-4 py-2 font-mono text-foreground">4</td>
                    <td className="px-4 py-2">Дизъюнкция</td>
                    <td className="px-4 py-2 font-mono">∨</td>
                  </tr>
                  <tr className="border-t border-border">
                    <td className="px-4 py-2 font-mono text-logic-false">5</td>
                    <td className="px-4 py-2">Импликация</td>
                    <td className="px-4 py-2 font-mono">→</td>
                  </tr>
                  <tr className="border-t border-border">
                    <td className="px-4 py-2 font-mono text-logic-false">6 (низший)</td>
                    <td className="px-4 py-2">Эквивалентность</td>
                    <td className="px-4 py-2 font-mono">≡</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="p-4 bg-primary/10 border border-primary/30 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-primary" />
                <span className="font-medium text-foreground">Пример</span>
              </div>
              <p className="font-mono text-muted-foreground">
                A ∨ B ∧ ¬C = A ∨ (B ∧ (¬C))
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Сначала вычисляем ¬C, затем B ∧ (результат), и наконец A ∨ (результат)
              </p>
            </div>
          </div>
        </TheorySection>

        <TheorySection title="История булевой алгебры" icon={History}>
          <div className="space-y-4 text-sm text-muted-foreground">
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <div className="w-0.5 h-full bg-border" />
              </div>
              <div>
                <p className="text-foreground font-medium">1847</p>
                <p>Джордж Буль публикует "Математический анализ логики"</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <div className="w-0.5 h-full bg-border" />
              </div>
              <div>
                <p className="text-foreground font-medium">1854</p>
                <p>Выходит главный труд Буля "Исследование законов мышления"</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <div className="w-0.5 h-full bg-border" />
              </div>
              <div>
                <p className="text-foreground font-medium">1937</p>
                <p>Клод Шеннон показывает применение булевой алгебры в электрических схемах</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-logic-true" />
              </div>
              <div>
                <p className="text-foreground font-medium">Сегодня</p>
                <p>Булева алгебра — основа всей цифровой техники и программирования</p>
              </div>
            </div>
          </div>
        </TheorySection>
      </div>

      {/* Operators */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-foreground flex items-center gap-2">
          <Zap className="w-5 h-5 text-primary" />
          Логические операторы
        </h3>
        <p className="text-sm text-muted-foreground">
          Нажимайте на переключатели, чтобы экспериментировать с входными значениями и наблюдать результат.
        </p>
        
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {operators.map((op, idx) => (
            <motion.div
              key={op.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <OperatorCard {...op} />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
