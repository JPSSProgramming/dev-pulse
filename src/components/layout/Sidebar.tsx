import { useEffect, useRef, useState, type ReactElement } from 'react'
import {
  Box,
  Divider,
  Stack,
  SvgIcon,
  Typography,
} from '@mui/material'
import SettingsDialog from '../settings/SettingsDialog'
import RollLink from './RollLink'
import { useTranslation } from '../../translation/TranslationProvider'

type NavigationItem = {
  labelKey: string
  icon: ReactElement
}

function DashboardIcon() {
  return <SvgIcon fontSize="small"><path d="M4 13h6V4H4v9Zm0 7h6v-5H4v5Zm10 0h6v-9h-6v9Zm0-16v5h6V4h-6Z" /></SvgIcon>
}

function DailyGoalsIcon() {
  return <SvgIcon fontSize="small"><path d="M19 3h-1V1h-2v2H8V1H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm0 16H5V8h14v11Zm-9-2-3-3 1.4-1.4L10 14.2l4.6-4.6L16 11l-6 6Z" /></SvgIcon>
}

function FocusPulseIcon() {
  return <SvgIcon fontSize="small"><path d="M3 13h4l2-7 4 12 2-5h6v-2h-4.6l-2.4 6-4-12-2 6H3v2Z" /></SvgIcon>
}

function SnippetsVaultIcon() {
  return <SvgIcon fontSize="small"><path d="M6 2h9l3 3v17H6a2 2 0 0 1-2-2V4c0-1.1.9-2 2-2Zm8 2H6v16h10V6h-2V4Zm-5 5h4v2H9V9Zm0 4h6v2H9v-2Z" /></SvgIcon>
}

function OnlineCodeIcon() {
  return <SvgIcon fontSize="small"><path d="m8 7-5 5 5 5 1.4-1.4L5.8 12l3.6-3.6L8 7Zm8 0-1.4 1.4 3.6 3.6-3.6 3.6L16 17l5-5-5-5ZM13.5 5l-3 14h2l3-14h-2Z" /></SvgIcon>
}

function CodeNoteIcon() {
  return <SvgIcon fontSize="small"><path d="M5 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10l4-4V5a2 2 0 0 0-2-2H5Zm9 16H5V5h12v10h-3a2 2 0 0 0-2 2v2Zm-5-5-2-2 1.4-1.4L9 11.2l2.6-2.6L13 10l-4 4Z" /></SvgIcon>
}

function TimerIcon() {
  return <SvgIcon fontSize="small"><path d="M15 1H9v2h6V1Zm-1 12h-2V7h2v6Zm6.03-6.39-1.42 1.42A7.96 7.96 0 0 1 21 13a8 8 0 1 1-8-8c1.1 0 2.13.23 3.07.62l1.45-1.45A9.93 9.93 0 0 0 13 3a10 10 0 1 0 10 10c0-2.76-1.12-5.26-2.97-7.07Z" /></SvgIcon>
}

function SettingsIcon() {
  return <SvgIcon fontSize="small"><path d="m19.43 12.98.04-.98-.04-.98 2.11-1.65-2-3.46-2.49 1a7.3 7.3 0 0 0-1.7-.98L15 3h-4l-.35 2.93c-.6.24-1.18.57-1.7.98l-2.49-1-2 3.46 2.11 1.65a7.3 7.3 0 0 0 0 1.96l-2.11 1.65 2 3.46 2.49-1c.52.41 1.1.74 1.7.98L11 21h4l.35-2.93c.6-.24 1.18-.57 1.7-.98l2.49 1 2-3.46-2.11-1.65ZM13 16.5A3.5 3.5 0 1 1 13 9a3.5 3.5 0 0 1 0 7.5Z" /></SvgIcon>
}

function AiIcon() {
  return <SvgIcon fontSize="small"><path d="M12 2a3 3 0 0 1 3 3v1.1a5 5 0 0 1 2.9 2.9H19a3 3 0 1 1 0 6h-1.1a5 5 0 0 1-2.9 2.9V19a3 3 0 1 1-6 0v-1.1A5 5 0 0 1 6.1 15H5a3 3 0 1 1 0-6h1.1A5 5 0 0 1 9 6.1V5a3 3 0 0 1 3-3Zm0 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm-1 2h2v2h-2v-2Z" /></SvgIcon>
}

const mainItems: NavigationItem[] = [
  { labelKey: 'dashboard', icon: <DashboardIcon /> },
  { labelKey: 'dailyGoals', icon: <DailyGoalsIcon /> },
  { labelKey: 'focusPulse', icon: <FocusPulseIcon /> },
  { labelKey: 'snippetsVault', icon: <SnippetsVaultIcon /> },
  { labelKey: 'onlineCode', icon: <OnlineCodeIcon /> },
  { labelKey: 'codeNote', icon: <CodeNoteIcon /> },
]

const toolItems: NavigationItem[] = [
  { labelKey: 'timer', icon: <TimerIcon /> },
  { labelKey: 'ai', icon: <AiIcon /> },
  { labelKey: 'settings', icon: <SettingsIcon /> },
]

function NavigationGroup({
  label,
  items,
  activeItem,
  onSelect,
  t,
  collapsed,
}: {
  label: string
  items: NavigationItem[]
  activeItem: string
  onSelect: (item: string) => void
  t: (key: string) => string
  collapsed: boolean
}) {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)

  return (
    <Stack spacing={0.75}>
      <Typography className="sidebar-label" sx={{ color: 'rgba(255, 255, 255, 0.45)', display: collapsed ? 'none' : 'block', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', px: 2, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
        {label}
      </Typography>
      {items.map((item) => {
        const itemLabel = t(`navigation.${item.labelKey}`)
        const isActive = item.labelKey === activeItem
        const index = items.findIndex((entry) => entry.labelKey === item.labelKey)

        return (
          <Box
            key={item.labelKey}
            onPointerEnter={() => setHoveredItem(item.labelKey)}
            onPointerLeave={() => setHoveredItem(null)}
            sx={{ alignItems: 'center', display: 'flex', gap: 0.75 }}
          >
            <Box
              component="button"
              type="button"
              aria-label={itemLabel}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelect(item.labelKey)}
              sx={{
                alignItems: 'center',
                appearance: 'none',
                backgroundColor: isActive ? '#7c5cff' : 'transparent',
                border: 0,
                borderRadius: '12px',
                color: '#fff',
                cursor: 'pointer',
                display: 'flex',
                flexShrink: 0,
                height: 32,
                justifyContent: 'center',
                width: 32,
                '&:focus-visible': { outline: '2px solid #9b7bff', outlineOffset: 2 },
              }}
            >
              {item.icon}
            </Box>
            <RollLink
              active={isActive}
              dimmed={hoveredItem !== null && hoveredItem !== item.labelKey}
              hidden={collapsed}
              label={itemLabel}
              number={String(index + 1).padStart(2, '0')}
              onClick={() => onSelect(item.labelKey)}
            />
          </Box>
        )
      })}
    </Stack>
  )
}

export default function Sidebar({
  onNavigate,
}: {
  onNavigate: (item: string) => void
}) {
  const { t } = useTranslation()
  const [activeItem, setActiveItem] = useState('dashboard')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('devpulse-sidebar-collapsed') === 'true')
  const asideRef = useRef<HTMLElement>(null)

  useEffect(() => {
    localStorage.setItem('devpulse-sidebar-collapsed', String(collapsed))
    const aside = asideRef.current
    if (!aside) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const currentWidth = Number.parseFloat(aside.style.width) || 264
    const width = { x: currentWidth, v: 0, target: collapsed ? 80 : 264 }
    const arrow = { x: collapsed ? 1 : 0, v: 0, target: collapsed ? 1 : 0 }
    let frame = 0

    if (collapsed) aside.classList.add('sidebar-collapsed')
    else aside.classList.remove('sidebar-collapsed')

    const widthSpring = { stiffness: 260, damping: 24 }
    const arrowSpring = { stiffness: 300, damping: 22 }

    const animate = () => {
      const dt = 1 / 60
      const step = (spring: { x: number; v: number; target: number }, stiffness: number, damping: number) => {
        if (reducedMotion) {
          spring.x = spring.target
          spring.v = 0
          return
        }
        const acceleration = -stiffness * (spring.x - spring.target) - damping * spring.v
        spring.v += acceleration * dt
        spring.x += spring.v * dt
      }
      step(width, widthSpring.stiffness, widthSpring.damping)
      step(arrow, arrowSpring.stiffness, arrowSpring.damping)

      aside.style.width = `${width.x.toFixed(2)}px`
      aside.querySelectorAll<HTMLElement>('.roll-link').forEach((link) => {
        link.style.display = collapsed ? 'none' : 'flex'
        link.style.pointerEvents = collapsed ? 'none' : 'auto'
      })
      const arrowButton = aside.querySelector<HTMLElement>('.sidebar-collapse-button')
      if (arrowButton) arrowButton.style.transform = `rotate(${(180 * arrow.x).toFixed(2)}deg)`

      const settling =
        Math.abs(width.x - width.target) > 0.05 ||
        Math.abs(width.v) > 0.05 ||
        Math.abs(arrow.x - arrow.target) > 0.001 ||
        Math.abs(arrow.v) > 0.001
      frame = settling ? window.requestAnimationFrame(animate) : 0
    }

    frame = window.requestAnimationFrame(animate)
    return () => {
      window.cancelAnimationFrame(frame)
    }
  }, [collapsed])

  const handleSelect = (item: string) => {
    setActiveItem(item)

    if (item === 'settings') {
      setSettingsOpen(true)
    } else {
      onNavigate(item)
    }
  }

  return (
    <>
      <Box ref={asideRef} component="aside" sx={{ background: 'linear-gradient(180deg, #17132c 0%, #110f20 100%)', color: '#fff', display: 'flex', flexDirection: 'column', flexShrink: 0, minHeight: '100vh', overflow: 'hidden', p: 2, width: collapsed ? 80 : 264 }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', height: 44, position: 'relative', px: 1, py: 1.5 }}>
          <Box
            component={collapsed ? 'button' : 'div'}
            type={collapsed ? 'button' : undefined}
            aria-label={collapsed ? t('navigation.expandSidebar') : undefined}
            onClick={collapsed ? () => setCollapsed(false) : undefined}
            sx={{
              alignItems: 'center',
              appearance: collapsed ? 'none' : undefined,
              background: 'linear-gradient(135deg, #9b7bff, #6544e8)',
              border: 0,
              borderRadius: 2,
              cursor: collapsed ? 'pointer' : 'default',
              display: 'flex',
              height: 38,
              justifyContent: 'center',
              p: 0,
              width: 38,
              '&:focus-visible': collapsed ? { outline: '2px solid #fff', outlineOffset: 2 } : {},
            }}
          >
            <SvgIcon sx={{ color: '#fff' }}><path d="M4 13h4l2-7 4 12 2-5h4v-2h-5l-1 3-4-12-3 9H4v2Z" /></SvgIcon>
          </Box>
          {!collapsed && <Typography className="sidebar-label" sx={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{t('brand')}</Typography>}
          {!collapsed && <Box
            component="button"
            type="button"
            className="sidebar-collapse-button"
            aria-expanded={!collapsed}
            aria-label={collapsed ? t('navigation.expandSidebar') : t('navigation.collapseSidebar')}
            onClick={() => setCollapsed((value) => !value)}
            sx={{
              alignItems: 'center',
              appearance: 'none',
              backgroundColor: 'rgba(255,255,255,0.09)',
              border: 0,
              borderRadius: '12px',
              color: '#fff',
              cursor: 'pointer',
              display: 'flex',
              height: 36,
              justifyContent: 'center',
              position: 'absolute',
              right: collapsed ? 6 : 0,
              top: 4,
              width: 36,
              willChange: 'transform',
            }}
          >
            <SvgIcon sx={{ height: 18, width: 18 }}>
              <path d="M14.5 6.5 9 12l5.5 5.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9" />
            </SvgIcon>
          </Box>}
        </Stack>
        <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.1)', my: 2 }} />
        <Stack spacing={3}>
          <NavigationGroup collapsed={collapsed} activeItem={activeItem} items={mainItems} label={t('navigation.main')} onSelect={handleSelect} t={t} />
          <NavigationGroup collapsed={collapsed} activeItem={activeItem} items={toolItems} label={t('navigation.tools')} onSelect={handleSelect} t={t} />
        </Stack>
      </Box>
      <SettingsDialog
        onClose={() => setSettingsOpen(false)}
        open={settingsOpen}
      />
    </>
  )
}
