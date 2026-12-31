import { useEffect, useRef, useState, type ReactElement } from 'react'
import {
  Box,
  Divider,
  Drawer,
  Stack,
  SvgIcon,
  Typography,
  useMediaQuery,
} from '@mui/material'
import SettingsDialog from '../settings/SettingsDialog'
import UserProfile from '../userProfile/UserProfile'
import RollLink from './RollLink'
import { useTranslation } from '../../translation/TranslationProvider'
import { sidebarStyles } from '../../styles/components/layoutStyles'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'
import { APP_VERSION } from '../../app/appVersion'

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

function KnowledgeBaseIcon() {
  return <SvgIcon fontSize="small"><path d="M6 2h9l3 3v17H6a2 2 0 0 1-2-2V4c0-1.1.9-2 2-2Zm8 2H6v16h10V6h-2V4Zm-5 5h4v2H9V9Zm0 4h6v2H9v-2Z" /></SvgIcon>
}

function OnlineCodeIcon() {
  return <SvgIcon fontSize="small"><path d="m8 7-5 5 5 5 1.4-1.4L5.8 12l3.6-3.6L8 7Zm8 0-1.4 1.4 3.6 3.6-3.6 3.6L16 17l5-5-5-5ZM13.5 5l-3 14h2l3-14h-2Z" /></SvgIcon>
}

function CodeReviewIcon() {
  return <SvgIcon fontSize="small"><path d="M5 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10l4-4V5a2 2 0 0 0-2-2H5Zm9 16H5V5h12v10h-3a2 2 0 0 0-2 2v2Zm-5-5-2-2 1.4-1.4L9 11.2l2.6-2.6L13 10l-4 4Z" /></SvgIcon>
}

function FocusModeIcon() {
  return <SvgIcon fontSize="small"><path d="M15 1H9v2h6V1Zm-1 12h-2V7h2v6Zm6.03-6.39-1.42 1.42A7.96 7.96 0 0 1 21 13a8 8 0 1 1-8-8c1.1 0 2.13.23 3.07.62l1.45-1.45A9.93 9.93 0 0 0 13 3a10 10 0 1 0 10 10c0-2.76-1.12-5.26-2.97-7.07Z" /></SvgIcon>
}

function ApiTesterIcon() {
  return <SvgIcon fontSize="small"><path d="M4 5h16v14H4V5Zm2 2v10h12V7H6Zm2 2h2v2H8V9Zm0 4h6v2H8v-2Zm8-4h2v2h-2V9Zm0 4h2v2h-2v-2Z" /></SvgIcon>
}

function FormatterIcon() {
  return <SvgIcon fontSize="small"><path d="M4 4h16v3H4V4Zm0 6h10v3H4v-3Zm0 6h16v3H4v-3Zm12-6h4v3h-4v-3Z" /></SvgIcon>
}

function SnippetsIcon() {
  return <SvgIcon fontSize="small"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 4v2h4V7H7Zm0 4v2h10v-2H7Zm0 4v2h7v-2H7Z" /></SvgIcon>
}

function AppUpgradeIcon() {
  return <SvgIcon fontSize="small"><path d="M12 16.5 5.5 10l1.4-1.4 4.1 4.1V3h2v9.7l4.1-4.1 1.4 1.4-6.5 6.5ZM5 19v-2h14v2H5Z" /></SvgIcon>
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
  { labelKey: 'developerKnowledgeBase', icon: <KnowledgeBaseIcon /> },
  { labelKey: 'onlineCode', icon: <OnlineCodeIcon /> },
  { labelKey: 'aiCodeReview', icon: <CodeReviewIcon /> },
]

const toolItems: NavigationItem[] = [
  { labelKey: 'focusMode', icon: <FocusModeIcon /> },
  { labelKey: 'apiTester', icon: <ApiTesterIcon /> },
  { labelKey: 'codeDataFormatter', icon: <FormatterIcon /> },
  { labelKey: 'snippets', icon: <SnippetsIcon /> },
  { labelKey: 'ai', icon: <AiIcon /> },
  { labelKey: 'appUpgrade', icon: <AppUpgradeIcon /> },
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
      <Typography className="sidebar-label" sx={[sidebarStyles.groupLabel, { display: collapsed ? 'none' : 'block' }]}>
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
            sx={sidebarStyles.navigationItem}
          >
            <Box
              component="button"
              type="button"
              aria-label={itemLabel}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelect(item.labelKey)}
              sx={[sidebarStyles.navigationIconButton, {
                backgroundColor: isActive ? 'primary.main' : 'transparent',
                color: isActive ? 'primary.contrastText' : 'text.secondary',
                '&:hover': { backgroundColor: isActive ? 'primary.dark' : 'action.hover' },
                '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
              }]}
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
  activePage,
  onNavigate,
  onOpenSearch,
  mobileOpen,
  onClose,
}: {
  activePage: string
  onNavigate: (item: string) => void
  onOpenSearch: () => void
  mobileOpen: boolean
  onClose: () => void
}) {
  const { t } = useTranslation()
  const isTablet = useMediaQuery('(min-width:768px)')
  const isLargeScreen = useMediaQuery('(min-width:1200px)')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => readStorageItem('devpulse-sidebar-collapsed') === 'true')
  const asideRef = useRef<HTMLElement>(null)
  const isCollapsed = isTablet && isLargeScreen && collapsed

  useEffect(() => {
    writeStorageItem('devpulse-sidebar-collapsed', String(collapsed))
  }, [collapsed])

  useEffect(() => {
    const aside = asideRef.current
    if (!aside) return

    if (!isLargeScreen) {
      aside.style.width = '300px'
      aside.classList.remove('sidebar-collapsed')
      aside.querySelectorAll<HTMLElement>('.roll-link').forEach((link) => {
        link.style.display = 'flex'
        link.style.pointerEvents = 'auto'
      })
      return
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const currentWidth = Number.parseFloat(aside.style.width) || 300
    const width = { x: currentWidth, v: 0, target: collapsed ? 80 : 300 }
    const arrow = { x: collapsed ? 1 : 0, v: 0, target: collapsed ? 1 : 0 }
    let frame = 0

    if (isCollapsed) aside.classList.add('sidebar-collapsed')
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
        link.style.display = isCollapsed ? 'none' : 'flex'
        link.style.pointerEvents = isCollapsed ? 'none' : 'auto'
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
  }, [collapsed, isCollapsed, isLargeScreen])

  const handleSelect = (item: string) => {
    onClose()

    if (item === 'settings') {
      setSettingsOpen(true)
    } else {
      onNavigate(item)
    }
  }

  const content = (
    <>
      <Stack direction="row" spacing={1.5} sx={sidebarStyles.header}>
        <Box
          component={isCollapsed && isLargeScreen ? 'button' : 'div'}
          type={isCollapsed && isLargeScreen ? 'button' : undefined}
          aria-label={isCollapsed && isLargeScreen ? t('navigation.expandSidebar') : undefined}
          onClick={isCollapsed && isLargeScreen ? () => setCollapsed(false) : undefined}
          sx={[sidebarStyles.logo, {
            appearance: isCollapsed ? 'none' : undefined,
            cursor: isCollapsed && isLargeScreen ? 'pointer' : 'default',
            '&:focus-visible': isCollapsed ? { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 } : {},
          }]}
        >
          <SvgIcon sx={sidebarStyles.logoIcon}><path d="M4 13h4l2-7 4 12 2-5h4v-2h-5l-1 3-4-12-3 9H4v2Z" /></SvgIcon>
        </Box>
        {!isCollapsed && (
          <Box className="sidebar-label">
            <Typography sx={sidebarStyles.brand}>{t('brand')}</Typography>
            <Typography sx={sidebarStyles.brandVersion}>{t('brandVersion', { version: APP_VERSION })}</Typography>
          </Box>
        )}
        {isLargeScreen && !collapsed && <Box
          component="button"
          type="button"
          className="sidebar-collapse-button"
          aria-expanded={!collapsed}
          aria-label={t('navigation.collapseSidebar')}
          onClick={() => setCollapsed((value) => !value)}
          sx={[sidebarStyles.collapseButton, { right: 0 }]}
        >
          <SvgIcon sx={sidebarStyles.collapseIcon}>
            <path d="M14.5 6.5 9 12l5.5 5.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9" />
          </SvgIcon>
        </Box>}
      </Stack>
      <Divider sx={sidebarStyles.divider} />
      <Box
        aria-label={t('commandPalette.open')}
        component="button"
        onClick={onOpenSearch}
        sx={{
          alignItems: 'center',
          backgroundColor: 'action.hover',
          border: 0,
          borderRadius: 2,
          color: 'text.secondary',
          cursor: 'pointer',
          display: 'flex',
          gap: 1.25,
          justifyContent: isCollapsed ? 'center' : 'flex-start',
          mb: 2,
          minHeight: 40,
          px: isCollapsed ? 1 : 1.5,
          width: '100%',
          '&:hover': { backgroundColor: 'action.selected', color: 'text.primary' },
          '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
        }}
        type="button"
      >
        <SvgIcon fontSize="small">
          <circle cx="10.8" cy="10.8" r="6.3" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="m15.5 15.5 4 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
        </SvgIcon>
        {!isCollapsed && (
          <>
            <Typography sx={{ flex: 1, fontSize: 12, textAlign: 'left' }}>{t('commandPalette.open')}</Typography>
            <Typography sx={{ fontSize: 10, opacity: 0.65 }}>⌘K</Typography>
          </>
        )}
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, minWidth: 0, overflowX: 'hidden', overflowY: 'auto' }}>
        <Stack spacing={3}>
          <NavigationGroup collapsed={isCollapsed} activeItem={activePage} items={mainItems} label={t('navigation.main')} onSelect={handleSelect} t={t} />
          <NavigationGroup collapsed={isCollapsed} activeItem={activePage} items={toolItems} label={t('navigation.tools')} onSelect={handleSelect} t={t} />
        </Stack>
      </Box>
      <UserProfile collapsed={isCollapsed} />
    </>
  )

  return (
    <>
      {isTablet ? (
        <Box ref={asideRef} component="aside" sx={[sidebarStyles.aside, { width: isCollapsed ? 80 : 300 }]}>
          {content}
        </Box>
      ) : (
        <Drawer
          anchor="left"
          onClose={onClose}
          open={mobileOpen}
          sx={sidebarStyles.mobileDrawer}
        >
          <Box component="aside" sx={[sidebarStyles.aside, sidebarStyles.drawerAside]}>
            {content}
          </Box>
        </Drawer>
      )}
      <SettingsDialog
        onClose={() => setSettingsOpen(false)}
        open={settingsOpen}
      />
    </>
  )
}
