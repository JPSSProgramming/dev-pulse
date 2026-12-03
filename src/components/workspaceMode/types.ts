export type CodeLanguage = 'javascript' | 'typescript' | 'python' | 'java' | 'sql' | 'html' | 'css'
export const codeLanguageLabels: Record<CodeLanguage, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  java: 'Java',
  sql: 'SQL',
  html: 'HTML',
  css: 'CSS',
}

export type CodeSession = {
  id: string
  name: string
  language: CodeLanguage
  source: string
  projectFiles?: Array<{ path: string; content: string }>
  activeFilePath?: string
  createdAt: string
  updatedAt: string
}

export type CodeCheckResult = {
  id: string
  sessionId: string
  language: CodeLanguage
  status: 'passed' | 'issues'
  message: string
  line: number | null
  diagnostics: Array<{ message?: string; messageKey?: string; params?: Record<string, string>; line: number; severity: 'error' | 'warning' }>
  createdAt: string
}

export type CodeWorkspaceData = {
  sessions: CodeSession[]
  results: CodeCheckResult[]
}

export type ReviewSeverity = 'high' | 'medium' | 'low' | 'info'

export type ReviewFinding = {
  id: string
  severity: ReviewSeverity
  title: string
  detail: string
  titleKey?: string
  detailKey?: string
  detailParams?: Record<string, number>
  line?: number
}

export type RequirementResult = {
  text: string
  status: 'covered' | 'partial' | 'missing'
}

export type ReviewReport = {
  id: string
  name: string
  score: number | null
  requirements: RequirementResult[]
  findings: ReviewFinding[]
  createdAt: string
}

export type ReviewHistoryData = {
  reports: ReviewReport[]
}
