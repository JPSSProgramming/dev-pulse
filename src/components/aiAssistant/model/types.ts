export type AiChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export type AiChat = {
  id: string
  title: string
  messages: AiChatMessage[]
  createdAt: string
  updatedAt: string
  pinned: boolean
}

export type AiChatHistory = {
  chats: AiChat[]
}
