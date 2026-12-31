import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Button, Drawer, IconButton, Stack, Typography, useMediaQuery, useTheme } from '@mui/material'
import PromptBox from '../../components/promptBox/PromptBox'
import ChatSidebar from '../../components/aiAssistant/components/ChatSidebar'
import { useAiChatHistory } from '../../components/aiAssistant/model/useAiChatHistory'
import type { AiChat, AiChatMessage } from '../../components/aiAssistant/model/types'
import { useTranslation } from '../../translation/TranslationProvider'
import { aiToolsStyles } from '../../styles/pages/pageStyles'
import { createDemoReply } from './mockAssistant'

const suggestions = [
  { title: 'aiTools.suggestions.explainTitle', description: 'aiTools.suggestions.explainDescription', prompt: 'aiTools.suggestions.explainPrompt' },
  { title: 'aiTools.suggestions.debugTitle', description: 'aiTools.suggestions.debugDescription', prompt: 'aiTools.suggestions.debugPrompt' },
  { title: 'aiTools.suggestions.planTitle', description: 'aiTools.suggestions.planDescription', prompt: 'aiTools.suggestions.planPrompt' },
  { title: 'aiTools.suggestions.reviewTitle', description: 'aiTools.suggestions.reviewDescription', prompt: 'aiTools.suggestions.reviewPrompt' },
]
const EMPTY_MESSAGES: AiChatMessage[] = []

function createChat(title: string, messages: AiChatMessage[] = []): AiChat {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    title,
    messages,
    createdAt: now,
    updatedAt: now,
    pinned: false,
  }
}

function getChatTitle(prompt: string) {
  const title = prompt.replace(/\s+/g, ' ').trim()
  return title.length > 42 ? `${title.slice(0, 39)}…` : title
}

export default function AiToolsPage() {
  const { t, language } = useTranslation()
  const [history, setHistory] = useAiChatHistory()
  const [activeChatId, setActiveChatId] = useState<string | null>(() => history.chats[0]?.id ?? null)
  const [draft, setDraft] = useState('')
  const [busyChatIds, setBusyChatIds] = useState<Set<string>>(() => new Set())
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const timeoutRefs = useRef<Map<string, number>>(new Map())
  const conversationEndRef = useRef<HTMLDivElement>(null)
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const activeChat = useMemo(
    () => history.chats.find((chat) => chat.id === activeChatId) ?? null,
    [activeChatId, history.chats],
  )
  const messages = activeChat?.messages ?? EMPTY_MESSAGES
  const busy = activeChatId !== null && busyChatIds.has(activeChatId)

  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, busy])

  useEffect(() => () => {
    timeoutRefs.current.forEach((timeout) => window.clearTimeout(timeout))
    timeoutRefs.current.clear()
  }, [])

  const stopGeneration = (chatId = activeChatId) => {
    if (!chatId) return
    const timeout = timeoutRefs.current.get(chatId)
    if (timeout !== undefined) window.clearTimeout(timeout)
    timeoutRefs.current.delete(chatId)
    setBusyChatIds((current) => {
      const next = new Set(current)
      next.delete(chatId)
      return next
    })
  }

  const startNewChat = () => {
    const chat = createChat(t('aiTools.history.newChatTitle'))
    setHistory((current) => ({ chats: [chat, ...current.chats] }))
    setActiveChatId(chat.id)
    setDraft('')
  }

  const sendPrompt = () => {
    const prompt = draft.trim()
    if (!prompt || busy) return

    const now = new Date().toISOString()
    const userMessage: AiChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: prompt,
      createdAt: now,
    }
    let targetChatId = activeChatId

    if (!targetChatId || !history.chats.some((chat) => chat.id === targetChatId)) {
      const chat = createChat(getChatTitle(prompt), [userMessage])
      targetChatId = chat.id
      setHistory((current) => ({ chats: [chat, ...current.chats] }))
      setActiveChatId(chat.id)
    } else {
      const chatId = targetChatId
      setHistory((current) => ({
        chats: current.chats.map((chat) => chat.id === chatId
          ? {
            ...chat,
            messages: [...chat.messages, userMessage],
            updatedAt: now,
            title: chat.messages.length === 0 ? getChatTitle(prompt) : chat.title,
          }
          : chat),
      }))
    }

    setDraft('')
    const replyChatId = targetChatId
    if (!replyChatId) return
    setBusyChatIds((current) => new Set(current).add(replyChatId))
    const timeout = window.setTimeout(() => {
      const replyTime = new Date().toISOString()
      const assistantMessage: AiChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: createDemoReply(prompt, language),
        createdAt: replyTime,
      }
      setHistory((current) => ({
        chats: current.chats.map((chat) => chat.id === replyChatId
          ? { ...chat, messages: [...chat.messages, assistantMessage], updatedAt: replyTime }
          : chat),
      }))
      timeoutRefs.current.delete(replyChatId)
      setBusyChatIds((current) => {
        const next = new Set(current)
        next.delete(replyChatId)
        return next
      })
    }, 700)
    timeoutRefs.current.set(replyChatId, timeout)
  }

  const renameChat = (id: string, title: string) => {
    setHistory((current) => ({
      chats: current.chats.map((chat) => chat.id === id ? { ...chat, title, updatedAt: new Date().toISOString() } : chat),
    }))
  }

  const togglePin = (id: string) => {
    setHistory((current) => ({
      chats: current.chats.map((chat) => chat.id === id ? { ...chat, pinned: !chat.pinned } : chat),
    }))
  }

  const deleteChat = (id: string) => {
    const remainingChats = history.chats.filter((chat) => chat.id !== id)
    setHistory({ chats: remainingChats })
    stopGeneration(id)
    if (activeChatId === id) {
      setActiveChatId(remainingChats[0]?.id ?? null)
      setDraft('')
    }
  }

  const sidebar = (
    <ChatSidebar
      activeChatId={activeChatId}
      chats={history.chats}
      onClose={() => setMobileSidebarOpen(false)}
      onDelete={deleteChat}
      onNewChat={startNewChat}
      onRename={renameChat}
      onSelect={(id) => {
        setActiveChatId(id)
        setDraft('')
      }}
      onTogglePin={togglePin}
    />
  )

  return (
    <Box sx={aiToolsStyles.layout}>
      {isMobile ? (
        <Drawer
          ModalProps={{ keepMounted: true }}
          onClose={() => setMobileSidebarOpen(false)}
          open={mobileSidebarOpen}
          sx={aiToolsStyles.mobileDrawer}
        >
          {sidebar}
        </Drawer>
      ) : sidebar}

      <Stack spacing={0} sx={aiToolsStyles.root}>
        <Box sx={aiToolsStyles.topbar}>
          <Box sx={aiToolsStyles.topbarStart}>
            {isMobile && (
              <IconButton
                aria-label={t('aiTools.history.openSidebar')}
                onClick={() => setMobileSidebarOpen(true)}
                sx={aiToolsStyles.sidebarToggle}
              >
                ☰
              </IconButton>
            )}
            <Box>
              <Typography sx={aiToolsStyles.eyebrow}>{t('aiTools.eyebrow')}</Typography>
              <Typography sx={aiToolsStyles.title}>{activeChat?.title ?? t('aiTools.title')}</Typography>
              <Typography sx={{ bgcolor: 'action.hover', borderRadius: 2, color: 'text.secondary', display: 'inline-block', fontSize: 9, mt: 0.5, px: 0.9, py: 0.35 }}>
                {t('aiTools.localDemo')}
              </Typography>
            </Box>
          </Box>
          <Button
            onClick={startNewChat}
            sx={aiToolsStyles.newChat}
            variant="outlined"
          >
            + {t('aiTools.newChat')}
          </Button>
        </Box>

        <Box sx={aiToolsStyles.conversation} aria-live="polite">
          {messages.length === 0 ? (
            <Box sx={aiToolsStyles.welcome}>
              <Box sx={aiToolsStyles.welcomeOrb} aria-hidden>✦</Box>
              <Typography sx={aiToolsStyles.welcomeTitle}>{t('aiTools.welcomeTitle')}</Typography>
              <Typography sx={aiToolsStyles.welcomeDescription}>{t('aiTools.description')}</Typography>
              <Box sx={aiToolsStyles.suggestionGrid}>
                {suggestions.map((suggestion) => (
                  <Button
                    key={suggestion.title}
                    onClick={() => setDraft(t(suggestion.prompt))}
                    sx={aiToolsStyles.suggestion}
                  >
                    <Typography sx={aiToolsStyles.suggestionTitle}>{t(suggestion.title)}</Typography>
                    <Typography sx={aiToolsStyles.suggestionDescription}>{t(suggestion.description)}</Typography>
                  </Button>
                ))}
              </Box>
            </Box>
          ) : (
            <Stack spacing={2} sx={aiToolsStyles.messages}>
              {messages.map((message) => {
                const assistant = message.role === 'assistant'
                return (
                  <Box
                    key={message.id}
                    sx={[aiToolsStyles.message, assistant ? aiToolsStyles.assistantMessage : aiToolsStyles.userMessage]}
                  >
                    <Box sx={aiToolsStyles.messageAvatar(assistant)} aria-hidden>
                      {assistant ? '✦' : t('aiTools.you')}
                    </Box>
                    <Box sx={aiToolsStyles.messageBody(assistant)}>
                      <Typography sx={aiToolsStyles.messageLabel}>
                        {assistant ? t('aiTools.assistantName') : t('aiTools.you')}
                      </Typography>
                      {assistant && <Typography sx={aiToolsStyles.demoBadge}>{t('aiTools.demoBadge')}</Typography>}
                      <Typography sx={aiToolsStyles.messageText}>{message.content}</Typography>
                    </Box>
                  </Box>
                )
              })}
              {busy && (
                <Box sx={aiToolsStyles.typing}>
                  <Box sx={aiToolsStyles.statusDot} />
                  {t('aiTools.thinking')}
                </Box>
              )}
              <Box ref={conversationEndRef} />
            </Stack>
          )}
        </Box>

        <Box sx={aiToolsStyles.composer}>
          <PromptBox
            busy={busy}
            onChange={setDraft}
            onStop={stopGeneration}
            onSubmit={sendPrompt}
            inputLabel={t('aiTools.inputLabel')}
            placeholder={t('aiTools.placeholder')}
            hint={t('aiTools.inputHint')}
            sendLabel={t('aiTools.send')}
            stopLabel={t('aiTools.stop')}
            value={draft}
          />
          <Typography sx={aiToolsStyles.footerNote}>{t('aiTools.disclaimer')}</Typography>
        </Box>
      </Stack>
    </Box>
  )
}
