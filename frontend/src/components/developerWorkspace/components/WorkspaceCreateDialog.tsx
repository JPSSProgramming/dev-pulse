import { useState, type FormEvent } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material'
import type { WorkspaceDocumentType } from '../types.ts'
import { workspaceStyles } from '../styles/workspaceStyles.ts'
import { neonButtonStyles } from '../../../styles/components/commonStyles.ts'
import { useTranslation } from '../../../translation/TranslationProvider.tsx'

type Props = {
  open: boolean
  onClose: () => void
  onCreate: (title: string, type: WorkspaceDocumentType) => void
}

const types: WorkspaceDocumentType[] = ['Technical Specification', 'Documentation', 'Notes', 'Idea', 'Learning Notes']

export default function WorkspaceCreateDialog({ open, onClose, onCreate }: Props) {
  const { t } = useTranslation()
  const [title, setTitle] = useState('')
  const [type, setType] = useState<WorkspaceDocumentType>('Notes')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim()) return
    onCreate(title.trim(), type)
    setTitle('')
    setType('Notes')
  }

  return (
    <Dialog fullWidth maxWidth="xs" open={open} onClose={onClose}>
      <DialogTitle>{t('developerWorkspace.create.title')}</DialogTitle>
      <DialogContent>
        <Stack component="form" id="workspace-create-document" onSubmit={submit} spacing={2} sx={{ pt: 1 }}>
          <TextField autoFocus label={t('developerWorkspace.create.documentTitle')} required value={title} onChange={(event) => setTitle(event.target.value)} />
          <TextField label={t('developerWorkspace.create.documentType')} select value={type} onChange={(event) => setType(event.target.value as WorkspaceDocumentType)}>
            {types.map((item) => <MenuItem key={item} value={item}>{{
              'Technical Specification': t('developerWorkspace.documentTypes.technicalSpecification'),
              Documentation: t('developerWorkspace.documentTypes.documentation'),
              Notes: t('developerWorkspace.documentTypes.notes'),
              Idea: t('developerWorkspace.documentTypes.idea'),
              'Learning Notes': t('developerWorkspace.documentTypes.learningNotes'),
            }[item]}</MenuItem>)}
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions sx={workspaceStyles.dialogActions}>
        <Button onClick={onClose} sx={workspaceStyles.secondaryButton}>{t('developerWorkspace.cancel')}</Button>
        <Button form="workspace-create-document" type="submit" sx={neonButtonStyles} variant="contained">{t('developerWorkspace.actions.create')}</Button>
      </DialogActions>
    </Dialog>
  )
}
