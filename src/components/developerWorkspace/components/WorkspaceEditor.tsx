import { Box, Button, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material'
import type { DocumentStatus, WorkspaceDocument, WorkspaceDocumentType } from '../types.ts'
import { workspaceStyles } from '../styles/workspaceStyles.ts'
import { neonButtonStyles } from '../../../styles/components/commonStyles.ts'
import { useTranslation } from '../../../translation/TranslationProvider.tsx'

type Props = {
  document: WorkspaceDocument | null
  tags: string[]
  onChange: (changes: Partial<WorkspaceDocument>) => void
  onRestore: () => void
  onDeleteForever: () => void
}

const types: WorkspaceDocumentType[] = ['Technical Specification', 'Documentation', 'Notes', 'Idea', 'Learning Notes']
const statuses: DocumentStatus[] = ['Draft', 'In Progress', 'Completed']

export default function WorkspaceEditor({ document, tags, onChange, onRestore, onDeleteForever }: Props) {
  const { t } = useTranslation()
  if (!document) {
    return (
      <Box sx={workspaceStyles.editorEmpty}>
        <Typography sx={workspaceStyles.editorEmptyTitle}>{t('developerWorkspace.editor.select')}</Typography>
        <Typography color="text.secondary">{t('developerWorkspace.editor.selectDescription')}</Typography>
      </Box>
    )
  }

  return (
    <Box sx={workspaceStyles.editor}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1} sx={workspaceStyles.editorToolbar}>
        <TextField
          label={t('developerWorkspace.editor.title')}
          size="small"
          sx={workspaceStyles.editorTitleField}
          value={document.title}
          onChange={(event) => onChange({ title: event.target.value })}
        />
        <TextField
          label={t('developerWorkspace.editor.type')}
          select
          size="small"
          value={document.type}
          onChange={(event) => onChange({ type: event.target.value as WorkspaceDocumentType })}
        >
          {types.map((type) => <MenuItem key={type} value={type}>{{
            'Technical Specification': t('developerWorkspace.documentTypes.technicalSpecification'),
            Documentation: t('developerWorkspace.documentTypes.documentation'),
            Notes: t('developerWorkspace.documentTypes.notes'),
            Idea: t('developerWorkspace.documentTypes.idea'),
            'Learning Notes': t('developerWorkspace.documentTypes.learningNotes'),
          }[type]}</MenuItem>)}
        </TextField>
        <TextField
          label={t('developerWorkspace.editor.status')}
          select
          size="small"
          value={document.status}
          onChange={(event) => onChange({ status: event.target.value as DocumentStatus })}
        >
          {statuses.map((status) => <MenuItem key={status} value={status}>{{
            Draft: t('developerWorkspace.statuses.draft'),
            'In Progress': t('developerWorkspace.statuses.inProgress'),
            Completed: t('developerWorkspace.statuses.completed'),
          }[status]}</MenuItem>)}
        </TextField>
      </Stack>

      {document.deleted || document.archived ? (
        <Stack direction="row" spacing={1} sx={workspaceStyles.editorNotice}>
          {document.deleted ? (
            <>
              <Button color="error" onClick={onDeleteForever} sx={workspaceStyles.secondaryButton} variant="outlined">{t('developerWorkspace.editor.deleteForever')}</Button>
              <Button onClick={onRestore} sx={neonButtonStyles} variant="contained">{t('developerWorkspace.editor.restore')}</Button>
            </>
          ) : (
            <Button onClick={onRestore} sx={neonButtonStyles} variant="contained">{t('developerWorkspace.editor.restoreArchive')}</Button>
          )}
        </Stack>
      ) : null}

      <TextField
        fullWidth
        label={t('developerWorkspace.editor.content')}
        multiline
        minRows={18}
        value={document.content}
        onChange={(event) => onChange({ content: event.target.value })}
        sx={workspaceStyles.editorContent}
      />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={workspaceStyles.editorFooter}>
        <TextField
          label={t('developerWorkspace.editor.project')}
          size="small"
          value={document.project ?? ''}
          onChange={(event) => onChange({ project: event.target.value })}
        />
        <TextField
          label={t('developerWorkspace.editor.tags')}
          size="small"
          sx={workspaceStyles.tagField}
          value={document.tags.join(', ')}
          onChange={(event) => onChange({
            tags: event.target.value.split(',').map((tag) => tag.trim()).filter(Boolean),
          })}
          placeholder={tags.join(', ')}
        />
      </Stack>
      <Stack direction="row" spacing={0.5}>
        {document.tags.map((tag) => <Chip key={tag} label={tag} size="small" />)}
      </Stack>
    </Box>
  )
}
