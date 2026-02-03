"use client"

import { useState, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, X, RefreshCw, Trophy, Target, Zap, HelpCircle, Lightbulb as LightbulbIcon, Binary, Calculator, Puzzle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LogicToggle } from "@/components/logic-toggle"
import { Lightbulb } from "@/components/lightbulb"

type Difficulty = "easy" | "medium" | "hard"
type QuestionType = "evaluate" | "find_inputs" | "complete_expression" | "de_morgan" | "simplify"

interface Question {
  id: number
  type: QuestionType
  expression: string
  variables: Record<string, boolean>
  correctAnswer: boolean | string
  hint: string
  explanation: string
  difficulty: Difficulty
  options?: string[]
}

const questionTemplates = {
  easy: [
    { 
      type: "evaluate" as QuestionType,
      expr: "A ∧ B", 
      eval: (v: Record<string, boolean>) => v.A && v.B, 
      hint: "Конъюнкция (∧) истинна только когда ОБА операнда истинны",
      explanation: "A ∧ B = 1 только при A=1 И B=1"
    },
    { 
      type: "evaluate" as QuestionType,
      expr: "A ∨ B", 
      eval: (v: Record<string, boolean>) => v.A || v.B, 
      hint: "Дизъюнкция (∨) истинна когда ХОТЯ БЫ ОДИН операнд истинен",
      explanation: "A ∨ B = 1 при A=1 ИЛИ B=1 (или оба)"
    },
    { 
      type: "evaluate" as QuestionType,
      expr: "¬A", 
      eval: (v: Record<string, boolean>) => !v.A, 
      hint: "Отрицание (¬) инвертирует значение: 1→0, 0→1",
      explanation: "¬A меняет значение на противоположное"
    },
    { 
      type: "evaluate" as QuestionType,
      expr: "¬B", 
      eval: (v: Record<string, boolean>) => !v.B, 
      hint: "Отрицание (¬) инвертирует значение переменной",
      explanation: "¬B = 1 если B = 0, и наоборот"
    },
  ],
  medium: [
    { 
      type: "evaluate" as QuestionType,
      expr: "A ⊕ B", 
      eval: (v: Record<string, boolean>) => v.A !== v.B, 
      hint: "XOR (⊕) истинно когда входы РАЗЛИЧНЫ",
      explanation: "A ⊕ B = 1 когда A ≠ B"
    },
    { 
      type: "evaluate" as QuestionType,
      expr: "(A ∧ B) ∨ C", 
      eval: (v: Record<string, boolean>) => (v.A && v.B) || v.C, 
      hint: "Сначала вычисляем скобки (A ∧ B), затем результат ∨ C",
      explanation: "Порядок: 1) A ∧ B, 2) результат ∨ C"
    },
    { 
      type: "evaluate" as QuestionType,
      expr: "¬(A ∨ B)", 
      eval: (v: Record<string, boolean>) => !(v.A || v.B), 
      hint: "Сначала вычисляем A ∨ B, затем отрицаем результат",
      explanation: "¬(A ∨ B) = 1 только при A=0 И B=0"
    },
    { 
      type: "evaluate" as QuestionType,
      expr: "A ∧ ¬B", 
      eval: (v: Record<string, boolean>) => v.A && !v.B, 
      hint: "Сначала отрицаем B, затем выполняем конъюнкцию с A",
      explanation: "A ∧ ¬B = 1 при A=1 и B=0"
    },
    { 
      type: "evaluate" as QuestionType,
      expr: "¬A ∨ B", 
      eval: (v: Record<string, boolean>) => !v.A || v.B, 
      hint: "Это импликация! ¬A ∨ B = A → B",
      explanation: "¬A ∨ B эквивалентно A → B"
    },
  ],
  hard: [
    { 
      type: "evaluate" as QuestionType,
      expr: "(A ∨ B) ∧ ¬C", 
      eval: (v: Record<string, boolean>) => (v.A || v.B) && !v.C, 
      hint: "Сначала A ∨ B, затем ¬C, наконец результаты соединяем ∧",
      explanation: "Порядок: 1) A ∨ B, 2) ¬C, 3) объединяем через ∧"
    },
    { 
      type: "evaluate" as QuestionType,
      expr: "A → B", 
      eval: (v: Record<string, boolean>) => !v.A || v.B, 
      hint: "Импликация ЛОЖНА только при A=1 и B=0. Из лжи следует всё!",
      explanation: "A → B = 0 только при A=1, B=0"
    },
    { 
      type: "evaluate" as QuestionType,
      expr: "(A ⊕ B) ∧ C", 
      eval: (v: Record<string, boolean>) => (v.A !== v.B) && v.C, 
      hint: "Сначала A ⊕ B (различны ли?), затем ∧ с C",
      explanation: "XOR сначала, потом AND"
    },
    { 
      type: "evaluate" as QuestionType,
      expr: "¬(A ∧ B) ∨ C", 
      eval: (v: Record<string, boolean>) => !(v.A && v.B) || v.C, 
      hint: "NAND(A,B) ∨ C. Сначала A ∧ B, отрицаем, затем ∨ C",
      explanation: "¬(A ∧ B) это NAND — ложно только при A=1 и B=1"
    },
    { 
      type: "evaluate" as QuestionType,
      expr: "(A → B) ∧ (B → A)", 
      eval: (v: Record<string, boolean>) => (!v.A || v.B) && (!v.B || v.A), 
      hint: "Это эквивалентность! Истинно когда A и B имеют одинаковое значение",
      explanation: "(A → B) ∧ (B → A) = A ≡ B"
    },
    { 
      type: "evaluate" as QuestionType,
      expr: "¬(¬A ∧ ¬B)", 
      eval: (v: Record<string, boolean>) => !(!v.A && !v.B), 
      hint: "По закону де Моргана: ¬(¬A ∧ ¬B) = A ∨ B",
      explanation: "Применяем закон де Моргана для упрощения"
    },
  ],
}

function generateQuestion(difficulty: Difficulty, id: number, forceType?: QuestionType): Question {
  const templates = questionTemplates[difficulty]
  const template = templates[Math.floor(Math.random() * templates.length)]
  
  const vars = template.expr.match(/[A-C]/g) || []
  const uniqueVars = [...new Set(vars)]
  const variables: Record<string, boolean> = {}
  
  for (const v of uniqueVars) {
    variables[v] = Math.random() > 0.5
  }

  return {
    id,
    type: forceType || template.type,
    expression: template.expr,
    variables,
    correctAnswer: template.eval(variables),
    hint: template.hint,
    explanation: template.explanation,
    difficulty,
  }
}

// Find inputs challenge
interface FindInputsQuestion {
  gate: "AND" | "OR" | "XOR" | "NAND" | "NOR"
  targetOutput: boolean
  correctInputs: [boolean, boolean][]
}

function generateFindInputsQuestion(): FindInputsQuestion {
  const gates: ("AND" | "OR" | "XOR" | "NAND" | "NOR")[] = ["AND", "OR", "XOR", "NAND", "NOR"]
  const gate = gates[Math.floor(Math.random() * gates.length)]
  const targetOutput = Math.random() > 0.5

  const gateResults: Record<string, (a: boolean, b: boolean) => boolean> = {
    AND: (a, b) => a && b,
    OR: (a, b) => a || b,
    XOR: (a, b) => a !== b,
    NAND: (a, b) => !(a && b),
    NOR: (a, b) => !(a || b),
  }

  const allInputs: [boolean, boolean][] = [[false, false], [false, true], [true, false], [true, true]]
  const correctInputs = allInputs.filter(([a, b]) => gateResults[gate](a, b) === targetOutput)

  return { gate, targetOutput, correctInputs }
}

// De Morgan Challenge
interface DeMorganQuestion {
  original: string
  transformed: string
  isCorrect: boolean
}

function generateDeMorganQuestion(): DeMorganQuestion {
  const questions: DeMorganQuestion[] = [
    { original: "¬(A ∧ B)", transformed: "¬A ∨ ¬B", isCorrect: true },
    { original: "¬(A ∨ B)", transformed: "¬A ∧ ¬B", isCorrect: true },
    { original: "¬(A ∧ B)", transformed: "¬A ∧ ¬B", isCorrect: false },
    { original: "¬(A ∨ B)", transformed: "¬A ∨ ¬B", isCorrect: false },
    { original: "¬(¬A ∧ B)", transformed: "A ∨ ¬B", isCorrect: true },
    { original: "¬(A ∨ ¬B)", transformed: "¬A ∧ B", isCorrect: true },
  ]
  return questions[Math.floor(Math.random() * questions.length)]
}

interface QuizCardProps {
  question: Question
  onAnswer: (answer: boolean) => void
  showResult: boolean
  userAnswer: boolean | null
  showHint: boolean
  onShowHint: () => void
}

function QuizCard({ question, onAnswer, showResult, userAnswer, showHint, onShowHint }: QuizCardProps) {
  const isCorrect = userAnswer === question.correctAnswer

  const difficultyLabels = {
    easy: "ЛЕГКО",
    medium: "СРЕДНЕ",
    hard: "СЛОЖНО",
  }

  const difficultyColors = {
    easy: "text-logic-true border-logic-true/30 bg-logic-true/10",
    medium: "text-accent border-accent/30 bg-accent/10",
    hard: "text-destructive border-destructive/30 bg-destructive/10",
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-card border border-border rounded-2xl p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className={`px-3 py-1 text-xs font-medium rounded-full border ${difficultyColors[question.difficulty]}`}>
          {difficultyLabels[question.difficulty]}
        </span>
        {!showResult && (
          <button
            type="button"
            onClick={onShowHint}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
            Подсказка
          </button>
        )}
      </div>

      {/* Question */}
      <div className="text-center space-y-4">
        <p className="text-muted-foreground">Вычислите значение выражения:</p>
        <div className="inline-block px-6 py-4 bg-secondary rounded-xl">
          <p className="text-3xl font-mono text-foreground">{question.expression}</p>
        </div>
        
        {/* Variable values */}
        <div className="flex justify-center gap-4 flex-wrap">
          {Object.entries(question.variables).map(([name, value]) => (
            <div
              key={name}
              className="flex items-center gap-2 px-4 py-2 bg-secondary/50 rounded-lg"
            >
              <span className="font-mono text-foreground">{name}</span>
              <span className="text-muted-foreground">=</span>
              <span className={`font-mono font-bold ${value ? "text-logic-true" : "text-logic-false"}`}>
                {value ? "1 (ИСТИНА)" : "0 (ЛОЖЬ)"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Hint */}
      <AnimatePresence>
        {showHint && !showResult && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 bg-primary/10 border border-primary/30 rounded-xl">
              <p className="text-sm text-muted-foreground">
                <span className="text-primary font-medium">Подсказка: </span>
                {question.hint}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Answer buttons */}
      {!showResult ? (
        <div className="flex justify-center gap-4">
          <Button
            onClick={() => onAnswer(false)}
            variant="outline"
            size="lg"
            className="min-w-[140px] gap-2 border-logic-false hover:bg-logic-false/20 hover:text-logic-false bg-transparent"
          >
            <span className="font-mono text-lg">0</span>
            <span className="text-sm">ЛОЖЬ</span>
          </Button>
          <Button
            onClick={() => onAnswer(true)}
            variant="outline"
            size="lg"
            className="min-w-[140px] gap-2 border-logic-true hover:bg-logic-true/20 hover:text-logic-true bg-transparent"
          >
            <span className="font-mono text-lg">1</span>
            <span className="text-sm">ИСТИНА</span>
          </Button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Result indicator */}
          <div
            className={`flex items-center justify-center gap-3 p-4 rounded-xl ${
              isCorrect
                ? "bg-logic-true/20 border border-logic-true/30"
                : "bg-destructive/20 border border-destructive/30"
            }`}
          >
            {isCorrect ? (
              <Check className="w-6 h-6 text-logic-true" />
            ) : (
              <X className="w-6 h-6 text-destructive" />
            )}
            <span className={`font-semibold ${isCorrect ? "text-logic-true" : "text-destructive"}`}>
              {isCorrect ? "Правильно!" : "Неправильно"}
            </span>
          </div>

          {/* Explanation */}
          {!isCorrect && (
            <div className="p-4 bg-secondary/50 rounded-xl space-y-2">
              <p className="text-sm text-muted-foreground">
                Правильный ответ:{" "}
                <span className={`font-mono font-bold ${(question.correctAnswer as boolean) ? "text-logic-true" : "text-logic-false"}`}>
                  {(question.correctAnswer as boolean) ? "1 (ИСТИНА)" : "0 (ЛОЖЬ)"}
                </span>
              </p>
              <p className="text-sm text-muted-foreground">
                <span className="text-foreground font-medium">Объяснение: </span>
                {question.explanation}
              </p>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  )
}

// Gate Selection Challenge
function GateSelectionChallenge() {
  const [inputA, setInputA] = useState(true)
  const [inputB, setInputB] = useState(false)
  const [targetOutput, setTargetOutput] = useState(true)
  const [selectedGate, setSelectedGate] = useState<"AND" | "OR" | "XOR" | "NAND" | "NOR" | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const [showError, setShowError] = useState(false)

  const calculateOutput = () => {
    if (!selectedGate) return null
    switch (selectedGate) {
      case "AND": return inputA && inputB
      case "OR": return inputA || inputB
      case "XOR": return inputA !== inputB
      case "NAND": return !(inputA && inputB)
      case "NOR": return !(inputA || inputB)
    }
  }

  const output = calculateOutput()
  const isCorrect = output === targetOutput

  const handleCheck = () => {
    if (isCorrect) {
      setShowSuccess(true)
      setShowError(false)
      setTimeout(() => {
        setShowSuccess(false)
        setTargetOutput(Math.random() > 0.5)
        setSelectedGate(null)
      }, 1500)
    } else {
      setShowError(true)
      setTimeout(() => setShowError(false), 2000)
    }
  }

  const regenerate = () => {
    setTargetOutput(Math.random() > 0.5)
    setSelectedGate(null)
    setShowSuccess(false)
    setShowError(false)
  }

  const gateSymbols = {
    AND: "∧",
    OR: "∨",
    XOR: "⊕",
    NAND: "⊼",
    NOR: "⊽",
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Выбор вентиля</h3>
          <p className="text-sm text-muted-foreground">Выберите правильный вентиль для получения целевого результата</p>
        </div>
        <Button variant="outline" size="sm" onClick={regenerate} className="gap-2 bg-transparent">
          <RefreshCw className="w-4 h-4" />
          Новое
        </Button>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-center gap-6">
        {/* Inputs */}
        <div className="flex gap-4">
          <div className="flex flex-col items-center gap-2 p-4 bg-secondary/50 rounded-xl">
            <span className="text-xs font-mono text-muted-foreground">A</span>
            <LogicToggle value={inputA} onChange={setInputA} size="md" />
          </div>
          <div className="flex flex-col items-center gap-2 p-4 bg-secondary/50 rounded-xl">
            <span className="text-xs font-mono text-muted-foreground">B</span>
            <LogicToggle value={inputB} onChange={setInputB} size="md" />
          </div>
        </div>

        {/* Gate selection */}
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs text-muted-foreground">Выберите вентиль</span>
          <div className="flex gap-2 flex-wrap justify-center">
            {(["AND", "OR", "XOR", "NAND", "NOR"] as const).map((gate) => (
              <button
                key={gate}
                type="button"
                onClick={() => setSelectedGate(gate)}
                className={`w-12 h-12 rounded-xl font-mono text-lg transition-all ${
                  selectedGate === gate
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-foreground hover:bg-secondary/80 border border-border"
                }`}
                title={gate}
              >
                {gateSymbols[gate]}
              </button>
            ))}
          </div>
        </div>

        {/* Output and Target */}
        <div className="flex gap-4 items-center">
          <div className="flex flex-col items-center gap-2 p-4 bg-secondary/50 rounded-xl">
            <span className="text-xs text-muted-foreground">Результат</span>
            <div className={`text-2xl font-mono font-bold ${
              output === null ? "text-muted-foreground" : output ? "text-logic-true" : "text-logic-false"
            }`}>
              {output === null ? "?" : output ? "1" : "0"}
            </div>
          </div>
          <span className="text-2xl text-muted-foreground">=</span>
          <div className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 ${
            targetOutput ? "border-logic-true bg-logic-true/10" : "border-logic-false bg-logic-false/10"
          }`}>
            <span className="text-xs text-muted-foreground">Цель</span>
            <div className={`text-2xl font-mono font-bold ${
              targetOutput ? "text-logic-true" : "text-logic-false"
            }`}>
              {targetOutput ? "1" : "0"}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <Button
          onClick={handleCheck}
          disabled={!selectedGate}
          className={`min-w-[160px] ${
            showSuccess ? "bg-logic-true hover:bg-logic-true" : 
            showError ? "bg-destructive hover:bg-destructive" : ""
          }`}
        >
          {showSuccess ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Верно!
            </>
          ) : showError ? (
            <>
              <X className="w-4 h-4 mr-2" />
              Попробуйте ещё
            </>
          ) : (
            "Проверить"
          )}
        </Button>
      </div>
    </div>
  )
}

// Find Inputs Challenge
function FindInputsChallenge() {
  const [question, setQuestion] = useState<FindInputsQuestion>(generateFindInputsQuestion)
  const [selectedA, setSelectedA] = useState(false)
  const [selectedB, setSelectedB] = useState(false)
  const [showResult, setShowResult] = useState(false)

  const gateSymbols: Record<string, string> = {
    AND: "∧",
    OR: "∨",
    XOR: "⊕",
    NAND: "⊼",
    NOR: "⊽",
  }

  const gateResults: Record<string, (a: boolean, b: boolean) => boolean> = {
    AND: (a, b) => a && b,
    OR: (a, b) => a || b,
    XOR: (a, b) => a !== b,
    NAND: (a, b) => !(a && b),
    NOR: (a, b) => !(a || b),
  }

  const currentOutput = gateResults[question.gate](selectedA, selectedB)
  const isCorrect = currentOutput === question.targetOutput

  const handleCheck = () => {
    setShowResult(true)
  }

  const handleNext = () => {
    setQuestion(generateFindInputsQuestion())
    setSelectedA(false)
    setSelectedB(false)
    setShowResult(false)
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Найди входы</h3>
          <p className="text-sm text-muted-foreground">Подберите значения A и B для получения нужного результата</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleNext} className="gap-2 bg-transparent">
          <RefreshCw className="w-4 h-4" />
          Новое
        </Button>
      </div>

      <div className="text-center p-4 bg-secondary/50 rounded-xl">
        <p className="text-sm text-muted-foreground mb-2">Вентиль:</p>
        <p className="text-3xl font-mono">
          A <span className="text-primary">{gateSymbols[question.gate]}</span> B = {" "}
          <span className={question.targetOutput ? "text-logic-true" : "text-logic-false"}>
            {question.targetOutput ? "1" : "0"}
          </span>
        </p>
      </div>

      <div className="flex justify-center gap-8">
        <div className="flex flex-col items-center gap-2 p-4 bg-secondary/50 rounded-xl">
          <span className="text-xs font-mono text-muted-foreground">A</span>
          <LogicToggle value={selectedA} onChange={setSelectedA} size="md" disabled={showResult} />
        </div>
        <div className="flex flex-col items-center gap-2 p-4 bg-secondary/50 rounded-xl">
          <span className="text-xs font-mono text-muted-foreground">B</span>
          <LogicToggle value={selectedB} onChange={setSelectedB} size="md" disabled={showResult} />
        </div>
        <div className="flex flex-col items-center gap-2 p-4 bg-secondary/50 rounded-xl">
          <span className="text-xs text-muted-foreground">Результат</span>
          <Lightbulb isOn={currentOutput} size="md" />
          <span className={`font-mono font-bold ${currentOutput ? "text-logic-true" : "text-logic-false"}`}>
            {currentOutput ? "1" : "0"}
          </span>
        </div>
      </div>

      {showResult ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className={`flex items-center justify-center gap-3 p-4 rounded-xl ${
            isCorrect ? "bg-logic-true/20 border border-logic-true/30" : "bg-destructive/20 border border-destructive/30"
          }`}>
            {isCorrect ? <Check className="w-6 h-6 text-logic-true" /> : <X className="w-6 h-6 text-destructive" />}
            <span className={isCorrect ? "text-logic-true font-semibold" : "text-destructive font-semibold"}>
              {isCorrect ? "Правильно!" : "Неправильно"}
            </span>
          </div>
          {!isCorrect && (
            <p className="text-sm text-muted-foreground text-center">
              Возможные варианты: {question.correctInputs.map(([a, b]) => `(${a ? "1" : "0"}, ${b ? "1" : "0"})`).join(", ")}
            </p>
          )}
          <div className="flex justify-center">
            <Button onClick={handleNext} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Следующий вопрос
            </Button>
          </div>
        </motion.div>
      ) : (
        <div className="flex justify-center">
          <Button onClick={handleCheck} className="min-w-[160px]">
            Проверить
          </Button>
        </div>
      )}
    </div>
  )
}

// De Morgan Challenge
function DeMorganChallenge() {
  const [question, setQuestion] = useState<DeMorganQuestion>(generateDeMorganQuestion)
  const [showResult, setShowResult] = useState(false)
  const [userAnswer, setUserAnswer] = useState<boolean | null>(null)

  const handleAnswer = (answer: boolean) => {
    setUserAnswer(answer)
    setShowResult(true)
  }

  const handleNext = () => {
    setQuestion(generateDeMorganQuestion())
    setShowResult(false)
    setUserAnswer(null)
  }

  const isCorrect = userAnswer === question.isCorrect

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Законы де Моргана</h3>
          <p className="text-sm text-muted-foreground">Верно ли преобразование?</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleNext} className="gap-2 bg-transparent">
          <RefreshCw className="w-4 h-4" />
          Новое
        </Button>
      </div>

      <div className="text-center p-6 bg-secondary/50 rounded-xl space-y-4">
        <div className="text-2xl font-mono text-foreground">{question.original}</div>
        <div className="text-muted-foreground">=</div>
        <div className="text-2xl font-mono text-primary">{question.transformed}</div>
      </div>

      {!showResult ? (
        <div className="flex justify-center gap-4">
          <Button
            onClick={() => handleAnswer(true)}
            variant="outline"
            size="lg"
            className="min-w-[140px] gap-2 border-logic-true hover:bg-logic-true/20 hover:text-logic-true bg-transparent"
          >
            <Check className="w-5 h-5" />
            Верно
          </Button>
          <Button
            onClick={() => handleAnswer(false)}
            variant="outline"
            size="lg"
            className="min-w-[140px] gap-2 border-destructive hover:bg-destructive/20 hover:text-destructive bg-transparent"
          >
            <X className="w-5 h-5" />
            Неверно
          </Button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className={`flex items-center justify-center gap-3 p-4 rounded-xl ${
            isCorrect ? "bg-logic-true/20 border border-logic-true/30" : "bg-destructive/20 border border-destructive/30"
          }`}>
            {isCorrect ? <Check className="w-6 h-6 text-logic-true" /> : <X className="w-6 h-6 text-destructive" />}
            <span className={isCorrect ? "text-logic-true font-semibold" : "text-destructive font-semibold"}>
              {isCorrect ? "Правильно!" : "Неправильно"}
            </span>
          </div>
          <p className="text-sm text-muted-foreground text-center">
            Преобразование <span className={question.isCorrect ? "text-logic-true" : "text-destructive"}>
              {question.isCorrect ? "верное" : "неверное"}
            </span>. 
            {!question.isCorrect && " Помните законы де Моргана: ¬(A ∧ B) = ¬A ∨ ¬B и ¬(A ∨ B) = ¬A ∧ ¬B"}
          </p>
          <div className="flex justify-center">
            <Button onClick={handleNext} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Следующий вопрос
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export function PracticeModule() {
  const [difficulty, setDifficulty] = useState<Difficulty>("easy")
  const [question, setQuestion] = useState<Question>(() => generateQuestion("easy", 1))
  const [showResult, setShowResult] = useState(false)
  const [userAnswer, setUserAnswer] = useState<boolean | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [stats, setStats] = useState({ correct: 0, total: 0 })
  const [activeChallenge, setActiveChallenge] = useState<"evaluate" | "gate" | "inputs" | "demorgan">("evaluate")

  const handleAnswer = useCallback((answer: boolean) => {
    setUserAnswer(answer)
    setShowResult(true)
    setStats((prev) => ({
      correct: prev.correct + (answer === question.correctAnswer ? 1 : 0),
      total: prev.total + 1,
    }))
  }, [question])

  const nextQuestion = useCallback(() => {
    setQuestion(generateQuestion(difficulty, question.id + 1))
    setShowResult(false)
    setUserAnswer(null)
    setShowHint(false)
  }, [difficulty, question.id])

  const resetStats = () => {
    setStats({ correct: 0, total: 0 })
    nextQuestion()
  }

  const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0

  const difficultyLabels = {
    easy: "Легко",
    medium: "Средне", 
    hard: "Сложно",
  }

  const challenges = [
    { id: "evaluate" as const, label: "Вычисление", icon: Calculator },
    { id: "gate" as const, label: "Выбор вентиля", icon: Binary },
    { id: "inputs" as const, label: "Найди входы", icon: Target },
    { id: "demorgan" as const, label: "Де Морган", icon: Puzzle },
  ]

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">Практика</h2>
        <p className="text-muted-foreground">
          Проверьте свои знания булевой алгебры с помощью интерактивных заданий!
        </p>
      </div>

      {/* Challenge Type Selector */}
      <div className="flex flex-wrap gap-2">
        {challenges.map((challenge) => {
          const Icon = challenge.icon
          return (
            <button
              key={challenge.id}
              type="button"
              onClick={() => setActiveChallenge(challenge.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                activeChallenge === challenge.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-4 h-4" />
              {challenge.label}
            </button>
          )
        })}
      </div>

      {/* Stats bar - only for evaluate mode */}
      {activeChallenge === "evaluate" && (
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-card border border-border rounded-xl">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-accent" />
              <span className="text-sm text-muted-foreground">Счёт:</span>
              <span className="font-mono font-bold text-foreground">
                {stats.correct}/{stats.total}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              <span className="text-sm text-muted-foreground">Точность:</span>
              <span className={`font-mono font-bold ${
                accuracy >= 80 ? "text-logic-true" : accuracy >= 50 ? "text-accent" : "text-destructive"
              }`}>
                {accuracy}%
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Сложность:</span>
            <div className="flex gap-1">
              {(["easy", "medium", "hard"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setDifficulty(d)
                    setQuestion(generateQuestion(d, question.id + 1))
                    setShowResult(false)
                    setUserAnswer(null)
                    setShowHint(false)
                  }}
                  className={`px-3 py-1 text-xs rounded-lg transition-all ${
                    difficulty === d
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {difficultyLabels[d]}
                </button>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={resetStats} className="ml-2 bg-transparent">
              Сброс
            </Button>
          </div>
        </div>
      )}

      {/* Challenge Content */}
      {activeChallenge === "evaluate" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">Вычисление выражений</h3>
          </div>
          
          <AnimatePresence mode="wait">
            <QuizCard
              key={question.id}
              question={question}
              onAnswer={handleAnswer}
              showResult={showResult}
              userAnswer={userAnswer}
              showHint={showHint}
              onShowHint={() => setShowHint(true)}
            />
          </AnimatePresence>

          {showResult && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-center"
            >
              <Button onClick={nextQuestion} size="lg" className="gap-2">
                <RefreshCw className="w-4 h-4" />
                Следующий вопрос
              </Button>
            </motion.div>
          )}
        </div>
      )}

      {activeChallenge === "gate" && <GateSelectionChallenge />}
      {activeChallenge === "inputs" && <FindInputsChallenge />}
      {activeChallenge === "demorgan" && <DeMorganChallenge />}
    </div>
  )
}
