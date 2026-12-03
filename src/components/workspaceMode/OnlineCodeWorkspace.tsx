import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import CodeSessionList from './CodeSessionList'
import CodeWorkspaceEditor from './CodeWorkspaceEditor'
import ProjectFileTree from './ProjectFileTree'
import { checkCodeStructure, suggestSessionName } from './codeChecks'
import { useCodeWorkspace } from './useCodeWorkspace'
import { codeLanguageLabels, type CodeLanguage, type CodeSession } from './types'
import { createStarterProject, getLanguageFromPath, getSourceFilePath, isSupportedProjectFile } from './projectTemplates'
import { deleteProjectFile, getNextActiveProjectFile, isValidProjectFilePath, normalizeProjectFilePath, renameProjectFile } from './projectFileOperations'
import { useTranslation } from '../../translation/TranslationProvider'
import { neonButtonStyles } from '../../styles/components/commonStyles'
import { workspaceModeStyles as styles } from '../../styles/pages/workspaceModeStyles'

const languages: CodeLanguage[] = ['javascript', 'typescript', 'python', 'java', 'sql', 'html', 'css']
type FileOperation = 'rename' | 'move' | 'delete'

function createSession(defaultName: string, language: CodeLanguage = 'javascript'): CodeSession {
  const now = new Date().toISOString()
  const projectFiles = createStarterProject(language)
  const activeFilePath = getSourceFilePath(language)
  return {
    id: crypto.randomUUID(),
    name: defaultName.replace('{{language}}', codeLanguageLabels[language]),
    language,
    source: projectFiles.find((file) => file.path === activeFilePath)?.content ?? '',
    projectFiles,
    activeFilePath,
    createdAt: now,
    updatedAt: now,
  }
}

function getDiagnosticText(
  diagnostic: { message?: string; messageKey?: string; params?: Record<string, string> },
  t: (key: string) => string,
) {
  const legacyMessageKeys: Record<string, string> = {
    'Editor is empty': 'workspace.diagnostics.emptyEditor',
    'Unclosed string literal': 'workspace.diagnostics.unclosedString',
    'Unclosed block comment': 'workspace.diagnostics.unclosedComment',
    'Code contains a TODO/FIXME marker': 'workspace.diagnostics.todoMarker',
  }
  const unexpected = diagnostic.message?.match(/^Unexpected "(.+)"$/)
  const missingPair = diagnostic.message?.match(/^Missing closing pair for "(.+)"$/)
  const messageKey = diagnostic.messageKey
    ?? legacyMessageKeys[diagnostic.message ?? '']
    ?? (unexpected ? 'workspace.diagnostics.unexpectedCharacter' : undefined)
    ?? (missingPair ? 'workspace.diagnostics.missingClosingPair' : undefined)
  if (!messageKey) return diagnostic.message ?? ''
  const params = {
    ...(unexpected ? { character: unexpected[1] } : {}),
    ...(missingPair ? { character: missingPair[1] } : {}),
    ...diagnostic.params,
  }
  return Object.entries(params).reduce(
    (message, [key, value]) => message.replace(`{{${key}}}`, value),
    t(messageKey),
  )
}

function downloadCode(session: CodeSession) {
  const extension: Record<CodeLanguage, string> = {
    javascript: 'js', typescript: 'ts', python: 'py', java: 'java', sql: 'sql', html: 'html', css: 'css',
  }
  const file = new Blob([session.source], { type: 'text/plain;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = `${session.name.replace(/[^a-z0-9-_]+/gi, '-').slice(0, 40) || 'code'}.${extension[session.language]}`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export default function OnlineCodeWorkspace() {
  const { t, language } = useTranslation()
  const [data, setData] = useCodeWorkspace()
  const [activeId, setActiveId] = useState(() => data.sessions[0]?.id ?? '')
  const [fullscreen, setFullscreen] = useState(false)
  const [renameTarget, setRenameTarget] = useState<CodeSession | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<CodeSession | null>(null)
  const [fileMessage, setFileMessage] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const projectInputRef = useRef<HTMLInputElement>(null)
  const [newFileOpen, setNewFileOpen] = useState(false)
  const [newFilePath, setNewFilePath] = useState('')
  const [fileOperation, setFileOperation] = useState<FileOperation | null>(null)
  const [fileOperationTarget, setFileOperationTarget] = useState('')

  const activeSession = data.sessions.find((session) => session.id === activeId) ?? data.sessions[0] ?? null
  const projectFiles = activeSession
    ? activeSession.projectFiles ?? [{
      path: activeSession.activeFilePath ?? getSourceFilePath(activeSession.language),
      content: activeSession.source,
    }]
    : []
  const activeFilePath = activeSession?.activeFilePath ?? projectFiles[0]?.path ?? ''
  const configFiles = projectFiles.filter((file) => /(?:^|\/)(?:package\.json|package-lock\.json|[jt]sconfig\.json|vite\.config\.[^/]+|README\.md|Cargo\.toml|pom\.xml|pyproject\.toml|requirements\.txt|\.env\.example|\.gitignore|\.npmrc)$/i.test(file.path))
  const sessionResults = useMemo(
    () => data.results.filter((result) => result.sessionId === activeSession?.id).slice(0, 8),
    [activeSession?.id, data.results],
  )
  const resetImportInputs = () => {
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (projectInputRef.current) projectInputRef.current.value = ''
  }

  const updateSession = (id: string, changes: Partial<CodeSession>) => {
    setData((current) => ({
      ...current,
      sessions: current.sessions.map((session) => session.id === id
        ? (() => {
          const updated = { ...session, ...changes, updatedAt: new Date().toISOString() }
          if (changes.source !== undefined && updated.activeFilePath) {
            const files = updated.projectFiles ?? []
            updated.projectFiles = files.some((file) => file.path === updated.activeFilePath)
              ? files.map((file) => file.path === updated.activeFilePath ? { ...file, content: changes.source ?? '' } : file)
              : [...files, { path: updated.activeFilePath, content: changes.source }]
          }
          return updated
        })()
        : session),
    }))
  }

  const selectProjectFile = (filePath: string) => {
    if (!activeSession) return
    const files = projectFiles.map((file) => file.path === activeFilePath
      ? { ...file, content: activeSession.source }
      : file)
    const selected = files.find((file) => file.path === filePath)
    if (!selected) return
    updateSession(activeSession.id, { projectFiles: files, activeFilePath: filePath, source: selected.content })
  }

  const addSession = () => {
    const session = createSession(t('workspace.defaultSessionName'))
    setData((current) => ({ ...current, sessions: [session, ...current.sessions] }))
    setActiveId(session.id)
  }

  const duplicateSession = (session: CodeSession) => {
    const now = new Date().toISOString()
    const duplicate = { ...session, id: crypto.randomUUID(), name: `${session.name} ${t('workspace.copySuffix')}`, createdAt: now, updatedAt: now }
    setData((current) => ({ ...current, sessions: [duplicate, ...current.sessions] }))
    setActiveId(duplicate.id)
  }

  const deleteSession = () => {
    if (!deleteTarget) return
    const remaining = data.sessions.filter((session) => session.id !== deleteTarget.id)
    setData((current) => ({
      ...current,
      sessions: current.sessions.filter((session) => session.id !== deleteTarget.id),
      results: current.results.filter((result) => result.sessionId !== deleteTarget.id),
    }))
    if (activeId === deleteTarget.id) setActiveId(remaining[0]?.id ?? '')
    setDeleteTarget(null)
  }

  const analyzeCode = () => {
    if (!activeSession) return
    const diagnostics = checkCodeStructure(activeSession.source, activeSession.language)
    const result = {
      id: crypto.randomUUID(),
      sessionId: activeSession.id,
      language: activeSession.language,
      status: diagnostics.length ? 'issues' as const : 'passed' as const,
      message: diagnostics.length
        ? t('workspace.structureIssues').replace('{{count}}', String(diagnostics.length))
        : t('workspace.structurePassed'),
      line: diagnostics[0]?.line ?? null,
      diagnostics,
      createdAt: new Date().toISOString(),
    }
    setData((current) => ({ ...current, results: [result, ...current.results].slice(0, 100) }))
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeSession?.source ?? '')
      setFileMessage(t('workspace.codeCopied'))
    } catch {
      setFileMessage(t('workspace.copyFailed'))
    }
  }

  const onEditorKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!activeSession) return
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault()
      updateSession(activeSession.id, {})
      setFileMessage(t('workspace.saved'))
      return
    }
    if (event.key === 'Tab') {
      event.preventDefault()
      const target = event.currentTarget
      const start = target.selectionStart
      const end = target.selectionEnd
      const source = activeSession.source
      const next = `${source.slice(0, start)}  ${source.slice(end)}`
      updateSession(activeSession.id, { source: next })
      requestAnimationFrame(() => target.setSelectionRange(start + 2, start + 2))
      return
    }
    if (event.key === 'Enter') {
      const target = event.currentTarget
      const start = target.selectionStart
      const lineStart = activeSession.source.lastIndexOf('\n', start - 1) + 1
      const indent = activeSession.source.slice(lineStart, start).match(/^\s*/)?.[0] ?? ''
      if (indent) {
        event.preventDefault()
        const next = `${activeSession.source.slice(0, start)}\n${indent}${activeSession.source.slice(target.selectionEnd)}`
        updateSession(activeSession.id, { source: next })
        requestAnimationFrame(() => target.setSelectionRange(start + indent.length + 1, start + indent.length + 1))
      }
    }
  }

  const importProjectFiles = async (selectedFiles: FileList | File[]) => {
    const files = Array.from(selectedFiles)
    if (!files.length) return
    const supportedFiles = files.filter((file) => isSupportedProjectFile(file.name))
    if (supportedFiles.length > 100) {
      setFileMessage(t('workspace.projectImportLimit'))
      resetImportInputs()
      return
    }

    const importableFiles = supportedFiles.filter((file) => file.size <= 256 * 1024)
    const totalSize = importableFiles.reduce((sum, file) => sum + file.size, 0)
    if (totalSize > 1024 * 1024) {
      setFileMessage(t('workspace.projectFileTooLarge'))
      resetImportInputs()
      return
    }
    if (!importableFiles.length) {
      setFileMessage(supportedFiles.length ? t('workspace.projectFileTooLarge') : t('workspace.projectImportEmpty'))
      resetImportInputs()
      return
    }

    try {
      const originalPaths = importableFiles.map((file) => file.webkitRelativePath || file.name)
      const firstPathSegment = originalPaths[0].split('/')[0]
      const hasSharedDirectory = Boolean(importableFiles[0].webkitRelativePath) &&
        originalPaths.every((path) => path.startsWith(`${firstPathSegment}/`))
      const projectFiles = await Promise.all(importableFiles.map(async (file, index) => {
        const parts = originalPaths[index].split('/').filter((part) => part && part !== '.')
        const relativeParts = hasSharedDirectory ? parts.slice(1) : parts
        if (!relativeParts.length || relativeParts.includes('..')) throw new Error('Invalid project file path')
        return { path: relativeParts.join('/'), content: await file.text() }
      }))
      const uniqueFiles = [...new Map(projectFiles.map((file) => [file.path, file])).values()]
      const sourceFile = uniqueFiles.find((file) => getLanguageFromPath(file.path))
      const language = sourceFile ? getLanguageFromPath(sourceFile.path) : activeSession?.language ?? 'javascript'
      const activeFile = sourceFile ?? uniqueFiles[0]
      const session = createSession(t('workspace.defaultSessionName'), language)
      const rootName = (importableFiles[0].webkitRelativePath || importableFiles[0].name).split('/')[0]
      session.name = importableFiles[0].webkitRelativePath
        ? rootName
        : importableFiles[0].name.replace(/\.[^.]+$/, '')
      session.projectFiles = uniqueFiles.sort((a, b) => a.path.localeCompare(b.path))
      session.activeFilePath = activeFile.path
      session.source = activeFile.content
      setData((current) => ({ ...current, sessions: [session, ...current.sessions] }))
      setActiveId(session.id)
      const skipped = files.length - importableFiles.length
      setFileMessage(t(skipped ? 'workspace.projectImportedWithSkipped' : 'workspace.projectImported')
        .replace('{{count}}', String(uniqueFiles.length))
        .replace('{{skipped}}', String(skipped)))
    } catch (error) {
      console.error('Could not import the selected local project.', error)
      setFileMessage(t('workspace.projectImportFailed'))
    } finally {
      resetImportInputs()
    }
  }

  const addProjectFile = () => {
    const path = normalizeProjectFilePath(newFilePath)
    if (!isValidProjectFilePath(path)) {
      setFileMessage(t('workspace.invalidProjectFilePath'))
      return
    }
    if (projectFiles.some((file) => file.path === path)) {
      setFileMessage(t('workspace.duplicateProjectFile'))
      return
    }
    const files = projectFiles.map((file) => file.path === activeFilePath
      ? { ...file, content: activeSession?.source ?? file.content }
      : file)
    const nextFiles = [...files, { path, content: '' }].sort((a, b) => a.path.localeCompare(b.path))
    if (activeSession) updateSession(activeSession.id, { projectFiles: nextFiles, activeFilePath: path, source: '' })
    setNewFileOpen(false)
    setNewFilePath('')
    setFileMessage('')
  }

  const openFileOperation = (operation: FileOperation, path: string) => {
    setFileMessage('')
    setFileOperation(operation)
    setFileOperationTarget(path)
    setNewFilePath(operation === 'rename' ? path.split('/').at(-1) ?? path : path)
  }

  const closeFileOperation = () => {
    setFileOperation(null)
    setFileOperationTarget('')
    setNewFilePath('')
    setFileMessage('')
  }

  const applyFileOperation = () => {
    if (!activeSession || !fileOperationTarget || !fileOperation || fileOperation === 'delete') return
    const directory = fileOperationTarget.split('/').slice(0, -1).join('/')
    const nextPath = fileOperation === 'rename'
      ? normalizeProjectFilePath(directory ? `${directory}/${newFilePath}` : newFilePath)
      : normalizeProjectFilePath(newFilePath)
    if (!isValidProjectFilePath(nextPath) || (fileOperation === 'rename' && nextPath.split('/').length !== fileOperationTarget.split('/').length)) {
      setFileMessage(t('workspace.invalidProjectFilePath'))
      return
    }

    const files = projectFiles.map((file) => file.path === activeFilePath
      ? { ...file, content: activeSession.source }
      : file)
    const nextFiles = renameProjectFile(files, fileOperationTarget, nextPath)
    if (!nextFiles) {
      setFileMessage(t('workspace.duplicateProjectFile'))
      return
    }
    const sortedFiles = nextFiles.sort((a, b) => a.path.localeCompare(b.path))
    const nextActiveFile = activeFilePath === fileOperationTarget ? nextPath : activeFilePath
    const nextSource = sortedFiles.find((file) => file.path === nextActiveFile)?.content ?? ''
    updateSession(activeSession.id, {
      projectFiles: sortedFiles,
      activeFilePath: nextActiveFile,
      source: nextSource,
    })
    closeFileOperation()
  }

  const confirmDeleteProjectFile = () => {
    if (!activeSession || !fileOperationTarget) return
    const files = projectFiles.map((file) => file.path === activeFilePath
      ? { ...file, content: activeSession.source }
      : file)
    const nextFiles = deleteProjectFile(files, fileOperationTarget)
    const nextActiveFile = getNextActiveProjectFile(nextFiles, activeFilePath, fileOperationTarget)
    updateSession(activeSession.id, {
      projectFiles: nextFiles,
      activeFilePath: nextActiveFile?.path ?? '',
      source: nextActiveFile?.content ?? '',
    })
    closeFileOperation()
  }

  const content = (large: boolean) => (
    <Box sx={large ? { display: 'flex', flex: 1, flexDirection: 'column', minHeight: 0, p: 2 } : undefined}>
      {activeSession ? (
        <>
          <Box sx={styles.toolbar}>
            <Box sx={styles.toolbarGroup}>
              <TextField
                label={t('workspace.language')}
                onChange={(event) => {
                  const language = event.target.value as CodeLanguage
                  const nextFiles = activeSession.projectFiles ?? projectFiles
                  const currentFilePath = activeSession.activeFilePath ?? projectFiles[0]?.path ?? getSourceFilePath(language)
                  updateSession(activeSession.id, { language, projectFiles: nextFiles, activeFilePath: currentFilePath })
                }}
                select
                size="small"
                sx={{ minWidth: 140 }}
                value={activeSession.language}
              >
                {languages.map((language) => <MenuItem key={language} value={language}>{codeLanguageLabels[language]}</MenuItem>)}
              </TextField>
              <Typography color="text.secondary" sx={{ fontSize: 10 }}>
                {t('workspace.editorAutosave')}
              </Typography>
            </Box>
            <Box sx={styles.toolbarGroup}>
              <Button onClick={() => fileInputRef.current?.click()} size="small" variant="outlined">{t('workspace.importCode')}</Button>
              <Button onClick={() => void copyCode()} size="small" variant="outlined">{t('workspace.copyCode')}</Button>
              <Button onClick={() => downloadCode(activeSession)} size="small" variant="outlined">{t('workspace.exportCode')}</Button>
              <Button onClick={() => updateSession(activeSession.id, { source: '' })} size="small" variant="text">{t('workspace.clearCode')}</Button>
              <Button onClick={() => setFullscreen(true)} size="small" variant="outlined">{t('workspace.fullscreen')}</Button>
              <Button onClick={analyzeCode} sx={neonButtonStyles} variant="contained">{t('workspace.checkStructure')}</Button>
            </Box>
            <Typography color="text.secondary" sx={styles.activeFileLabel}>
              {t('workspace.activeProjectFile')}: <Box component="span" sx={styles.activeFilePath}>{activeFilePath}</Box>
            </Typography>
            <input
              accept=".js,.jsx,.ts,.tsx,.py,.java,.sql,.html,.css,.txt"
              onChange={(event) => void importProjectFiles(event.target.files ?? [])}
              ref={fileInputRef}
              style={{ display: 'none' }}
              type="file"
            />
          </Box>
          <CodeWorkspaceEditor
            label={t('workspace.codeEditor')}
            onChange={(source) => updateSession(activeSession.id, {
              source,
              name: (activeSession.name.startsWith('New ') || activeSession.name.startsWith('Нова сесія ') || activeSession.name === t('workspace.defaultSessionName').replace('{{language}}', codeLanguageLabels[activeSession.language])) && source.trim()
                ? suggestSessionName(source, activeSession.language, t('workspace.defaultSessionName'))
                : activeSession.name,
            })}
            onKeyDown={onEditorKeyDown}
            onRunCheck={analyzeCode}
            value={activeSession.source}
          />
          {fileMessage && <Alert severity="info" sx={{ mt: 1 }}>{fileMessage}</Alert>}
        </>
      ) : <Typography sx={styles.empty}>{t('workspace.noSessions')}</Typography>}
    </Box>
  )

  return (
    <Box sx={styles.root}>
      <Box sx={styles.container}>
        <Box sx={styles.header}>
          <Box>
            <Typography sx={styles.title}>{t('workspace.onlineCodeTitle')}</Typography>
            <Typography color="text.secondary" sx={styles.description}>{t('workspace.onlineCodeDescription')}</Typography>
          </Box>
          <Alert severity="info" sx={{ maxWidth: 530, py: 0, '& .MuiAlert-message': { fontSize: 10 } }}>
            {t('workspace.noExecutionNotice')}
          </Alert>
        </Box>

        <Box sx={styles.codeGrid}>
          <Card variant="outlined" sx={styles.card}>
            <CardContent sx={styles.cardContent}>
              <Box sx={styles.panelHeader}>
                <Typography sx={styles.panelTitle}>{t('workspace.explorer')}</Typography>
                <Button onClick={() => { setFileMessage(''); setNewFileOpen(true) }} size="small">{t('workspace.newFile')}</Button>
              </Box>
              <Stack direction="row" spacing={0.75} sx={{ mb: 1 }}>
                <Button fullWidth onClick={() => projectInputRef.current?.click()} size="small" variant="outlined">
                  {t('workspace.importProject')}
                </Button>
                <input
                  multiple
                  onChange={(event) => void importProjectFiles(event.target.files ?? [])}
                  ref={(element) => {
                    projectInputRef.current = element
                    element?.setAttribute('webkitdirectory', '')
                  }}
                  style={{ display: 'none' }}
                  type="file"
                />
              </Stack>
              <Typography sx={styles.projectLabel}>{t('workspace.project')}</Typography>
              {activeSession ? (
                <ProjectFileTree
                  activeFilePath={activeFilePath}
                  files={projectFiles}
                  onDelete={(path) => openFileOperation('delete', path)}
                  onMove={(path) => openFileOperation('move', path)}
                  onRename={(path) => openFileOperation('rename', path)}
                  onSelect={selectProjectFile}
                />
              ) : <Typography sx={styles.empty}>{t('workspace.noSessions')}</Typography>}
              <Box sx={styles.configPanel}>
                <Typography sx={styles.projectLabel}>{t('workspace.projectConfigs')}</Typography>
                <Typography sx={styles.configCount}>{configFiles.length}</Typography>
                {configFiles.length > 0 && (
                  <Typography sx={styles.configNames}>
                    {configFiles.map((file) => file.path.split('/').at(-1)).join(' · ')}
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
          <Card variant="outlined" sx={styles.card}>
            <CardContent sx={styles.cardContent}>
              {fullscreen ? null : content(false)}
            </CardContent>
          </Card>
          <Box sx={styles.sidePanels}>
            <Card variant="outlined" sx={styles.card}>
              <CardContent sx={styles.cardContent}>
                <CodeSessionList
                  activeId={activeId}
                  onCreate={addSession}
                  onDelete={setDeleteTarget}
                  onDuplicate={duplicateSession}
                  onRename={(session) => { setRenameTarget(session); setRenameValue(session.name) }}
                  onSelect={setActiveId}
                  sessions={data.sessions}
                />
              </CardContent>
            </Card>
            <Card variant="outlined" sx={styles.card}>
              <CardContent sx={styles.cardContent}>
                <Stack spacing={1}>
                  <Box sx={styles.panelHeader}>
                    <Typography sx={styles.panelTitle}>{t('workspace.checkHistory')}</Typography>
                    <Button disabled={!sessionResults.length} onClick={() => setData((current) => ({ ...current, results: current.results.filter((result) => result.sessionId !== activeSession?.id) }))} size="small">
                      {t('workspace.clearResults')}
                    </Button>
                  </Box>
                  {sessionResults.length ? sessionResults.map((result) => (
                    <Box key={result.id} sx={styles.resultRow}>
                      <Typography color={result.status === 'passed' ? 'success.main' : 'warning.main'} sx={{ fontSize: 11, fontWeight: 900 }}>
                        {result.status === 'passed' ? '✓' : '!'}
                      </Typography>
                      <Box>
                        <Typography sx={styles.resultMessage}>
                          {result.status === 'passed'
                            ? t('workspace.structurePassed')
                            : t('workspace.structureIssues').replace('{{count}}', String(result.diagnostics.length || 1))}
                          {result.line ? ` · ${t('workspace.line')} ${result.line}` : ''}
                        </Typography>
                        <Typography sx={styles.resultMeta}>{result.language} · {new Date(result.createdAt).toLocaleString(language === 'uk' ? 'uk-UA' : 'en-US')}</Typography>
                        {result.diagnostics.map((diagnostic, index) => (
                          <Typography key={`${result.id}-${index}`} color={diagnostic.severity === 'error' ? 'error.main' : 'warning.main'} sx={styles.resultMeta}>
                            {t('workspace.line')} {diagnostic.line}: {getDiagnosticText(diagnostic, t)}
                          </Typography>
                        ))}
                      </Box>
                    </Box>
                  )) : <Typography sx={styles.empty}>{t('workspace.noChecks')}</Typography>}
                  <Typography color="text.secondary" sx={styles.statusNote}>{t('workspace.structureCheckLimits')}</Typography>
                </Stack>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Box>

      <Dialog fullScreen onClose={() => setFullscreen(false)} open={fullscreen} sx={{ '& .MuiDialog-paper': { bgcolor: 'background.default' } }}>
        <Box sx={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between', p: 2 }}>
          <Typography sx={styles.panelTitle}>{activeSession?.name}</Typography>
          <Button onClick={() => setFullscreen(false)}>{t('workspace.exitFullscreen')}</Button>
        </Box>
        <Box sx={{ flex: 1, minHeight: 0, px: 2, pb: 2 }}>
          {content(true)}
        </Box>
      </Dialog>

      <Dialog fullWidth maxWidth="xs" onClose={() => setRenameTarget(null)} open={Boolean(renameTarget)}>
        <DialogTitle>{t('workspace.renameSession')}</DialogTitle>
        <DialogContent><TextField autoFocus fullWidth label={t('workspace.sessionName')} onChange={(event) => setRenameValue(event.target.value)} sx={{ mt: 1 }} value={renameValue} /></DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setRenameTarget(null)}>{t('workspace.cancel')}</Button>
          <Button disabled={!renameValue.trim()} onClick={() => {
            if (renameTarget) updateSession(renameTarget.id, { name: renameValue.trim() })
            setRenameTarget(null)
          }} sx={neonButtonStyles} variant="contained">{t('workspace.save')}</Button>
        </DialogActions>
      </Dialog>

      <Dialog fullWidth maxWidth="xs" onClose={() => setNewFileOpen(false)} open={newFileOpen}>
        <DialogTitle>{t('workspace.newFile')}</DialogTitle>
        <DialogContent>
          {fileMessage && <Alert severity="warning" sx={{ mb: 1 }}>{fileMessage}</Alert>}
          <TextField
            autoFocus
            fullWidth
            helperText={t('workspace.projectFilePathHint')}
            label={t('workspace.projectFilePath')}
            onChange={(event) => setNewFilePath(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                addProjectFile()
              }
            }}
            sx={{ mt: 1 }}
            value={newFilePath}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setNewFileOpen(false)}>{t('workspace.cancel')}</Button>
          <Button disabled={!newFilePath.trim()} onClick={addProjectFile} sx={neonButtonStyles} variant="contained">
            {t('workspace.createFile')}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        fullWidth
        maxWidth="xs"
        onClose={closeFileOperation}
        open={Boolean(fileOperation && fileOperation !== 'delete')}
      >
        <DialogTitle>
          {fileOperation === 'rename' ? t('workspace.renameFile') : t('workspace.moveFile')}
        </DialogTitle>
        <DialogContent>
          {fileMessage && <Alert severity="warning" sx={{ mb: 1 }}>{fileMessage}</Alert>}
          <TextField
            autoFocus
            fullWidth
            helperText={fileOperation === 'rename' ? t('workspace.renameFileHint') : t('workspace.projectFilePathHint')}
            label={fileOperation === 'rename' ? t('workspace.fileName') : t('workspace.projectFilePath')}
            onChange={(event) => setNewFilePath(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                applyFileOperation()
              }
            }}
            sx={{ mt: 1 }}
            value={newFilePath}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={closeFileOperation}>{t('workspace.cancel')}</Button>
          <Button disabled={!newFilePath.trim()} onClick={applyFileOperation} sx={neonButtonStyles} variant="contained">
            {t('workspace.save')}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        fullWidth
        maxWidth="xs"
        onClose={closeFileOperation}
        open={fileOperation === 'delete'}
      >
        <DialogTitle>{t('workspace.deleteFileTitle')}</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            {t('workspace.deleteFileDescription').replace('{{file}}', fileOperationTarget)}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={closeFileOperation}>{t('workspace.cancel')}</Button>
          <Button color="error" onClick={confirmDeleteProjectFile} variant="contained">{t('workspace.deleteFile')}</Button>
        </DialogActions>
      </Dialog>

      <Dialog fullWidth maxWidth="xs" onClose={() => setDeleteTarget(null)} open={Boolean(deleteTarget)}>
        <DialogTitle>{t('workspace.deleteSessionTitle')}</DialogTitle>
        <DialogContent><Typography color="text.secondary">{t('workspace.deleteSessionDescription')}</Typography></DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteTarget(null)}>{t('workspace.cancel')}</Button>
          <Button color="error" onClick={deleteSession} variant="contained">{t('workspace.deleteSession')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
