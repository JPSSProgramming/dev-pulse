import type { UpgradeAnalysis } from './types'

type Translate = (key: string) => string

const performanceRuleByLegacyTitle: Record<string, NonNullable<UpgradeAnalysis['performanceFindings'][number]['rule']>> = {
  'Debug output': 'debugOutput',
  'Broad SQL selection': 'broadSqlSelection',
  'Repeated parsing candidate': 'repeatedParsing',
  'Unfinished code marker': 'todoMarker',
  'Weak type signal': 'weakType',
  'Nested loop candidate': 'nestedLoop',
}

const architectureRuleByLegacyTitle: Record<string, NonNullable<UpgradeAnalysis['architectureFindings'][number]['rule']>> = {
  'Possible circular imports': 'circularImports',
  'Many files at project root': 'manyRootFiles',
  'Large source files': 'largeFiles',
}

export function getPerformanceFindingText(
  finding: UpgradeAnalysis['performanceFindings'][number],
  t: Translate,
) {
  const rule = finding.rule ?? performanceRuleByLegacyTitle[finding.title ?? '']
  return {
    title: rule ? t(`appUpgrade.findings.performance.${rule}.title`) : finding.title ?? '',
    detail: rule ? t(`appUpgrade.findings.performance.${rule}.detail`) : finding.detail ?? '',
  }
}

export function getArchitectureFindingText(
  finding: UpgradeAnalysis['architectureFindings'][number],
  t: Translate,
) {
  const rule = finding.rule ?? architectureRuleByLegacyTitle[finding.title ?? '']
  return {
    title: rule ? t(`appUpgrade.findings.architecture.${rule}.title`) : finding.title ?? '',
    detail: rule ? t(`appUpgrade.findings.architecture.${rule}.detail`) : finding.detail ?? '',
  }
}
