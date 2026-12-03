import type { RequirementResult, ReviewFinding, ReviewReport } from '../workspaceMode/types'

function tokenize(value: string) {
  return value.toLocaleLowerCase().match(/[\p{L}\p{N}_-]{3,}/gu) ?? []
}

function checkRequirement(requirement: string, source: string): RequirementResult['status'] {
  const terms = [...new Set(tokenize(requirement))]
  if (terms.length === 0) return 'partial'
  const code = source.toLocaleLowerCase()
  const matches = terms.filter((term) => code.includes(term)).length
  if (matches === terms.length) return 'covered'
  if (matches >= Math.max(1, Math.ceil(terms.length * 0.4))) return 'partial'
  return 'missing'
}

export function analyzeReview(name: string, specification: string, source: string, defaultName: string): ReviewReport {
  const requirements: RequirementResult[] = specification
    .split('\n')
    .map((line) => line.replace(/^\s*(?:[-*]|\d+[.)])\s*/, '').trim())
    .filter(Boolean)
    .map((text) => ({ text, status: checkRequirement(text, source) }))

  const findings: ReviewFinding[] = []
  const lines = source.split('\n')
  lines.forEach((line, index) => {
    if (/\bTODO\b|\bFIXME\b/.test(line)) {
      findings.push({
        id: `todo-${index}`,
        severity: 'medium',
        title: 'Unfinished work marker',
        detail: 'Resolve or track this TODO/FIXME before considering the implementation complete.',
        titleKey: 'workspace.findings.todo.title',
        detailKey: 'workspace.findings.todo.detail',
        line: index + 1,
      })
    }
    if (/\bconsole\.(log|debug)\s*\(/.test(line)) {
      findings.push({
        id: `console-${index}`,
        severity: 'low',
        title: 'Debug output',
        detail: 'Review whether this console output should remain in the final implementation.',
        titleKey: 'workspace.findings.debug.title',
        detailKey: 'workspace.findings.debug.detail',
        line: index + 1,
      })
    }
    if (/:\s*any\b|\bas any\b/.test(line)) {
      findings.push({
        id: `any-${index}`,
        severity: 'medium',
        title: 'Weak type annotation',
        detail: 'Consider replacing an explicit any type with a more precise type.',
        titleKey: 'workspace.findings.weakType.title',
        detailKey: 'workspace.findings.weakType.detail',
        line: index + 1,
      })
    }
  })

  if (lines.length > 500) {
    findings.push({
      id: 'long-file',
      severity: 'medium',
      title: 'Large source input',
      detail: 'Consider reviewing this code in smaller modules to make responsibilities easier to reason about.',
      titleKey: 'workspace.findings.largeSource.title',
      detailKey: 'workspace.findings.largeSource.detail',
    })
  }

  if (!source.trim()) {
    findings.push({
      id: 'empty-source',
      severity: 'high',
      title: 'No source code provided',
      detail: 'Add implementation code before starting a review.',
      titleKey: 'workspace.findings.noSource.title',
      detailKey: 'workspace.findings.noSource.detail',
    })
  }
  if (requirements.length === 0) {
    findings.push({
      id: 'no-specification',
      severity: 'info',
      title: 'No specification provided',
      detail: 'Add one requirement per line to include a basic specification coverage comparison.',
      titleKey: 'workspace.findings.noSpecification.title',
      detailKey: 'workspace.findings.noSpecification.detail',
    })
  } else {
    const missing = requirements.filter((requirement) => requirement.status === 'missing').length
    const partial = requirements.filter((requirement) => requirement.status === 'partial').length
    if (missing > 0) findings.push({
      id: 'missing-requirements',
      severity: 'high',
      title: 'Requirements need attention',
      detail: `${missing} requirement(s) did not match recognizable terms in the supplied source.`,
      titleKey: 'workspace.findings.missingRequirements.title',
      detailKey: 'workspace.findings.missingRequirements.detail',
      detailParams: { count: missing },
    })
    if (partial > 0) findings.push({
      id: 'partial-requirements',
      severity: 'medium',
      title: 'Partially matched requirements',
      detail: `${partial} requirement(s) matched only some of their terms. Verify the behavior manually.`,
      titleKey: 'workspace.findings.partialRequirements.title',
      detailKey: 'workspace.findings.partialRequirements.detail',
      detailParams: { count: partial },
    })
  }

  const covered = requirements.filter((requirement) => requirement.status === 'covered').length
  const score = requirements.length
    ? Math.round(((covered + requirements.filter((item) => item.status === 'partial').length * 0.5) / requirements.length) * 100)
    : null

  return {
    id: crypto.randomUUID(),
    name: name.trim() || defaultName,
    score,
    requirements,
    findings,
    createdAt: new Date().toISOString(),
  }
}
