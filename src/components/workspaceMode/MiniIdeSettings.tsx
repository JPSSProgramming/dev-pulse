import { Dialog, DialogContent, DialogTitle, FormControlLabel, MenuItem, Stack, Switch, TextField } from '@mui/material'
import type { IdeSettings } from './miniIdeTypes'
import { useTranslation } from '../../translation/TranslationProvider'

type Props = {
  open: boolean
  settings: IdeSettings
  onChange: (changes: Partial<IdeSettings>) => void
  onClose: () => void
}

export default function MiniIdeSettings({ open, settings, onChange, onClose }: Props) {
  const { t } = useTranslation()
  return (
    <Dialog fullWidth maxWidth="sm" onClose={onClose} open={open}>
      <DialogTitle>{t('workspace.ide.settings')}</DialogTitle>
      <DialogContent>
        <Stack spacing={1.5} sx={{ pt: 1 }}>
          <TextField label={t('workspace.ide.settingsFontSize')} slotProps={{ htmlInput: { min: 10, max: 24 } }} onChange={(event) => onChange({ fontSize: Number(event.target.value) })} type="number" value={settings.fontSize} />
          <TextField label={t('workspace.ide.fontFamily')} onChange={(event) => onChange({ fontFamily: event.target.value })} value={settings.fontFamily} />
          <TextField label={t('workspace.ide.tabSize')} slotProps={{ htmlInput: { min: 1, max: 8 } }} onChange={(event) => onChange({ tabSize: Number(event.target.value) })} type="number" value={settings.tabSize} />
          <TextField label={t('workspace.ide.terminalFontSize')} slotProps={{ htmlInput: { min: 10, max: 20 } }} onChange={(event) => onChange({ terminalFontSize: Number(event.target.value) })} type="number" value={settings.terminalFontSize} />
          <TextField label={t('workspace.ide.panelHeight')} slotProps={{ htmlInput: { min: 120, max: 480 } }} onChange={(event) => onChange({ panelHeight: Number(event.target.value) })} type="number" value={settings.panelHeight} />
          <TextField label={t('workspace.ide.panelPosition')} onChange={(event) => onChange({ panelPosition: event.target.value as IdeSettings['panelPosition'] })} select value={settings.panelPosition}>
            <MenuItem value="bottom">{t('workspace.ide.bottom')}</MenuItem><MenuItem value="right">{t('workspace.ide.right')}</MenuItem>
          </TextField>
          <div className="mini-ide-settings-grid">
            <FormControlLabel control={<Switch checked={settings.wordWrap} onChange={(event) => onChange({ wordWrap: event.target.checked })} />} label={t('workspace.ide.wordWrap')} />
            <FormControlLabel control={<Switch checked={settings.minimap} onChange={(event) => onChange({ minimap: event.target.checked })} />} label={t('workspace.ide.minimap')} />
            <FormControlLabel control={<Switch checked={settings.lineNumbers} onChange={(event) => onChange({ lineNumbers: event.target.checked })} />} label={t('workspace.ide.lineNumbers')} />
            <FormControlLabel control={<Switch checked={settings.autoSave} onChange={(event) => onChange({ autoSave: event.target.checked })} />} label={t('workspace.ide.autoSave')} />
            <FormControlLabel control={<Switch checked={settings.autoCloseBrackets} onChange={(event) => onChange({ autoCloseBrackets: event.target.checked })} />} label={t('workspace.ide.autoCloseBrackets')} />
            <FormControlLabel control={<Switch checked={settings.autoIndent} onChange={(event) => onChange({ autoIndent: event.target.checked })} />} label={t('workspace.ide.autoIndentation')} />
            <FormControlLabel control={<Switch checked={settings.sidebarVisible} onChange={(event) => onChange({ sidebarVisible: event.target.checked })} />} label={t('workspace.ide.showExplorer')} />
          </div>
          <div className="mini-ide-muted">{t('workspace.ide.settingsSaved')}</div>
        </Stack>
      </DialogContent>
    </Dialog>
  )
}
