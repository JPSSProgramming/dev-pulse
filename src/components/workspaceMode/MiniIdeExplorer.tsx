import { useMemo, useState, type DragEvent, type MouseEvent } from 'react'
import { Box } from '@mui/material'
import type { ProjectFile } from './projectTemplates'
import { dynamicStyles } from '../../styles/components/dynamicStyles'
import { useTranslation } from '../../translation/TranslationProvider'

type TreeEntry = { name: string; path: string; directory: boolean; children: TreeEntry[] }
type Props = {
  files: ProjectFile[]
  projectName: string
  activePath: string
  showHidden: boolean
  onToggleHidden: () => void
  onSelect: (path: string) => void
  onNewFile: (directory: string) => void
  onNewFolder: (directory: string) => void
  onRename: (path: string, directory: boolean) => void
  onDelete: (path: string, directory: boolean) => void
  onMove: (path: string, directory: boolean, destination: string) => void
  onCopyPath: (path: string) => void
  onCopy: (path: string, directory: boolean) => void
  onCut: (path: string, directory: boolean) => void
  onPaste: (directory: string) => void
}

function makeTree(files: ProjectFile[]): TreeEntry[] {
  const root: TreeEntry[] = []
  for (const file of files) {
    let entries = root
    let parent = ''
    const parts = file.path.split('/')
    parts.forEach((name, index) => {
      const path = parent ? `${parent}/${name}` : name
      const directory = index < parts.length - 1
      let entry = entries.find((candidate) => candidate.name === name)
      if (!entry) {
        entry = { name, path, directory, children: [] }
        entries.push(entry)
      }
      if (directory) entries = entry.children
      parent = path
    })
  }
  const sort = (entries: TreeEntry[]) => {
    entries.sort((a, b) => Number(b.directory) - Number(a.directory) || a.name.localeCompare(b.name))
    entries.forEach((entry) => sort(entry.children))
  }
  sort(root)
  return root
}

function fileGlyph(name: string) {
  const extension = name.split('.').at(-1)?.toLowerCase()
  const glyphs: Record<string, string> = {
    ts: 'TS', tsx: '⚛', js: 'JS', jsx: '⚛', css: '#', scss: '#', html: '<>',
    json: '{}', md: 'M', py: 'Py', java: 'J', sql: 'DB', svg: '◇',
    yaml: 'Y', yml: 'Y', xml: 'X', sh: '$',
  }
  return glyphs[extension ?? ''] ?? '·'
}

export default function MiniIdeExplorer({
  files, projectName, activePath, showHidden, onToggleHidden, onSelect, onNewFile, onNewFolder, onRename, onDelete, onMove, onCopyPath, onCopy, onCut, onPaste,
}: Props) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [menu, setMenu] = useState<{ x: number; y: number; path: string; directory: boolean } | null>(null)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ src: true, 'src/app': true, 'src/components': true })
  const [draggedPath, setDraggedPath] = useState('')
  const tree = useMemo(() => makeTree(files), [files])
  const visible = (entry: TreeEntry) => {
    const hidden = entry.name.startsWith('.')
    return (showHidden || !hidden) && (!query || entry.name.toLowerCase().includes(query.toLowerCase()) ||
      entry.path.toLowerCase().includes(query.toLowerCase()) || entry.children.some(visible))
  }
  const openMenu = (event: MouseEvent, entry: TreeEntry) => {
    event.preventDefault()
    setMenu({ x: event.clientX, y: event.clientY, path: entry.path, directory: entry.directory })
  }
  const parentOf = (path: string) => path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : ''
  const menuAction = (action: () => void) => {
    action()
    setMenu(null)
  }
  const dropOn = (event: DragEvent, entry: TreeEntry) => {
    event.preventDefault()
    const path = event.dataTransfer.getData('text/plain') || draggedPath
    if (path && path !== entry.path) onMove(path, false, entry.directory ? entry.path : parentOf(entry.path))
    setDraggedPath('')
  }
  const renderEntry = (entry: TreeEntry, depth: number) => {
    if (!visible(entry)) return null
    const isExpanded = Boolean(expanded[entry.path])
    const isActive = !entry.directory && activePath === entry.path
    return (
      <div key={entry.path}>
        <Box component="button"
          className={`mini-ide-tree-row${isActive ? ' active' : ''}${draggedPath && entry.directory ? ' drop-target' : ''}`}
          draggable={!entry.directory}
          onClick={() => entry.directory
            ? setExpanded((current) => ({ ...current, [entry.path]: !current[entry.path] }))
            : onSelect(entry.path)}
          onContextMenu={(event) => openMenu(event, entry)}
          onDragStart={(event) => {
            setDraggedPath(entry.path)
            event.dataTransfer.setData('text/plain', entry.path)
          }}
          onDragOver={(event) => { if (entry.directory) event.preventDefault() }}
          onDrop={(event) => { if (entry.directory) dropOn(event, entry) }}
          onKeyDown={(event) => {
            if (event.key === 'F2') { event.preventDefault(); onRename(entry.path, entry.directory) }
          }}
          sx={dynamicStyles.treeIndent(depth)}
          title={entry.path}
          type="button"
        >
          <span className="mini-ide-tree-caret">{entry.directory ? (isExpanded ? '⌄' : '›') : ''}</span>
          <span className={`mini-ide-file-icon ${entry.directory ? 'folder' : ''}`}>{entry.directory ? '▰' : fileGlyph(entry.name)}</span>
          <span className="mini-ide-tree-name">{entry.name}</span>
          {!entry.directory && entry.path === activePath && <span className="mini-ide-tree-dot" />}
        </Box>
        {entry.directory && isExpanded && entry.children.map((child) => renderEntry(child, depth + 1))}
      </div>
    )
  }

  return (
    <div className="mini-ide-explorer">
      <div className="mini-ide-explorer-heading">
        <span>{t('workspace.ide.explorer').toUpperCase()}</span>
        <div>
          <button title={t('workspace.ide.newFile')} onClick={() => onNewFile('')}>＋</button>
          <button title={t('workspace.ide.newFolder')} onClick={() => onNewFolder('')}>▱</button>
          <button title={t(showHidden ? 'workspace.ide.hideHidden' : 'workspace.ide.showHidden')} onClick={onToggleHidden}>◌</button>
          <button title={t('workspace.ide.resetTree')} onClick={() => { setExpanded({ src: true, 'src/app': true, 'src/components': true }); setQuery('') }}>↻</button>
        </div>
      </div>
      <label className="mini-ide-explorer-search">
        <span>⌕</span>
        <input aria-label={t('workspace.ide.filterFiles')} onChange={(event) => setQuery(event.target.value)} placeholder={t('workspace.ide.filterFiles')} value={query} />
        {query && <button aria-label={t('workspace.ide.clearFileSearch')} onClick={() => setQuery('')} type="button">×</button>}
      </label>
      <div className="mini-ide-project-root">
        <button className="mini-ide-root-label" onClick={() => setExpanded((current) => ({ ...current, __root: !current.__root }))} type="button">
          <span>{expanded.__root === false ? '›' : '⌄'}</span> {projectName.toUpperCase()}
        </button>
        {expanded.__root !== false && tree.map((entry) => renderEntry(entry, 0))}
        {!files.length && <div className="mini-ide-muted mini-ide-empty">{t('workspace.ide.projectEmpty')}</div>}
      </div>
      {menu && (
        <div className="mini-ide-context-backdrop" onMouseDown={() => setMenu(null)}>
          <Box className="mini-ide-context-menu" onMouseDown={(event) => event.stopPropagation()} sx={dynamicStyles.position(menu.x, menu.y)}>
            <button onClick={() => menuAction(() => onNewFile(menu.directory ? menu.path : parentOf(menu.path)))}>{t('workspace.ide.newFile')}</button>
            <button onClick={() => menuAction(() => onNewFolder(menu.directory ? menu.path : parentOf(menu.path)))}>{t('workspace.ide.newFolder')}</button>
            <div />
            <button onClick={() => menuAction(() => onRename(menu.path, menu.directory))}>{t('workspace.ide.rename')} <kbd>F2</kbd></button>
            <button onClick={() => menuAction(() => onCopy(menu.path, menu.directory))}>{t('workspace.ide.copy')}</button>
            <button onClick={() => menuAction(() => onCut(menu.path, menu.directory))}>{t('workspace.ide.cut')}</button>
            <button onClick={() => menuAction(() => onCopyPath(menu.path))}>{t('workspace.ide.copyPath')}</button>
            <button onClick={() => menuAction(() => onPaste(menu.directory ? menu.path : parentOf(menu.path)))}>{t('workspace.ide.paste')}</button>
            <button onClick={() => menuAction(() => {
              const parent = parentOf(menu.path)
              setExpanded((current) => {
                const next = { ...current }
                let path = ''
                for (const part of parent.split('/').filter(Boolean)) {
                  path = path ? `${path}/${part}` : part
                  next[path] = true
                }
                return next
              })
              if (!menu.directory) onSelect(menu.path)
            })}>{t('workspace.ide.revealInExplorer')}</button>
            <div />
            <button onClick={() => menuAction(() => onDelete(menu.path, menu.directory))}>{t('workspace.ide.delete')}</button>
            <button onClick={() => menuAction(() => {
              const destination = window.prompt(t('workspace.ide.moveToPrompt'), parentOf(menu.path))
              if (destination !== null) onMove(menu.path, menu.directory, destination)
            })}>{t('workspace.ide.moveTo')}</button>
          </Box>
        </div>
      )}
    </div>
  )
}
