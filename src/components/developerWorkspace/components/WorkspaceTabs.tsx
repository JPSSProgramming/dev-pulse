import { Box, Button, Typography } from '@mui/material'
import { workspaceStyles } from '../styles/workspaceStyles.ts'
import { useTranslation } from '../../../translation/TranslationProvider.tsx'

export type WorkspaceSection =
  | 'specifications'
  | 'notes'
  | 'knowledge'
  | 'resources'
  | 'organization'

type Props = {
  active: WorkspaceSection
  onChange: (section: WorkspaceSection) => void
}

export default function WorkspaceTabs({ active, onChange }: Props) {
  const { t } = useTranslation()
  const sections: Array<{ id: WorkspaceSection; label: string }> = [
    { id: 'specifications', label: t('developerWorkspace.tabs.specifications') },
    { id: 'notes', label: t('developerWorkspace.tabs.notes') },
    { id: 'knowledge', label: t('developerWorkspace.tabs.knowledge') },
    { id: 'resources', label: t('developerWorkspace.tabs.resources') },
    { id: 'organization', label: t('developerWorkspace.tabs.organization') },
  ]
  const activeIndex = sections.findIndex((section) => section.id === active)

  return (
    <Box sx={workspaceStyles.tabsWrap}>
      <Box sx={workspaceStyles.tabsList} role="tablist" aria-label={t('developerWorkspace.tabsAria')}>
        {sections.map((section) => (
          <Button
            key={section.id}
            id={`workspace-tab-${section.id}`}
            role="tab"
            aria-controls={`workspace-panel-${section.id}`}
            aria-selected={active === section.id}
            onClick={() => onChange(section.id)}
            sx={workspaceStyles.tab(active === section.id)}
          >
            <Typography component="span" sx={workspaceStyles.tabLabel}>
              {section.label}
            </Typography>
          </Button>
        ))}
        <Box
          aria-hidden
          sx={workspaceStyles.tabUnderline(activeIndex, sections.length)}
        />
      </Box>
    </Box>
  )
}
