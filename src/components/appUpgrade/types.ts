export type UpgradeFile = {
  path: string
  originalContent: string
  content: string
  size: number
  language: string
  reviewStatus: 'unchanged' | 'pending' | 'accepted'
}

export type UpgradeAnalysis = {
  analyzedAt: string
  fileCount: number
  languages: Array<{ name: string; count: number }>
  frameworks: string[]
  dependencyCount: number
  dependencies: Array<{ name: string; version: string; source: string; invalidManifest?: boolean }>
  duplicateLines: Array<{ line: string; locations: string[] }>
  todoCount: number
  importCount: number
  circularDependencies: string[][]
  largeFiles: Array<{ path: string; lines: number }>
  performanceFindings: Array<{
    file: string
    line: number
    rule?: 'debugOutput' | 'broadSqlSelection' | 'repeatedParsing' | 'todoMarker' | 'weakType' | 'nestedLoop'
    title?: string
    detail?: string
    severity: 'high' | 'medium' | 'low'
  }>
  architectureFindings: Array<{
    rule?: 'circularImports' | 'manyRootFiles' | 'largeFiles'
    title?: string
    detail?: string
    files: string[]
  }>
}

export type UpgradeValidation = {
  buildReviewed: boolean
  testsReviewed: boolean
  functionalityReviewed: boolean
  notes: string
}

export type AppUpgradeData = {
  projectName: string
  githubUrl: string
  files: UpgradeFile[]
  activeFilePath: string
  targetLanguage: string
  migrationDraft: string
  latestAnalysis: UpgradeAnalysis | null
  analysisHistory: UpgradeAnalysis[]
  reviewedRecommendations: string[]
  validation: UpgradeValidation
}
