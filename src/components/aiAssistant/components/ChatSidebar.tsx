import { useMemo, useState } from 'react'
import type { MouseEvent } from 'react'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import type { AiChat } from '../model/types.ts'
import { useTranslation } from '../../../translation/TranslationProvider.tsx'
import { chatSidebarStyles } from '../../../styles/components/chatSidebarStyles.ts'
import { neonButtonStyles } from '../../../styles/components/commonStyles.ts'

type Props = {
  chats: AiChat[]
  activeChatId: string | null
  onSelect: (id: string) => void
  onNewChat: () => void
  onRename: (id: string, title: string) => void
  onTogglePin: (id: string) => void
  onDelete: (id: string) => void
  onClose?: () => void
}

type ChatGroup = {
  key: string
  label: string
  chats: AiChat[]
}

function getGroupKey(date: Date, now: Date) {
  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const chatDay = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  const dayDifference = Math.floor((dayStart - chatDay) / 86400000)
  if (dayDifference <= 0) return 'today'
  if (dayDifference === 1) return 'yesterday'
  if (dayDifference < 7) return 'previous7Days'
  return 'older'
}

export default function ChatSidebar({
  chats,
  activeChatId,
  onSelect,
  onNewChat,
  onRename,
  onTogglePin,
  onDelete,
  onClose,
}: Props) {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [menuChat, setMenuChat] = useState<AiChat | null>(null)
  const [renameChat, setRenameChat] = useState<AiChat | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [deleteChat, setDeleteChat] = useState<AiChat | null>(null)

  const filteredChats = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return chats
      .filter((chat) => !query || chat.title.toLocaleLowerCase().includes(query) ||
        chat.messages.some((message) => message.content.toLocaleLowerCase().includes(query)))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) ||
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }, [chats, search])

  const pinnedChats = filteredChats.filter((chat) => chat.pinned)
  const groups = useMemo<ChatGroup[]>(() => {
    const now = new Date()
    const grouped = new Map<string, AiChat[]>()
    for (const chat of filteredChats.filter((item) => !item.pinned)) {
      const key = getGroupKey(new Date(chat.updatedAt), now)
      grouped.set(key, [...(grouped.get(key) ?? []), chat])
    }
    return [...grouped.entries()].map(([key, groupChats]) => ({
      key,
      label: t(`aiTools.history.groups.${key}`),
      chats: groupChats,
    }))
  }, [filteredChats, t])

  const openActions = (event: MouseEvent<HTMLElement>, chat: AiChat) => {
    event.stopPropagation()
    setMenuAnchor(event.currentTarget)
    setMenuChat(chat)
  }

  const closeActions = () => {
    setMenuAnchor(null)
    setMenuChat(null)
  }

  const startRename = () => {
    if (!menuChat) return
    setRenameChat(menuChat)
    setRenameValue(menuChat.title)
    closeActions()
  }

  const confirmRename = () => {
    if (renameChat && renameValue.trim()) onRename(renameChat.id, renameValue.trim())
    setRenameChat(null)
  }

  const confirmDelete = () => {
    if (deleteChat) onDelete(deleteChat.id)
    setDeleteChat(null)
  }

  const renderChat = (chat: AiChat) => (
    <Box
      key={chat.id}
      aria-current={chat.id === activeChatId ? 'page' : undefined}
      onClick={() => { onSelect(chat.id); onClose?.() }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(chat.id)
          onClose?.()
        }
      }}
      role="button"
      sx={chatSidebarStyles.chatItem(chat.id === activeChatId)}
      tabIndex={0}
    >
      <Box sx={chatSidebarStyles.chatIcon} aria-hidden>◌</Box>
      <Box sx={chatSidebarStyles.chatTitleWrap}>
        <Typography sx={chatSidebarStyles.chatTitle}>{chat.title}</Typography>
        <Typography sx={chatSidebarStyles.chatPreview}>
          {chat.messages.at(-1)?.content ?? t('aiTools.history.emptyChat')}
        </Typography>
      </Box>
      {chat.pinned && <Typography sx={chatSidebarStyles.pinMark} aria-label={t('aiTools.history.pinned')}>◆</Typography>}
      <IconButton
        aria-label={t('aiTools.history.chatActions')}
        onClick={(event) => openActions(event, chat)}
        size="small"
        sx={chatSidebarStyles.actionsButton}
      >
        ⋯
      </IconButton>
    </Box>
  )

  return (
    <Box component="aside" sx={chatSidebarStyles.root}>
      <Box sx={chatSidebarStyles.brand}>
        <Box sx={chatSidebarStyles.brandIcon} aria-hidden>✦</Box>
        <Box>
          <Typography sx={chatSidebarStyles.brandName}>DevPulse</Typography>
          <Typography sx={chatSidebarStyles.brandCaption}>{t('aiTools.eyebrow')}</Typography>
        </Box>
      </Box>
      <Button
        fullWidth
        onClick={() => { onNewChat(); onClose?.() }}
        sx={chatSidebarStyles.newChat}
        variant="contained"
      >
        <Box component="span" sx={chatSidebarStyles.plus}>＋</Box>
        {t('aiTools.newChat')}
      </Button>
      <TextField
        fullWidth
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t('aiTools.history.search')}
        size="small"
        value={search}
        sx={chatSidebarStyles.search}
        slotProps={{
          input: {
          startAdornment: <InputAdornment position="start"><Typography sx={chatSidebarStyles.searchIcon}>⌕</Typography></InputAdornment>,
          },
        }}
      />
      <Stack spacing={2} sx={chatSidebarStyles.history}>
        {pinnedChats.length > 0 && (
          <Box>
            <Typography sx={chatSidebarStyles.groupLabel}>{t('aiTools.history.groups.pinned')}</Typography>
            <Stack spacing={0.4}>{pinnedChats.map(renderChat)}</Stack>
          </Box>
        )}
        {groups.map((group) => (
          <Box key={group.key}>
            <Typography sx={chatSidebarStyles.groupLabel}>{group.label}</Typography>
            <Stack spacing={0.4}>{group.chats.map(renderChat)}</Stack>
          </Box>
        ))}
        {filteredChats.length === 0 && (
          <Typography sx={chatSidebarStyles.empty}>
            {search ? t('aiTools.history.noResults') : t('aiTools.history.empty')}
          </Typography>
        )}
      </Stack>
      <Box sx={chatSidebarStyles.footer}>
        <Typography sx={chatSidebarStyles.demoDot}>●</Typography>
        <Typography sx={chatSidebarStyles.footerText}>{t('aiTools.history.localHistory')}</Typography>
      </Box>

      <Menu anchorEl={menuAnchor} onClose={closeActions} open={Boolean(menuAnchor)}>
        <MenuItem onClick={startRename}>{t('aiTools.history.rename')}</MenuItem>
        <MenuItem onClick={() => {
          if (menuChat) onTogglePin(menuChat.id)
          closeActions()
        }}>
          {menuChat?.pinned ? t('aiTools.history.unpin') : t('aiTools.history.pin')}
        </MenuItem>
        <MenuItem onClick={() => {
          setDeleteChat(menuChat)
          closeActions()
        }}>
          {t('aiTools.history.delete')}
        </MenuItem>
      </Menu>

      <Dialog fullWidth maxWidth="xs" onClose={() => setRenameChat(null)} open={Boolean(renameChat)}>
        <DialogTitle>{t('aiTools.history.renameTitle')}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label={t('aiTools.history.chatName')}
            onChange={(event) => setRenameValue(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter') confirmRename() }}
            sx={{ mt: 1 }}
            value={renameValue}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setRenameChat(null)}>{t('aiTools.history.cancel')}</Button>
          <Button disabled={!renameValue.trim()} onClick={confirmRename} sx={neonButtonStyles} variant="contained">
            {t('aiTools.history.save')}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog fullWidth maxWidth="xs" onClose={() => setDeleteChat(null)} open={Boolean(deleteChat)}>
        <DialogTitle>{t('aiTools.history.deleteTitle')}</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">{t('aiTools.history.deleteDescription')}</Typography>
          {deleteChat && <Typography sx={chatSidebarStyles.deleteChatTitle}>{deleteChat.title}</Typography>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteChat(null)}>{t('aiTools.history.cancel')}</Button>
          <Button color="error" onClick={confirmDelete} variant="contained">{t('aiTools.history.delete')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
