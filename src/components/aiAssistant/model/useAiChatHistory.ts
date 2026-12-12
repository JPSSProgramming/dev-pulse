import { useEffect, useState } from 'react'
import type { AiChatHistory } from './types.ts'
import { readStorageItem, writeStorageItem } from '../../../utils/browserStorage'

const STORAGE_KEY = 'devpulse-ai-chat-history'

function isChatMessage(message: unknown) {
  if (typeof message !== 'object' || message === null) return false
  const candidate = message as Record<string, unknown>
  return typeof candidate.id === 'string' &&
    (candidate.role === 'user' || candidate.role === 'assistant') &&
    typeof candidate.content === 'string' &&
    typeof candidate.createdAt === 'string'
}

function isChatHistory(value: unknown): value is AiChatHistory {
  if (typeof value !== 'object' || value === null || !('chats' in value)) return false
  const chats = (value as { chats: unknown }).chats
  return Array.isArray(chats) && chats.every((chat) =>
    typeof chat === 'object' && chat !== null &&
    'id' in chat && typeof chat.id === 'string' &&
    'title' in chat && typeof chat.title === 'string' &&
    'messages' in chat && Array.isArray(chat.messages) && chat.messages.every(isChatMessage) &&
    'createdAt' in chat && typeof chat.createdAt === 'string' &&
    'updatedAt' in chat && typeof chat.updatedAt === 'string' &&
    'pinned' in chat && typeof chat.pinned === 'boolean')
}

function readHistory(): AiChatHistory {
  if (typeof window === 'undefined') return { chats: [] }
  const stored = readStorageItem(STORAGE_KEY)
  if (!stored) return { chats: [] }

  try {
    const parsed: unknown = JSON.parse(stored)
    return isChatHistory(parsed) ? parsed : { chats: [] }
  } catch {
    return { chats: [] }
  }
}

export function useAiChatHistory() {
  const [history, setHistory] = useState<AiChatHistory>(readHistory)

  useEffect(() => {
    writeStorageItem(STORAGE_KEY, JSON.stringify(history))
  }, [history])

  return [history, setHistory] as const
}
