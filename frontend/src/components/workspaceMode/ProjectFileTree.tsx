import { Box, ButtonBase, IconButton, Menu, MenuItem, Stack, SvgIcon, Typography } from '@mui/material'
import { useState, type MouseEvent } from 'react'
import type { ProjectFile } from './projectTemplates'
import { useTranslation } from '../../translation/TranslationProvider'
import { workspaceModeStyles as styles } from '../../styles/pages/workspaceModeStyles'

type Props = {
  files: ProjectFile[]
  activeFilePath: string
  onSelect: (path: string) => void
  onRename: (path: string) => void
  onMove: (path: string) => void
  onDelete: (path: string) => void
}

export default function ProjectFileTree({ files, activeFilePath, onSelect, onRename, onMove, onDelete }: Props) {
  const { t } = useTranslation()
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [menuPath, setMenuPath] = useState('')

  const openActions = (event: MouseEvent<HTMLElement>, path: string) => {
    event.stopPropagation()
    setMenuAnchor(event.currentTarget)
    setMenuPath(path)
  }

  const closeActions = () => setMenuAnchor(null)

  const runAction = (action: (path: string) => void) => {
    action(menuPath)
    closeActions()
  }

  return (
    <>
      <Stack component="nav" aria-label={t('workspace.project')} spacing={0.25} sx={styles.projectTree}>
        {files.map((file) => {
          const active = file.path === activeFilePath
          const parts = file.path.split('/')
          return (
            <Box key={file.path} sx={styles.projectFileRow}>
              <ButtonBase
                aria-pressed={active}
                onClick={() => onSelect(file.path)}
                sx={styles.projectFile(active, parts.length - 1)}
              >
                <Box component="span" sx={styles.projectFileDot(active)} />
                <Typography component="span" sx={styles.projectFileName}>{parts.at(-1)}</Typography>
              </ButtonBase>
              <IconButton
                aria-label={`${t('workspace.fileActions')}: ${file.path}`}
                className="project-file-actions"
                onClick={(event) => openActions(event, file.path)}
                size="small"
                sx={styles.projectFileActions}
              >
                <SvgIcon fontSize="small">
                  <path d="M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
                </SvgIcon>
              </IconButton>
            </Box>
          )
        })}
        {!files.length && <Typography sx={styles.empty}>{t('workspace.noProjectFiles')}</Typography>}
      </Stack>
      <Menu anchorEl={menuAnchor} onClose={closeActions} open={Boolean(menuAnchor)}>
        <MenuItem onClick={() => runAction(onRename)}>{t('workspace.renameFile')}</MenuItem>
        <MenuItem onClick={() => runAction(onMove)}>{t('workspace.moveFile')}</MenuItem>
        <MenuItem onClick={() => runAction(onDelete)} sx={{ color: 'error.main' }}>{t('workspace.deleteFile')}</MenuItem>
      </Menu>
    </>
  )
}
