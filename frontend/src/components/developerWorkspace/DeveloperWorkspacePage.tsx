import { useMemo, useState } from 'react'
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Stack,
  SvgIcon,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material'
import { useWorkspaceStorage } from './storage.ts'
import WorkspaceDocumentList from './components/WorkspaceDocumentList.tsx'
import WorkspaceEditor from './components/WorkspaceEditor.tsx'
import WorkspaceCreateDialog from './components/WorkspaceCreateDialog.tsx'
import WorkspaceTabs, { type WorkspaceSection } from './components/WorkspaceTabs.tsx'
import type { WorkspaceDocument, WorkspaceDocumentType, WorkspaceResource } from './types.ts'
import { workspaceStyles } from './styles/workspaceStyles.ts'
import { neonButtonStyles } from '../../styles/components/commonStyles.ts'
import { useTranslation } from '../../translation/TranslationProvider.tsx'

type View = 'all' | 'recent' | 'favorites' | 'archive' | 'trash' | 'resources'

export default function DeveloperWorkspacePage() {
  const { t } = useTranslation()
  const isMobile = useMediaQuery('(max-width:899.95px)')
  const [state, setState] = useWorkspaceStorage()
  const [section, setSection] = useState<WorkspaceSection>('specifications')
  const [view, setView] = useState<View>('all')
  const [selectedId, setSelectedId] = useState<string | null>(state.documents[0]?.id ?? null)
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [folderOpen, setFolderOpen] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [resourceOpen, setResourceOpen] = useState(false)
  const [mobilePane, setMobilePane] = useState<'list' | 'editor'>('list')

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase()
    return state.documents
      .filter((document) => {
        if (section === 'specifications' && document.type !== 'Technical Specification') return false
        if (section === 'notes' && document.type !== 'Notes') return false
        if (section === 'knowledge' && !['Documentation', 'Learning Notes'].includes(document.type)) return false
        if (section === 'resources' || section === 'organization') return false
        if (view === 'trash') return document.deleted
        if (document.deleted) return false
        if (view === 'archive') return document.archived
        if (document.archived) return false
        if (view === 'favorites') return document.favorite
        if (view === 'recent') return true
        return true
      })
      .filter((document) => !query ||
        `${document.title} ${document.type} ${document.content} ${document.tags.join(' ')} ${document.project ?? ''}`
          .toLowerCase().includes(query))
      .sort((a, b) => view === 'recent'
        ? new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        : a.title.localeCompare(b.title))
  }, [state.documents, search, view, section])

  const selectedDocument = state.documents.find((document) => document.id === selectedId) ?? null

  const updateDocument = (id: string, changes: Partial<WorkspaceDocument>) => {
    setState((current) => ({
      ...current,
      documents: current.documents.map((document) =>
        document.id === id
          ? { ...document, ...changes, updatedAt: new Date().toISOString() }
          : document),
    }))
  }

  const createDocument = (title: string, type: WorkspaceDocumentType) => {
    const now = new Date().toISOString()
    const document: WorkspaceDocument = {
      id: crypto.randomUUID(),
      title,
      type,
      status: 'Draft',
      content: type === 'Technical Specification'
        ? '## Project Overview\n\n## Project Goals\n\n## Functional Requirements\n\n## Non-Functional Requirements\n\n## Features\n\n## Business Logic\n\n## User Roles\n\n## Data Models\n\n## API Requirements\n\n## Technical Stack\n\n## Architecture\n\n## UI/UX Requirements\n\n## Future Improvements'
        : '',
      folderId: null,
      tags: [],
      favorite: false,
      archived: false,
      deleted: false,
      createdAt: now,
      updatedAt: now,
    }
    setState((current) => ({ ...current, documents: [document, ...current.documents] }))
    setSelectedId(document.id)
    setMobilePane('editor')
    setView('all')
    setCreateOpen(false)
  }

  const duplicateDocument = (id: string) => {
    setState((current) => {
      const source = current.documents.find((document) => document.id === id)
      if (!source) return current
      const now = new Date().toISOString()
      const duplicate: WorkspaceDocument = {
        ...source,
        id: crypto.randomUUID(),
        title: `${source.title} copy`,
        archived: false,
        deleted: false,
        createdAt: now,
        updatedAt: now,
      }
      setSelectedId(duplicate.id)
      return { ...current, documents: [duplicate, ...current.documents] }
    })
  }

  const archiveDocument = (id: string) => updateDocument(id, { archived: true })
  const trashDocument = (id: string) => updateDocument(id, { deleted: true })
  const restoreDocument = (id: string) => updateDocument(id, { archived: false, deleted: false })
  const deleteForever = (id: string) => {
    setState((current) => ({ ...current, documents: current.documents.filter((document) => document.id !== id) }))
    setSelectedId(null)
    setMobilePane('list')
  }

  const createFolder = () => {
    if (!folderName.trim()) return
    setState((current) => ({
      ...current,
      folders: [...current.folders, {
        id: crypto.randomUUID(),
        name: folderName.trim(),
        parentId: null,
      }],
    }))
    setFolderName('')
    setFolderOpen(false)
  }

  const handleSectionChange = (nextSection: WorkspaceSection) => {
    setSection(nextSection)
    setMobilePane('list')
    if (nextSection === 'specifications' || nextSection === 'notes' || nextSection === 'knowledge') {
      const nextDocument = state.documents.find((document) => {
        if (document.deleted || document.archived) return false
        if (nextSection === 'specifications') return document.type === 'Technical Specification'
        if (nextSection === 'notes') return document.type === 'Notes'
        return ['Documentation', 'Learning Notes'].includes(document.type)
      })
      setSelectedId(nextDocument?.id ?? null)
    }
  }

  return (
    <Box sx={workspaceStyles.root}>
      <Box sx={workspaceStyles.header}>
        <Typography sx={workspaceStyles.headerTitle}>{t('developerWorkspace.title')}</Typography>
        {isMobile && mobilePane === 'editor' ? (
          <Button
            onClick={() => setMobilePane('list')}
            startIcon={<SvgIcon><path d="m15 18-6-6 6-6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" /></SvgIcon>}
            sx={workspaceStyles.mobileBackButton}
          >
            {t('developerWorkspace.backToDocuments')}
          </Button>
        ) : (
          <>
            <TextField
              label={t('developerWorkspace.search')}
              size="small"
              sx={workspaceStyles.headerSearch}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {section !== 'resources' && section !== 'organization' && (
              <Button onClick={() => setCreateOpen(true)} sx={neonButtonStyles} variant="contained">
                + {t('developerWorkspace.newDocument')}
              </Button>
            )}
          </>
        )}
      </Box>
      <WorkspaceTabs active={section} onChange={handleSectionChange} />

      <Box
        key={section}
        id={`workspace-panel-${section}`}
        role="tabpanel"
        aria-labelledby={`workspace-tab-${section}`}
        sx={workspaceStyles.canvas}
      >
        {section === 'resources' ? (
          <ResourcesPanel
            resources={state.resources.filter((resource) =>
              `${resource.title} ${resource.url} ${resource.category} ${resource.description}`
                .toLowerCase().includes(search.trim().toLowerCase()))}
            onAdd={() => setResourceOpen(true)}
            onDelete={(id) => setState((current) => ({
              ...current,
              resources: current.resources.filter((resource) => resource.id !== id),
            }))}
          />
        ) : section === 'organization' ? (
          <OrganizationPanel
            folders={state.folders}
            tags={state.tags}
            documents={state.documents}
            onCreateFolder={() => setFolderOpen(true)}
          />
        ) : (
          <Box sx={[workspaceStyles.documentCanvas, isMobile && { gridTemplateColumns: 'minmax(0, 1fr)' }]}>
            <WorkspaceDocumentList
              documents={filteredDocuments}
              selectedId={selectedId}
              onSelect={(id) => {
                setSelectedId(id)
                setMobilePane('editor')
              }}
              mobileHidden={isMobile && mobilePane === 'editor'}
              onToggleFavorite={(id) => {
                const document = state.documents.find((item) => item.id === id)
                if (document) updateDocument(id, { favorite: !document.favorite })
              }}
              onDuplicate={duplicateDocument}
              onArchive={archiveDocument}
              onDelete={trashDocument}
              title={{
                specifications: t('developerWorkspace.tabs.specifications'),
                notes: t('developerWorkspace.tabs.notes'),
                knowledge: t('developerWorkspace.tabs.knowledge'),
              }[section]}
            />
            <Box sx={isMobile && mobilePane === 'list' ? { display: 'none' } : undefined}>
              <WorkspaceEditor
                document={selectedDocument?.type === 'Technical Specification' && section === 'specifications'
                  || selectedDocument?.type === 'Notes' && section === 'notes'
                  || section === 'knowledge' && selectedDocument && ['Documentation', 'Learning Notes'].includes(selectedDocument.type)
                  ? selectedDocument
                  : null}
                tags={state.tags}
                onChange={(changes) => selectedDocument && updateDocument(selectedDocument.id, changes)}
                onRestore={() => selectedDocument && restoreDocument(selectedDocument.id)}
                onDeleteForever={() => selectedDocument && deleteForever(selectedDocument.id)}
              />
            </Box>
          </Box>
        )}
      </Box>

      <WorkspaceCreateDialog open={createOpen} onClose={() => setCreateOpen(false)} onCreate={createDocument} />

      <Dialog open={folderOpen} onClose={() => setFolderOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>{t('developerWorkspace.newFolder')}</DialogTitle>
        <DialogContent sx={{ pt: '8px !important' }}>
          <TextField autoFocus fullWidth label={t('developerWorkspace.folderName')} value={folderName} onChange={(event) => setFolderName(event.target.value)} />
        </DialogContent>
        <DialogActions sx={workspaceStyles.dialogActions}>
          <Button onClick={() => setFolderOpen(false)} sx={workspaceStyles.secondaryButton}>{t('developerWorkspace.cancel')}</Button>
          <Button onClick={createFolder} sx={neonButtonStyles} variant="contained">{t('developerWorkspace.actions.create')}</Button>
        </DialogActions>
      </Dialog>

      <ResourceDialog
        open={resourceOpen}
        onClose={() => setResourceOpen(false)}
        onCreate={(resource) => setState((current) => ({ ...current, resources: [resource, ...current.resources] }))}
      />
    </Box>
  )
}

function OrganizationPanel({ folders, tags, documents, onCreateFolder }: {
  folders: { id: string; name: string; parentId: string | null }[]
  tags: string[]
  documents: WorkspaceDocument[]
  onCreateFolder: () => void
}) {
  const { t } = useTranslation()
  const archivedCount = documents.filter((document) => document.archived).length
  const trashCount = documents.filter((document) => document.deleted).length
  const favoriteCount = documents.filter((document) => document.favorite).length

  return (
    <Box sx={workspaceStyles.organizationPane}>
      <Box sx={workspaceStyles.listHeader}>
        <Box>
          <Typography sx={workspaceStyles.eyebrow}>{t('developerWorkspace.organization.eyebrow')}</Typography>
          <Typography sx={workspaceStyles.listTitle}>{t('developerWorkspace.organization.title')}</Typography>
        </Box>
        <Button onClick={onCreateFolder} sx={neonButtonStyles} variant="contained">{t('developerWorkspace.newFolder')}</Button>
      </Box>
      <Box sx={workspaceStyles.organizationGrid}>
        <Box sx={workspaceStyles.organizationCard}>
          <Typography sx={workspaceStyles.organizationCardTitle}>{t('developerWorkspace.organization.folders')}</Typography>
          <Stack spacing={0.75}>
            {folders.map((folder) => (
              <Box key={folder.id} sx={workspaceStyles.folderRow}>
                <Typography sx={{ fontSize: 13 }}>▰ {folder.name}</Typography>
              </Box>
            ))}
          </Stack>
        </Box>
        <Box sx={workspaceStyles.organizationCard}>
          <Typography sx={workspaceStyles.organizationCardTitle}>{t('developerWorkspace.organization.tags')}</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {tags.map((tag) => <Chip key={tag} label={tag} size="small" />)}
          </Box>
        </Box>
        <Box sx={workspaceStyles.organizationCard}>
          <Typography sx={workspaceStyles.organizationCardTitle}>{t('developerWorkspace.organization.overview')}</Typography>
          <Stack spacing={1}>
            <Typography color="text.secondary" sx={{ fontSize: 13 }}>{favoriteCount} {t('developerWorkspace.organization.favorites')}</Typography>
            <Typography color="text.secondary" sx={{ fontSize: 13 }}>{archivedCount} {t('developerWorkspace.organization.archived')}</Typography>
            <Typography color="text.secondary" sx={{ fontSize: 13 }}>{trashCount} {t('developerWorkspace.organization.trash')}</Typography>
            <Typography color="text.secondary" sx={{ fontSize: 13 }}>{documents.length} {t('developerWorkspace.organization.total')}</Typography>
          </Stack>
        </Box>
      </Box>
    </Box>
  )
}

function ResourcesPanel({ resources, onAdd, onDelete }: {
  resources: WorkspaceResource[]
  onAdd: () => void
  onDelete: (id: string) => void
}) {
  const { t } = useTranslation()
  const [resourceSearch, setResourceSearch] = useState('')
  const filtered = resources.filter((resource) =>
    `${resource.title} ${resource.url} ${resource.category} ${resource.description}`.toLowerCase().includes(resourceSearch.toLowerCase()))

  return (
    <Box sx={workspaceStyles.fullPane}>
      <Box sx={workspaceStyles.listHeader}>
        <Box>
          <Typography sx={workspaceStyles.eyebrow}>{t('developerWorkspace.resources.eyebrow')}</Typography>
          <Typography sx={workspaceStyles.listTitle}>{t('developerWorkspace.resources.title')}</Typography>
        </Box>
        <Button onClick={onAdd} size="small" sx={neonButtonStyles} variant="contained">{t('developerWorkspace.resources.add')}</Button>
      </Box>
      <TextField fullWidth label={t('developerWorkspace.resources.search')} size="small" sx={workspaceStyles.searchField} value={resourceSearch} onChange={(event) => setResourceSearch(event.target.value)} />
      <Stack spacing={1}>
        {filtered.map((resource) => (
          <Box key={resource.id} sx={workspaceStyles.resourceCard}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={workspaceStyles.resourceTitle}>{resource.title}</Typography>
                <Typography sx={workspaceStyles.resourceUrl}>{resource.url}</Typography>
              </Box>
              <IconButton aria-label={t('developerWorkspace.resources.delete')} onClick={() => onDelete(resource.id)} size="small">⌫</IconButton>
            </Box>
            <Typography sx={workspaceStyles.resourceDescription}>{resource.description}</Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  )
}

function ResourceDialog({ open, onClose, onCreate }: {
  open: boolean
  onClose: () => void
  onCreate: (resource: WorkspaceResource) => void
}) {
  const { t } = useTranslation()
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Documentation')

  const submit = () => {
    if (!title.trim() || !url.trim()) return
    onCreate({
      id: crypto.randomUUID(),
      title: title.trim(),
      url: url.trim(),
      description: description.trim(),
      category,
      tags: [],
      favorite: false,
      createdAt: new Date().toISOString(),
    })
    setTitle('')
    setUrl('')
    setDescription('')
    setCategory('Documentation')
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t('developerWorkspace.resources.addResource')}</DialogTitle>
      <DialogContent sx={{ pt: '8px !important' }}>
        <Stack spacing={2}>
          <TextField autoFocus label={t('developerWorkspace.resources.resourceTitle')} value={title} onChange={(event) => setTitle(event.target.value)} />
          <TextField label={t('developerWorkspace.resources.url')} value={url} onChange={(event) => setUrl(event.target.value)} />
          <TextField label={t('developerWorkspace.resources.description')} multiline minRows={3} value={description} onChange={(event) => setDescription(event.target.value)} />
          <TextField select label={t('developerWorkspace.resources.category')} value={category} onChange={(event) => setCategory(event.target.value)}>
            {[
              ['Documentation', t('developerWorkspace.resources.categories.documentation')],
              ['Article', t('developerWorkspace.resources.categories.article')],
              ['Tool', t('developerWorkspace.resources.categories.tool')],
              ['Course', t('developerWorkspace.resources.categories.course')],
              ['Inspiration', t('developerWorkspace.resources.categories.inspiration')],
            ].map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions sx={workspaceStyles.dialogActions}>
        <Button onClick={onClose} sx={workspaceStyles.secondaryButton}>{t('developerWorkspace.cancel')}</Button>
        <Button onClick={submit} sx={neonButtonStyles} variant="contained">{t('developerWorkspace.resources.save')}</Button>
      </DialogActions>
    </Dialog>
  )
}
