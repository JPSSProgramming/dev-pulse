import { useEffect, useState } from 'react'
import type { WorkspaceState } from './types.ts'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'

const STORAGE_KEY = 'devpulse-developer-workspace'

export const initialWorkspaceState: WorkspaceState = {
  folders: [
    { id: 'projects', name: 'Projects', parentId: null },
    { id: 'learning', name: 'Learning', parentId: null },
    { id: 'ideas', name: 'Ideas', parentId: null },
  ],
  tags: ['React', 'Spring Boot', 'Architecture', 'SQL'],
  resources: [],
  documents: [
    {
      id: 'welcome-spec',
      title: 'DevPulse Platform',
      type: 'Technical Specification',
      status: 'In Progress',
      content:
        '## Project Overview\nDevPulse — a workspace for developers.\n\n## Project Goals\nKeep engineering knowledge, plans and project context in one place.\n\n## Functional Requirements\n- Manage documents and specifications\n- Organize folders and tags\n- Search and filter workspace content\n\n## Technical Stack\nReact, TypeScript, MUI, Spring Boot',
      folderId: 'projects',
      tags: ['React', 'Architecture'],
      favorite: true,
      archived: false,
      deleted: false,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString(),
      project: 'DevPulse',
    },
  ],
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isWorkspaceState(value: unknown): value is WorkspaceState {
  if (!isRecord(value)) return false
  const { documents, folders, resources, tags } = value
  return Array.isArray(documents) && documents.every((item) =>
    isRecord(item) &&
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.type === 'string' &&
    ['Technical Specification', 'Documentation', 'Notes', 'Idea', 'Learning Notes'].includes(item.type) &&
    typeof item.status === 'string' &&
    ['Draft', 'In Progress', 'Completed'].includes(item.status) &&
    typeof item.content === 'string' &&
    (typeof item.folderId === 'string' || item.folderId === null) &&
    isStringArray(item.tags) &&
    typeof item.favorite === 'boolean' &&
    typeof item.archived === 'boolean' &&
    typeof item.deleted === 'boolean' &&
    typeof item.createdAt === 'string' &&
    typeof item.updatedAt === 'string' &&
    (item.project === undefined || typeof item.project === 'string')) &&
    Array.isArray(folders) && folders.every((item) =>
      isRecord(item) &&
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      (typeof item.parentId === 'string' || item.parentId === null)) &&
    Array.isArray(resources) && resources.every((item) =>
      isRecord(item) &&
      typeof item.id === 'string' &&
      typeof item.title === 'string' &&
      typeof item.url === 'string' &&
      typeof item.description === 'string' &&
      typeof item.category === 'string' &&
      isStringArray(item.tags) &&
      typeof item.favorite === 'boolean' &&
      typeof item.createdAt === 'string') &&
    isStringArray(tags)
}

export function useWorkspaceStorage() {
  const [state, setState] = useState<WorkspaceState>(() => {
    if (typeof window === 'undefined') return initialWorkspaceState
    const stored = readStorageItem(STORAGE_KEY)
    if (!stored) return initialWorkspaceState
    try {
      const parsed: unknown = JSON.parse(stored)
      return isWorkspaceState(parsed) ? parsed : initialWorkspaceState
    } catch {
      return initialWorkspaceState
    }
  })

  useEffect(() => {
    writeStorageItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  return [state, setState] as const
}
