import { Box, Slider, Stack, SvgIcon, Typography } from '@mui/material'
import { useState } from 'react'

type ThemeModeSliderProps = {
  mode: 'light' | 'dark'
  label: string
  lightLabel: string
  darkLabel: string
  compact?: boolean
  onChange: (mode: 'light' | 'dark') => void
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
  mode,
  label,
  lightLabel,
  darkLabel,
  compact = false,
  onChange,
}: ThemeModeSliderProps) {
  const [sliderState, setSliderState] = useState(() => ({
    position: mode === 'dark' ? 100 : 0,
    mode,
  }))
  const position = sliderState.mode === mode
    ? sliderState.position
    : mode === 'dark' ? 100 : 0

  return (
    <Box sx={{ minWidth: 0, width: '100%' }}>
      <Slider
        aria-label={label}
        getAriaValueText={(value) => value >= 50 ? darkLabel : lightLabel}
        max={100}
        min={0}
        onChange={(_, value) => {
          if (typeof value !== 'number') return
          const nextMode = value >= 50 ? 'dark' : 'light'
          setSliderState({ position: value, mode: nextMode })
          if (nextMode !== mode) onChange(nextMode)
        }}
        step={1}
        sx={{
          color: 'primary.main',
          height: 8,
          px: 0.5,
          '& .MuiSlider-rail': {
            border: '1px solid',
            borderColor: 'divider',
            background: 'linear-gradient(90deg, #faf7f3 0%, #faf7f3 49%, #201a16 51%, #201a16 100%)',
            opacity: 1,
          },
          '& .MuiSlider-track': { display: 'none' },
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
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: mode === 'light' ? 'primary.main' : 'text.secondary' }}>
          <SunIcon />
          {!compact && <Typography aria-hidden="true" sx={{ fontSize: 12, fontWeight: mode === 'light' ? 700 : 500 }}>{lightLabel}</Typography>}
        </Stack>
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: mode === 'dark' ? 'primary.main' : 'text.secondary' }}>
          {!compact && <Typography aria-hidden="true" sx={{ fontSize: 12, fontWeight: mode === 'dark' ? 700 : 500 }}>{darkLabel}</Typography>}
          <MoonIcon />
        </Stack>
      </Stack>
    </Box>
  )
}
