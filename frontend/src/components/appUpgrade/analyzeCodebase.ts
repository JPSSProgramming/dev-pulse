import type { UpgradeAnalysis, UpgradeFile } from './types'

const languageByExtension: Record<string, string> = {
  c: 'C',
  cc: 'C++',
  cpp: 'C++',
  cs: 'C#',
  css: 'CSS',
  go: 'Go',
  h: 'C/C++',
  hpp: 'C++',
  html: 'HTML',
  java: 'Java',
  js: 'JavaScript',
  jsx: 'JavaScript',
  kt: 'Kotlin',
  md: 'Markdown',
  php: 'PHP',
  py: 'Python',
  rb: 'Ruby',
  rs: 'Rust',
  scss: 'SCSS',
  sql: 'SQL',
  swift: 'Swift',
  ts: 'TypeScript',
  tsx: 'TypeScript',
  vue: 'Vue',
  xml: 'XML',
  yaml: 'YAML',
  yml: 'YAML',
}

function getExtension(path: string) {
  return path.split('/').at(-1)?.split('.').at(-1)?.toLowerCase() ?? ''
}

function resolveRelativeImport(sourcePath: string, importedPath: string): string | null {
  if (!importedPath.startsWith('.')) return null
  const parts = sourcePath.split('/')
  parts.pop()
  for (const part of importedPath.split('/')) {
    if (!part || part === '.') continue
    if (part === '..') parts.pop()
    else parts.push(part)
  }
  return parts.join('/')
}

function findCircularDependencies(files: UpgradeFile[]) {
  const paths = new Set(files.map((file) => file.path))
  const graph = new Map<string, string[]>()
  const importPattern = /(?:from\s*|import\s*\(|require\s*\()\s*['"](\.[^'"]+)['"]/g

  files.forEach((file) => {
    const edges: string[] = []
    for (const match of file.content.matchAll(importPattern)) {
      const base = resolveRelativeImport(file.path, match[1])
      if (!base) continue
      const target = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, `${base}.jsx`, `${base}/index.ts`, `${base}/index.tsx`]
        .find((candidate) => paths.has(candidate))
      if (target) edges.push(target)
    }
    graph.set(file.path, edges)
  })

  const cycles = new Map<string, string[]>()
  const state = new Map<string, 'visiting' | 'visited'>()
  const trail: string[] = []
  const visit = (path: string) => {
    if (state.get(path) === 'visited') return
    if (state.get(path) === 'visiting') {
      const start = trail.indexOf(path)
      const cycle = [...trail.slice(start), path]
      const key = [...new Set(cycle)].sort().join('|')
      if (cycle.length > 2) cycles.set(key, cycle)
      return
    }
    state.set(path, 'visiting')
    trail.push(path)
    for (const dependency of graph.get(path) ?? []) visit(dependency)
    trail.pop()
    state.set(path, 'visited')
  }
  graph.forEach((_, path) => visit(path))
  return [...cycles.values()]
}

function collectDependencies(files: UpgradeFile[]) {
  const dependencies: UpgradeAnalysis['dependencies'] = []
  files.forEach((file) => {
    if (file.path.split('/').at(-1) === 'package.json') {
      try {
        const manifest: unknown = JSON.parse(file.content)
        if (typeof manifest !== 'object' || manifest === null) return
        const record = manifest as Record<string, unknown>
        for (const group of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
          const entries = record[group]
          if (typeof entries !== 'object' || entries === null || Array.isArray(entries)) continue
          Object.entries(entries).forEach(([name, version]) => {
            if (typeof version === 'string') dependencies.push({ name, version, source: file.path })
          })
        }
      } catch {
        dependencies.push({ name: 'package.json', version: '', source: file.path, invalidManifest: true })
      }
    }
    if (file.path.split('/').at(-1) === 'requirements.txt') {
      file.content.split(/\r?\n/).forEach((line) => {
        const match = line.trim().match(/^([A-Za-z0-9_.-]+)\s*(?:={1,2}|>=|~=|<|>)\s*(.+)$/)
        if (match) dependencies.push({ name: match[1], version: match[2], source: file.path })
      })
    }
  })
  return dependencies
}

function detectFrameworks(files: UpgradeFile[]) {
  const text = files.map((file) => file.content).join('\n')
  const candidates: Array<[string, RegExp]> = [
    ['React', /["']react["']/],
    ['Next.js', /["']next["']/],
    ['Vue', /["']vue["']/],
    ['Angular', /@angular\//],
    ['Vite', /["']vite["']/],
    ['Spring Boot', /spring-boot|org\.springframework\.boot/],
    ['Express', /["']express["']/],
    ['Django', /\b(django|from django)\b/i],
    ['Flask', /\b(flask|from flask)\b/i],
    ['FastAPI', /\b(fastapi|from fastapi)\b/i],
    ['Tailwind CSS', /["']tailwindcss["']/],
    ['MUI', /@mui\//],
  ]
  return candidates.filter(([, pattern]) => pattern.test(text)).map(([name]) => name)
}

function analyzePerformance(files: UpgradeFile[]): UpgradeAnalysis['performanceFindings'] {
  const findings: UpgradeAnalysis['performanceFindings'] = []
  const rules: Array<{ pattern: RegExp; rule: NonNullable<UpgradeAnalysis['performanceFindings'][number]['rule']>; severity: 'high' | 'medium' | 'low' }> = [
    { pattern: /console\.(?:log|debug)\s*\(/, rule: 'debugOutput', severity: 'low' },
    { pattern: /SELECT\s+\*/i, rule: 'broadSqlSelection', severity: 'medium' },
    { pattern: /JSON\.parse\s*\(/, rule: 'repeatedParsing', severity: 'low' },
    { pattern: /TODO|FIXME/, rule: 'todoMarker', severity: 'low' },
    { pattern: /\bany\b/, rule: 'weakType', severity: 'low' },
  ]
  files.forEach((file) => {
    const lines = file.content.split(/\r?\n/)
    lines.forEach((line, index) => {
      rules.forEach((rule) => {
        if (rule.pattern.test(line)) findings.push({
          file: file.path,
          line: index + 1,
          rule: rule.rule,
          severity: rule.severity,
        })
      })
      const nestedLoopPattern = /for\s*\([^)]*\)\s*\{[\s\S]{0,500}?for\s*\(/g
      for (const match of file.content.matchAll(nestedLoopPattern)) {
        const line = file.content.slice(0, match.index ?? 0).split(/\r?\n/).length
        findings.push({
          file: file.path,
          line,
          rule: 'nestedLoop',
          severity: 'medium',
        })
      }
    })
  })
  return findings.slice(0, 100)
}

function analyzeArchitecture(files: UpgradeFile[], cycles: string[][]): UpgradeAnalysis['architectureFindings'] {
  const findings: UpgradeAnalysis['architectureFindings'] = []
  if (cycles.length) {
    findings.push({
      rule: 'circularImports',
      files: [...new Set(cycles.flat())],
    })
  }
  const rootFiles = files.filter((file) => !file.path.includes('/')).map((file) => file.path)
  if (rootFiles.length > 20) {
    findings.push({
      rule: 'manyRootFiles',
      files: rootFiles.slice(0, 20),
    })
  }
  const largeFiles = files.filter((file) => file.content.split(/\r?\n/).length > 500)
  if (largeFiles.length) {
    findings.push({
      rule: 'largeFiles',
      files: largeFiles.map((file) => file.path),
    })
  }
  return findings
}

export function analyzeCodebase(files: UpgradeFile[]): UpgradeAnalysis {
  const languageCounts = new Map<string, number>()
  const lineLocations = new Map<string, string[]>()
  const largeFiles: UpgradeAnalysis['largeFiles'] = []
  let todoCount = 0
  let importCount = 0

  files.forEach((file) => {
    const extension = getExtension(file.path)
    const language = languageByExtension[extension]
    if (language) languageCounts.set(language, (languageCounts.get(language) ?? 0) + 1)
    const lines = file.content.split(/\r?\n/)
    if (lines.length > 500) largeFiles.push({ path: file.path, lines: lines.length })
    lines.forEach((line, index) => {
      if (/\b(?:TODO|FIXME)\b/.test(line)) todoCount += 1
      if (/\b(?:import|require)\b/.test(line)) importCount += 1
      const normalized = line.trim().replace(/\s+/g, ' ')
      if (normalized.length < 32 || normalized.startsWith('//') || normalized.startsWith('#')) return
      const locations = lineLocations.get(normalized) ?? []
      locations.push(`${file.path}:${index + 1}`)
      lineLocations.set(normalized, locations)
    })
  })

  const duplicateLines = [...lineLocations.entries()]
    .filter(([, locations]) => locations.length > 1)
    .slice(0, 50)
    .map(([line, locations]) => ({ line, locations: [...new Set(locations)].slice(0, 10) }))
  const dependencies = collectDependencies(files)
  const circularDependencies = findCircularDependencies(files)
  const frameworks = detectFrameworks(files)
  const analysis: UpgradeAnalysis = {
    analyzedAt: new Date().toISOString(),
    fileCount: files.length,
    languages: [...languageCounts.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    frameworks,
    dependencyCount: dependencies.length,
    dependencies,
    duplicateLines,
    todoCount,
    importCount,
    circularDependencies,
    largeFiles,
    performanceFindings: analyzePerformance(files),
    architectureFindings: analyzeArchitecture(files, circularDependencies),
  }
  return analysis
}

export function inferLanguage(path: string) {
  return languageByExtension[getExtension(path)] ?? 'Text'
}

export function getMigrationChecklist(
  source: string,
  target: string,
  filePath: string,
  t: (key: string, params?: Record<string, string | number>) => string,
) {
  return [
    t('appUpgrade.migrationChecklist.title', { file: filePath }),
    t('appUpgrade.migrationChecklist.source', { language: source }),
    t('appUpgrade.migrationChecklist.target', { language: target }),
    '',
    `1. ${t('appUpgrade.migrationChecklist.steps.mapTypes')}`,
    `2. ${t('appUpgrade.migrationChecklist.steps.checkLibraries')}`,
    `3. ${t('appUpgrade.migrationChecklist.steps.portModule')}`,
    `4. ${t('appUpgrade.migrationChecklist.steps.updateTests')}`,
    `5. ${t('appUpgrade.migrationChecklist.steps.compareResults')}`,
    '',
    t('appUpgrade.migrationChecklist.notice'),
  ].join('\n')
}
