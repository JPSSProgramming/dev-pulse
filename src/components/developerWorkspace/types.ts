export type WorkspaceDocumentType =
  | 'Technical Specification'
  | 'Documentation'
  | 'Notes'
  | 'Idea'
  | 'Learning Notes'

export type DocumentStatus = 'Draft' | 'In Progress' | 'Completed'

export type WorkspaceDocument = {
  id: string
  title: string
  type: WorkspaceDocumentType
  status: DocumentStatus
  content: string
  folderId: string | null
  tags: string[]
  favorite: boolean
  archived: boolean
  deleted: boolean
  createdAt: string
  updatedAt: string
  project?: string
}

export type WorkspaceFolder = {
  id: string
  name: string
  parentId: string | null
}

export type WorkspaceResource = {
  id: string
  title: string
  url: string
  description: string
  category: string
  tags: string[]
  favorite: boolean
  createdAt: string
}

export type WorkspaceState = {
  documents: WorkspaceDocument[]
  folders: WorkspaceFolder[]
  resources: WorkspaceResource[]
  tags: string[]
}
