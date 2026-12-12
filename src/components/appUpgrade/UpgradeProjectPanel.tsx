import { useEffect, useRef } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import type { UpgradeFile } from './types'
import { useTranslation } from '../../translation/TranslationProvider'
import { appUpgradeStyles as styles } from '../../styles/pages/appUpgradeStyles'
import { dynamicStyles } from '../../styles/components/dynamicStyles'
import WorkbenchCodeEditor from '../workbench/WorkbenchCodeEditor'

type Props = {
  projectName: string
  githubUrl: string
  files: UpgradeFile[]
  activeFilePath: string
  onProjectNameChange: (value: string) => void
  onGithubUrlChange: (value: string) => void
  onImportFiles: (files: File[]) => void
  onCloseProject: () => void
  onSelectFile: (path: string) => void
  onFileChange: (path: string, content: string) => void
  onRemoveFile: (path: string) => void
}

export default function UpgradeProjectPanel({
  projectName,
  githubUrl,
  files,
  activeFilePath,
  onProjectNameChange,
  onGithubUrlChange,
  onImportFiles,
  onCloseProject,
  onSelectFile,
  onFileChange,
  onRemoveFile,
}: Props) {
  const { t, language } = useTranslation()
  const locale = language === 'uk' ? 'uk-UA' : 'en-US'
  const filesInput = useRef<HTMLInputElement>(null)
  const folderInput = useRef<HTMLInputElement>(null)
  const activeFile = files.find((file) => file.path === activeFilePath) ?? files[0] ?? null

  useEffect(() => {
    folderInput.current?.setAttribute('webkitdirectory', '')
    folderInput.current?.setAttribute('directory', '')
  }, [])

  const handleFiles = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return
    onImportFiles(Array.from(selectedFiles))
  }

  return (
    <Card className="upgrade-source-workspace" variant="outlined" sx={styles.projectCard}>
      <CardContent sx={styles.projectCardContent}>
        <Box sx={styles.projectHeader}>
          <Box>
            <Typography sx={styles.sectionTitle}>{t('appUpgrade.projectSource')}</Typography>
            <Typography sx={styles.mutedText}>{t('appUpgrade.sourceDescription')}</Typography>
          </Box>
          <Box sx={{ alignItems: 'center', display: 'flex', gap: 0.75 }}>
            <Chip color={files.length ? 'success' : 'default'} label={t(files.length ? 'appUpgrade.filesLoaded' : 'appUpgrade.noFiles')} size="small" variant="outlined" />
            {files.length > 0 && (
              <Button color="inherit" onClick={onCloseProject} size="small" variant="outlined">
                {t('appUpgrade.closeProject')}
              </Button>
            )}
          </Box>
        </Box>

        <Box sx={styles.sourceInputs}>
          <TextField
            fullWidth
            label={t('appUpgrade.projectName')}
            onChange={(event) => onProjectNameChange(event.target.value)}
            size="small"
            value={projectName}
          />
          <TextField
            fullWidth
            helperText={t('appUpgrade.githubLocalOnly')}
            label={t('appUpgrade.githubRepository')}
            onChange={(event) => onGithubUrlChange(event.target.value)}
            placeholder="https://github.com/owner/repository"
            size="small"
            value={githubUrl}
          />
          <Box sx={styles.importButtons}>
            <Button onClick={() => filesInput.current?.click()} size="small" variant="contained">{t('appUpgrade.selectFiles')}</Button>
            <Button onClick={() => folderInput.current?.click()} size="small" variant="outlined">{t('appUpgrade.selectFolder')}</Button>
            <Box component="input"
              accept=".js,.jsx,.ts,.tsx,.mjs,.cjs,.json,.py,.java,.kt,.go,.rs,.cs,.cpp,.c,.h,.hpp,.php,.rb,.swift,.sql,.html,.css,.scss,.vue,.xml,.yml,.yaml,.md,.txt,.properties,.gradle,.sh"
              multiple
              onChange={(event) => { handleFiles(event.target.files); event.target.value = '' }}
              ref={filesInput}
              sx={dynamicStyles.hiddenControl}
              type="file"
            />
            <Box component="input"
              accept=".js,.jsx,.ts,.tsx,.mjs,.cjs,.json,.py,.java,.kt,.go,.rs,.cs,.cpp,.c,.h,.hpp,.php,.rb,.swift,.sql,.html,.css,.scss,.vue,.xml,.yml,.yaml,.md,.txt,.properties,.gradle,.sh"
              multiple
              onChange={(event) => { handleFiles(event.target.files); event.target.value = '' }}
              ref={folderInput}
              sx={dynamicStyles.hiddenControl}
              type="file"
            />
          </Box>
        </Box>

        <Alert severity="info" sx={styles.localNotice}>
          {t('appUpgrade.localNotice')}
        </Alert>

        {files.length > 0 && (
          <Box className="upgrade-project-layout" sx={styles.fileWorkspace}>
            <Stack spacing={0.5} sx={styles.fileList}>
              <Typography sx={styles.fieldLabel}>{t('appUpgrade.projectFiles')} · {files.length}</Typography>
              {files.map((file) => (
                <Box key={file.path} sx={styles.fileRow(file.path === activeFile?.path)}>
                  <Button onClick={() => onSelectFile(file.path)} sx={styles.fileButton}>
                    <span>{file.path}</span>
                  </Button>
                  {file.reviewStatus === 'pending' && <Chip color="warning" label={t('appUpgrade.pendingReview')} size="small" />}
                  {file.reviewStatus === 'accepted' && <Chip color="success" label={t('appUpgrade.accepted')} size="small" />}
                  <IconButton aria-label={`${t('appUpgrade.removeFile')}: ${file.path}`} onClick={() => onRemoveFile(file.path)} size="small">×</IconButton>
                </Box>
              ))}
            </Stack>
            {activeFile && (
              <Box sx={styles.editorColumn}>
                <Box sx={styles.projectHeader}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={styles.fieldLabel}>{activeFile.path}</Typography>
                    <Typography sx={styles.mutedText}>{activeFile.language === 'Text' ? t('appUpgrade.unknownLanguage') : activeFile.language} · {activeFile.content.length.toLocaleString(locale)} {t('appUpgrade.characters')}</Typography>
                  </Box>
                  <TextField
                    label={t('appUpgrade.selectActiveFile')}
                    onChange={(event) => onSelectFile(event.target.value)}
                    select
                    size="small"
                    sx={{ minWidth: 120 }}
                    value={activeFile.path}
                  >
                    {files.map((file) => <MenuItem key={file.path} value={file.path}>{file.language === 'Text' ? t('appUpgrade.unknownLanguage') : file.language} · {file.path.split('/').at(-1)}</MenuItem>)}
                  </TextField>
                </Box>
                <WorkbenchCodeEditor
                  label={t('appUpgrade.editLocalCopy')}
                  path={activeFile.path}
                  onChange={(content) => onFileChange(activeFile.path, content)}
                  value={activeFile.content}
                  height={320}
                />
              </Box>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  )
}
