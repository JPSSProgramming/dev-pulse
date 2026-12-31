import { useCallback, useEffect, useRef, useState, type SetStateAction } from 'react'
import type { AppUpgradeData, UpgradeAnalysis } from './types'
import { readStorageItem, writeStorageItem } from '../../utils/browserStorage'
import { apiRequest } from '../../utils/apiClient'

const STORAGE_KEY = 'devpulse-app-upgrade'
const initialData: AppUpgradeData = {
  projectName: '',
  githubUrl: '',
  files: [],
  activeFilePath: '',
  targetLanguage: '',
  migrationDraft: '',
  latestAnalysis: null,
  analysisHistory: [],
  reviewedRecommendations: [],
  validation: {
    buildReviewed: false,
    testsReviewed: false,
    functionalityReviewed: false,
    notes: '',
  },
}

function isUpgradeAnalysis(value: unknown): value is UpgradeAnalysis {
  if (typeof value !== 'object' || value === null) return false
  const analysis = value as Record<string, unknown>
  return typeof analysis.analyzedAt === 'string' &&
    typeof analysis.fileCount === 'number' &&
    typeof analysis.dependencyCount === 'number' &&
    typeof analysis.todoCount === 'number' &&
    typeof analysis.importCount === 'number' &&
    Array.isArray(analysis.languages) &&
    Array.isArray(analysis.frameworks) &&
    Array.isArray(analysis.dependencies) &&
    Array.isArray(analysis.duplicateLines) &&
    Array.isArray(analysis.circularDependencies) &&
    Array.isArray(analysis.largeFiles) &&
    Array.isArray(analysis.performanceFindings) &&
    Array.isArray(analysis.architectureFindings)
}

function readData(): AppUpgradeData {
  if (typeof window === 'undefined') return initialData
  try {
    const stored = readStorageItem(STORAGE_KEY)
    if (!stored) return initialData
    const parsed: unknown = JSON.parse(stored)
    if (typeof parsed !== 'object' || parsed === null) return initialData
    const value = parsed as Partial<AppUpgradeData>
    return {
      ...initialData,
      projectName: typeof value.projectName === 'string' ? value.projectName : '',
      githubUrl: typeof value.githubUrl === 'string' ? value.githubUrl : '',
      files: Array.isArray(value.files)
        ? value.files.filter((file) =>
          typeof file === 'object' && file !== null &&
          typeof file.path === 'string' &&
          typeof file.originalContent === 'string' &&
          typeof file.content === 'string' &&
          typeof file.size === 'number' &&
          typeof file.language === 'string' &&
          (file.reviewStatus === 'unchanged' || file.reviewStatus === 'pending' || file.reviewStatus === 'accepted'))
        : [],
      activeFilePath: typeof value.activeFilePath === 'string' ? value.activeFilePath : '',
      targetLanguage: typeof value.targetLanguage === 'string' ? value.targetLanguage : '',
      migrationDraft: typeof value.migrationDraft === 'string' ? value.migrationDraft : '',
      latestAnalysis: isUpgradeAnalysis(value.latestAnalysis) ? value.latestAnalysis : null,
      analysisHistory: Array.isArray(value.analysisHistory)
        ? value.analysisHistory.filter(isUpgradeAnalysis)
        : [],
      reviewedRecommendations: Array.isArray(value.reviewedRecommendations)
        ? value.reviewedRecommendations.filter((item): item is string => typeof item === 'string')
        : [],
      validation: {
        buildReviewed: value.validation?.buildReviewed === true,
        testsReviewed: value.validation?.testsReviewed === true,
        functionalityReviewed: value.validation?.functionalityReviewed === true,
        notes: typeof value.validation?.notes === 'string' ? value.validation.notes : '',
      },
    }
  } catch (error) {
    console.error('Could not restore the App Upgrade workspace.', error)
    return initialData
  }
}

export function useAppUpgradeData() {
  const [data, setData] = useState<AppUpgradeData>(readData)
  const [storageError, setStorageError] = useState(false)
  const [syncError, setSyncError] = useState(false)
  const dataRef = useRef(data)
  const hydratedRef = useRef(false)
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve())

  const updateData = useCallback((action: SetStateAction<AppUpgradeData>) => {
    const next = typeof action === 'function' ? action(dataRef.current) : action
    dataRef.current = next
    setData(next)
  }, [])

  const persistToServer = useCallback((snapshot: AppUpgradeData) => {
    const save = () => apiRequest<AppUpgradeData>('/api/app-upgrade', {
      method: 'PUT',
      body: JSON.stringify(snapshot),
    }).then(() => undefined)
    const request = saveQueueRef.current.then(save, save)
    saveQueueRef.current = request.catch(() => undefined)
    return request
  }, [])

  useEffect(() => {
    let active = true
    apiRequest<AppUpgradeData>('/api/app-upgrade')
      .then(async (remoteSnapshot) => {
        if (!active) return
        const localSnapshot = dataRef.current
        const hasLocalProject = Boolean(
          localSnapshot.projectName ||
          localSnapshot.githubUrl ||
          localSnapshot.files.length ||
          localSnapshot.activeFilePath ||
          localSnapshot.targetLanguage ||
          localSnapshot.reviewedRecommendations.length ||
          localSnapshot.latestAnalysis ||
          localSnapshot.analysisHistory.length ||
          localSnapshot.migrationDraft ||
          localSnapshot.validation.notes,
        )
        if (hasLocalProject) {
          await persistToServer(localSnapshot)
        } else {
          updateData(remoteSnapshot)
        }
        if (active) {
          hydratedRef.current = true
          setSyncError(false)
        }
      })
      .catch((error: unknown) => {
        if (!active) return
        hydratedRef.current = true
        setSyncError(true)
        console.error('Could not synchronize the App Upgrade workspace with the backend.', error)
      })

    return () => {
      active = false
    }
  }, [persistToServer, updateData])

  useEffect(() => {
    const persist = () => {
      try {
        const persisted = writeStorageItem(STORAGE_KEY, JSON.stringify(dataRef.current))
        setStorageError(!persisted)
      } catch (error) {
        console.error('Could not save the App Upgrade workspace locally.', error)
        setStorageError(true)
      }
    }
    const timer = window.setTimeout(persist, 400)
    window.addEventListener('pagehide', persist)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pagehide', persist)
    }
  }, [data])

  useEffect(() => {
    if (!hydratedRef.current) return
    const timer = window.setTimeout(() => {
      void persistToServer(dataRef.current)
        .then(() => setSyncError(false))
        .catch((error: unknown) => {
          setSyncError(true)
          console.error('Could not save the App Upgrade workspace to the backend.', error)
        })
    }, 600)
    return () => window.clearTimeout(timer)
  }, [data, persistToServer])

  return { data, setData: updateData, storageError, syncError }
}
