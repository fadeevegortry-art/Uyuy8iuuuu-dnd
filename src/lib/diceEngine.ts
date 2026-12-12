export const ALLOWED_DICE = [2, 4, 6, 8, 10, 12, 20, 100]

export interface DiceGroup {
  expr: string
  sides: number
  values: number[]
}

export interface RollResult {
  total: number
  breakdown: string
  groups: DiceGroup[]
}

type Node =
  | { type: 'num'; v: number }
  | { type: 'dice'; n: number; s: number }
  | { type: 'bin'; op: string; l: Node; r: Node }
  | { type: 'neg'; e: Node }

interface Token {
  type: 'num' | 'dice' | 'op' | 'lp' | 'rp'
  v?: number
  n?: number
  s?: number
  op?: string
}

const TOKEN_RE = /(\d+)\s*[dDдД]\s*(\d+)|(\d+(?:\.\d+)?)|([+\-*/()])/g

export function tokenize(src: string): Token[] | null {
  const tokens: Token[] = []
  let pos = 0
  const text = src.replace(/\s+/g, '')
  while (pos < text.length) {
    TOKEN_RE.lastIndex = pos
    const m = TOKEN_RE.exec(text)
    if (!m || m.index !== pos) return null
    if (m[1] !== undefined) {
      const n = Number(m[1])
      const s = Number(m[2])
      if (n < 1 || n > 1000 || !ALLOWED_DICE.includes(s)) return null
      tokens.push({ type: 'dice', n, s })
    } else if (m[3] !== undefined) {
      tokens.push({ type: 'num', v: Number(m[3]) })
    } else if (m[4] !== undefined) {
      if (m[4] === '(') tokens.push({ type: 'lp' })
      else if (m[4] === ')') tokens.push({ type: 'rp' })
      else tokens.push({ type: 'op', op: m[4] })
    }
    pos = TOKEN_RE.lastIndex
  }
  return tokens
}

class Parser {
  private pos = 0
  constructor(private tokens: Token[]) {}

  private peek(): Token | undefined {
    return this.tokens[this.pos]
  }

  private next(): Token | undefined {
    return this.tokens[this.pos++]
  }

  parse(): Node | null {
    const node = this.parseExpr()
    if (!node || this.pos !== this.tokens.length) return null
    return node
  }

  private parseExpr(): Node | null {
    let left = this.parseTerm()
    if (!left) return null
    while (this.peek()?.type === 'op' && (this.peek()?.op === '+' || this.peek()?.op === '-')) {
      const op = this.next()!.op!
      const right = this.parseTerm()
      if (!right) return null
      left = { type: 'bin', op, l: left, r: right }
    }
    return left
  }

  private parseTerm(): Node | null {
    let left = this.parseFactor()
    if (!left) return null
    while (this.peek()?.type === 'op' && (this.peek()?.op === '*' || this.peek()?.op === '/')) {
      const op = this.next()!.op!
      const right = this.parseFactor()
      if (!right) return null
      left = { type: 'bin', op, l: left, r: right }
    }
    return left
  }

  private parseFactor(): Node | null {
    const tok = this.next()
    if (!tok) return null
    if (tok.type === 'num') return { type: 'num', v: tok.v! }
    if (tok.type === 'dice') return { type: 'dice', n: tok.n!, s: tok.s! }
    if (tok.type === 'op' && tok.op === '-') {
      const inner = this.parseFactor()
      if (!inner) return null
      return { type: 'neg', e: inner }
    }
    if (tok.type === 'lp') {
      const inner = this.parseExpr()
      if (!inner || this.next()?.type !== 'rp') return null
      return inner
    }
    return null
  }
}

export function isValidExpression(src: string): boolean {
  const tokens = tokenize(src)
  if (!tokens || tokens.length === 0) return false
  return new Parser(tokens).parse() !== null
}

function rollOnce(sides: number): number {
  return Math.floor(Math.random() * sides) + 1
}

function evalNode(node: Node, groups: DiceGroup[]): { value: number; label: string } {
  if (node.type === 'num') return { value: node.v, label: String(node.v) }
  if (node.type === 'dice') {
    const values = Array.from({ length: node.n }, () => rollOnce(node.s))
    const sum = values.reduce((a, b) => a + b, 0)
    groups.push({ expr: `${node.n}D${node.s}`, sides: node.s, values })
    return {
      value: sum,
      label: values.length > 1 ? `(${values.join('+')})` : String(values[0]),
    }
  }
  if (node.type === 'neg') {
    const inner = evalNode(node.e, groups)
    return { value: -inner.value, label: `-${inner.label}` }
  }
  const l = evalNode(node.l, groups)
  const r = evalNode(node.r, groups)
  let value: number
  switch (node.op) {
    case '+':
      value = l.value + r.value
      break
    case '-':
      value = l.value - r.value
      break
    case '*':
      value = l.value * r.value
      break
    case '/':
      value = r.value === 0 ? 0 : l.value / r.value
      break
    default:
      value = 0
  }
  return { value, label: `${l.label} ${node.op} ${r.label}` }
}

export function rollExpression(src: string): RollResult | null {
  const tokens = tokenize(src)
  if (!tokens || tokens.length === 0) return null
  const ast = new Parser(tokens).parse()
  if (!ast) return null
  const groups: DiceGroup[] = []
  const { value, label } = evalNode(ast, groups)
  const total = Math.round(value * 100) / 100
  return { total, breakdown: `${label} = ${total}`, groups }
}
