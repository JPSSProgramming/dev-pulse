import { codeLanguageLabels, type CodeLanguage } from './types'

export type CodeDiagnostic = { messageKey: string; params?: Record<string, string>; line: number; severity: 'error' | 'warning' }

const closingPairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' }
const openingPairs = new Set(Object.values(closingPairs))

export function checkCodeStructure(source: string, language: CodeLanguage): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = []
  if (!source.trim()) return [{ messageKey: 'workspace.diagnostics.emptyEditor', line: 1, severity: 'error' }]
  const stack: Array<{ value: string; line: number }> = []
  let quote = ''
  let quoteLine = 1
  let escaped = false
  let line = 1
  let lineComment = false
  let blockComment = false

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index]
    const next = source[index + 1]
    if (character === '\n') {
      line += 1
      lineComment = false
      continue
    }
    if (lineComment) continue
    if (blockComment) {
      if (character === '*' && next === '/') {
        blockComment = false
        index += 1
      }
      continue
    }
    if (quote) {
      if (escaped) escaped = false
      else if (character === '\\') escaped = true
      else if (character === quote) quote = ''
      continue
    }

    if (language !== 'python' && character === '/' && next === '/') {
      lineComment = true
      index += 1
      continue
    }
    if (language !== 'python' && character === '/' && next === '*') {
      blockComment = true
      index += 1
      continue
    }
    if (language === 'python' && character === '#') {
      lineComment = true
      continue
    }
    if (character === "'" || character === '"' || (language !== 'python' && character === '`')) {
      quote = character
      quoteLine = line
      continue
    }
    if (openingPairs.has(character)) {
      stack.push({ value: character, line })
      continue
    }
    if (character in closingPairs) {
      const opening = stack.pop()
      if (!opening || opening.value !== closingPairs[character]) {
        diagnostics.push({ messageKey: 'workspace.diagnostics.unexpectedCharacter', params: { character }, line, severity: 'error' })
      }
    }
  }

  if (quote) diagnostics.push({ messageKey: 'workspace.diagnostics.unclosedString', line: quoteLine, severity: 'error' })
  if (blockComment) diagnostics.push({ messageKey: 'workspace.diagnostics.unclosedComment', line, severity: 'error' })
  stack.reverse().forEach((opening) => diagnostics.push({
    messageKey: 'workspace.diagnostics.missingClosingPair',
    params: { character: opening.value },
    line: opening.line,
    severity: 'error',
  }))

  const todoLine = source.split('\n').findIndex((sourceLine) => /TODO|FIXME/.test(sourceLine))
  if (todoLine >= 0) diagnostics.push({
    messageKey: 'workspace.diagnostics.todoMarker',
    line: todoLine + 1,
    severity: 'warning',
  })

  return diagnostics
}

export function suggestSessionName(source: string, language: CodeLanguage, defaultName: string) {
  const meaningfulLine = source.split('\n').map((line) => line.trim()).find((line) => line && !line.startsWith('//') && !line.startsWith('#'))
  const localizedDefault = defaultName.replace('{{language}}', codeLanguageLabels[language])
  if (!meaningfulLine) return localizedDefault
  return meaningfulLine.replace(/[^A-Za-z0-9 _-]/g, '').slice(0, 40) || localizedDefault
}
