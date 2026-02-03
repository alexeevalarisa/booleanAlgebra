"use client"

import { useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Play, Trash2, Info, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type Token = { type: "var" | "op" | "lparen" | "rparen"; value: string }

function tokenize(expr: string): Token[] {
  const tokens: Token[] = []
  let i = 0
  expr = expr.replace(/\s+/g, "")

  while (i < expr.length) {
    const c = expr[i]
    if (/[A-Za-z]/.test(c)) {
      tokens.push({ type: "var", value: c.toUpperCase() })
      i++
    } else if (c === "(" || c === "[") {
      tokens.push({ type: "lparen", value: "(" })
      i++
    } else if (c === ")" || c === "]") {
      tokens.push({ type: "rparen", value: ")" })
      i++
    } else if (c === "¬" || c === "!" || c === "~") {
      tokens.push({ type: "op", value: "NOT" })
      i++
    } else if (c === "∧" || c === "&") {
      tokens.push({ type: "op", value: "AND" })
      i++
    } else if (c === "∨" || c === "v" || c === "|") {
      tokens.push({ type: "op", value: "OR" })
      i++
    } else if (c === "⊕" || c === "^") {
      tokens.push({ type: "op", value: "XOR" })
      i++
    } else if (c === "→" || (c === "-" && expr[i + 1] === ">")) {
      tokens.push({ type: "op", value: "IMPL" })
      i += c === "→" ? 1 : 2
    } else if (c === "≡" || (c === "<" && expr[i + 1] === "-" && expr[i + 2] === ">")) {
      tokens.push({ type: "op", value: "EQ" })
      i += c === "≡" ? 1 : 3
    } else {
      i++
    }
  }
  return tokens
}

function getVariables(tokens: Token[]): string[] {
  const vars = new Set<string>()
  for (const t of tokens) {
    if (t.type === "var") vars.add(t.value)
  }
  return Array.from(vars).sort()
}

type ASTNode =
  | { type: "var"; name: string }
  | { type: "not"; child: ASTNode }
  | { type: "binop"; op: string; left: ASTNode; right: ASTNode }

function parse(tokens: Token[]): ASTNode | null {
  let pos = 0

  function parseExpr(): ASTNode | null {
    return parseEq()
  }

  function parseEq(): ASTNode | null {
    let left = parseImpl()
    while (pos < tokens.length && tokens[pos].value === "EQ") {
      pos++
      const right = parseImpl()
      if (!left || !right) return null
      left = { type: "binop", op: "EQ", left, right }
    }
    return left
  }

  function parseImpl(): ASTNode | null {
    let left = parseOr()
    while (pos < tokens.length && tokens[pos].value === "IMPL") {
      pos++
      const right = parseOr()
      if (!left || !right) return null
      left = { type: "binop", op: "IMPL", left, right }
    }
    return left
  }

  function parseOr(): ASTNode | null {
    let left = parseXor()
    while (pos < tokens.length && tokens[pos].value === "OR") {
      pos++
      const right = parseXor()
      if (!left || !right) return null
      left = { type: "binop", op: "OR", left, right }
    }
    return left
  }

  function parseXor(): ASTNode | null {
    let left = parseAnd()
    while (pos < tokens.length && tokens[pos].value === "XOR") {
      pos++
      const right = parseAnd()
      if (!left || !right) return null
      left = { type: "binop", op: "XOR", left, right }
    }
    return left
  }

  function parseAnd(): ASTNode | null {
    let left = parseNot()
    while (pos < tokens.length && tokens[pos].value === "AND") {
      pos++
      const right = parseNot()
      if (!left || !right) return null
      left = { type: "binop", op: "AND", left, right }
    }
    return left
  }

  function parseNot(): ASTNode | null {
    if (pos < tokens.length && tokens[pos].value === "NOT") {
      pos++
      const child = parseNot()
      if (!child) return null
      return { type: "not", child }
    }
    return parsePrimary()
  }

  function parsePrimary(): ASTNode | null {
    if (pos >= tokens.length) return null
    const t = tokens[pos]
    if (t.type === "var") {
      pos++
      return { type: "var", name: t.value }
    }
    if (t.type === "lparen") {
      pos++
      const inner = parseExpr()
      if (pos < tokens.length && tokens[pos].type === "rparen") pos++
      return inner
    }
    return null
  }

  return parseExpr()
}

function evaluate(ast: ASTNode, vars: Record<string, boolean>): boolean {
  if (ast.type === "var") return vars[ast.name] ?? false
  if (ast.type === "not") return !evaluate(ast.child, vars)
  const l = evaluate(ast.left, vars)
  const r = evaluate(ast.right, vars)
  switch (ast.op) {
    case "AND":
      return l && r
    case "OR":
      return l || r
    case "XOR":
      return l !== r
    case "IMPL":
      return !l || r
    case "EQ":
      return l === r
    default:
      return false
  }
}

function generateCombinations(vars: string[]): Record<string, boolean>[] {
  const n = vars.length
  const count = Math.pow(2, n)
  const result: Record<string, boolean>[] = []
  for (let i = 0; i < count; i++) {
    const combo: Record<string, boolean> = {}
    for (let j = 0; j < n; j++) {
      combo[vars[j]] = Boolean((i >> (n - 1 - j)) & 1)
    }
    result.push(combo)
  }
  return result
}

interface TruthTableRow {
  inputs: Record<string, boolean>
  output: boolean
}

interface ExpressionTreeProps {
  ast: ASTNode
  depth?: number
}

function ExpressionTree({ ast, depth = 0 }: ExpressionTreeProps) {
  const getNodeLabel = () => {
    if (ast.type === "var") return ast.name
    if (ast.type === "not") return "¬"
    switch (ast.op) {
      case "AND": return "∧"
      case "OR": return "∨"
      case "XOR": return "⊕"
      case "IMPL": return "→"
      case "EQ": return "≡"
      default: return "?"
    }
  }

  return (
    <div className="flex flex-col items-center">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: depth * 0.1 }}
        className="px-3 py-1.5 rounded-lg bg-secondary border border-border font-mono text-sm"
      >
        {getNodeLabel()}
      </motion.div>
      {ast.type !== "var" && (
        <div className="flex gap-4 mt-2 pt-2 border-t border-border/50">
          {ast.type === "not" ? (
            <ExpressionTree ast={ast.child} depth={depth + 1} />
          ) : (
            <>
              <ExpressionTree ast={ast.left} depth={depth + 1} />
              <ExpressionTree ast={ast.right} depth={depth + 1} />
            </>
          )}
        </div>
      )}
    </div>
  )
}

export function TruthTableModule() {
  const [expression, setExpression] = useState("(A v B) & ¬C")
  const [table, setTable] = useState<TruthTableRow[] | null>(null)
  const [variables, setVariables] = useState<string[]>([])
  const [highlightedRow, setHighlightedRow] = useState<number | null>(null)
  const [ast, setAst] = useState<ASTNode | null>(null)
  const [error, setError] = useState<string | null>(null)

  const generateTable = useCallback(() => {
    try {
      const tokens = tokenize(expression)
      if (tokens.length === 0) {
        setError("Пожалуйста, введите корректное выражение")
        return
      }
      const vars = getVariables(tokens)
      if (vars.length === 0) {
        setError("В выражении не найдены переменные")
        return
      }
      if (vars.length > 6) {
        setError("Максимум 6 переменных")
        return
      }
      const parsedAst = parse(tokens)
      if (!parsedAst) {
        setError("Ошибка разбора выражения")
        return
      }
      
      setAst(parsedAst)
      setVariables(vars)
      const combos = generateCombinations(vars)
      const rows: TruthTableRow[] = combos.map((combo) => ({
        inputs: combo,
        output: evaluate(parsedAst, combo),
      }))
      setTable(rows)
      setError(null)
      setHighlightedRow(null)
    } catch {
      setError("Некорректный синтаксис выражения")
    }
  }, [expression])

  const clearTable = () => {
    setTable(null)
    setAst(null)
    setHighlightedRow(null)
    setError(null)
  }

  const exampleExpressions = [
    { expr: "A & B", desc: "И" },
    { expr: "A v B", desc: "ИЛИ" },
    { expr: "¬A", desc: "НЕ" },
    { expr: "(A v B) & ¬C", desc: "Сложное" },
    { expr: "A -> B", desc: "Импликация" },
    { expr: "A <-> B", desc: "Эквивалентность" },
  ]

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">Генератор таблиц истинности</h2>
        <p className="text-muted-foreground">
          Введите булево выражение и получите полную таблицу истинности.
        </p>
      </div>

      {/* Syntax Help */}
      <div className="p-4 bg-secondary/50 rounded-xl border border-border">
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-foreground">Справка по синтаксису</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-sm font-mono">
          <div className="text-center">
            <span className="text-primary">¬</span> или <span className="text-muted-foreground">!</span>
            <p className="text-xs text-muted-foreground mt-1">НЕ</p>
          </div>
          <div className="text-center">
            <span className="text-primary">∧</span> или <span className="text-muted-foreground">&</span>
            <p className="text-xs text-muted-foreground mt-1">И</p>
          </div>
          <div className="text-center">
            <span className="text-primary">∨</span> или <span className="text-muted-foreground">v</span>
            <p className="text-xs text-muted-foreground mt-1">ИЛИ</p>
          </div>
          <div className="text-center">
            <span className="text-primary">⊕</span> или <span className="text-muted-foreground">^</span>
            <p className="text-xs text-muted-foreground mt-1">Искл. ИЛИ</p>
          </div>
          <div className="text-center">
            <span className="text-primary">→</span> или <span className="text-muted-foreground">{'->'}</span>
            <p className="text-xs text-muted-foreground mt-1">Импликация</p>
          </div>
          <div className="text-center">
            <span className="text-primary">≡</span> или <span className="text-muted-foreground">{'<->'}</span>
            <p className="text-xs text-muted-foreground mt-1">Эквив.</p>
          </div>
        </div>
      </div>

      {/* Quick Examples */}
      <div className="flex flex-wrap gap-2">
        <span className="text-sm text-muted-foreground mr-2">Примеры:</span>
        {exampleExpressions.map((ex) => (
          <button
            key={ex.expr}
            type="button"
            onClick={() => setExpression(ex.expr)}
            className="px-3 py-1.5 text-xs font-mono bg-secondary hover:bg-secondary/80 border border-border rounded-lg transition-colors"
          >
            {ex.expr}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            placeholder="Введите выражение: (A v B) & ¬C"
            className="font-mono text-lg h-12 bg-secondary border-border"
            onKeyDown={(e) => e.key === "Enter" && generateTable()}
          />
        </div>
        <div className="flex gap-2">
          <Button onClick={generateTable} className="h-12 px-6 gap-2">
            <Play className="w-4 h-4" />
            Построить
          </Button>
          <Button onClick={clearTable} variant="outline" className="h-12 px-4 bg-transparent">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-destructive/10 border border-destructive/30 rounded-xl text-destructive text-sm"
        >
          {error}
        </motion.div>
      )}

      {/* Expression Tree */}
      <AnimatePresence>
        {ast && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 bg-card border border-border rounded-2xl">
              <h3 className="text-sm font-medium text-muted-foreground mb-4">Дерево выражения</h3>
              <div className="flex justify-center">
                <ExpressionTree ast={ast} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Truth Table */}
      <AnimatePresence>
        {table && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="overflow-hidden"
          >
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm font-mono">
                  <thead>
                    <tr className="bg-secondary">
                      {variables.map((v) => (
                        <th key={v} className="px-4 py-3 text-center text-foreground font-semibold">
                          {v}
                        </th>
                      ))}
                      <th className="px-4 py-3 text-center text-primary font-semibold border-l border-border">
                        Результат
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {table.map((row, idx) => (
                      <motion.tr
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        onClick={() => setHighlightedRow(highlightedRow === idx ? null : idx)}
                        className={`border-t border-border cursor-pointer transition-colors ${
                          highlightedRow === idx
                            ? "bg-primary/20"
                            : "hover:bg-secondary/50"
                        }`}
                      >
                        {variables.map((v) => (
                          <td
                            key={v}
                            className={`px-4 py-3 text-center ${
                              row.inputs[v] ? "text-logic-true" : "text-logic-false"
                            }`}
                          >
                            {row.inputs[v] ? "1" : "0"}
                          </td>
                        ))}
                        <td
                          className={`px-4 py-3 text-center font-bold border-l border-border ${
                            row.output ? "text-logic-true" : "text-logic-false"
                          }`}
                        >
                          {row.output ? "1" : "0"}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Row Explanation */}
              <AnimatePresence>
                {highlightedRow !== null && table[highlightedRow] && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-t border-border"
                  >
                    <div className="p-4 bg-secondary/30">
                      <div className="flex items-center gap-2 text-sm">
                        <ChevronRight className="w-4 h-4 text-primary" />
                        <span className="text-muted-foreground">Пояснение строки:</span>
                        <span className="font-mono">
                          {variables.map((v, i) => (
                            <span key={v}>
                              <span className="text-foreground">{v}</span>
                              <span className="text-muted-foreground">=</span>
                              <span className={table[highlightedRow].inputs[v] ? "text-logic-true" : "text-logic-false"}>
                                {table[highlightedRow].inputs[v] ? "1" : "0"}
                              </span>
                              {i < variables.length - 1 && <span className="text-muted-foreground">, </span>}
                            </span>
                          ))}
                          <span className="text-muted-foreground"> → </span>
                          <span className={table[highlightedRow].output ? "text-logic-true" : "text-logic-false"}>
                            {table[highlightedRow].output ? "ИСТИНА (1)" : "ЛОЖЬ (0)"}
                          </span>
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
