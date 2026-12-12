import { useEffect, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react'
import { Box, Button, GlobalStyles, MenuItem, Select, TextField, Tooltip, useTheme } from '@mui/material'
import { useAppTheme } from '../../styles/theme/ThemeProvider'
import MiniIdeEditor from './MiniIdeEditor'
import MiniIdeExplorer from './MiniIdeExplorer'
import MiniIdeBottomPanel, { type BottomTab, type TerminalLine } from './MiniIdeBottomPanel'
import MiniIdeCommandPalette, { type IdeCommand } from './MiniIdeCommandPalette'
import MiniIdeSettings from './MiniIdeSettings'
import { checkCodeStructure } from './codeChecks'
import { useCodeWorkspace } from './useCodeWorkspace'
import { createReactStarterProject, getLanguageFromPath, isSupportedProjectFile, type ProjectFile } from './projectTemplates'
import { isValidProjectFilePath, normalizeProjectFilePath } from './projectFileOperations'
import { defaultIdeSettings, defaultSnippets, type IdeCommit, type IdeDiagnostic, type IdeSettings, type IdeSnippet } from './miniIdeTypes'
import { miniIdeStyles } from './miniIdeStyles'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'
import { dynamicStyles } from '../../styles/components/dynamicStyles'
import { useTranslation } from '../../translation/TranslationProvider'

type Activity = 'explorer' | 'search' | 'source' | 'debug' | 'snippets'
type DiffState = { path: string; before: string; after: string } | null
type GitChange = { path: string; status: 'M' | 'A' | 'D'; before: string; after: string }

const SETTINGS_KEY = 'devpulse-mini-ide-settings'
const TERMINAL_HISTORY_KEY = 'devpulse-mini-ide-terminal-history'
const SNIPPETS_KEY = 'devpulse-mini-ide-snippets'

function readStored<T>(key: string, fallback: T): T {
  try {
    const stored = readStorageItem(key)
    return stored ? { ...fallback as object, ...JSON.parse(stored) as object } as T : fallback
  } catch (error) {
    console.warn(`Could not read local IDE data from "${key}".`, error)
    return fallback
  }
}

function readArray<T>(key: string, fallback: T[]): T[] {
  try {
    const stored = readStorageItem(key)
    const parsed: unknown = stored ? JSON.parse(stored) : fallback
    return Array.isArray(parsed) ? parsed as T[] : fallback
  } catch (error) {
    console.warn(`Could not read local IDE data from "${key}".`, error)
    return fallback
  }
}

function writeStored(key: string, value: unknown) {
  try {
    return writeStorageItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Could not serialize local IDE data for "${key}".`, error)
    return false
  }
}

function createProject(name: string) {
  const now = new Date().toISOString()
  const files = createReactStarterProject()
  return {
    id: crypto.randomUUID(),
    name,
    language: 'typescript' as const,
    source: files.find((file) => file.path === 'src/main.tsx')?.content ?? '',
    projectFiles: files,
    activeFilePath: 'src/main.tsx',
    createdAt: now,
    updatedAt: now,
  }
}

function pathParent(path: string) {
  return path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : ''
}

function fileName(path: string) {
  return path.split('/').at(-1) ?? path
}

function fileTabId(path: string) {
  return `mini-ide-file-tab-${encodeURIComponent(path)}`
}

function downloadText(name: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function extensionOf(path: string) {
  return path.split('.').at(-1)?.toUpperCase() ?? 'TXT'
}

function getProjectFiles(session: { projectFiles?: ProjectFile[]; activeFilePath?: string; source: string }): ProjectFile[] {
  return session.projectFiles ?? [{ path: session.activeFilePath || 'src/main.js', content: session.source }]
}

function getProjectBaseline(session: { id: string; projectFiles?: ProjectFile[]; activeFilePath?: string; source: string }) {
  const files = getProjectFiles(session)
  try {
    const stored = readStorageItem(`devpulse-mini-ide-git-base-${session.id}`)
    if (stored) {
      const parsed: unknown = JSON.parse(stored)
      if (typeof parsed === 'object' && parsed !== null && Object.values(parsed).every((value) => typeof value === 'string')) {
        return parsed as Record<string, string>
      }
    }
  } catch (error) {
    console.warn(`Could not restore local Git baseline for "${session.id}".`, error)
  }
  return Object.fromEntries(files.map((file) => [file.path, file.content]))
}

function getProjectTabs(session: { id: string; projectFiles?: ProjectFile[]; activeFilePath?: string; source: string }) {
  const files = getProjectFiles(session)
  const stored = readArray<string>(`devpulse-mini-ide-tabs-${session.id}`, [session.activeFilePath ?? files[0]?.path ?? ''])
  return stored.filter((path) => files.some((file) => file.path === path))
}

function getSettings() {
  const stored = readStored(SETTINGS_KEY, defaultIdeSettings)
  Reflect.deleteProperty(stored, 'theme')
  return {
    ...defaultIdeSettings,
    ...stored,
    fontFamily: typeof stored.fontFamily === 'string' ? stored.fontFamily : defaultIdeSettings.fontFamily,
    fontSize: Number.isFinite(stored.fontSize) ? Math.min(24, Math.max(10, stored.fontSize)) : defaultIdeSettings.fontSize,
    tabSize: Number.isFinite(stored.tabSize) ? Math.min(8, Math.max(1, stored.tabSize)) : defaultIdeSettings.tabSize,
    terminalFontSize: Number.isFinite(stored.terminalFontSize) ? Math.min(20, Math.max(10, stored.terminalFontSize)) : defaultIdeSettings.terminalFontSize,
    sidebarWidth: Number.isFinite(stored.sidebarWidth) ? Math.min(480, Math.max(175, stored.sidebarWidth)) : defaultIdeSettings.sidebarWidth,
    panelHeight: Number.isFinite(stored.panelHeight) ? Math.min(480, Math.max(120, stored.panelHeight)) : defaultIdeSettings.panelHeight,
    wordWrap: typeof stored.wordWrap === 'boolean' ? stored.wordWrap : defaultIdeSettings.wordWrap,
    minimap: typeof stored.minimap === 'boolean' ? stored.minimap : defaultIdeSettings.minimap,
    lineNumbers: typeof stored.lineNumbers === 'boolean' ? stored.lineNumbers : defaultIdeSettings.lineNumbers,
    autoSave: typeof stored.autoSave === 'boolean' ? stored.autoSave : defaultIdeSettings.autoSave,
    autoCloseBrackets: typeof stored.autoCloseBrackets === 'boolean' ? stored.autoCloseBrackets : defaultIdeSettings.autoCloseBrackets,
    autoIndent: typeof stored.autoIndent === 'boolean' ? stored.autoIndent : defaultIdeSettings.autoIndent,
    sidebarVisible: typeof stored.sidebarVisible === 'boolean' ? stored.sidebarVisible : defaultIdeSettings.sidebarVisible,
    panelPosition: stored.panelPosition === 'right' ? 'right' as const : 'bottom' as const,
  }
}

function isProjectArchive(value: unknown): value is { name?: string; files: ProjectFile[] } {
  if (typeof value !== 'object' || value === null || !Array.isArray((value as { files?: unknown }).files)) return false
  const archive = value as { name?: unknown; files: unknown[] }
  if (archive.files.length > 100) return false
  let totalSize = 0
  const paths = new Set<string>()
  for (const entry of archive.files) {
    if (typeof entry !== 'object' || entry === null) return false
    const file = entry as Record<string, unknown>
    if (typeof file.path !== 'string' || !isValidProjectFilePath(file.path) || typeof file.content !== 'string' || paths.has(file.path)) return false
    paths.add(file.path)
    totalSize += new Blob([file.content]).size
    if (totalSize > 1024 * 1024) return false
  }
  return archive.name === undefined || typeof archive.name === 'string'
}

export default function OnlineCodeWorkspace() {
  const { t } = useTranslation()
  const muiTheme = useTheme()
  const { setMode } = useAppTheme()
  const [data, setData] = useCodeWorkspace()
  const [activeId, setActiveId] = useState(() => data.sessions[0]?.id ?? '')
  const [settings, setSettings] = useState<IdeSettings>(getSettings)
  const [tabs, setTabs] = useState<string[]>(() => data.sessions[0] ? getProjectTabs(data.sessions[0]) : [])
  const [pinnedTabs, setPinnedTabs] = useState<string[]>([])
  const [activity, setActivity] = useState<Activity>('explorer')
  const [rightPanelOpen, setRightPanelOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(() => settings.sidebarVisible)
  const [focusMode, setFocusMode] = useState(false)
  const [bottomOpen, setBottomOpen] = useState(true)
  const [bottomTab, setBottomTab] = useState<BottomTab>('Terminal')
  const [splitEditor, setSplitEditor] = useState(false)
  const [secondFile, setSecondFile] = useState('')
  const [showHidden, setShowHidden] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [quickOpen, setQuickOpen] = useState(false)
  const [quickQuery, setQuickQuery] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [replaceQuery, setReplaceQuery] = useState('')
  const [searchExtension, setSearchExtension] = useState('')
  const [searchFolder, setSearchFolder] = useState('')
  const [message, setMessage] = useState('')
  const [cursor, setCursor] = useState({ line: 1, column: 1 })
  const [gotoTarget, setGotoTarget] = useState<{ path: string; line: number; key: number } | null>(null)
  const [terminalHistory, setTerminalHistory] = useState<string[]>(() => readArray(TERMINAL_HISTORY_KEY, []))
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>(() => [
    { text: t('workspace.ide.messages.terminalWelcome'), tone: 'muted' },
    { text: t('workspace.ide.messages.terminalHelpHint'), tone: 'muted' },
  ])
  const [output, setOutput] = useState<TerminalLine[]>([])
  const [debugLines, setDebugLines] = useState<TerminalLine[]>([])
  const [cwd, setCwd] = useState('')
  const [diagnostics, setDiagnostics] = useState<IdeDiagnostic[]>([])
  const [commitMessage, setCommitMessage] = useState('')
  const [stagedFiles, setStagedFiles] = useState<string[]>(() => data.sessions[0] ? readArray(`devpulse-mini-ide-staged-${data.sessions[0].id}`, []) : [])
  const [diff, setDiff] = useState<DiffState>(null)
  const [commits, setCommits] = useState<IdeCommit[]>(() => data.sessions[0] ? readArray(`devpulse-mini-ide-git-history-${data.sessions[0].id}`, []) : [])
  const [baselineByProject, setBaselineByProject] = useState<Record<string, Record<string, string>>>(() => Object.fromEntries(
    data.sessions.map((session) => [session.id, getProjectBaseline(session)]),
  ))
  const [breakpoints, setBreakpoints] = useState<number[]>(() => data.sessions[0] ? readArray(`devpulse-mini-ide-breakpoints-${data.sessions[0].id}`, []) : [])
  const [debugRunning, setDebugRunning] = useState(false)
  const [debugLine, setDebugLine] = useState(1)
  const [snippets, setSnippets] = useState<IdeSnippet[]>(() => readArray(SNIPPETS_KEY, defaultSnippets))
  const [clipboard, setClipboard] = useState<{ path: string; directory: boolean; cut: boolean } | null>(null)
  const [watchItems, setWatchItems] = useState(['activePath', 'cursor.line'])
  const [tabMenu, setTabMenu] = useState<{ x: number; y: number; path: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const projectInputRef = useRef<HTMLInputElement>(null)
  const gotoCounter = useRef(0)

  useEffect(() => {
    projectInputRef.current?.setAttribute('webkitdirectory', '')
  }, [])

  const activeSession = data.sessions.find((session) => session.id === activeId) ?? data.sessions[0] ?? null
  const activeSessionId = activeSession?.id
  const projectFiles: ProjectFile[] = useMemo(
    () => activeSession?.projectFiles ?? (activeSession
      ? [{ path: activeSession.activeFilePath || 'src/main.js', content: activeSession.source }]
      : []),
    [activeSession],
  )
  const activePath = activeSession?.activeFilePath ?? projectFiles[0]?.path ?? ''
  const activeFile = projectFiles.find((file) => file.path === activePath)
  const source = activeFile?.content ?? ''
  const ideTheme = muiTheme.palette.mode
  const projectBaseline = useMemo(() => activeSession
    ? baselineByProject[activeSession.id] ?? Object.fromEntries(projectFiles.map((file) => [file.path, file.content]))
    : {}, [activeSession, baselineByProject, projectFiles])
  const gitChanges: GitChange[] = []
  if (activeSession) {
    for (const file of projectFiles) {
      if (projectBaseline[file.path] === undefined) gitChanges.push({ path: file.path, status: 'A', before: '', after: file.content })
      else if (projectBaseline[file.path] !== file.content) gitChanges.push({ path: file.path, status: 'M', before: projectBaseline[file.path], after: file.content })
    }
    for (const [path, before] of Object.entries(projectBaseline)) {
      if (!projectFiles.some((file) => file.path === path)) gitChanges.push({ path, status: 'D', before, after: '' })
    }
  }
  const visibleTabs = tabs.filter((path) => projectFiles.some((file) => file.path === path))
  const searchResults = useMemo(() => {
    if (!searchQuery) return []
    const needle = searchQuery.toLowerCase()
    const folder = searchFolder.replace(/\/+$/, '')
    return projectFiles.flatMap((file) => {
      if (folder && file.path !== folder && !file.path.startsWith(`${folder}/`)) return []
      if (searchExtension && !file.path.toLowerCase().endsWith(`.${searchExtension.toLowerCase().replace(/^\./, '')}`)) return []
      return file.content.split('\n').flatMap((line, index) => {
        const column = line.toLowerCase().indexOf(needle)
        return column >= 0 ? [{ path: file.path, line: index + 1, column: column + 1, text: line.trim().slice(0, 180) }] : []
      })
    }).slice(0, 250)
  }, [projectFiles, searchExtension, searchFolder, searchQuery])
  const fileNameResults = searchQuery
    ? projectFiles.filter((file) => {
      const folder = searchFolder.replace(/\/+$/, '')
      return file.path.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (!folder || file.path === folder || file.path.startsWith(`${folder}/`)) &&
      (!searchExtension || file.path.toLowerCase().endsWith(`.${searchExtension.toLowerCase().replace(/^\./, '')}`))
    })
    : []
  const filteredFiles = projectFiles.filter((file) => file.path.toLowerCase().includes(quickQuery.toLowerCase()))
  const outline = source.split('\n').flatMap((line, index) => {
    const match = line.match(/^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?(function|class|interface|type|const|let|var)\s+([A-Za-z_$][\w$]*)/)
    return match ? [{ line: index + 1, kind: match[1], name: match[2] }] : []
  })

  useEffect(() => { writeStored(SETTINGS_KEY, settings) }, [settings])
  useEffect(() => {
    const handleStorageError = () => setMessage(t('workspace.ide.messages.storageError'))
    window.addEventListener('devpulse-storage-error', handleStorageError)
    return () => window.removeEventListener('devpulse-storage-error', handleStorageError)
  }, [t])
  useEffect(() => { writeStored(TERMINAL_HISTORY_KEY, terminalHistory.slice(-100)) }, [terminalHistory])
  useEffect(() => { writeStored(SNIPPETS_KEY, snippets) }, [snippets])
  useEffect(() => {
    if (!activeSessionId || !activePath || !settings.autoSave) return
    const timer = window.setTimeout(() => {
      const key = `devpulse-mini-ide-file-history-${activeSessionId}-${activePath}`
      const history = readArray<string>(key, [])
      if (history.at(-1) !== source) writeStored(key, [...history, source].slice(-30))
    }, 900)
    return () => window.clearTimeout(timer)
  }, [activeSessionId, activePath, settings.autoSave, source])
  useEffect(() => {
    if (!activeSessionId) return
    writeStored(`devpulse-mini-ide-tabs-${activeSessionId}`, tabs.filter((path) => projectFiles.some((file) => file.path === path)))
    writeStored(`devpulse-mini-ide-staged-${activeSessionId}`, stagedFiles)
    writeStored(`devpulse-mini-ide-git-history-${activeSessionId}`, commits)
    writeStored(`devpulse-mini-ide-breakpoints-${activeSessionId}`, breakpoints)
  }, [activeSessionId, tabs, stagedFiles, commits, breakpoints, projectFiles])
  useEffect(() => {
    if (!activeSessionId) return
    const key = `devpulse-mini-ide-git-base-${activeSessionId}`
    if (!readStorageItem(key)) writeStored(key, projectBaseline)
  }, [activeSessionId, projectBaseline])

  const replaceSession = (id: string, update: (session: NonNullable<typeof activeSession>) => NonNullable<typeof activeSession>) => {
    setData((current) => ({
      ...current,
      sessions: current.sessions.map((session) => session.id === id
        ? update(session as NonNullable<typeof activeSession>)
        : session),
    }))
  }
  const updateProjectFiles = (files: ProjectFile[], nextActivePath = activePath, id = activeSession?.id) => {
    if (!id) return
    const nextSource = files.find((file) => file.path === nextActivePath)?.content ?? ''
    replaceSession(id, (session) => ({ ...session, projectFiles: files, activeFilePath: nextActivePath, source: nextSource, updatedAt: new Date().toISOString() }))
  }
  const openFile = (path: string) => {
    const file = projectFiles.find((entry) => entry.path === path)
    if (!file || !activeSession) return
    if (!tabs.includes(path)) setTabs((current) => [...current, path])
    updateProjectFiles(projectFiles, path)
    setActivity('explorer')
  }
  const updateFileContent = (path: string, content: string) => {
    if (!activeSession) return
    const files = projectFiles.map((file) => file.path === path ? { ...file, content } : file)
    updateProjectFiles(files, activePath)
  }
  const selectProject = (id: string) => {
    const next = data.sessions.find((session) => session.id === id)
    setActiveId(id)
    setPinnedTabs([])
    if (!next) {
      setTabs([])
      setCommits([])
      setStagedFiles([])
      setBreakpoints([])
      setDiff(null)
      return
    }
    setTabs(getProjectTabs(next))
    setCommits(readArray<IdeCommit>(`devpulse-mini-ide-git-history-${id}`, []))
    setStagedFiles(readArray<string>(`devpulse-mini-ide-staged-${id}`, []))
    setBreakpoints(readArray<number>(`devpulse-mini-ide-breakpoints-${id}`, []))
    setBaselineByProject((current) => current[id] ? current : { ...current, [id]: getProjectBaseline(next) })
    setCwd('')
    setDiff(null)
  }
  const createNewProject = () => {
    const name = window.prompt(t('workspace.ide.projectNamePrompt'), 'Northstar')
    if (!name?.trim()) return
    const project = createProject(name.trim())
    setData((current) => ({ ...current, sessions: [project, ...current.sessions] }))
    setActiveId(project.id)
    setTabs([project.activeFilePath])
    setPinnedTabs([])
    setCommits([])
    setStagedFiles([])
    setBreakpoints([])
    setBaselineByProject((current) => ({ ...current, [project.id]: Object.fromEntries(project.projectFiles.map((file) => [file.path, file.content])) }))
    setMessage(t('workspace.ide.messages.createdProject', { name: project.name }))
  }
  const renameProject = () => {
    if (!activeSession) return
    const name = window.prompt(t('workspace.ide.projectNamePrompt'), activeSession.name)
    if (!name?.trim()) return
    replaceSession(activeSession.id, (session) => ({ ...session, name: name.trim(), updatedAt: new Date().toISOString() }))
  }
  const duplicateProject = () => {
    if (!activeSession) return
    const now = new Date().toISOString()
    const duplicate = {
      ...activeSession,
      id: crypto.randomUUID(),
      name: `${activeSession.name} ${t('workspace.copySuffix')}`,
      projectFiles: projectFiles.map((file) => ({ ...file })),
      createdAt: now,
      updatedAt: now,
    }
    setData((current) => ({ ...current, sessions: [duplicate, ...current.sessions] }))
    setActiveId(duplicate.id)
    setTabs(visibleTabs)
    setPinnedTabs([])
    setCommits([])
    setStagedFiles([])
    setBreakpoints([])
    setBaselineByProject((current) => ({ ...current, [duplicate.id]: Object.fromEntries(duplicate.projectFiles?.map((file) => [file.path, file.content]) ?? []) }))
  }
  const closeProject = () => {
    if (!activeSession || !window.confirm(t('workspace.ide.closeProjectConfirm', { name: activeSession.name }))) return
    const remaining = data.sessions.filter((session) => session.id !== activeSession.id)
    setData((current) => ({ ...current, sessions: current.sessions.filter((session) => session.id !== activeSession.id) }))
    selectProject(remaining[0]?.id ?? '')
  }
  const saveFile = (path = activePath, content = source) => {
    if (!activeSession || !path) return
    updateFileContent(path, content)
    const key = `devpulse-mini-ide-file-history-${activeSession.id}-${path}`
    const history = readArray<string>(key, [])
    if (history.at(-1) !== content) writeStored(key, [...history, content].slice(-30))
    setMessage(t('workspace.ide.messages.savedFile', { path }))
    window.setTimeout(() => setMessage(''), 2200)
  }
  const saveAll = () => {
    projectFiles.forEach((file) => saveFile(file.path, file.content))
    setMessage(t('workspace.ide.messages.savedAll'))
  }
  const saveAs = () => {
    if (activeFile) downloadText(fileName(activeFile.path), source)
  }
  const copyCode = async () => {
    if (!activeFile) return
    try {
      await navigator.clipboard.writeText(source)
      setMessage(t('workspace.ide.messages.copiedFile', { path: activePath }))
    } catch (error) {
      console.warn('Clipboard access is unavailable.', error)
      setMessage(t('workspace.ide.messages.clipboardDenied'))
    }
  }
  const addFile = (directory: string, folder = false) => {
    const entered = window.prompt(t(folder ? 'workspace.ide.newFolderPrompt' : 'workspace.ide.newFilePrompt'), '')
    if (!entered?.trim() || !activeSession) return
    const parent = directory ? `${directory}/` : ''
    const name = normalizeProjectFilePath(entered)
    const path = normalizeProjectFilePath(name.includes('/') ? name : `${parent}${name}`)
    const target = folder ? `${path}/.keep` : path
    if (!isValidProjectFilePath(target)) { setMessage(t('workspace.ide.messages.validPath')); return }
    if (projectFiles.some((file) => file.path === target || file.path === path || file.path.startsWith(`${path}/`))) {
      setMessage(t('workspace.ide.messages.pathExists'))
      return
    }
    updateProjectFiles([...projectFiles, { path: target, content: '' }].sort((a, b) => a.path.localeCompare(b.path)), target)
    setTabs((current) => folder ? current : [...current, target])
    if (folder) setMessage(t('workspace.ide.messages.createdFolder', { path }))
  }
  const renamePath = (path: string, directory: boolean) => {
    const nextName = window.prompt(t(directory ? 'workspace.ide.renameFolderPrompt' : 'workspace.ide.renameFilePrompt'), fileName(path))
    if (!nextName?.trim()) return
    const destination = normalizeProjectFilePath(pathParent(path) ? `${pathParent(path)}/${nextName}` : nextName)
    if (!isValidProjectFilePath(destination)) { setMessage(t('workspace.ide.messages.validPath')); return }
    const matching = projectFiles.filter((file) => directory ? file.path === path || file.path.startsWith(`${path}/`) : file.path === path)
    const mapped = matching.map((file) => ({ ...file, path: file.path === path ? destination : `${destination}${file.path.slice(path.length)}` }))
    const occupied = new Set(projectFiles.filter((file) => !matching.includes(file)).map((file) => file.path))
    if (mapped.some((file) => occupied.has(file.path))) { setMessage(t('workspace.ide.messages.destinationExists')); return }
    const renamed = [...projectFiles.filter((file) => !matching.includes(file)), ...mapped].sort((a, b) => a.path.localeCompare(b.path))
    updateProjectFiles(renamed, activePath === path || activePath.startsWith(`${path}/`) ? `${destination}${activePath.slice(path.length)}` : activePath)
    setTabs((current) => current.map((tab) => tab === path || tab.startsWith(`${path}/`) ? `${destination}${tab.slice(path.length)}` : tab))
    setPinnedTabs((current) => current.map((tab) => tab === path || tab.startsWith(`${path}/`) ? `${destination}${tab.slice(path.length)}` : tab))
    if (secondFile === path || secondFile.startsWith(`${path}/`)) setSecondFile(`${destination}${secondFile.slice(path.length)}`)
  }
  const deletePath = (path: string, directory: boolean) => {
    const targets = projectFiles.filter((file) => directory ? file.path === path || file.path.startsWith(`${path}/`) : file.path === path)
    if (!targets.length || !window.confirm(t(directory ? 'workspace.ide.deleteFolderConfirm' : 'workspace.ide.deleteFileConfirm', { path }))) return
    const removed = new Set(targets.map((file) => file.path))
    const remaining = projectFiles.filter((file) => !removed.has(file.path))
    const nextActive = removed.has(activePath) ? remaining[0]?.path ?? '' : activePath
    updateProjectFiles(remaining, nextActive)
    setTabs((current) => current.filter((tab) => !removed.has(tab)))
    setPinnedTabs((current) => current.filter((tab) => !removed.has(tab)))
    if (removed.has(secondFile)) setSecondFile('')
  }
  const movePath = (path: string, directory: boolean, destination: string) => {
    const folder = normalizeProjectFilePath(destination)
    const targetRoot = folder ? `${folder}/${fileName(path)}` : fileName(path)
    if (!isValidProjectFilePath(targetRoot) || targetRoot === path || targetRoot.startsWith(`${path}/`)) {
      setMessage(t('workspace.ide.messages.validDestination'))
      return
    }
    const moving = projectFiles.filter((file) => directory ? file.path === path || file.path.startsWith(`${path}/`) : file.path === path)
    const mapped = moving.map((file) => ({ ...file, path: `${targetRoot}${file.path.slice(path.length)}` }))
    const occupied = new Set(projectFiles.filter((file) => !moving.includes(file)).map((file) => file.path))
    if (!moving.length || mapped.some((file) => occupied.has(file.path))) { setMessage(t('workspace.ide.messages.destinationConflict')); return }
    const pathMap = (oldPath: string) => oldPath === path || oldPath.startsWith(`${path}/`) ? `${targetRoot}${oldPath.slice(path.length)}` : oldPath
    const moved = [...projectFiles.filter((file) => !moving.includes(file)), ...mapped].sort((a, b) => a.path.localeCompare(b.path))
    updateProjectFiles(moved, pathMap(activePath))
    setTabs((current) => current.map(pathMap))
    setPinnedTabs((current) => current.map(pathMap))
    if (pathMap(secondFile) !== secondFile) setSecondFile(pathMap(secondFile))
  }
  const copyPath = async (path: string) => {
    try {
      await navigator.clipboard.writeText(path)
      setMessage(t('workspace.ide.messages.copiedPath', { path }))
    } catch (error) {
      console.warn('Clipboard access is unavailable.', error)
      setMessage(t('workspace.ide.messages.clipboardDenied'))
    }
  }
  const pastePath = (destination: string) => {
    if (!clipboard) return
    const target = destination ? `${destination}/${fileName(clipboard.path)}` : fileName(clipboard.path)
    const matching = projectFiles.filter((file) => clipboard.directory
      ? file.path === clipboard.path || file.path.startsWith(`${clipboard.path}/`)
      : file.path === clipboard.path)
    const mapped = matching.map((file) => ({ ...file, path: `${target}${file.path.slice(clipboard.path.length)}` }))
    if (mapped.some((file) => projectFiles.some((entry) => entry.path === file.path))) {     setMessage(t('workspace.ide.messages.pasteConflict')); return }
    const sourcePaths = new Set(matching.map((file) => file.path))
    const nextFiles = clipboard.cut
      ? [...projectFiles.filter((file) => !sourcePaths.has(file.path)), ...mapped]
      : [...projectFiles, ...mapped]
    const mapPath = (path: string) => clipboard.cut && (path === clipboard.path || path.startsWith(`${clipboard.path}/`))
      ? `${target}${path.slice(clipboard.path.length)}`
      : path
    updateProjectFiles(nextFiles.sort((a, b) => a.path.localeCompare(b.path)), mapPath(activePath))
    setTabs((current) => [
      ...current.filter((path) => !clipboard.cut || !sourcePaths.has(path)),
      ...mapped.map((file) => file.path),
    ])
    if (clipboard.cut) setPinnedTabs((current) => current.filter((path) => !sourcePaths.has(path)).map(mapPath))
    if (clipboard.cut && mapPath(secondFile) !== secondFile) setSecondFile(mapPath(secondFile))
    setClipboard(null)
  }
  const closeTab = (path: string) => {
    if (pinnedTabs.includes(path)) return
    const remaining = visibleTabs.filter((tab) => tab !== path)
    setTabs(remaining)
    if (activePath === path) updateProjectFiles(projectFiles, remaining.at(-1) ?? path)
  }
  const closeTabsKeeping = (kept: string[]) => {
    setTabs(kept)
    if (!kept.includes(activePath)) updateProjectFiles(projectFiles, kept.at(-1) ?? activePath)
    if (secondFile && !kept.includes(secondFile)) setSecondFile('')
  }
  const importProject = async (selected: FileList | File[]) => {
    const files = Array.from(selected).filter((file) => isSupportedProjectFile(file.name))
    if (!files.length) { setMessage(t('workspace.ide.messages.noSupportedFiles')); return }
    if (files.length > 100 || files.some((file) => file.size > 256 * 1024)) {
      setMessage(t('workspace.ide.messages.importFileLimits'))
      return
    }
    const total = files.reduce((sum, file) => sum + file.size, 0)
    if (total > 1024 * 1024) { setMessage(t('workspace.ide.messages.importProjectLimit')); return }
    try {
      const firstPath = files[0].webkitRelativePath || files[0].name
      const root = files[0].webkitRelativePath ? firstPath.split('/')[0] : ''
      const imported = await Promise.all(files.map(async (file) => {
        const relative = file.webkitRelativePath || file.name
        const path = root && relative.startsWith(`${root}/`) ? relative.slice(root.length + 1) : relative
        if (!isValidProjectFilePath(path)) throw new Error(`Invalid project path: ${path}`)
        return { path, content: await file.text() }
      }))
      const uniqueFiles = [...new Map(imported.map((file) => [file.path, file])).values()]
      const project = createProject(root || firstPath.replace(/\.[^.]+$/, ''))
      const active = uniqueFiles.find((file) => getLanguageFromPath(file.path)) ?? uniqueFiles[0]
      project.projectFiles = uniqueFiles
      project.activeFilePath = active.path
      project.source = active.content
      setData((current) => ({ ...current, sessions: [project, ...current.sessions] }))
      setActiveId(project.id)
      setTabs([active.path])
      setPinnedTabs([])
      setCommits([])
      setStagedFiles([])
      setBreakpoints([])
      setBaselineByProject((current) => ({ ...current, [project.id]: Object.fromEntries(uniqueFiles.map((file) => [file.path, file.content])) }))
      setMessage(t('workspace.ide.messages.importedFiles', { count: uniqueFiles.length }))
    } catch (error) {
      console.error('Could not import local project files.', error)
      setMessage(t('workspace.ide.messages.projectImportFailed'))
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = ''
      if (projectInputRef.current) projectInputRef.current.value = ''
    }
  }
  const exportProject = () => {
    if (!activeSession) return
    downloadText(`${activeSession.name.replace(/[^a-z0-9-_]+/gi, '-') || 'project'}.devpulse.json`, JSON.stringify({
      name: activeSession.name,
      files: projectFiles,
    }, null, 2), 'application/json')
  }
  const runBuild = () => {
    const issues: IdeDiagnostic[] = projectFiles.flatMap((file) => {
      const language = getLanguageFromPath(file.path) ?? activeSession?.language ?? 'typescript'
      return checkCodeStructure(file.content, language).map((item) => ({
        file: file.path,
        line: item.line,
        column: 1,
        severity: item.severity,
        message: t(item.messageKey, item.params),
      }))
    })
    const results: TerminalLine[] = [
      { text: t('workspace.ide.messages.buildSimulation', { count: projectFiles.length }), tone: 'muted' },
      ...issues.slice(0, 8).map((item) => ({ text: `${item.file}:${item.line} ${item.message}`, tone: item.severity === 'error' ? 'error' as const : 'muted' as const })),
      { text: issues.length
        ? t('workspace.ide.messages.buildIssues', { count: issues.length })
        : t('workspace.ide.messages.buildPassed'), tone: issues.length ? 'error' as const : 'success' as const },
    ]
    setDiagnostics(issues)
    setOutput((current) => [...results, ...current].slice(0, 150))
    setBottomTab('Output')
    setBottomOpen(true)
  }
  const runDemo = () => {
    const lines: TerminalLine[] = [
      { text: t('workspace.ide.messages.runSimulation', { name: activeSession?.name ?? t('workspace.ide.project') }), tone: 'success' },
      { text: t('workspace.ide.messages.filesAvailable', { count: projectFiles.length }), tone: 'muted' },
      { text: t('workspace.ide.messages.terminalTip'), tone: 'muted' },
    ]
    setOutput((current) => [...lines, ...current].slice(0, 150))
    setBottomTab('Output')
    setBottomOpen(true)
  }
  const startDebug = () => {
    setDebugRunning(true)
    setDebugLine(cursor.line)
    setDebugLines((current) => [{ text: t('workspace.ide.messages.debugStarted', { path: activePath, line: cursor.line }), tone: 'success' as const }, ...current].slice(0, 100))
    setActivity('debug')
    setBottomTab('Debug Console')
    setBottomOpen(true)
  }
  const stopDebug = () => {
    setDebugRunning(false)
    setDebugLines((current) => [{ text: t('workspace.ide.messages.debugStopped'), tone: 'muted' as const }, ...current].slice(0, 100))
  }
  const runCheck = () => {
    if (!activeFile) return
    const language = getLanguageFromPath(activePath) ?? activeSession?.language ?? 'typescript'
    const found = checkCodeStructure(source, language)
    setDiagnostics(found.map((item) => ({
      file: activePath,
      line: item.line,
      column: 1,
      message: t(item.messageKey, item.params),
      severity: item.severity,
    })))
    setBottomTab('Problems')
    setBottomOpen(true)
    setMessage(found.length
      ? t('workspace.ide.messages.structuralIssuesFound', { count: found.length })
      : t('workspace.ide.messages.noStructuralIssues'))
  }
  const formatDocument = () => {
    if (!activeFile) return
    let formatted: string
    if (activePath.endsWith('.json')) {
      try { formatted = `${JSON.stringify(JSON.parse(source), null, settings.tabSize)}\n` } catch {
        setMessage(t('workspace.ide.messages.formatError'))
        return
      }
    } else {
      formatted = `${source.split('\n').map((line) => line.replace(/[ \t]+$/, '')).join('\n').trimEnd()}\n`
    }
    updateFileContent(activePath, formatted)
    setOutput((current) => [{ text: t('workspace.ide.messages.formattedFile', { path: activePath }), tone: 'success' as const }, ...current].slice(0, 150))
  }
  const toggleComment = () => {
    if (!activeFile) return
    const lines = source.split('\n')
    const index = Math.max(0, cursor.line - 1)
    const line = lines[index] ?? ''
    const extension = activePath.split('.').at(-1)?.toLowerCase()
    const marker = /\.(?:html?|xml|svg)$/i.test(activePath) ? '<!--'
      : ['py', 'sh', 'bash', 'yaml', 'yml', 'toml'].includes(extension ?? '') ? '#'
        : extension === 'sql' ? '--'
          : ['css', 'scss'].includes(extension ?? '') ? '/*' : '//'
    if (marker === '<!--') {
      lines[index] = line.trimStart().startsWith('<!--') ? line.replace(/<!--\s?|\s?-->/g, '') : `${line.slice(0, line.length - line.trimStart().length)}<!-- ${line.trim()} -->`
    } else if (marker === '/*') {
      lines[index] = line.trimStart().startsWith('/*') ? line.replace(/\/\*\s?|\s?\*\//g, '') : `${line.slice(0, line.length - line.trimStart().length)}/* ${line.trim()} */`
    } else {
      lines[index] = line.trimStart().startsWith(marker)
        ? line.replace(new RegExp(`^(\\s*)${marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s?`), '$1')
        : `${line.slice(0, line.length - line.trimStart().length)}${marker} ${line.trim()}`
    }
    updateFileContent(activePath, lines.join('\n'))
  }
  const goTo = (path: string, line: number) => {
    openFile(path)
    gotoCounter.current += 1
    setGotoTarget({ path, line, key: gotoCounter.current })
  }
  const toggleBreakpoint = () => {
    setBreakpoints((current) => current.includes(cursor.line) ? current.filter((line) => line !== cursor.line) : [...current, cursor.line].sort((a, b) => a - b))
  }
  const commandHandler = (raw: string) => {
    const command = raw.trim()
    if (!command) return
    setTerminalHistory((current) => [...current, command].slice(-100))
    const args = command.match(/(?:[^\s"]+|"[^"]*")+/g)?.map((part) => part.replace(/^"|"$/g, '')) ?? []
    const [name, ...rest] = args
    const target = rest[0] ? normalizeProjectFilePath(cwd ? `${cwd}/${rest[0]}` : rest[0]) : ''
    const append = (text: string, tone?: TerminalLine['tone']) => setTerminalLines((current) => [...current, { prompt: `~/northstar${cwd ? `/${cwd}` : ''} $ ${command}`, text, tone }].slice(-500))
    setTerminalLines((current) => [...current, { prompt: `~/northstar${cwd ? `/${cwd}` : ''} $`, text: command }].slice(-500))
    if (name === 'clear') { setTerminalLines([]); return }
    if (name === 'help') { append(t('workspace.ide.messages.terminalCommands')); return }
    if (name === 'pwd') { append(`/northstar${cwd ? `/${cwd}` : ''}`); return }
    if (name === 'ls') {
      const entries = projectFiles.map((file) => file.path).filter((path) => !cwd || path.startsWith(`${cwd}/`))
        .map((path) => path.slice(cwd ? cwd.length + 1 : 0).split('/')[0])
      append([...new Set(entries)].join('   ') || t('workspace.ide.messages.directoryEmpty'))
      return
    }
    if (name === 'cd') {
      if (!rest[0] || rest[0] === '/') { setCwd(''); return }
      if (rest[0] === '..') { setCwd(pathParent(cwd)); return }
      const next = target.replace(/\/$/, '')
      if (projectFiles.some((file) => file.path.startsWith(`${next}/`))) setCwd(next)
      else append(t('workspace.ide.messages.directoryNotFound', { path: rest[0] }), 'error')
      return
    }
    if (name === 'cat') {
      const file = projectFiles.find((entry) => entry.path === target)
      append(file?.content ?? t('workspace.ide.messages.fileNotFound', { path: rest[0] ?? '' }), file ? undefined : 'error')
      return
    }
    if (name === 'echo') { append(rest.join(' ')); return }
    if (name === 'touch' || name === 'mkdir') {
      if (!rest[0] || !isValidProjectFilePath(target)) { append(t('workspace.ide.messages.usage', { command: name }), 'error'); return }
      const path = name === 'mkdir' ? `${target}/.keep` : target
      if (projectFiles.some((file) => file.path === path)) append(t('workspace.ide.messages.alreadyExists', { path: target }), 'error')
      else {
        updateProjectFiles([...projectFiles, { path, content: '' }].sort((a, b) => a.path.localeCompare(b.path)))
        append(t('workspace.ide.messages.created', { command: name, path: target }), 'success')
      }
      return
    }
    if (name === 'tree') {
      append(['.', ...projectFiles.map((file) => `└── ${file.path}`)].join('\n'))
      return
    }
    if (name === 'npm') {
      append(rest[0] === 'run'
        ? t('workspace.ide.messages.npmScript', { name: rest[1] ?? 'dev' })
        : t('workspace.ide.messages.npmSimulated', { command: rest.join(' ') }), 'muted')
      return
    }
    if (name === 'git') {
      if (rest[0] === 'status') append(t('workspace.ide.messages.gitStatus', { changes: gitChanges.length, staged: stagedFiles.length }))
      else if (rest[0] === 'log') append(commits.length ? commits.map((commit) => `${commit.id.slice(0, 7)} ${commit.message}`).join('\n') : t('workspace.ide.messages.noMockCommits'))
      else append(t('workspace.ide.messages.gitHelp'))
      return
    }
    append(t('workspace.ide.messages.commandNotFound', { name }), 'error')
  }
  const stageFile = (path: string) => setStagedFiles((current) => current.includes(path) ? current.filter((item) => item !== path) : [...current, path])
  const commitChanges = () => {
    if (!commitMessage.trim() || !stagedFiles.length || !activeSession) return
    const commit: IdeCommit = { id: crypto.randomUUID(), message: commitMessage.trim(), createdAt: new Date().toISOString(), files: [...stagedFiles] }
    const nextBaseline = { ...projectBaseline }
    for (const path of stagedFiles) {
      const currentFile = projectFiles.find((file) => file.path === path)
      if (currentFile) nextBaseline[path] = currentFile.content
      else delete nextBaseline[path]
    }
    setCommits((current) => [commit, ...current].slice(0, 100))
    setBaselineByProject((current) => ({ ...current, [activeSession.id]: nextBaseline }))
    writeStored(`devpulse-mini-ide-git-base-${activeSession.id}`, nextBaseline)
    setStagedFiles([])
    setCommitMessage('')
    setOutput((current) => [{ text: `[${commit.id.slice(0, 7)}] ${commit.message}`, tone: 'success' as const }, ...current].slice(0, 150))
  }
  const discardFile = (path: string) => {
    const initial = projectBaseline[path]
    if (initial === undefined) updateProjectFiles(projectFiles.filter((file) => file.path !== path), activePath === path ? projectFiles.find((file) => file.path !== path)?.path ?? '' : activePath)
    else updateProjectFiles(projectFiles.some((file) => file.path === path)
      ? projectFiles.map((file) => file.path === path ? { ...file, content: initial } : file)
      : [...projectFiles, { path, content: initial }], activePath)
    setStagedFiles((current) => current.filter((item) => item !== path))
  }
  const stageAll = () => setStagedFiles(gitChanges.map((change) => change.path))
  const insertSnippet = (snippet: IdeSnippet) => {
    if (!activeFile) return
    updateFileContent(activePath, `${source}${source.endsWith('\n') || !source ? '' : '\n'}${snippet.body}\n`)
    setMessage(t('workspace.ide.messages.insertedSnippet', { title: snippet.title, path: activePath }))
  }
  const createSnippet = () => {
    const title = window.prompt(t('workspace.ide.prompts.snippetTitle'))
    if (!title?.trim()) return
    const body = window.prompt(t('workspace.ide.prompts.snippetBody'))
    if (body === null) return
    setSnippets((current) => [...current, { id: crypto.randomUUID(), title: title.trim(), language: extensionOf(activePath).toLowerCase(), body }])
  }
  const renameSnippet = (snippet: IdeSnippet) => {
    const title = window.prompt(t('workspace.ide.prompts.editSnippetTitle'), snippet.title)
    if (!title?.trim()) return
    const body = window.prompt(t('workspace.ide.prompts.editSnippetBody'), snippet.body)
    if (body === null) return
    setSnippets((current) => current.map((item) => item.id === snippet.id ? { ...item, title: title.trim(), body } : item))
  }
  const openHistory = () => {
    if (!activeSession || !activePath) return
    const history = readArray<string>(`devpulse-mini-ide-file-history-${activeSession.id}-${activePath}`, [])
    setDiff({ path: `${activePath} · ${t('workspace.ide.fileHistory')}`, before: history.at(-2) ?? t('workspace.ide.messages.noPreviousVersion'), after: history.at(-1) ?? source })
    setRightPanelOpen(true)
  }
  const changeSettings = (changes: Partial<IdeSettings>) => {
    setSettings((current) => ({
      ...current,
      ...changes,
      fontSize: changes.fontSize === undefined ? current.fontSize : Math.min(24, Math.max(10, changes.fontSize || current.fontSize)),
      tabSize: changes.tabSize === undefined ? current.tabSize : Math.min(8, Math.max(1, changes.tabSize || current.tabSize)),
      terminalFontSize: changes.terminalFontSize === undefined ? current.terminalFontSize : Math.min(20, Math.max(10, changes.terminalFontSize || current.terminalFontSize)),
      panelHeight: changes.panelHeight === undefined ? current.panelHeight : Math.min(480, Math.max(120, changes.panelHeight || current.panelHeight)),
    }))
    if (changes.sidebarVisible !== undefined) setSidebarOpen(changes.sidebarVisible)
  }
  const toggleSidebar = () => changeSettings({ sidebarVisible: !sidebarOpen })
  const showSidebar = () => changeSettings({ sidebarVisible: true })
  const dispatchEditorAction = (action: 'undo' | 'redo') => {
    window.dispatchEvent(new CustomEvent(`mini-ide-${action}`))
  }
  const goToDefinition = () => {
    const symbol = window.prompt(t('workspace.ide.prompts.findDefinition'))
    if (!symbol?.trim()) return
    const expression = new RegExp(`\\b(?:function|class|interface|type|const|let|var)\\s+${symbol.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`)
    for (const file of projectFiles) {
      const match = expression.exec(file.content)
      if (match) {
        const line = file.content.slice(0, match.index).split('\n').length
        goTo(file.path, line)
        return
      }
    }
    setMessage(t('workspace.ide.messages.noLocalDefinition', { symbol }))
  }
  const findReferences = () => {
    const symbol = window.prompt(t('workspace.ide.prompts.findReferences'))
    if (!symbol?.trim()) return
    setSearchQuery(symbol.trim())
    setActivity('search')
    showSidebar()
  }
  const commands: IdeCommand[] = [
    { label: t('workspace.ide.commandsList.createFile'), shortcut: 'Ctrl+N', run: () => addFile('', false) },
    { label: t('workspace.ide.commandsList.createFolder'), run: () => addFile('', true) },
    { label: t('workspace.ide.save'), shortcut: 'Ctrl+S', run: () => saveFile() },
    { label: t('workspace.ide.commandsList.saveAll'), run: saveAll },
    { label: t('workspace.ide.commandsList.formatDocument'), run: formatDocument },
    { label: t('workspace.ide.commandsList.checkStructure'), run: runCheck },
    { label: t('workspace.ide.commandsList.toggleTerminal'), shortcut: 'Ctrl+`', run: () => setBottomOpen((open) => !open) },
    { label: t('workspace.ide.commandsList.toggleExplorer'), shortcut: 'Ctrl+B', run: toggleSidebar },
    { label: t('workspace.ide.commandsList.toggleProblems'), run: () => { setBottomTab('Problems'); setBottomOpen(true) } },
    { label: t('workspace.ide.commandsList.findInFiles'), shortcut: 'Ctrl+Shift+F', run: () => { setActivity('search'); showSidebar() } },
    { label: t('workspace.ide.commandsList.goToFile'), shortcut: 'Ctrl+P', run: () => setQuickOpen(true) },
    { label: t('workspace.ide.commandsList.goToLine'), shortcut: 'Ctrl+G', run: () => {
      const line = Number(window.prompt(t('workspace.ide.prompts.goToLine'), String(cursor.line)))
      if (Number.isInteger(line) && line > 0) goTo(activePath, line)
    } },
    { label: t('workspace.ide.commandsList.goToDefinition'), run: goToDefinition },
    { label: t('workspace.ide.commandsList.findReferences'), run: findReferences },
    { label: t('workspace.ide.commandsList.toggleMinimap'), run: () => changeSettings({ minimap: !settings.minimap }) },
    { label: t('workspace.ide.splitEditor'), run: () => { setSplitEditor((value) => !value); if (!secondFile) setSecondFile(visibleTabs.find((path) => path !== activePath) ?? projectFiles.find((file) => file.path !== activePath)?.path ?? '') } },
    { label: t('workspace.ide.commandsList.changeTheme'), run: () => setMode(ideTheme === 'dark' ? 'light' : 'dark') },
    { label: t('workspace.ide.closeAll'), run: () => closeTabsKeeping([]) },
    { label: t('workspace.ide.commandsList.runProject'), run: runDemo },
    { label: t('workspace.ide.commandsList.buildProject'), run: runBuild },
    { label: t('workspace.ide.commandsList.toggleBreakpoint'), run: toggleBreakpoint },
    { label: t('workspace.ide.commandsList.openSettings'), run: () => setSettingsOpen(true) },
    { label: t('workspace.ide.commandsList.toggleFullScreen'), run: () => setFocusMode((enabled) => !enabled) },
  ]
  const onIdeKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const key = event.key.toLowerCase()
    const modifier = event.ctrlKey || event.metaKey
    const target = event.target as HTMLElement
    const insideEditor = Boolean(target.closest('.cm-editor'))
    const typing = target.matches('input, textarea, [contenteditable="true"]')
    if (event.key === 'Escape') { setQuickOpen(false); setPaletteOpen(false); setTabMenu(null); setFocusMode(false); return }
    if (insideEditor && modifier && ['f', 'z', 'y'].includes(key)) return
    if (typing && !insideEditor && !(modifier && ['s', 'p', 'f', 'h'].includes(key))) return
    if (modifier && event.shiftKey && key === 'p') { event.preventDefault(); setPaletteOpen(true) }
    else if (modifier && event.shiftKey && key === 'f') { event.preventDefault(); setActivity('search'); showSidebar() }
    else if (modifier && event.shiftKey && key === 's') { event.preventDefault(); saveAs() }
    else if (modifier && key === 's') { event.preventDefault(); saveFile() }
    else if (modifier && key === 'p') { event.preventDefault(); setQuickOpen(true); setQuickQuery('') }
    else if (modifier && key === 'g') {
      event.preventDefault()
      const line = Number(window.prompt(t('workspace.ide.prompts.goToLine'), String(cursor.line)))
      if (Number.isInteger(line) && line > 0) goTo(activePath, line)
    }
    else if (modifier && key === 'b') { event.preventDefault(); toggleSidebar() }
    else if (modifier && key === 'w') { event.preventDefault(); closeTab(activePath) }
    else if (modifier && key === '`') { event.preventDefault(); setBottomOpen((open) => !open); setBottomTab('Terminal') }
    else if (modifier && key === 'f') { event.preventDefault(); setActivity('search'); showSidebar() }
    else if (modifier && key === 'h') { event.preventDefault(); setActivity('search'); showSidebar() }
    else if (modifier && key === '/') { event.preventDefault(); toggleComment() }
    else if (event.key === 'F2') { event.preventDefault(); if (activePath) renamePath(activePath, false) }
    else if (event.key === 'F5') { event.preventDefault(); runDemo() }
  }
  return (
    <Box className={`mini-ide-root ${ideTheme} panel-${settings.panelPosition}${focusMode ? ' maximized' : ''}`} onKeyDown={onIdeKeyDown} tabIndex={-1}>
      <GlobalStyles styles={miniIdeStyles} />
      <header className="mini-ide-titlebar">
        <div className="mini-ide-title-brand"><strong>{t('workspace.ide.title')}</strong></div>
        <div className="mini-ide-project-select">
          <Select aria-label={t('workspace.ide.activeProject')} onChange={(event) => selectProject(event.target.value)} size="small" value={activeSession?.id ?? ''}>
            {data.sessions.map((session) => <MenuItem key={session.id} value={session.id}>{session.name}</MenuItem>)}
          </Select>
          <Tooltip title={t('workspace.ide.createProject')}><button onClick={createNewProject} type="button">＋</button></Tooltip>
          <Tooltip title={t('workspace.ide.renameProject')}><button disabled={!activeSession} onClick={renameProject} type="button">✎</button></Tooltip>
          <Tooltip title={t('workspace.ide.duplicateProject')}><button disabled={!activeSession} onClick={duplicateProject} type="button">⧉</button></Tooltip>
          <Tooltip title={t('workspace.ide.removeProject')}><button disabled={!activeSession} onClick={closeProject} type="button">⌫</button></Tooltip>
        </div>
        <div className="mini-ide-toolbar-actions">
          <button onClick={runDemo} type="button"><span className="mini-ide-run-icon">▶</span> {t('workspace.ide.run')}</button>
          <button onClick={startDebug} type="button">◉ {t('workspace.ide.debug')}</button>
          <button disabled={!debugRunning} onClick={stopDebug} type="button">■ {t('workspace.ide.stop')}</button>
          <button onClick={runBuild} type="button">▣ {t('workspace.ide.build')}</button>
          <button onClick={formatDocument} title={t('workspace.ide.format')} type="button">⤧ {t('workspace.ide.format')}</button>
          <button onClick={() => void copyCode()} title={t('workspace.ide.copy')} type="button">⧉ {t('workspace.ide.copy')}</button>
          <button onClick={() => setPaletteOpen(true)} title={t('workspace.ide.commandPaletteHint')} type="button">⌘ {t('workspace.ide.commands')}</button>
          <button onClick={() => setFocusMode((enabled) => !enabled)} title={t(focusMode ? 'workspace.ide.exitFullScreen' : 'workspace.ide.fullScreen')} type="button">{focusMode ? `⛶ ${t('workspace.ide.exitFullScreen')}` : '⛶'}</button>
          <button onClick={() => setSettingsOpen(true)} title={t('workspace.ide.settings')} type="button">⚙</button>
        </div>
      </header>

      <div className="mini-ide-menubar">
        <span>{activeSession?.name ?? t('workspace.ide.noProject')}</span>
        <span className="mini-ide-menubar-path">{activePath || 'Welcome'}</span>
        <div>
          <Tooltip title={t('workspace.ide.save')}><button onClick={() => saveFile()} type="button">{t('workspace.ide.save')}</button></Tooltip>
          <Tooltip title={t('workspace.ide.undo')}><button onClick={() => dispatchEditorAction('undo')} type="button">↶</button></Tooltip>
          <Tooltip title={t('workspace.ide.redo')}><button onClick={() => dispatchEditorAction('redo')} type="button">↷</button></Tooltip>
          <Tooltip title={t('workspace.ide.searchFiles')}><button onClick={() => { setActivity('search'); showSidebar() }} type="button">⌕</button></Tooltip>
          <Tooltip title={t('workspace.ide.splitEditor')}><button className={splitEditor ? 'active' : ''} onClick={() => {
            setSplitEditor((value) => !value)
            if (!secondFile) setSecondFile(visibleTabs.find((path) => path !== activePath) ?? projectFiles.find((file) => file.path !== activePath)?.path ?? '')
          }} type="button">▥</button></Tooltip>
          <Tooltip title={t('workspace.ide.toggleSidePanel')}><button onClick={() => setRightPanelOpen((open) => !open)} type="button">◫</button></Tooltip>
          <Tooltip title={t('workspace.ide.toggleBottomPanel')}><button onClick={() => setBottomOpen((open) => !open)} type="button">▤</button></Tooltip>
          <Tooltip title={t('workspace.ide.exportProject')}><button onClick={exportProject} type="button">⇩</button></Tooltip>
        </div>
        <Box component="input" accept=".json" onChange={(event: ChangeEvent<HTMLInputElement>) => {
          const file = event.target.files?.[0]
          if (!file) return
          void (async () => {
            try {
              if (file.size > 1024 * 1024) throw new Error(t('workspace.ide.messages.importArchiveTooLarge'))
              const parsed: unknown = JSON.parse(await file.text())
              if (!isProjectArchive(parsed)) throw new Error(t('workspace.ide.messages.invalidArchive'))
              const files = parsed.files
              const projectName = parsed.name?.trim() || t('workspace.ide.importProject')
              const project = createProject(projectName)
              const first = files.find((item) => getLanguageFromPath(item.path)) ?? files[0]
              project.projectFiles = files
              project.activeFilePath = first?.path ?? ''
              project.source = first?.content ?? ''
              setData((current) => ({ ...current, sessions: [project, ...current.sessions] }))
              setActiveId(project.id)
              setTabs(first ? [first.path] : [])
              setPinnedTabs([])
              setCommits([])
              setStagedFiles([])
              setBreakpoints([])
              setBaselineByProject((current) => ({ ...current, [project.id]: Object.fromEntries(files.map((item) => [item.path, item.content])) }))
              setMessage(t('workspace.ide.messages.importedProjectFiles', { count: files.length }))
            } catch (error) {
              console.error('Could not import project archive.', error)
              setMessage(t('workspace.ide.messages.projectImportFailed'))
            } finally {
              event.target.value = ''
            }
          })()
        }} ref={fileInputRef} sx={dynamicStyles.hiddenControl} type="file" />
        <Box component="input" multiple onChange={(event) => void importProject(event.target.files ?? [])} ref={projectInputRef} sx={dynamicStyles.hiddenControl} type="file" />
      </div>

      <div className="mini-ide-workspace">
        <nav className="mini-ide-activity-bar" aria-label={t('workspace.ide.activityBar')}>
          {([
            ['explorer', '▤', t('workspace.ide.explorer')],
            ['search', '⌕', t('workspace.ide.search')],
            ['source', '⑂', t('workspace.ide.sourceControl')],
            ['debug', '◉', t('workspace.ide.runAndDebug')],
            ['snippets', '⌘', t('workspace.ide.snippets')],
          ] as const).map(([id, glyph, label]) => (
            <Tooltip key={id} placement="right" title={label}>
              <button aria-label={label} className={activity === id ? 'selected' : ''} onClick={() => {
                setActivity(id)
                showSidebar()
              }} type="button">{glyph}{id === 'source' && gitChanges.length > 0 && <span className="mini-ide-activity-badge">{gitChanges.length}</span>}</button>
            </Tooltip>
          ))}
          <span className="mini-ide-activity-spacer" />
          <Tooltip placement="right" title={t('workspace.ide.settings')}>
            <button onClick={() => setSettingsOpen(true)} type="button">⚙</button>
          </Tooltip>
        </nav>

        {sidebarOpen && (
          <Box component="aside" className="mini-ide-sidebar" sx={dynamicStyles.width(settings.sidebarWidth)}>
            {activity === 'explorer' && (
              <>
                <MiniIdeExplorer
                  activePath={activePath}
                  files={projectFiles}
                  projectName={activeSession?.name ?? 'Project'}
                  onCopyPath={(path) => void copyPath(path)}
                  onCopy={(path, directory) => setClipboard({ path, directory, cut: false })}
                  onCut={(path, directory) => setClipboard({ path, directory, cut: true })}
                  onDelete={deletePath}
                  onMove={movePath}
                  onNewFile={(directory) => addFile(directory)}
                  onNewFolder={(directory) => addFile(directory, true)}
                  onPaste={pastePath}
                  onRename={renamePath}
                  onSelect={openFile}
                  onToggleHidden={() => setShowHidden((value) => !value)}
                  showHidden={showHidden}
                />
                <div className="mini-ide-explorer-footer">
                  <button onClick={() => projectInputRef.current?.click()} type="button">{t('workspace.ide.importFolder')}</button>
                  <button onClick={() => fileInputRef.current?.click()} type="button">{t('workspace.ide.importJson')}</button>
                  <button onClick={exportProject} type="button">{t('workspace.ide.exportJson')}</button>
                </div>
              </>
            )}
            {activity === 'search' && (
              <div className="mini-ide-side-view">
                <div className="mini-ide-view-title">{t('workspace.ide.search').toUpperCase()}</div>
                <TextField autoFocus fullWidth onChange={(event) => setSearchQuery(event.target.value)} placeholder={t('workspace.ide.searchFiles')} size="small" value={searchQuery} />
                <div className="mini-ide-search-controls">
                  <TextField fullWidth onChange={(event) => setReplaceQuery(event.target.value)} placeholder={t('workspace.ide.replace')} size="small" value={replaceQuery} />
                  <TextField onChange={(event) => setSearchExtension(event.target.value)} placeholder={t('workspace.ide.extension')} size="small" value={searchExtension} />
                  <TextField onChange={(event) => setSearchFolder(event.target.value)} placeholder={t('workspace.ide.folderPath')} size="small" value={searchFolder} />
                  <Button disabled={!searchQuery || !searchResults.length} onClick={() => {
                    const folder = searchFolder.replace(/\/+$/, '')
                    const extension = searchExtension.toLowerCase().replace(/^\./, '')
                    const searchedPaths = new Set(projectFiles.filter((file) =>
                      (!folder || file.path === folder || file.path.startsWith(`${folder}/`)) &&
                      (!extension || file.path.toLowerCase().endsWith(`.${extension}`)) &&
                      file.content.toLowerCase().includes(searchQuery.toLowerCase()),
                    ).map((file) => file.path))
                    if (!window.confirm(t('workspace.ide.replaceConfirm', { query: searchQuery, count: searchedPaths.size }))) return
                    const expression = new RegExp(searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
                    const files = projectFiles.map((file) => searchedPaths.has(file.path)
                      ? { ...file, content: file.content.replace(expression, replaceQuery) }
                      : file)
                    updateProjectFiles(files)
                    setMessage(t('workspace.ide.fileSearchReplace'))
                  }} size="small" variant="outlined">{t('workspace.ide.replaceAll')}</Button>
                </div>
                <div className="mini-ide-search-results">
                  {fileNameResults.length > 0 && <div className="mini-ide-section-caption">{t('workspace.ide.filesCount', { count: fileNameResults.length })}</div>}
                  {fileNameResults.map((file) => <button key={`file-${file.path}`} onClick={() => openFile(file.path)} type="button"><strong>{fileName(file.path)}</strong><span>{file.path}</span></button>)}
                  {searchResults.length > 0 && <div className="mini-ide-section-caption">{t('workspace.ide.textResultsCount', { count: searchResults.length })}</div>}
                  {searchResults.map((result, index) => (
                    <button key={`${result.path}-${result.line}-${index}`} onClick={() => goTo(result.path, result.line)} type="button">
                      <strong>{result.path}<small>:{result.line}:{result.column}</small></strong><span>{result.text}</span>
                    </button>
                  ))}
                  {searchQuery && !searchResults.length && <div className="mini-ide-muted mini-ide-panel-empty">{t('workspace.ide.noMatches')}</div>}
                </div>
              </div>
            )}
            {activity === 'source' && (
              <div className="mini-ide-side-view">
                <div className="mini-ide-view-title">
                  <span>{t('workspace.ide.sourceControl').toUpperCase()}</span><button onClick={stageAll} type="button">{t('workspace.ide.stageAll')}</button>
                </div>
                <div className="mini-ide-commit-box">
                  <TextField fullWidth multiline minRows={2} onChange={(event) => setCommitMessage(event.target.value)} placeholder={t('workspace.ide.commitMessage')} size="small" value={commitMessage} />
                  <Button disabled={!stagedFiles.length || !commitMessage.trim()} onClick={commitChanges} size="small" variant="contained">✓ {t('workspace.ide.commitCount', { count: stagedFiles.length })}</Button>
                </div>
                <div className="mini-ide-section-caption">{t('workspace.ide.changesCount', { count: gitChanges.length })}</div>
                {gitChanges.map((change) => (
                  <div className="mini-ide-git-row" key={change.path}>
                    <button onClick={() => { setDiff(change); setRightPanelOpen(true) }} type="button"><span className={`git-status status-${change.status}`}>{change.status}</span>{change.path}</button>
                    <button title={t(stagedFiles.includes(change.path) ? 'workspace.ide.unstage' : 'workspace.ide.stage')} onClick={() => stageFile(change.path)} type="button">{stagedFiles.includes(change.path) ? '−' : '+'}</button>
                    <button title={t('workspace.ide.discardChanges')} onClick={() => {
                      if (window.confirm(t('workspace.ide.discardFileConfirm', { path: change.path }))) discardFile(change.path)
                    }} type="button">↶</button>
                  </div>
                ))}
                {!gitChanges.length && <div className="mini-ide-muted mini-ide-panel-empty">{t('workspace.ide.noWorkingTreeChanges')}</div>}
                <div className="mini-ide-section-caption">{t('workspace.ide.commits')}</div>
                {commits.map((commit) => <button className="mini-ide-commit-row" key={commit.id} onClick={() => setOutput((current) => [{ text: `${commit.id.slice(0, 7)} ${commit.message} · ${commit.files.length} file(s)`, tone: 'muted' }, ...current])} type="button"><strong>{commit.message}</strong><small>{commit.id.slice(0, 7)} · {new Date(commit.createdAt).toLocaleString()}</small></button>)}
                {!commits.length && <div className="mini-ide-muted mini-ide-panel-empty">{t('workspace.ide.mockCommitHistory')}</div>}
              </div>
            )}
            {activity === 'debug' && (
              <div className="mini-ide-side-view">
                <div className="mini-ide-view-title">{t('workspace.ide.runAndDebug').toUpperCase()}</div>
                <div className="mini-ide-debug-actions">
                  <button onClick={startDebug} type="button">▶ {t('workspace.ide.continue')}</button>
                  <button onClick={() => { setDebugLine((line) => line + 1); setDebugRunning(true) }} type="button">↳ {t('workspace.ide.stepInto')}</button>
                  <button onClick={() => { setDebugLine((line) => line + 1); setDebugRunning(true) }} type="button">↷ {t('workspace.ide.stepOver')}</button>
                  <button onClick={() => { setDebugLine((line) => Math.max(1, line - 1)); setDebugRunning(true) }} type="button">↶ {t('workspace.ide.stepOut')}</button>
                  <button onClick={stopDebug} type="button">■ {t('workspace.ide.stop')}</button>
                </div>
                <div className="mini-ide-section-caption">{t('workspace.ide.breakpoints')} <button onClick={toggleBreakpoint} type="button">＋ {t('workspace.ide.addBreakpointAtLine', { line: cursor.line })}</button></div>
                {breakpoints.map((line) => <button className="mini-ide-debug-row" key={line} onClick={() => goTo(activePath, line)} type="button"><span className="mini-ide-breakpoint" />{fileName(activePath)}:{line}<span onClick={(event) => { event.stopPropagation(); setBreakpoints((items) => items.filter((item) => item !== line)) }}>×</span></button>)}
                {!breakpoints.length && <div className="mini-ide-muted mini-ide-panel-empty">{t('workspace.ide.mockBreakpointHint')}</div>}
                <div className="mini-ide-section-caption">{t('workspace.ide.variables')}</div>
                <div className="mini-ide-debug-row"><span>{t('workspace.ide.project')}</span><code>{activeSession?.name ?? '—'}</code></div>
                <div className="mini-ide-debug-row"><span>{t('workspace.ide.currentLine')}</span><code>{debugRunning ? debugLine : '—'}</code></div>
                <div className="mini-ide-section-caption">{t('workspace.ide.watch')} <button onClick={() => {
                  const expression = window.prompt(t('workspace.ide.prompts.addWatch'))
                  if (expression?.trim()) setWatchItems((items) => [...items, expression.trim()])
                }} type="button">＋ {t('workspace.ide.add')}</button></div>
                {watchItems.map((expression) => <div className="mini-ide-debug-row" key={expression}><span>{expression}</span><code>{expression === 'activePath' ? activePath : expression === 'cursor.line' ? cursor.line : '—'}</code></div>)}
                <div className="mini-ide-section-caption">{t('workspace.ide.callStack')}</div>
                <div className="mini-ide-debug-row"><span>1</span><code>{debugRunning ? `${fileName(activePath)}:${debugLine}` : t('workspace.ide.debuggerStopped')}</code></div>
                <button className="mini-ide-outline-item" onClick={() => { setBottomTab('Debug Console'); setBottomOpen(true) }} type="button">{t('workspace.ide.openDebugConsole')}</button>
              </div>
            )}
            {activity === 'snippets' && (
              <div className="mini-ide-side-view">
                <div className="mini-ide-view-title"><span>{t('workspace.ide.snippets').toUpperCase()}</span><button onClick={createSnippet} type="button">＋ {t('workspace.ide.new')}</button></div>
                {snippets.map((snippet) => (
                  <div className="mini-ide-snippet" key={snippet.id}>
                    <button onClick={() => insertSnippet(snippet)} type="button"><strong>{snippet.title}</strong><small>{snippet.language}</small><code>{snippet.body}</code></button>
                    <button onClick={() => renameSnippet(snippet)} title={t('workspace.ide.editSnippet')} type="button">✎</button>
                    <button onClick={() => setSnippets((items) => items.filter((item) => item.id !== snippet.id))} title={t('workspace.ide.deleteSnippet')} type="button">×</button>
                  </div>
                ))}
              </div>
            )}
          </Box>
        )}

        <div className="mini-ide-editor-column">
          <div aria-label={t('workspace.ide.openFiles')} className="mini-ide-tabs" role="tablist">
            {visibleTabs.map((path) => (
              <div
                aria-selected={path === activePath}
                aria-controls="mini-ide-editor-panel"
                className={`mini-ide-tab ${path === activePath ? 'active' : ''} ${pinnedTabs.includes(path) ? 'pinned' : ''}`}
                id={fileTabId(path)}
                key={path}
                onClick={() => openFile(path)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    openFile(path)
                  }
                }}
                onContextMenu={(event) => { event.preventDefault(); setTabMenu({ x: event.clientX, y: event.clientY, path }) }}
                onDoubleClick={() => setPinnedTabs((current) => current.includes(path) ? current : [...current, path])}
                title={t('workspace.ide.fileTabHint', { path })}
                role="tab"
                tabIndex={0}
              >
                <span className="mini-ide-tab-icon">{extensionOf(path).slice(0, 2)}</span><span>{fileName(path)}</span>
                <button aria-label={t('workspace.ide.closeFile')} className="mini-ide-tab-close" onClick={(event) => {
                  event.stopPropagation()
                  setPinnedTabs((current) => current.filter((item) => item !== path))
                  const remaining = visibleTabs.filter((item) => item !== path)
                  setTabs(remaining)
                  if (path === activePath) updateProjectFiles(projectFiles, remaining.at(-1) ?? path)
                }} type="button">×</button>
              </div>
            ))}
            <button className="mini-ide-add-tab" onClick={() => setQuickOpen(true)} title={t('workspace.ide.openFile')} type="button">＋</button>
          </div>
          {activeSession && activeFile && visibleTabs.includes(activePath) ? (
            <>
              <div aria-labelledby={fileTabId(activePath)} className={`mini-ide-editor-panes${splitEditor ? ' split' : ''}`} id="mini-ide-editor-panel" role="tabpanel">
                <div className="mini-ide-editor-pane">
                  <div className="mini-ide-breadcrumb"><button onClick={() => setActivity('explorer')} type="button">⌂</button>{activePath.split('/').map((part, index, parts) => <span key={`${part}-${index}`}>{index ? ' / ' : ''}{part}{index < parts.length - 1 ? '' : ` · ${cursor.line}:${cursor.column}`}</span>)}</div>
                  <div className="mini-ide-code-area">
                    <MiniIdeEditor
                      autoCloseBrackets={settings.autoCloseBrackets}
                      autoIndent={settings.autoIndent}
                      fontFamily={settings.fontFamily}
                      fontSize={settings.fontSize}
                      goToLine={gotoTarget?.path === activePath ? gotoTarget.line : undefined}
                      goToToken={gotoTarget?.path === activePath ? gotoTarget.key : undefined}
                      lineNumbers={settings.lineNumbers}
                      onChange={(content) => updateFileContent(activePath, content)}
                      onCursor={(line, column) => { setCursor({ line, column }); if (debugRunning) setDebugLine(line) }}
                      path={activePath}
                      tabSize={settings.tabSize}
                      theme={ideTheme}
                      value={source}
                      wordWrap={settings.wordWrap}
                    />
                    {settings.minimap && <div aria-label={t('workspace.ide.minimapOverview')} className="mini-ide-minimap">{source.split('\n').slice(0, 100).map((line, index) => <Box component="span" key={index} sx={dynamicStyles.minimapLine(line.length)} />)}</div>}
                  </div>
                </div>
                {splitEditor && (
                  <div className="mini-ide-editor-pane mini-ide-split-pane">
                    <div className="mini-ide-split-select">
                      <Select onChange={(event) => setSecondFile(event.target.value)} size="small" value={secondFile || activePath}>
                        {projectFiles.map((file) => <MenuItem key={file.path} value={file.path}>{file.path}</MenuItem>)}
                      </Select>
                      <button onClick={() => setSplitEditor(false)} type="button">×</button>
                    </div>
                    {(() => {
                      const file = projectFiles.find((item) => item.path === (secondFile || activePath))
                      if (!file) return <div className="mini-ide-muted mini-ide-panel-empty">{t('workspace.ide.noFileSelected')}</div>
                      return <MiniIdeEditor
                        autoCloseBrackets={settings.autoCloseBrackets}
                        autoIndent={settings.autoIndent}
                        fontFamily={settings.fontFamily}
                        fontSize={settings.fontSize}
                        lineNumbers={settings.lineNumbers}
                        active={false}
                        onChange={(content) => updateFileContent(file.path, content)}
                        onCursor={(line, column) => setCursor({ line, column })}
                        path={file.path}
                        tabSize={settings.tabSize}
                        theme={ideTheme}
                        value={file.content}
                        wordWrap={settings.wordWrap}
                      />
                    })()}
                  </div>
                )}
              </div>
              <div className="mini-ide-editor-footer">
                <span><span className="mini-ide-status-dot" /> {t('workspace.ide.readyLocal')}</span>
                <div><button onClick={toggleBreakpoint} title={t('workspace.ide.toggleBreakpoint')} type="button">● {t('workspace.ide.breakpoints')}</button><button onClick={openHistory} type="button">{t('workspace.ide.history')}</button><span>{t('workspace.ide.lineColumn', { line: cursor.line, column: cursor.column })}</span><span>{t('workspace.ide.spaces', { count: settings.tabSize })}</span><span>{extensionOf(activePath)}</span><span>UTF-8</span></div>
              </div>
            </>
          ) : (
            <div className="mini-ide-welcome">
              <div className="mini-ide-welcome-mark">DP</div><h1>{t('workspace.ide.welcomeTitle')}</h1>
              <p>{t('workspace.ide.welcomeDescription')}</p>
              <div><button onClick={createNewProject} type="button">＋ {t('workspace.ide.createProjectAction')}</button><button onClick={() => projectInputRef.current?.click()} type="button">{t('workspace.ide.openFolder')}</button><button onClick={() => fileInputRef.current?.click()} type="button">{t('workspace.ide.importProject')}</button></div>
              <small>{t('workspace.ide.simulationNotice')}</small>
            </div>
          )}
          {message && <div className="mini-ide-toast" role="status">{message}</div>}
          {rightPanelOpen && (
            <aside className="mini-ide-right-panel">
              <div className="mini-ide-right-header"><strong>{t(diff ? 'workspace.ide.diffView' : 'workspace.ide.outline')}</strong><button onClick={() => { setRightPanelOpen(false); setDiff(null) }} type="button">×</button></div>
              {diff ? (
                <div className="mini-ide-diff">
                  <strong>{diff.path}</strong>
                  {diff.before.split('\n').map((line, index) => <div className="removed" key={`old-${index}`}>− {line}</div>)}
                  {diff.after.split('\n').map((line, index) => <div className="added" key={`new-${index}`}>+ {line}</div>)}
                </div>
              ) : (
                <>
                  <div className="mini-ide-section-caption">{activePath || t('workspace.ide.noFileOpen')}</div>
                  {outline.map((item) => <button className="mini-ide-outline-item" key={`${item.name}-${item.line}`} onClick={() => goTo(activePath, item.line)} type="button"><span>{item.kind === 'function' ? 'ƒ' : item.kind === 'class' ? '◇' : '▰'}</span>{item.name}<small>{item.line}</small></button>)}
                  {!outline.length && <div className="mini-ide-muted mini-ide-panel-empty">{t('workspace.ide.noSymbols')}</div>}
                  <div className="mini-ide-section-caption">{t('workspace.ide.fileHistory')} <button onClick={openHistory} type="button">{t('workspace.ide.view')}</button></div>
                  <div className="mini-ide-muted mini-ide-panel-empty">{t('workspace.ide.localSnapshots')}</div>
                </>
              )}
            </aside>
          )}
          {bottomOpen && (
            <MiniIdeBottomPanel
              activeTab={bottomTab}
              debugLines={debugLines}
              diagnostics={diagnostics}
              onCommand={commandHandler}
              onClose={() => setBottomOpen(false)}
              onNavigate={goTo}
              onTabChange={setBottomTab}
              output={output}
              panelHeight={settings.panelHeight}
              terminalFontSize={settings.terminalFontSize}
              terminalHistory={terminalHistory}
              terminalLines={terminalLines}
            />
          )}
        </div>
      </div>

      <footer className="mini-ide-statusbar">
        <div><button onClick={toggleSidebar} type="button">◫ {activeSession?.name ?? t('workspace.ide.noProject')}</button><span>⑂ {t('workspace.ide.statusChanges', { count: gitChanges.length })}</span><span>⚠ {t('workspace.ide.statusProblems', { count: diagnostics.length })}</span></div>
        <div><span>{t('workspace.ide.statusDemo')}</span><button aria-label={t('workspace.ide.settings')} onClick={() => setSettingsOpen(true)} type="button">⚙</button></div>
      </footer>
      {tabMenu && (
        <div className="mini-ide-context-backdrop" onMouseDown={() => setTabMenu(null)}>
          <Box className="mini-ide-context-menu" onMouseDown={(event) => event.stopPropagation()} sx={dynamicStyles.position(tabMenu.x, tabMenu.y)}>
            <button onClick={() => { setPinnedTabs((current) => current.includes(tabMenu.path) ? current : [...current, tabMenu.path]); setTabMenu(null) }}>{t('workspace.ide.pin')}</button>
            <button onClick={() => { closeTabsKeeping(visibleTabs.filter((path) => path === tabMenu.path || pinnedTabs.includes(path))); setTabMenu(null) }}>{t('workspace.ide.closeOthers')}</button>
            <button onClick={() => { closeTabsKeeping([]); setTabMenu(null) }}>{t('workspace.ide.closeAll')}</button>
            <button onClick={() => { closeTabsKeeping(visibleTabs.filter((path) => pinnedTabs.includes(path))); setTabMenu(null) }}>{t('workspace.ide.closeSaved')}</button>
          </Box>
        </div>
      )}
      {quickOpen && (
        <div className="mini-ide-modal-scrim" onMouseDown={() => setQuickOpen(false)}>
          <div className="mini-ide-quick-open" onMouseDown={(event) => event.stopPropagation()}>
            <input autoFocus aria-label={t('workspace.ide.goToFile')} onChange={(event) => setQuickQuery(event.target.value)} onKeyDown={(event) => {
              if (event.key === 'Escape') setQuickOpen(false)
              if (event.key === 'Enter' && filteredFiles[0]) { openFile(filteredFiles[0].path); setQuickOpen(false) }
            }} placeholder={t('workspace.ide.goToFile')} value={quickQuery} />
            {filteredFiles.slice(0, 30).map((file) => <button key={file.path} onClick={() => { openFile(file.path); setQuickOpen(false) }} type="button"><span>{fileName(file.path)}</span><small>{file.path}</small></button>)}
            {!filteredFiles.length && <div className="mini-ide-muted mini-ide-panel-empty">{t('workspace.ide.noFilesMatch')}</div>}
          </div>
        </div>
      )}
      {paletteOpen && <MiniIdeCommandPalette commands={commands} onClose={() => setPaletteOpen(false)} open />}
      <MiniIdeSettings onChange={changeSettings} onClose={() => setSettingsOpen(false)} open={settingsOpen} settings={settings} />
    </Box>
  )
}
