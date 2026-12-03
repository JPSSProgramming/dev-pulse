import { Box, Button, ButtonBase, IconButton, Stack, Typography } from '@mui/material'
import { codeLanguageLabels, type CodeSession } from './types'
import { workspaceModeStyles as styles } from '../../styles/pages/workspaceModeStyles'
import { useTranslation } from '../../translation/TranslationProvider'

type Props = {
  sessions: CodeSession[]
  activeId: string
  onSelect: (id: string) => void
  onCreate: () => void
  onRename: (session: CodeSession) => void
  onDuplicate: (session: CodeSession) => void
  onDelete: (session: CodeSession) => void
}

export default function CodeSessionList({ sessions, activeId, onSelect, onCreate, onRename, onDuplicate, onDelete }: Props) {
  const { t, language } = useTranslation()
  return (
    <Stack spacing={0.75}>
      <Box sx={styles.panelHeader}>
        <Typography sx={styles.panelTitle}>{t('workspace.sessions')}</Typography>
        <Button onClick={onCreate} size="small">+ {t('workspace.newSession')}</Button>
      </Box>
      <Box sx={styles.sessions}>
        {sessions.length === 0 ? <Typography sx={styles.empty}>{t('workspace.noSessions')}</Typography> : (
          sessions.map((session) => (
            <Box key={session.id} sx={styles.sessionRow(session.id === activeId)}>
              <ButtonBase aria-pressed={session.id === activeId} onClick={() => onSelect(session.id)} sx={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                <Box sx={{ minWidth: 0, textAlign: 'left', width: '100%' }}>
                  <Typography sx={styles.sessionName}>{session.id === 'starter-code' && session.name === 'First experiment' ? t('workspace.starterSession') : session.name}</Typography>
                  <Typography sx={styles.sessionDate}>{codeLanguageLabels[session.language]} · {new Date(session.updatedAt).toLocaleDateString(language === 'uk' ? 'uk-UA' : 'en-US')}</Typography>
                </Box>
              </ButtonBase>
              <IconButton aria-label={t('workspace.renameSession')} onClick={() => onRename(session)} size="small">✎</IconButton>
              <IconButton aria-label={t('workspace.duplicateSession')} onClick={() => onDuplicate(session)} size="small">⧉</IconButton>
              <IconButton aria-label={t('workspace.deleteSession')} onClick={() => onDelete(session)} size="small">×</IconButton>
            </Box>
          ))
        )}
      </Box>
    </Stack>
  )
}
