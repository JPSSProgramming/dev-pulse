import { useMemo, useState } from 'react'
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

export default function AiCodeReviewWorkspace() {
  const { t, language } = useTranslation()
  const [codeWorkspace] = useCodeWorkspace()
  const [history, setHistory] = useReviewHistory()
  const [name, setName] = useState('')
  const [specification, setSpecification] = useState('')
  const [source, setSource] = useState('')
  const [selectedSession, setSelectedSession] = useState('')
  const [report, setReport] = useState<ReviewReport | null>(null)

  const savedReports = useMemo(
    () => [...history.reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [history.reports],
  )

  const runReview = () => {
    const result = analyzeReview(name, specification, source, t('workspace.defaultReviewName'))
    setReport(result)
    setHistory((current) => ({ reports: [result, ...current.reports].slice(0, 50) }))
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
    setHistory((current) => ({ reports: current.reports.filter((item) => item.id !== id) }))
    if (report?.id === id) setReport(null)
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
                  <Button onClick={runReview} sx={neonButtonStyles} variant="contained" fullWidth>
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
                    <Button disabled={!savedReports.length} onClick={() => setHistory({ reports: [] })} size="small">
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
