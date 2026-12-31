import { Box, Slider, Stack, SvgIcon, Typography } from '@mui/material'
import { useState } from 'react'
import { paletteNameAt, themePaletteStops } from '../../styles/theme/themes'

const themeGradient = `linear-gradient(90deg, ${themePaletteStops
  .map((stop) => `${stop.background} ${stop.position}%`)
  .join(', ')})`
const themeMarks = themePaletteStops.map((stop) => ({ value: stop.position }))

type ThemeModeSliderProps = {
  value: number
  label: string
  lightLabel: string
  darkLabel: string
  paletteNames: Record<string, string>
  onPreview: (position: number) => void
  onChange: (position: number) => void
}

function SunIcon() {
  return (
    <SvgIcon aria-hidden="true" fontSize="small">
      <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6v3m0 14v3M4.93 4.93l2.12 2.12m9.9 9.9 2.12 2.12M2 12h3m14 0h3M4.93 19.07l2.12-2.12m9.9-9.9 2.12-2.12" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </SvgIcon>
  )
}

function MoonIcon() {
  return (
    <SvgIcon aria-hidden="true" fontSize="small">
      <path d="M20.2 15.1A8.4 8.4 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </SvgIcon>
  )
}

export default function ThemeModeSlider({
  value,
  label,
  lightLabel,
  darkLabel,
  paletteNames,
  onPreview,
  onChange,
}: ThemeModeSliderProps) {
  const [position, setPosition] = useState(value)
  const selectedPalette = paletteNames[paletteNameAt(position)]

  return (
    <Box sx={{ minWidth: 0, width: '100%' }}>
      <Slider
        aria-label={label}
        getAriaValueText={(position) => paletteNames[paletteNameAt(position)]}
        marks={themeMarks}
        max={100}
        min={0}
        onChange={(_, nextPosition) => {
          if (typeof nextPosition !== 'number') return
          setPosition(nextPosition)
          onPreview(nextPosition)
        }}
        onChangeCommitted={(_, nextPosition) => {
          if (typeof nextPosition === 'number') onChange(nextPosition)
        }}
        step={1}
        sx={{
          color: 'primary.main',
          height: 10,
          px: 0.5,
          '& .MuiSlider-rail': {
            border: '1px solid',
            borderColor: 'divider',
            background: themeGradient,
            opacity: 1,
          },
          '& .MuiSlider-track': { display: 'none' },
          '& .MuiSlider-mark': {
            backgroundColor: 'rgba(255,255,255,0.9)',
            border: '1px solid rgba(30,35,45,0.45)',
            borderRadius: '50%',
            height: 7,
            opacity: 1,
            width: 7,
          },
          '& .MuiSlider-thumb': {
            width: 30,
            height: 30,
            backgroundColor: 'background.paper',
            border: '2px solid',
            borderColor: 'primary.main',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.28)',
            '&::before': { boxShadow: 'none' },
            '&:hover, &.Mui-focusVisible, &.Mui-active': {
              boxShadow: '0 0 0 6px rgba(251, 146, 60, 0.18)',
            },
          },
        }}
        value={position}
      />
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mt: -0.5 }}>
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: position > 70 ? 'text.secondary' : 'primary.main' }}>
          <MoonIcon />
          <Typography aria-hidden="true" sx={{ fontSize: 12, fontWeight: position <= 30 ? 700 : 500 }}>{darkLabel}</Typography>
        </Stack>
        <Typography aria-live="polite" sx={{ color: 'text.secondary', fontSize: 12, fontWeight: 700 }}>
          {selectedPalette}
        </Typography>
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: position > 70 ? 'primary.main' : 'text.secondary' }}>
          <Typography aria-hidden="true" sx={{ fontSize: 12, fontWeight: position >= 90 ? 700 : 500 }}>{lightLabel}</Typography>
          <SunIcon />
        </Stack>
      </Stack>
    </Box>
  )
}
