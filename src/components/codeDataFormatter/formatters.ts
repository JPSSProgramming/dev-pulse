export type FormatterMode = 'json' | 'sql'
export type FormatterError = { message: string; line: number; column: number }
export type FormatterResult = { output: string; error: FormatterError | null }

type SqlToken = { value: string; kind: 'word' | 'literal' | 'symbol' | 'comment'; position: number }

const sqlKeywords = new Set([
  'select', 'distinct', 'from', 'where', 'and', 'or', 'not', 'in', 'is', 'null',
  'like', 'between', 'as', 'on', 'join', 'left', 'right', 'inner', 'outer', 'full',
  'cross', 'group', 'by', 'order', 'having', 'limit', 'offset', 'union', 'all',
  'insert', 'into', 'values', 'update', 'set', 'delete', 'case', 'when', 'then',
  'else', 'end', 'create', 'table', 'alter', 'drop', 'index', 'primary', 'key',
  'foreign', 'references', 'constraint', 'default', 'unique', 'returning', 'asc',
  'desc', 'exists', 'with', 'recursive', 'cast', 'true', 'false',
])

function locationAt(source: string, index: number) {
  const before = source.slice(0, index)
  const lines = before.split('\n')
  return { line: lines.length, column: (lines.at(-1)?.length ?? 0) + 1 }
}

function tokenizeSql(source: string): { tokens: SqlToken[]; error: FormatterError | null } {
  const tokens: SqlToken[] = []
  let index = 0
  while (index < source.length) {
    const character = source[index]
    if (/\s/.test(character)) {
      index += 1
      continue
    }

    if ((character === '-' && source[index + 1] === '-') ||
      (character === '/' && source[index + 1] === '*')) {
      const start = index
      if (character === '-') {
        while (index < source.length && source[index] !== '\n') index += 1
      } else {
        index += 2
        while (index < source.length && !(source[index] === '*' && source[index + 1] === '/')) index += 1
        if (index >= source.length) {
          return {
            tokens,
            error: { message: 'Unclosed block comment', ...locationAt(source, start) },
          }
        }
        index += 2
      }
      tokens.push({ value: source.slice(start, index), kind: 'comment', position: start })
      continue
    }

    if (character === "'" || character === '"' || character === '`' || character === '[') {
      const start = index
      const closing = character === '[' ? ']' : character
      index += 1
      let closed = false
      while (index < source.length) {
        if (source[index] === closing) {
          if (source[index + 1] === closing && closing !== ']') {
            index += 2
            continue
          }
          index += 1
          closed = true
          break
        }
        if (source[index] === '\\' && index + 1 < source.length) index += 2
        else index += 1
      }
      if (!closed) {
        return {
          tokens,
          error: { message: 'Unclosed quoted value', ...locationAt(source, start) },
        }
      }
      tokens.push({ value: source.slice(start, index), kind: 'literal', position: start })
      continue
    }

    if (/[A-Za-z0-9_$]/.test(character)) {
      const start = index
      while (index < source.length && /[A-Za-z0-9_$]/.test(source[index])) index += 1
      tokens.push({ value: source.slice(start, index), kind: 'word', position: start })
      continue
    }

    const pairedOperator = source.slice(index, index + 2)
    if (['<=', '>=', '<>', '!=', '||', '::'].includes(pairedOperator)) {
      tokens.push({ value: pairedOperator, kind: 'symbol', position: index })
      index += 2
      continue
    }

    tokens.push({ value: character, kind: 'symbol', position: index })
    index += 1
  }
  return { tokens, error: null }
}

function validateParentheses(source: string, tokens: SqlToken[]): FormatterError | null {
  let depth = 0
  for (const token of tokens) {
    if (token.kind === 'literal' || token.kind === 'comment') {
      continue
    }
    if (token.value === '(') depth += 1
    if (token.value === ')') {
      depth -= 1
      if (depth < 0) return { message: 'Unexpected closing parenthesis', ...locationAt(source, token.position) }
    }
  }
  if (depth > 0) {
    return { message: 'Unclosed parenthesis', ...locationAt(source, source.length) }
  }
  return null
}

function formatSql(source: string, indentSize: number, compact: boolean): FormatterResult {
  const { tokens, error: tokenError } = tokenizeSql(source)
  if (tokenError) return { output: '', error: tokenError }
  const validationError = validateParentheses(source, tokens)
  if (validationError) return { output: '', error: validationError }

  const lineBreakBefore = new Set([
    'from', 'where', 'group', 'order', 'having', 'limit', 'offset', 'union',
    'insert', 'update', 'delete', 'values', 'set', 'on', 'and', 'or', 'returning',
  ])
  let output = ''
  let depth = 0
  let previous = ''

  const append = (value: string, space = false) => {
    if (space && output && !/[\s.(]$/.test(output)) output += ' '
    output += value
  }
  const newline = (extraIndent = 0) => {
    output = output.trimEnd()
    if (output && !output.endsWith('\n')) output += '\n'
    if (!compact) output += ' '.repeat(Math.max(0, (depth + extraIndent) * indentSize))
  }

  tokens.forEach((token) => {
    const lower = token.value.toLowerCase()
    const isKeyword = token.kind === 'word' && sqlKeywords.has(lower)
    const value = isKeyword ? lower.toUpperCase() : token.value

    if (token.kind === 'comment') {
      if (!compact && output.trim()) newline()
      append(token.value)
      if (!compact) newline()
      previous = token.value
      return
    }

    const joinModifier = ['left', 'right', 'inner', 'full', 'cross'].includes(lower)
    const bareJoin = lower === 'join' && !['left', 'right', 'inner', 'full', 'cross', 'outer'].includes(previous.toLowerCase())
    if (token.kind === 'word' && (lineBreakBefore.has(lower) || joinModifier || bareJoin) && output.trim()) {
      if (compact) append('', true)
      else newline()
    }
    if (token.value === ',') {
      append(value)
      if (compact) append('', true)
      else newline(1)
    } else if (token.value === ';') {
      append(value)
      if (!compact) newline()
    } else if (token.value === '.') {
      append(value)
    } else if (token.value === ')') {
      depth = Math.max(0, depth - 1)
      append(value)
    } else if (token.value === '(') {
      append('(', Boolean(previous && /^[\w`"\]]/.test(previous)))
      depth += 1
    } else if (/^(<=|>=|<>|!=|\|\||::|=|<|>|!|\+|-|\*|\/|%)$/.test(token.value)) {
      append(value, true)
    } else {
      append(value, Boolean(previous && previous !== '(' && previous !== '.' && previous !== '\n'))
    }
    previous = token.value
  })

  const formatted = output.trim()
  return { output: compact ? formatted.replace(/\s+/g, ' ') : formatted, error: null }
}

function parseJsonError(source: string, message: string): FormatterError {
  const positionMatch = message.match(/position\s+(\d+)/i)
  const index = positionMatch ? Number(positionMatch[1]) : source.length
  return { message, ...locationAt(source, Math.min(index, source.length)) }
}

export function formatSource(source: string, mode: FormatterMode, indentSize: number, compact: boolean): FormatterResult {
  if (!source.trim()) return { output: '', error: { message: 'Input is empty', line: 1, column: 1 } }
  if (mode === 'sql') return formatSql(source, indentSize, compact)
  try {
    const parsed: unknown = JSON.parse(source)
    return { output: JSON.stringify(parsed, null, compact ? undefined : indentSize), error: null }
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : 'Invalid JSON'
    return { output: '', error: parseJsonError(source, message) }
  }
}
