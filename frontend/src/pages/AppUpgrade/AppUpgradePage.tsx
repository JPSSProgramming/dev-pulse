import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  GlobalStyles,
  MenuItem,
  Stack,
  SvgIcon,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import { analyzeCodebase, getMigrationChecklist, inferLanguage } from '../../components/appUpgrade/analyzeCodebase'
import UpgradeProjectPanel from '../../components/appUpgrade/UpgradeProjectPanel'
import UpgradeReportPanel from '../../components/appUpgrade/UpgradeReportPanel'
import { useAppUpgradeData } from '../../components/appUpgrade/useAppUpgradeData'
import type { UpgradeFile } from '../../components/appUpgrade/types'
import { useTranslation } from '../../translation/TranslationProvider'
import { appUpgradeStyles as styles } from '../../styles/pages/appUpgradeStyles'
import { getArchitectureFindingText, getPerformanceFindingText } from '../../components/appUpgrade/presentation'
import { toolWorkbenchStyles } from '../../styles/pages/toolWorkbenchStyles'
import { dynamicStyles } from '../../styles/components/dynamicStyles'

type TabKey = 'analyzer' | 'performance' | 'migration' | 'architecture' | 'dependencies' | 'validation'

function downloadFile(filename: string, content: string, type = 'application/json') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function safeFilename(value: string) {
  return value.trim().replace(/[^a-z0-9._-]+/gi, '-').replace(/^-+|-+$/g, '') || 'app-upgrade'
}

function codeDiff(before: string, after: string) {
  const oldLines = before.split(/\r?\n/)
  const newLines = after.split(/\r?\n/)
  const rows: Array<{ kind: 'same' | 'removed' | 'added'; text: string }> = []
  const length = Math.max(oldLines.length, newLines.length)
  for (let index = 0; index < length; index += 1) {
    const oldLine = oldLines[index]
    const newLine = newLines[index]
    if (oldLine === newLine) {
      if (oldLine !== undefined) rows.push({ kind: 'same', text: oldLine })
    } else {
      if (oldLine !== undefined) rows.push({ kind: 'removed', text: oldLine })
      if (newLine !== undefined) rows.push({ kind: 'added', text: newLine })
    }
    if (rows.length >= 100) {
      rows.push({ kind: 'same', text: '…' })
      break
    }
  }
  return rows
}

function tabIcon(path: string) {
  return <SvgIcon sx={styles.tabIcon}><path d={path} /></SvgIcon>
}

const tabDefinitions: Array<{ key: TabKey; labelKey: string; icon: string }> = [
  { key: 'analyzer', labelKey: 'analyzerTab', icon: 'M4 4h16v3H4V4Zm0 6h10v3H4v-3Zm0 6h16v3H4v-3Zm12-6h4v3h-4v-3Z' },
  { key: 'performance', labelKey: 'performanceTab', icon: 'M3 17h4l3-7 4 5 3-9 4 11h-2.2l-2-5.7-2.8 7-4-5-2.7 5.7H3v-2Z' },
  { key: 'migration', labelKey: 'migrationTab', icon: 'M7 7h10l-3-3 1.4-1.4L21 8l-5.6 5.4L14 12l3-3H7v5H5V7h2Zm10 10H7l3 3-1.4 1.4L3 16l5.6-5.4L10 12l-3 3h12v-5h2v7h-4Z' },
  { key: 'architecture', labelKey: 'architectureTab', icon: 'M12 2 3 7v10l9 5 9-5V7l-9-5Zm0 2.3L18.6 8 12 11.7 5.4 8 12 4.3ZM5 9.7l6 3.4v6.2l-6-3.4V9.7Zm8 9.6v-6.2l6-3.4v6.2l-6 3.4Z' },
  { key: 'dependencies', labelKey: 'dependenciesTab', icon: 'M12 2 4 6.5v11L12 22l8-4.5v-11L12 2Zm0 2.3 5.6 3.2L12 10.7 6.4 7.5 12 4.3Zm-6 5 5 2.8v6.5l-5-2.8V9.3Zm7 9.3v-6.5l5-2.8v6.5l-5 2.8Z' },
  { key: 'validation', labelKey: 'validationTab', icon: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 4v2h10V7H7Zm0 4v2h10v-2H7Zm0 4v2h6v-2H7Z' },
]

export default function AppUpgradePage() {
  const { t, language } = useTranslation()
  const { data, setData, storageError, syncError } = useAppUpgradeData()
  const [activeTab, setActiveTab] = useState<TabKey>('analyzer')
  const [fileError, setFileError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [confirmCloseProject, setConfirmCloseProject] = useState(false)
  const [migrationFilePath, setMigrationFilePath] = useState('')
  const [repositoryMessage, setRepositoryMessage] = useState('')
  const zipInputRef = useRef<HTMLInputElement>(null)

  const currentAnalysis = data.latestAnalysis
  const changedFiles = useMemo(
    () => data.files.filter((file) => file.content !== file.originalContent),
    [data.files],
  )
  const pendingFiles = changedFiles.filter((file) => file.reviewStatus === 'pending')
  const activeFile = data.files.find((file) => file.path === data.activeFilePath) ?? data.files[0] ?? null
  const migrationFile = data.files.find((file) => file.path === migrationFilePath) ?? activeFile
  const locale = language === 'uk' ? 'uk-UA' : 'en-US'
  const touched = currentAnalysis?.analyzedAt
    ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(currentAnalysis.analyzedAt))
    : ''

  const setField = <K extends keyof typeof data>(key: K, value: (typeof data)[K]) => {
    setData((current) => ({ ...current, [key]: value }))
  }

  const closeProject = () => {
    setData((current) => ({
      ...current,
      projectName: '',
      githubUrl: '',
      files: [],
      activeFilePath: '',
      targetLanguage: '',
      migrationDraft: '',
      latestAnalysis: null,
      reviewedRecommendations: [],
      validation: {
        buildReviewed: false,
        testsReviewed: false,
        functionalityReviewed: false,
        notes: '',
      },
    }))
    setActiveTab('analyzer')
    setMigrationFilePath('')
    setFileError('')
    setFeedback('')
    setRepositoryMessage('')
    setConfirmCloseProject(false)
  }

  const importFiles = async (selected: File[]) => {
    setFileError('')
    setFeedback('')
    const currentPaths = new Set(data.files.map((file) => file.path))
    const additions: UpgradeFile[] = []
    let totalCharacters = data.files.reduce((sum, file) => sum + file.content.length, 0)
    const skipped: string[] = []

    for (const file of selected.slice(0, 150)) {
      const path = file.webkitRelativePath || file.name
      if (path.split('/').includes('..') || path.startsWith('/')) {
        skipped.push(path)
        continue
      }
      if (currentPaths.has(path)) continue
      if (file.size > 200_000) {
        skipped.push(path)
        continue
      }
      try {
        const content = await file.text()
        if (content.includes('\0') || totalCharacters + content.length > 500_000) {
          skipped.push(path)
          continue
        }
        totalCharacters += content.length
        currentPaths.add(path)
        additions.push({
          path,
          originalContent: content,
          content,
          size: file.size,
          language: inferLanguage(path),
          reviewStatus: 'unchanged',
        })
      } catch (error) {
        console.error(`Could not read uploaded source file "${path}".`, error)
        skipped.push(path)
      }
    }

    if (selected.length > 150) skipped.push(`${selected.length - 150} ${t('appUpgrade.moreFiles')}`)
    if (additions.length) {
      setData((current) => {
        const files = [...current.files, ...additions]
        return {
          ...current,
          files,
          activeFilePath: current.activeFilePath || additions[0].path,
          projectName: current.projectName || additions[0].path.split('/')[0].replace(/\.[^.]+$/, ''),
          latestAnalysis: null,
        }
      })
      setFeedback(t('appUpgrade.filesImported', { count: additions.length }))
    }
    if (skipped.length) {
      setFileError(`${t('appUpgrade.skippedFiles')} ${skipped.slice(0, 5).join(', ')}${skipped.length > 5 ? ` +${skipped.length - 5}` : ''}`)
    }
  }

  const analyze = () => {
    if (!data.files.length) {
      setFileError(t('appUpgrade.importBeforeAnalysis'))
      return
    }
    const analysis = analyzeCodebase(data.files)
    setData((current) => ({
      ...current,
      latestAnalysis: analysis,
      analysisHistory: [analysis, ...current.analysisHistory].slice(0, 15),
    }))
    setFileError('')
    setFeedback(t('appUpgrade.analysisComplete'))
  }

  const handleGitHubSave = () => {
    const value = data.githubUrl.trim()
    if (!value) {
      setRepositoryMessage(t('appUpgrade.enterRepositoryUrl'))
      return
    }
    try {
      const url = new URL(value)
      if (url.hostname !== 'github.com' || url.username || url.password || url.pathname.split('/').filter(Boolean).length < 2) throw new Error('Unsupported repository URL')
      setData((current) => ({ ...current, githubUrl: url.toString() }))
      setRepositoryMessage(t('appUpgrade.repositorySaved'))
    } catch {
      setRepositoryMessage(t('appUpgrade.invalidRepositoryUrl'))
    }
  }

  const handleZipPick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) setFileError(t('appUpgrade.zipNotSupported'))
    event.target.value = ''
  }

  const changeFile = (path: string, content: string) => {
    setData((current) => ({
      ...current,
      latestAnalysis: null,
      files: current.files.map((file) => file.path === path
        ? { ...file, content, reviewStatus: content === file.originalContent ? 'unchanged' : 'pending' }
        : file),
    }))
  }

  const removeFile = (path: string) => {
    setData((current) => {
      const files = current.files.filter((file) => file.path !== path)
      return {
        ...current,
        files,
        activeFilePath: current.activeFilePath === path ? files[0]?.path ?? '' : current.activeFilePath,
        latestAnalysis: null,
      }
    })
  }

  const reviewFile = (path: string, accepted: boolean) => {
    setData((current) => ({
      ...current,
      latestAnalysis: null,
      files: current.files.map((file) => {
        if (file.path !== path) return file
        return accepted
          ? { ...file, reviewStatus: 'accepted' }
          : { ...file, content: file.originalContent, reviewStatus: 'unchanged' }
      }),
    }))
  }

  const updateValidation = (key: 'buildReviewed' | 'testsReviewed' | 'functionalityReviewed', checked: boolean) => {
    setData((current) => ({ ...current, validation: { ...current.validation, [key]: checked } }))
  }

  const setRecommendationReviewed = (key: string, reviewed: boolean) => {
    setData((current) => ({
      ...current,
      reviewedRecommendations: reviewed
        ? [...new Set([...current.reviewedRecommendations, key])]
        : current.reviewedRecommendations.filter((item) => item !== key),
    }))
  }

  const toggleMigrationStep = (index: number) => {
    if (!data.migrationDraft) return
    const lines = data.migrationDraft.split('\n')
    const stepIndexes: number[] = []
    lines.forEach((line, lineIndex) => { if (/^\d+\.\s/.test(line)) stepIndexes.push(lineIndex) })
    const lineIndex = stepIndexes[index]
    if (lineIndex === undefined) return
    const line = lines[lineIndex]
    lines[lineIndex] = line.startsWith('[x] ')
      ? line.replace(/^\[x\]\s/, '')
      : line.replace(/^(\d+\.\s)/, '$1[x] ')
    setField('migrationDraft', lines.join('\n'))
  }

  const exportReport = () => {
    const payload = {
      projectName: data.projectName,
      repository: data.githubUrl,
      exportedAt: new Date().toISOString(),
      analysis: currentAnalysis ? {
        ...currentAnalysis,
        performanceFindings: currentAnalysis.performanceFindings.map((item) => ({
          ...item,
          ...getPerformanceFindingText(item, t),
        })),
        architectureFindings: currentAnalysis.architectureFindings.map((item) => ({
          ...item,
          ...getArchitectureFindingText(item, t),
        })),
      } : null,
      validation: data.validation,
      changedFiles: changedFiles.map((file) => ({ path: file.path, reviewStatus: file.reviewStatus })),
      migrationDraft: data.migrationDraft,
      limitations: [
        t('appUpgrade.exportLimitations.staticAnalysis'),
        t('appUpgrade.exportLimitations.noServices'),
        t('appUpgrade.exportLimitations.noExecution'),
      ],
    }
    downloadFile(`${safeFilename(data.projectName)}-upgrade-report.json`, JSON.stringify(payload, null, 2))
  }

  const exportProject = () => {
    downloadFile(
      `${safeFilename(data.projectName)}-local-project.json`,
      JSON.stringify({
        projectName: data.projectName,
        exportedAt: new Date().toISOString(),
        files: data.files.map(({ path, content }) => ({ path, content })),
      }, null, 2),
    )
  }

  const buildMigrationDraft = () => {
    if (!migrationFile) {
      setFileError(t('appUpgrade.selectFileForMigration'))
      return
    }
    setMigrationFilePath(migrationFile.path)
    setField('migrationDraft', getMigrationChecklist(migrationFile.language, data.targetLanguage, migrationFile.path, t))
  }

  const analysis = currentAnalysis ?? analyzeCodebase([])

  return (
    <Box className="dev-tool-page upgrade-page" sx={styles.root}>
      <GlobalStyles styles={toolWorkbenchStyles} />
      <Box className="dev-tool-frame" sx={styles.container}>
        <Box className="dev-tool-header" sx={styles.header}>
          <Box sx={styles.headerText}>
            <Box sx={styles.eyebrow}>{t('appUpgrade.eyebrow')}</Box>
            <Typography sx={styles.title}>{t('appUpgrade.title')}</Typography>
            <Typography sx={styles.description}>{t('appUpgrade.description')}</Typography>
          </Box>
          <Box sx={styles.headerActions}>
            <Button disabled={!currentAnalysis} onClick={exportReport} size="small" variant="outlined">{t('appUpgrade.exportReport')}</Button>
            <Button disabled={!data.files.length} onClick={exportProject} size="small" variant="outlined">{t('appUpgrade.exportProject')}</Button>
            <Button onClick={analyze} size="small" variant="contained">{t('appUpgrade.analyzeProject')}</Button>
          </Box>
        </Box>

        <Box className="app-upgrade-notices">
          <Alert severity="warning" sx={styles.notice}>{t('appUpgrade.frontendOnlyNotice')}</Alert>
          {storageError && <Alert severity="error">{t('appUpgrade.storageError')}</Alert>}
          {syncError && <Alert severity="warning">{t('appUpgrade.syncError')}</Alert>}
          {fileError && <Alert onClose={() => setFileError('')} severity="warning">{fileError}</Alert>}
          {feedback && <Alert onClose={() => setFeedback('')} severity="success">{feedback}</Alert>}
        </Box>

        <UpgradeProjectPanel
          activeFilePath={data.activeFilePath}
          files={data.files}
          githubUrl={data.githubUrl}
          onFileChange={changeFile}
          onGithubUrlChange={(value) => { setField('githubUrl', value); setRepositoryMessage('') }}
          onImportFiles={(files) => { void importFiles(files) }}
          onCloseProject={() => setConfirmCloseProject(true)}
          onProjectNameChange={(value) => setField('projectName', value)}
          onRemoveFile={removeFile}
          onSelectFile={(path) => setField('activeFilePath', path)}
          projectName={data.projectName}
        />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={styles.repositoryRow}>
          <Button onClick={handleGitHubSave} size="small" variant="outlined">{t('appUpgrade.saveRepositoryLink')}</Button>
          <Button onClick={() => zipInputRef.current?.click()} size="small" variant="outlined">{t('appUpgrade.selectZip')}</Button>
          <Box component="input" accept=".zip" onChange={handleZipPick} ref={zipInputRef} sx={dynamicStyles.hiddenControl} type="file" />
          {repositoryMessage && <Typography sx={styles.inlineNotice}>{repositoryMessage}</Typography>}
        </Stack>

        <Box sx={styles.summaryRow}>
          <Typography sx={styles.summaryTitle}>{data.projectName || t('appUpgrade.untitledProject')}</Typography>
          <Chip label={`${data.files.length} ${t('appUpgrade.files')}`} size="small" variant="outlined" />
          <Chip label={`${changedFiles.length} ${t('appUpgrade.changedFiles')}`} size="small" variant={changedFiles.length ? 'filled' : 'outlined'} />
          {currentAnalysis && <Typography sx={styles.mutedText}>{t('appUpgrade.lastAnalyzed', { date: touched })}</Typography>}
        </Box>

        <Dialog
          fullWidth
          maxWidth="xs"
          onClose={() => setConfirmCloseProject(false)}
          open={confirmCloseProject}
        >
          <DialogTitle>{t('appUpgrade.closeProjectTitle')}</DialogTitle>
          <DialogContent>
            <Typography color="text.secondary">
              {t('appUpgrade.closeProjectDescription')}
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setConfirmCloseProject(false)}>{t('appUpgrade.cancel')}</Button>
            <Button color="error" onClick={closeProject} variant="contained">
              {t('appUpgrade.closeProject')}
            </Button>
          </DialogActions>
        </Dialog>

        <Box className="upgrade-tool-tabs" sx={styles.tabScroller}>
          <Tabs onChange={(_, value: TabKey) => setActiveTab(value)} scrollButtons="auto" value={activeTab} variant="scrollable">
            {tabDefinitions.map((tab) => (
              <Tab icon={tabIcon(tab.icon)} iconPosition="start" key={tab.key} label={t(`appUpgrade.${tab.labelKey}`)} value={tab.key} />
            ))}
          </Tabs>
        </Box>

        {activeTab === 'analyzer' && (
          <Box className="upgrade-tool-content" sx={styles.contentGrid}>
            <Card variant="outlined" sx={styles.panelCard}>
              <CardContent sx={styles.panelContent}>
                <Box sx={styles.panelHeading}>
                  <Box>
                    <Typography sx={styles.sectionTitle}>{t('appUpgrade.codebaseAnalyzer')}</Typography>
                    <Typography sx={styles.mutedText}>{t('appUpgrade.codebaseAnalyzerDescription')}</Typography>
                  </Box>
                  <Button onClick={analyze} size="small" variant="contained">{t('appUpgrade.runAnalysis')}</Button>
                </Box>
                {currentAnalysis ? (
                  <UpgradeReportPanel analysis={currentAnalysis} />
                ) : (
                  <Box sx={styles.emptyState}>
                    <Typography sx={styles.emptyGlyph}>⌕</Typography>
                    <Typography sx={styles.sectionTitle}>{t('appUpgrade.noAnalysisYet')}</Typography>
                    <Typography sx={styles.mutedText}>{t('appUpgrade.noAnalysisHint')}</Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
            <Card variant="outlined" sx={styles.panelCard}>
              <CardContent sx={styles.panelContent}>
                <Typography sx={styles.sectionTitle}>{t('appUpgrade.analysisHistory')}</Typography>
                {data.analysisHistory.length ? data.analysisHistory.slice(0, 8).map((item, index) => (
                  <Box key={`${item.analyzedAt}-${index}`} sx={styles.historyRow}>
                    <Box>
                      <Typography sx={styles.bodyText}>{new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.analyzedAt))}</Typography>
                      <Typography sx={styles.mutedText}>{item.fileCount} {t('appUpgrade.files')} · {item.dependencyCount} {t('appUpgrade.dependencies')}</Typography>
                    </Box>
                    <Button onClick={() => setField('latestAnalysis', item)} size="small">{t('appUpgrade.viewReport')}</Button>
                  </Box>
                )) : <Typography sx={styles.mutedText}>{t('appUpgrade.noAnalysisHistory')}</Typography>}
              </CardContent>
            </Card>
          </Box>
        )}

        {activeTab === 'performance' && (
          <Card className="upgrade-tool-content" variant="outlined" sx={styles.panelCard}>
            <CardContent sx={styles.panelContent}>
              <Box sx={styles.panelHeading}>
                <Box>
                  <Typography sx={styles.sectionTitle}>{t('appUpgrade.performanceOptimizer')}</Typography>
                  <Typography sx={styles.mutedText}>{t('appUpgrade.performanceDescription')}</Typography>
                </Box>
                <Button disabled={!data.files.length} onClick={analyze} size="small" variant="outlined">{t('appUpgrade.refreshAnalysis')}</Button>
              </Box>
              <Alert severity="info" sx={styles.inlineAlert}>{t('appUpgrade.heuristicNotice')}</Alert>
              {analysis.performanceFindings.length ? analysis.performanceFindings.map((item, index) => {
                const finding = getPerformanceFindingText(item, t)
                const id = `perf:${item.file}:${item.line}:${item.rule ?? item.title}`
                const reviewed = data.reviewedRecommendations.includes(id)
                return (
                  <Box key={`${id}-${index}`} sx={styles.recommendationRow}>
                    <Chip color={item.severity === 'high' ? 'error' : item.severity === 'medium' ? 'warning' : 'default'} label={t(`appUpgrade.severity.${item.severity}`)} size="small" />
                    <Box sx={styles.recommendationText}>
                      <Typography sx={styles.bodyText}>{finding.title} · {item.file}:{item.line}</Typography>
                      <Typography sx={styles.mutedText}>{finding.detail}</Typography>
                    </Box>
                    <Button onClick={() => setRecommendationReviewed(id, !reviewed)} size="small">{t(reviewed ? 'appUpgrade.markUnreviewed' : 'appUpgrade.markReviewed')}</Button>
                  </Box>
                )
              }) : <Typography sx={styles.emptyLine}>{t(data.files.length ? 'appUpgrade.noPerformanceFindings' : 'appUpgrade.analyzeFirst')}</Typography>}
              <Typography sx={styles.noteText}>{t('appUpgrade.optimizerCannotModify')}</Typography>
            </CardContent>
          </Card>
        )}

        {activeTab === 'migration' && (
          <Box className="upgrade-tool-content" sx={styles.twoColumn}>
            <Card variant="outlined" sx={styles.panelCard}>
              <CardContent sx={styles.panelContent}>
                <Typography sx={styles.sectionTitle}>{t('appUpgrade.languageMigration')}</Typography>
                <Typography sx={styles.mutedText}>{t('appUpgrade.migrationDescription')}</Typography>
                <Stack spacing={1.25} sx={{ mt: 2 }}>
                  <TextField
                    label={t('appUpgrade.sourceFile')}
                    onChange={(event) => setMigrationFilePath(event.target.value)}
                    select
                    size="small"
                    value={migrationFile?.path ?? ''}
                  >
                    {data.files.map((file) => <MenuItem key={file.path} value={file.path}>{file.path} · {file.language}</MenuItem>)}
                  </TextField>
                  <TextField
                    label={t('appUpgrade.targetLanguage')}
                    onChange={(event) => setField('targetLanguage', event.target.value)}
                    select
                    size="small"
                    value={data.targetLanguage}
                  >
                    <MenuItem value="">{t('appUpgrade.chooseLanguage')}</MenuItem>
                    {['TypeScript', 'JavaScript', 'Python', 'Java', 'Go', 'Rust', 'C#', 'Kotlin', 'SQL'].map((language) => <MenuItem key={language} value={language}>{language}</MenuItem>)}
                  </TextField>
                  <Button disabled={!migrationFile || !data.targetLanguage} onClick={buildMigrationDraft} variant="contained">{t('appUpgrade.createMigrationPlan')}</Button>
                </Stack>
                <Alert severity="warning" sx={{ mt: 1.5 }}>{t('appUpgrade.noAutomaticTranslation')}</Alert>
              </CardContent>
            </Card>
            <Card variant="outlined" sx={styles.panelCard}>
              <CardContent sx={styles.panelContent}>
                <Box sx={styles.panelHeading}>
                  <Typography sx={styles.sectionTitle}>{t('appUpgrade.migrationSteps')}</Typography>
                  <Button disabled={!data.migrationDraft} onClick={() => downloadFile(`${safeFilename(migrationFile?.path ?? 'migration')}-plan.txt`, data.migrationDraft, 'text/plain;charset=utf-8')} size="small">{t('appUpgrade.exportPlan')}</Button>
                </Box>
                {data.migrationDraft ? (
                  <>
                    <Box sx={styles.checklist}>
                      {data.migrationDraft.split('\n').filter((line) => /^\d+\.\s/.test(line)).map((line, index) => (
                        <FormControlLabel
                          control={<Checkbox checked={line.includes('[x]')} onChange={() => toggleMigrationStep(index)} size="small" />}
                          key={`${index}-${line}`}
                          label={line.replace(/^\d+\.\s(?:\[x\]\s)?/, '')}
                          sx={styles.checkLabel}
                        />
                      ))}
                    </Box>
                    <TextField
                      fullWidth
                      minRows={9}
                      multiline
                      onChange={(event) => setField('migrationDraft', event.target.value)}
                      sx={styles.codeInput}
                      value={data.migrationDraft}
                    />
                  </>
                ) : <Typography sx={styles.emptyLine}>{t('appUpgrade.noMigrationPlan')}</Typography>}
              </CardContent>
            </Card>
          </Box>
        )}

        {activeTab === 'architecture' && (
          <Card className="upgrade-tool-content" variant="outlined" sx={styles.panelCard}>
            <CardContent sx={styles.panelContent}>
              <Box sx={styles.panelHeading}>
                <Box>
                  <Typography sx={styles.sectionTitle}>{t('appUpgrade.architectureModernizer')}</Typography>
                  <Typography sx={styles.mutedText}>{t('appUpgrade.architectureDescription')}</Typography>
                </Box>
                <Button disabled={!data.files.length} onClick={analyze} size="small" variant="outlined">{t('appUpgrade.refreshAnalysis')}</Button>
              </Box>
              <Box sx={styles.reportStats}>
                <Box sx={styles.reportStat}><Typography sx={styles.reportStatValue}>{analysis.importCount}</Typography><Typography sx={styles.reportStatLabel}>{t('appUpgrade.imports')}</Typography></Box>
                <Box sx={styles.reportStat}><Typography sx={styles.reportStatValue}>{analysis.circularDependencies.length}</Typography><Typography sx={styles.reportStatLabel}>{t('appUpgrade.possibleCycles')}</Typography></Box>
                <Box sx={styles.reportStat}><Typography sx={styles.reportStatValue}>{analysis.largeFiles.length}</Typography><Typography sx={styles.reportStatLabel}>{t('appUpgrade.largeFiles')}</Typography></Box>
              </Box>
              {analysis.architectureFindings.map((finding) => {
                const text = getArchitectureFindingText(finding, t)
                const id = `arch:${finding.rule ?? finding.title}`
                const reviewed = data.reviewedRecommendations.includes(id)
                return (
                  <Box key={id} sx={styles.recommendationRow}>
                    <Box sx={styles.recommendationText}>
                      <Typography sx={styles.bodyText}>{text.title}</Typography>
                      <Typography sx={styles.mutedText}>{text.detail}</Typography>
                      <Typography sx={styles.noteText}>{finding.files.join(' · ')}</Typography>
                    </Box>
                    <Button onClick={() => setRecommendationReviewed(id, !reviewed)} size="small">{t(reviewed ? 'appUpgrade.markUnreviewed' : 'appUpgrade.markReviewed')}</Button>
                  </Box>
                )
              })}
              {!analysis.architectureFindings.length && <Typography sx={styles.emptyLine}>{t(data.files.length ? 'appUpgrade.noArchitectureFindings' : 'appUpgrade.analyzeFirst')}</Typography>}
            </CardContent>
          </Card>
        )}

        {activeTab === 'dependencies' && (
          <Card className="upgrade-tool-content" variant="outlined" sx={styles.panelCard}>
            <CardContent sx={styles.panelContent}>
              <Box sx={styles.panelHeading}>
                <Box>
                  <Typography sx={styles.sectionTitle}>{t('appUpgrade.dependencyUpgrade')}</Typography>
                  <Typography sx={styles.mutedText}>{t('appUpgrade.dependencyDescription')}</Typography>
                </Box>
                <Button disabled={!data.files.length} onClick={analyze} size="small" variant="outlined">{t('appUpgrade.refreshAnalysis')}</Button>
              </Box>
              <Alert severity="warning" sx={styles.inlineAlert}>{t('appUpgrade.dependencyRegistryNotice')}</Alert>
              {analysis.dependencies.length ? (
                <Box sx={styles.dependencyList}>
                  {analysis.dependencies.map((dependency, index) => {
                    const pinned = /^\d/.test(dependency.version)
                    return (
                      <Box key={`${dependency.source}-${dependency.name}-${index}`} sx={styles.dependencyRow}>
                        <Box sx={styles.recommendationText}>
                          <Typography sx={styles.bodyText}>{dependency.name}</Typography>
                          <Typography sx={styles.mutedText}>{dependency.source}</Typography>
                        </Box>
                        <Typography sx={styles.dependencyVersion}>{dependency.invalidManifest ? t('appUpgrade.invalidJson') : dependency.version}</Typography>
                        <Chip label={t(pinned ? 'appUpgrade.pinnedVersion' : 'appUpgrade.versionRange')} size="small" variant="outlined" />
                      </Box>
                    )
                  })}
                </Box>
              ) : <Typography sx={styles.emptyLine}>{t(data.files.length ? 'appUpgrade.noDependencyManifest' : 'appUpgrade.analyzeFirst')}</Typography>}
              <Typography sx={styles.noteText}>{t('appUpgrade.noSecurityFeed')}</Typography>
            </CardContent>
          </Card>
        )}

        {activeTab === 'validation' && (
          <Box className="upgrade-tool-content" sx={styles.twoColumn}>
            <Card variant="outlined" sx={styles.panelCard}>
              <CardContent sx={styles.panelContent}>
                <Typography sx={styles.sectionTitle}>{t('appUpgrade.validationTitle')}</Typography>
                <Typography sx={styles.mutedText}>{t('appUpgrade.validationDescription')}</Typography>
                <Stack sx={styles.validationList}>
                  {([
                    ['buildReviewed', 'buildCheck'],
                    ['testsReviewed', 'testsCheck'],
                    ['functionalityReviewed', 'functionalityCheck'],
                  ] as const).map(([field, label]) => (
                    <FormControlLabel
                      control={<Checkbox checked={data.validation[field]} onChange={(event) => updateValidation(field, event.target.checked)} size="small" />}
                      key={field}
                      label={t(`appUpgrade.${label}`)}
                      sx={styles.checkLabel}
                    />
                  ))}
                </Stack>
                <TextField
                  fullWidth
                  label={t('appUpgrade.validationNotes')}
                  minRows={4}
                  multiline
                  onChange={(event) => setData((current) => ({ ...current, validation: { ...current.validation, notes: event.target.value } }))}
                  value={data.validation.notes}
                />
                <Alert severity="info" sx={{ mt: 1.5 }}>{t('appUpgrade.validationLocalOnly')}</Alert>
              </CardContent>
            </Card>
            <Card variant="outlined" sx={styles.panelCard}>
              <CardContent sx={styles.panelContent}>
                <Box sx={styles.panelHeading}>
                  <Box>
                    <Typography sx={styles.sectionTitle}>{t('appUpgrade.changeReview')}</Typography>
                    <Typography sx={styles.mutedText}>{t('appUpgrade.changeReviewDescription')}</Typography>
                  </Box>
                  <Chip label={`${pendingFiles.length} ${t('appUpgrade.pending')}`} size="small" />
                </Box>
                {changedFiles.length ? changedFiles.map((file) => (
                  <Box key={file.path} sx={styles.diffCard}>
                    <Box sx={styles.panelHeading}>
                      <Box>
                        <Typography sx={styles.bodyText}>{file.path}</Typography>
                        <Typography sx={styles.mutedText}>{t(`appUpgrade.reviewStatus.${file.reviewStatus}`)}</Typography>
                      </Box>
                      <Stack direction="row" spacing={0.75}>
                        {file.reviewStatus !== 'accepted' && <Button onClick={() => reviewFile(file.path, true)} size="small" variant="contained">{t('appUpgrade.acceptChange')}</Button>}
                        <Button disabled={file.reviewStatus === 'unchanged'} onClick={() => reviewFile(file.path, false)} size="small" variant="outlined">{t('appUpgrade.rejectChange')}</Button>
                      </Stack>
                    </Box>
                    <Box component="pre" sx={styles.diff}>
                      {codeDiff(file.originalContent, file.content).map((row, index) => (
                        <Box component="span" key={`${index}-${row.kind}`} sx={styles.diffLine(row.kind)}>
                          {row.kind === 'added' ? '+ ' : row.kind === 'removed' ? '- ' : '  '}{row.text || ' '}
                        </Box>
                      ))}
                    </Box>
                    <Button onClick={() => downloadFile(file.path.split('/').at(-1) || 'source.txt', file.content, 'text/plain;charset=utf-8')} size="small">{t('appUpgrade.downloadFile')}</Button>
                  </Box>
                )) : <Typography sx={styles.emptyLine}>{t('appUpgrade.noChangedFiles')}</Typography>}
                <Button disabled={!data.files.length} onClick={exportProject} sx={{ mt: 1 }} variant="outlined">{t('appUpgrade.exportLocalSnapshot')}</Button>
                <Button disabled sx={{ ml: 1, mt: 1 }} variant="outlined">{t('appUpgrade.createPullRequest')}</Button>
                <Typography sx={styles.noteText}>{t('appUpgrade.pullRequestNotAvailable')}</Typography>
              </CardContent>
            </Card>
          </Box>
        )}
        <Box className="dev-tool-statusbar"><div><span>◉ {t('appUpgrade.localNotice')}</span><span>{data.files.length} {t('appUpgrade.files')}</span></div><div><span>{changedFiles.length} {t('appUpgrade.changedFiles')}</span><span>{currentAnalysis ? t('appUpgrade.lastAnalyzed', { date: touched }) : t('appUpgrade.noAnalysisYet')}</span></div></Box>
      </Box>
    </Box>
  )
}
