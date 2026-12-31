import { Box, Chip, IconButton, Stack, Typography } from '@mui/material'
import type { WorkspaceDocument } from '../types.ts'
import { workspaceStyles } from '../styles/workspaceStyles.ts'
import { useTranslation } from '../../../translation/TranslationProvider.tsx'

type Props = {
  documents: WorkspaceDocument[]
  selectedId: string | null
  onSelect: (id: string) => void
  onToggleFavorite: (id: string) => void
  onDuplicate: (id: string) => void
  onArchive: (id: string) => void
  onDelete: (id: string) => void
  title: string
  mobileHidden: boolean
}

export default function WorkspaceDocumentList({ documents, selectedId, onSelect, onToggleFavorite, onDuplicate, onArchive, onDelete, title, mobileHidden }: Props) {
  const { t, language } = useTranslation()
  return (
    <Box sx={[workspaceStyles.listPane, mobileHidden && { display: 'none' }]}>
      <Box sx={workspaceStyles.listHeader}>
        <Box>
          <Typography sx={workspaceStyles.eyebrow}>{t('developerWorkspace.list.eyebrow')}</Typography>
          <Typography sx={workspaceStyles.listTitle}>{title}</Typography>
        </Box>
        <Typography color="text.secondary" sx={workspaceStyles.resultCount}>{documents.length}</Typography>
      </Box>
      {documents.length === 0 ? (
        <Box sx={workspaceStyles.emptyList}>
          <Typography sx={workspaceStyles.emptyTitle}>{t('developerWorkspace.list.emptyTitle')}</Typography>
          <Typography color="text.secondary" sx={workspaceStyles.emptyDescription}>{t('developerWorkspace.list.emptyDescription')}</Typography>
        </Box>
      ) : (
        <Stack spacing={0.75} sx={workspaceStyles.documentList}>
          {documents.map((document) => (
            <Box
              key={document.id}
              component="button"
              type="button"
              aria-pressed={document.id === selectedId}
              onClick={() => onSelect(document.id)}
              sx={workspaceStyles.documentCard(document.id === selectedId)}
            >
              <Box sx={workspaceStyles.documentCardTop}>
                <Box sx={workspaceStyles.documentText}>
                  <Typography sx={workspaceStyles.documentTitle}>{document.title}</Typography>
                  <Typography sx={workspaceStyles.documentType}>{{
                    'Technical Specification': t('developerWorkspace.documentTypes.technicalSpecification'),
                    Documentation: t('developerWorkspace.documentTypes.documentation'),
                    Notes: t('developerWorkspace.documentTypes.notes'),
                    Idea: t('developerWorkspace.documentTypes.idea'),
                    'Learning Notes': t('developerWorkspace.documentTypes.learningNotes'),
                  }[document.type]}</Typography>
                </Box>
                <IconButton
                  aria-label={document.favorite ? t('developerWorkspace.list.unfavorite') : t('developerWorkspace.list.favorite')}
                  onClick={(event) => { event.stopPropagation(); onToggleFavorite(document.id) }}
                  size="small"
                  sx={workspaceStyles.favoriteButton(document.favorite)}
                >
                  ★
                </IconButton>
              </Box>
              {document.tags.length > 0 && (
                <Stack direction="row" spacing={0.5} sx={workspaceStyles.tags}>
                  {document.tags.slice(0, 3).map((tag) => <Chip key={tag} label={tag} size="small" sx={workspaceStyles.tag} />)}
                </Stack>
              )}
              <Box sx={workspaceStyles.documentMeta}>
                <Chip label={{
                  Draft: t('developerWorkspace.statuses.draft'),
                  'In Progress': t('developerWorkspace.statuses.inProgress'),
                  Completed: t('developerWorkspace.statuses.completed'),
                }[document.status]} size="small" sx={workspaceStyles.status(document.status)} />
                <Typography sx={workspaceStyles.updatedText}>
                  {new Date(document.updatedAt).toLocaleDateString(language === 'uk' ? 'uk-UA' : 'en-US')}
                </Typography>
              </Box>
              <Stack direction="row" spacing={0.25} sx={workspaceStyles.cardActions}>
                <IconButton aria-label={t('developerWorkspace.list.duplicate')} onClick={(event) => { event.stopPropagation(); onDuplicate(document.id) }} size="small">⧉</IconButton>
                <IconButton aria-label={t('developerWorkspace.list.archive')} onClick={(event) => { event.stopPropagation(); onArchive(document.id) }} size="small">▣</IconButton>
                <IconButton aria-label={t('developerWorkspace.list.trash')} onClick={(event) => { event.stopPropagation(); onDelete(document.id) }} size="small">⌫</IconButton>
              </Stack>
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  )
}
