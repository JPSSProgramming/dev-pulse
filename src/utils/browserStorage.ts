export const STORAGE_ERROR_EVENT = 'devpulse-storage-error'

type StorageOperation = 'read' | 'write'

function reportStorageError(operation: StorageOperation, key: string, error: unknown) {
  console.error(`Could not ${operation} browser storage item "${key}".`, error)
  if (typeof window !== 'undefined') {
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent(STORAGE_ERROR_EVENT, { detail: { operation, key } }))
    }, 0)
  }
}

export function readStorageItem(key: string): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(key)
  } catch (error) {
    reportStorageError('read', key, error)
    return null
  }
}

export function writeStorageItem(key: string, value: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch (error) {
    reportStorageError('write', key, error)
    return false
  }
}
