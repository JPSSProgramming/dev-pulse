import { Box, LinearProgress, Typography } from '@mui/material'
import { useTranslation } from '../../translation/TranslationProvider'
import { dashboardStyles as styles } from '../../styles/pages/dashboardStyles'
import type { ProductivityDay } from './types'

function formatDay(date: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(`${date}T12:00:00`))
}

export default function ProductivityPanel({
  days,
  productivity,
  focusMinutes,
  goalCount,
}: {
  days: ProductivityDay[]
  productivity: number
  focusMinutes: number
  goalCount: number
}) {
  const { t, language } = useTranslation()
  const locale = language === 'uk' ? 'uk-UA' : 'en-US'
  const points = days.map((day, index) => ({
    x: days.length < 2 ? 280 : 36 + index * (488 / (days.length - 1)),
    y: 145 - Math.max(0, Math.min(100, day.productivity)) * 1.15,
    day,
  }))
  const linePath = points.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ')
  const areaPath = points.length
    ? `${linePath} L ${points.at(-1)?.x} 150 L ${points[0].x} 150 Z`
    : ''

  return (
    <Box sx={styles.productivityPanel}>
      <Box sx={styles.panelHeading}>
        <Box>
          <Typography sx={styles.panelTitle}>{t('dashboard.productivity')}</Typography>
          <Typography sx={styles.panelSubtitle}>{t('dashboard.productivityHint')}</Typography>
        </Box>
        <Box sx={styles.productivityScore}>
          <Typography sx={styles.scoreValue}>{productivity}%</Typography>
          <Typography sx={styles.scoreLabel}>{t('dashboard.today')}</Typography>
        </Box>
      </Box>

      <Box sx={styles.chartWrap}>
        <svg aria-label={t('dashboard.weeklyProductivity')} role="img" viewBox="0 0 560 190" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="productivity-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[100, 67, 33, 0].map((percent, line) => {
            const y = 30 + line * 38
            return (
              <g key={line}>
                <line x1="28" x2="540" y1={y} y2={y} stroke="currentColor" strokeOpacity="0.1" />
                <text x="0" y={y + 3} fill="currentColor" fillOpacity="0.55" fontSize="9">{percent}%</text>
              </g>
            )
          })}
          {areaPath && <path d={areaPath} fill="url(#productivity-area)" />}
          {linePath && <path d={linePath} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" vectorEffect="non-scaling-stroke" />}
          {points.map(({ x, y, day }, index) => (
            <g key={day.date}>
              <circle cx={x} cy={y} r={index === points.length - 1 ? 5 : 3.5} fill="currentColor" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
              <text x={x} y="171" textAnchor="middle" fill="currentColor" fontSize="10">{formatDay(day.date, locale)}</text>
            </g>
          ))}
        </svg>
      </Box>

      <Box sx={styles.focusSummary}>
        <Box>
          <Typography sx={styles.focusSummaryTitle}>{t('dashboard.focusTime')}</Typography>
          <Typography sx={styles.focusSummaryValue}>{t('dashboard.minutesValue').replace('{{count}}', String(focusMinutes))}</Typography>
        </Box>
        <Box sx={styles.goalSummary}>
          <Box sx={styles.goalSummaryHeading}>
            <Typography sx={styles.focusSummaryTitle}>{t('dashboard.goalsProgress')}</Typography>
            <Typography sx={styles.focusSummaryValue}>{goalCount ? Math.round(days.at(-1)?.completion ?? 0) : 0}%</Typography>
          </Box>
          <LinearProgress value={goalCount ? days.at(-1)?.completion ?? 0 : 0} variant="determinate" sx={styles.goalProgress} />
        </Box>
      </Box>
    </Box>
  )
}
