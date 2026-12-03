import { Box, Chip, Stack, Typography } from '@mui/material'
import type { UpgradeAnalysis } from './types'
import { useTranslation } from '../../translation/TranslationProvider'
import { appUpgradeStyles as styles } from '../../styles/pages/appUpgradeStyles'
import { getArchitectureFindingText } from './presentation'

export default function UpgradeReportPanel({ analysis }: { analysis: UpgradeAnalysis }) {
  const { t } = useTranslation()
  const summaries = [
    { label: t('appUpgrade.files'), value: analysis.fileCount },
    { label: t('appUpgrade.languages'), value: analysis.languages.length },
    { label: t('appUpgrade.dependencies'), value: analysis.dependencyCount },
    { label: t('appUpgrade.duplicateLines'), value: analysis.duplicateLines.length },
    { label: t('appUpgrade.todoMarkers'), value: analysis.todoCount },
    { label: t('appUpgrade.imports'), value: analysis.importCount },
  ]

  return (
    <Stack spacing={1.5}>
      <Box sx={styles.reportStats}>
        {summaries.map((item) => (
          <Box key={item.label} sx={styles.reportStat}>
            <Typography sx={styles.reportStatValue}>{item.value}</Typography>
            <Typography sx={styles.reportStatLabel}>{item.label}</Typography>
          </Box>
        ))}
      </Box>

      <Box sx={styles.reportSection}>
        <Typography sx={styles.sectionTitle}>{t('appUpgrade.detectedStack')}</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1 }}>
          {analysis.languages.map((item) => <Chip key={item.name} label={`${item.name} · ${item.count}`} size="small" />)}
          {analysis.frameworks.map((item) => <Chip color="primary" key={item} label={item} size="small" variant="outlined" />)}
          {!analysis.languages.length && !analysis.frameworks.length && <Typography sx={styles.mutedText}>{t('appUpgrade.noStackDetected')}</Typography>}
        </Box>
      </Box>

      <Box sx={styles.reportSection}>
        <Typography sx={styles.sectionTitle}>{t('appUpgrade.dependencyInventory')}</Typography>
        {analysis.dependencies.length ? (
          <Box sx={styles.dependencyList}>
            {analysis.dependencies.slice(0, 60).map((dependency, index) => (
              <Box key={`${dependency.source}-${dependency.name}-${index}`} sx={styles.dependencyRow}>
                <Typography sx={styles.dependencyName}>{dependency.name}</Typography>
                <Typography sx={styles.dependencyVersion}>{dependency.invalidManifest ? t('appUpgrade.invalidJson') : dependency.version}</Typography>
                <Typography sx={styles.mutedText}>{dependency.source}</Typography>
              </Box>
            ))}
          </Box>
        ) : <Typography sx={styles.mutedText}>{t('appUpgrade.noDependencyManifest')}</Typography>}
        <Typography sx={styles.noteText}>{t('appUpgrade.registryNotice')}</Typography>
      </Box>

      <Box sx={styles.reportSection}>
        <Typography sx={styles.sectionTitle}>{t('appUpgrade.duplicationResults')}</Typography>
        {analysis.duplicateLines.length ? analysis.duplicateLines.slice(0, 10).map((item, index) => (
          <Box key={`${item.line}-${index}`} sx={styles.findingRow}>
            <Typography component="code" sx={styles.codeLine}>{item.line}</Typography>
            <Typography sx={styles.mutedText}>{item.locations.join(' · ')}</Typography>
          </Box>
        )) : <Typography sx={styles.mutedText}>{t('appUpgrade.noDuplicates')}</Typography>}
      </Box>

      <Box sx={styles.reportSection}>
        <Typography sx={styles.sectionTitle}>{t('appUpgrade.fileStructure')}</Typography>
        {analysis.largeFiles.length ? analysis.largeFiles.map((item) => (
          <Box key={item.path} sx={styles.findingRow}>
            <Typography sx={styles.dependencyName}>{item.path}</Typography>
            <Typography sx={styles.mutedText}>{item.lines} {t('appUpgrade.lines')}</Typography>
          </Box>
        )) : <Typography sx={styles.mutedText}>{t('appUpgrade.noLargeFiles')}</Typography>}
        {analysis.circularDependencies.map((cycle, index) => (
          <Box key={index} sx={styles.findingRow}>
            <Chip color="warning" label={t('appUpgrade.possibleCycle')} size="small" />
            <Typography sx={styles.mutedText}>{cycle.join(' → ')}</Typography>
          </Box>
        ))}
        {analysis.architectureFindings.map((item, index) => {
          const finding = getArchitectureFindingText(item, t)
          return (
            <Box key={`${item.rule ?? item.title}-${index}`} sx={styles.findingRow}>
              <Typography sx={styles.dependencyName}>{finding.title}</Typography>
              <Typography sx={styles.mutedText}>{finding.detail}</Typography>
            </Box>
          )
        })}
      </Box>
    </Stack>
  )
}
