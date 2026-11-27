import { useEffect, useState } from 'react'
import type { WorkspaceState } from './types.ts'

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

export function useWorkspaceStorage() {
  const [state, setState] = useState<WorkspaceState>(() => {
    if (typeof window === 'undefined') return initialWorkspaceState
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) return initialWorkspaceState
    try {
      return JSON.parse(stored) as WorkspaceState
    } catch {
      return initialWorkspaceState
    }
  })

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  return [state, setState] as const
}
