import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  LinearProgress,
  GlobalStyles,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { analyzeReview } from './analyzeReview'
import { useReviewHistory } from './useReviewHistory'
import { useCodeWorkspace } from '../workspaceMode/useCodeWorkspace'
import WorkbenchCodeEditor from '../workbench/WorkbenchCodeEditor'
import type { ReviewReport, ReviewSeverity } from '../workspaceMode/types'
import { useTranslation } from '../../translation/TranslationProvider'
import { neonButtonStyles } from '../../styles/components/commonStyles'
import { workspaceModeStyles as styles } from '../../styles/pages/workspaceModeStyles'
import { toolWorkbenchStyles } from '../../styles/pages/toolWorkbenchStyles'
import { apiRequest } from '../../utils/apiClient'

const severityColors: Record<ReviewSeverity, 'error' | 'warning' | 'info' | 'default'> = {
  high: 'error',
  medium: 'warning',
  low: 'info',
  info: 'default',
}

const legacyFindingKeys: Record<string, string> = {
  'Unfinished work marker': 'todo',
  'Debug output': 'debug',
  'Weak type annotation': 'weakType',
  'Large source input': 'largeSource',
  'No source code provided': 'noSource',
  'No specification provided': 'noSpecification',
  'Requirements need attention': 'missingRequirements',
  'Partially matched requirements': 'partialRequirements',
}

function getFindingText(finding: ReviewReport['findings'][number], t: (key: string) => string) {
  const legacyKey = legacyFindingKeys[finding.title]
  const title = finding.titleKey
    ? t(finding.titleKey)
    : legacyKey
      ? t(`workspace.findings.${legacyKey}.title`)
      : finding.title
  const detailKey = finding.detailKey ?? (legacyKey ? `workspace.findings.${legacyKey}.detail` : undefined)
  if (!detailKey) return { title, detail: finding.detail }
  const count = finding.detailParams?.count ?? Number(finding.detail.match(/^\d+/)?.[0])
  const params = { ...(count ? { count } : {}), ...finding.detailParams }
  const detail = Object.entries(params).reduce(
    (value, [key, param]) => value.replace(`{{${key}}}`, String(param)),
    t(detailKey),
  )
  return { title, detail }
}

function downloadReport(report: ReviewReport, t: (key: string) => string) {
  const localizedReport = {
    ...report,
    name: report.name === 'Code review' ? t('workspace.defaultReviewName') : report.name,
    findings: report.findings.map((finding) => ({ ...finding, ...getFindingText(finding, t) })),
  }
  const file = new Blob([JSON.stringify(localizedReport, null, 2)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = `${report.name.replace(/[^a-z0-9-_]+/gi, '-').slice(0, 40) || 'review'}.json`
  link.click()
  URL.revokeObjectURL(link.href)
}

function reportRequest(report: ReviewReport) {
  return {
    id: report.id,
    name: report.name,
    score: report.score,
    requirements: report.requirements,
    findings: report.findings,
  }
}

export default function AiCodeReviewWorkspace() {
  const { t, language } = useTranslation()
  const [codeWorkspace] = useCodeWorkspace()
  const [history, setHistory] = useReviewHistory()
  const historyRef = useRef(history)
  const syncedReportIds = useRef(new Set<string>())
  const [syncError, setSyncError] = useState(false)
  const [syncReady, setSyncReady] = useState(false)
  const [name, setName] = useState('')
  const [specification, setSpecification] = useState('')
  const [source, setSource] = useState('')
  const [selectedSession, setSelectedSession] = useState('')
  const [report, setReport] = useState<ReviewReport | null>(null)

  const savedReports = useMemo(
    () => [...history.reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [history.reports],
  )

  const replaceHistory = useCallback((reports: ReviewReport[]) => {
    const next = { reports }
    historyRef.current = next
    setHistory(next)
  }, [setHistory])

  useEffect(() => {
    let active = true
    const signature = (item: ReviewReport) => JSON.stringify({
      name: item.name,
      score: item.score,
      requirements: item.requirements,
      findings: item.findings,
    })
    const synchronize = async () => {
      try {
        const remote = await apiRequest<ReviewReport[]>('/api/code-reviews')
        if (!active) return
        remote.forEach((item) => syncedReportIds.current.add(item.id))
        const known = new Set(remote.map(signature))
        const localOnly: ReviewReport[] = []
        for (const item of historyRef.current.reports) {
          const itemSignature = signature(item)
          if (!known.has(itemSignature)) {
            localOnly.push(item)
          }
        }
        const migrated = await Promise.all(localOnly.map(async (item) => {
          return apiRequest<ReviewReport>('/api/code-reviews', {
            method: 'POST',
            body: JSON.stringify(reportRequest(item)),
          })
        }))
        if (!active) return
        const mergedById = new Map([...remote, ...migrated].map((item) => [item.id, item]))
        migrated.forEach((item) => syncedReportIds.current.add(item.id))
        for (const local of historyRef.current.reports) {
          if (!mergedById.has(local.id) &&
            ![...mergedById.values()].some((item) => signature(item) === signature(local))) {
            mergedById.set(local.id, local)
          }
        }
        const merged = [...mergedById.values()]
        replaceHistory(merged.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 50))
        setSyncError(false)
        setSyncReady(true)
      } catch (error) {
        if (!active) return
        setSyncError(true)
        setSyncReady(true)
        console.error('Could not synchronize Code Review history with the backend.', error)
      }
    }
    void synchronize()
    return () => {
      active = false
    }
  }, [replaceHistory])

  const runReview = () => {
    const result = analyzeReview(name, specification, source, t('workspace.defaultReviewName'))
    setReport(result)
    replaceHistory([result, ...historyRef.current.reports].slice(0, 50))
    void apiRequest<ReviewReport>('/api/code-reviews', {
      method: 'POST',
      body: JSON.stringify(reportRequest(result)),
    }).then((saved) => {
      syncedReportIds.current.add(saved.id)
      const stillPresent = historyRef.current.reports.some((item) => item.id === result.id)
      if (stillPresent) {
        replaceHistory(historyRef.current.reports.map((item) => item.id === result.id ? saved : item))
        setReport((current) => current?.id === result.id ? saved : current)
      } else {
        void apiRequest<void>(`/api/code-reviews/${encodeURIComponent(saved.id)}`, { method: 'DELETE' })
          .catch((error: unknown) => {
            setSyncError(true)
            console.error('Could not remove a pending Code Review report from the backend.', error)
          })
      }
      setSyncError(false)
    }).catch((error: unknown) => {
      setSyncError(true)
      console.error('Could not save Code Review report to the backend.', error)
    })
  }

  const loadSession = (id: string) => {
    setSelectedSession(id)
    const session = codeWorkspace.sessions.find((item) => item.id === id)
    if (session) {
      setName(session.name)
      setSource(session.source)
    }
  }

  const deleteReport = (id: string) => {
    replaceHistory(historyRef.current.reports.filter((item) => item.id !== id))
    if (report?.id === id) setReport(null)
    if (!syncedReportIds.current.has(id)) return
    void apiRequest<void>(`/api/code-reviews/${encodeURIComponent(id)}`, { method: 'DELETE' })
      .then(() => setSyncError(false))
      .catch((error: unknown) => {
        setSyncError(true)
        console.error('Could not delete Code Review report from the backend.', error)
      })
  }

  return (
    <Box className="dev-tool-page ai-review-page" sx={styles.root}>
      <GlobalStyles styles={toolWorkbenchStyles} />
      <Box className="dev-tool-frame" sx={styles.container}>
        <Box className="dev-tool-header" sx={styles.header}>
          <Box>
            <Typography sx={styles.title}>{t('workspace.aiCodeReviewTitle')}</Typography>
            <Typography color="text.secondary" sx={styles.description}>{t('workspace.aiCodeReviewDescription')}</Typography>
          </Box>
          <Alert severity="info" sx={{ maxWidth: 520, py: 0, '& .MuiAlert-message': { fontSize: 10 } }}>
            {t('workspace.reviewLocalNotice')}
          </Alert>
          {syncError && <Alert severity="warning" sx={{ py: 0 }}>{t('workspace.reviewSyncError')}</Alert>}
        </Box>

        <Box className="dev-tool-grid" sx={styles.reviewGrid}>
          <Stack className="review-input-column" spacing={1.5}>
            <Card className="review-input-panel" variant="outlined" sx={styles.card}>
              <CardContent sx={styles.cardContent}>
                <Stack spacing={1.25}>
                  <Box>
                    <Typography className="dev-tool-card-title" sx={styles.panelTitle}>{t('workspace.reviewInputs')}</Typography>
                    <Typography color="text.secondary" sx={{ fontSize: 10, mt: 0.3 }}>{t('workspace.reviewInputsDescription')}</Typography>
                  </Box>
                  <Stack direction={{ sm: 'row' }} spacing={1}>
                    <TextField fullWidth label={t('workspace.projectOrFeature')} onChange={(event) => setName(event.target.value)} size="small" value={name} />
                    <TextField
                      fullWidth
                      label={t('workspace.importFromCodeMode')}
                      onChange={(event) => loadSession(event.target.value)}
                      select
                      size="small"
                      value={selectedSession}
                    >
                      <MenuItem value="">{t('workspace.selectCodeSession')}</MenuItem>
                      {codeWorkspace.sessions.map((session) => <MenuItem key={session.id} value={session.id}>{session.id === 'starter-code' && session.name === 'First experiment' ? t('workspace.starterSession') : session.name}</MenuItem>)}
                    </TextField>
                  </Stack>
                  <TextField
                    fullWidth
                    helperText={t('workspace.specificationHint')}
                    label={t('workspace.specification')}
                    minRows={4}
                    multiline
                    onChange={(event) => setSpecification(event.target.value)}
                    placeholder={t('workspace.specificationPlaceholder')}
                    sx={styles.reviewInput}
                    value={specification}
                  />
                  <WorkbenchCodeEditor
                    label={t('workspace.codeToReview')}
                    path="src/review.tsx"
                    onChange={setSource}
                    value={source}
                    height={340}
                  />
                  <Button disabled={!syncReady} onClick={runReview} sx={neonButtonStyles} variant="contained" fullWidth>
                    {t('workspace.reviewButton')}
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            <Card className="review-history-panel" variant="outlined" sx={styles.card}>
              <CardContent sx={styles.cardContent}>
                <Stack spacing={1}>
                  <Box sx={styles.panelHeader}>
                    <Typography className="dev-tool-card-title" sx={styles.panelTitle}>{t('workspace.reviewHistory')}</Typography>
                    <Button
                      disabled={!savedReports.length}
                      onClick={() => {
                        replaceHistory([])
                        syncedReportIds.current.clear()
                        void apiRequest<void>('/api/code-reviews', { method: 'DELETE' })
                          .then(() => setSyncError(false))
                          .catch((error: unknown) => {
                            setSyncError(true)
                            console.error('Could not clear Code Review history from the backend.', error)
                          })
                      }}
                      size="small"
                    >
                      {t('workspace.clearReviewHistory')}
                    </Button>
                  </Box>
                  {savedReports.length ? savedReports.map((item) => (
                    <Box key={item.id} sx={styles.sessionRow(item.id === report?.id)}>
                      <Box onClick={() => setReport(item)} role="button" sx={{ flex: 1, minWidth: 0 }} tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter') setReport(item) }}>
                        <Typography sx={styles.sessionName}>{item.name}</Typography>
                        <Typography sx={styles.sessionDate}>{new Date(item.createdAt).toLocaleString(language === 'uk' ? 'uk-UA' : 'en-US')}</Typography>
                      </Box>
                      <Chip label={item.score === null ? '—' : `${item.score}%`} size="small" />
                      <IconButton aria-label={t('workspace.deleteReview')} onClick={() => deleteReport(item.id)} size="small">×</IconButton>
                    </Box>
                  )) : <Typography sx={styles.empty}>{t('workspace.noReviewHistory')}</Typography>}
                </Stack>
              </CardContent>
            </Card>
          </Stack>

          <Card className="review-report-panel" variant="outlined" sx={styles.card}>
            <CardContent sx={styles.cardContent}>
              {report ? (
                <Stack spacing={1.75}>
                  <Box sx={styles.panelHeader}>
                    <Box>
                      <Typography className="dev-tool-card-title" sx={styles.panelTitle}>{t('workspace.reviewReport')}</Typography>
                      <Typography color="text.secondary" sx={{ fontSize: 9, mt: 0.25 }}>{report.name === 'Code review' ? t('workspace.defaultReviewName') : report.name} · {new Date(report.createdAt).toLocaleString(language === 'uk' ? 'uk-UA' : 'en-US')}</Typography>
                    </Box>
                    <Button onClick={() => downloadReport(report, t)} size="small" variant="outlined">{t('workspace.exportReport')}</Button>
                  </Box>
                  <Box sx={{ alignItems: 'center', display: 'flex', gap: 1.5 }}>
                    <Typography sx={styles.scoreValue}>{report.score === null ? '—' : `${report.score}%`}</Typography>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={styles.panelTitle}>{t('workspace.complianceScore')}</Typography>
                      <LinearProgress value={report.score ?? 0} variant="determinate" sx={{ borderRadius: 4, height: 7, mt: 0.75 }} />
                    </Box>
                    <Box className="dev-tool-statusbar"><div><span>◉ {t('workspace.localOnly')}</span><span>{t('workspace.lineCount', { count: source.split('\n').length })}</span></div><div><span>{t('workspace.findingCount', { count: report.findings.length })}</span></div></Box>
                  </Box>

                  <Box>
                    <Typography sx={styles.panelTitle}>{t('workspace.requirementCoverage')}</Typography>
                    {report.requirements.length === 0 ? (
                      <Typography sx={styles.empty}>{t('workspace.noRequirements')}</Typography>
                    ) : report.requirements.map((requirement, index) => (
                      <Box key={`${requirement.text}-${index}`} sx={styles.resultRow}>
                        <Typography color={requirement.status === 'covered' ? 'success.main' : requirement.status === 'partial' ? 'warning.main' : 'error.main'} sx={{ fontSize: 11, fontWeight: 900 }}>
                          {requirement.status === 'covered' ? '✓' : requirement.status === 'partial' ? '◐' : '×'}
                        </Typography>
                        <Typography sx={styles.resultMessage}>{requirement.text}</Typography>
                      </Box>
                    ))}
                  </Box>

                  <Box>
                    <Typography sx={{ mb: 0.75, ...styles.panelTitle }}>{t('workspace.reviewFindings')}</Typography>
                    {report.findings.length === 0 ? (
                      <Alert severity="success">{t('workspace.noFindings')}</Alert>
                    ) : (
                      <Stack spacing={0.75}>
                        {report.findings.map((finding) => {
                          const text = getFindingText(finding, t)
                          return (
                            <Box key={finding.id} sx={styles.finding(finding.severity)}>
                              <Box sx={{ alignItems: 'center', display: 'flex', gap: 0.75 }}>
                                <Chip color={severityColors[finding.severity]} label={t(`workspace.severities.${finding.severity}`)} size="small" sx={{ height: 20, fontSize: 9 }} />
                                <Typography sx={{ fontSize: 11, fontWeight: 750 }}>{text.title}</Typography>
                                {finding.line && <Typography sx={styles.resultMeta}>{t('workspace.line')} {finding.line}</Typography>}
                              </Box>
                              <Typography color="text.secondary" sx={{ fontSize: 10, lineHeight: 1.5, mt: 0.5 }}>{text.detail}</Typography>
                            </Box>
                          )
                        })}
                      </Stack>
                    )}
                  </Box>
                  <Alert severity="info" sx={{ '& .MuiAlert-message': { fontSize: 10 } }}>{t('workspace.reportLimitations')}</Alert>
                </Stack>
              ) : (
                <Box sx={{ alignItems: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 420, textAlign: 'center' }}>
                  <Typography sx={{ fontSize: 26, mb: 1 }}>⌕</Typography>
                  <Typography sx={styles.panelTitle}>{t('workspace.reportPlaceholderTitle')}</Typography>
                  <Typography color="text.secondary" sx={{ fontSize: 10, mt: 0.5, maxWidth: 300 }}>{t('workspace.reportPlaceholderDescription')}</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  )
}
