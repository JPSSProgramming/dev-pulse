import type { ProjectFile } from './projectTemplates'

export function normalizeProjectFilePath(path: string) {
  return path.trim().replaceAll('\\', '/')
}

export function isValidProjectFilePath(path: string) {
  const normalized = normalizeProjectFilePath(path)
  return Boolean(normalized) &&
    !normalized.startsWith('/') &&
    !normalized.endsWith('/') &&
    [...normalized].every((character) => {
      const codePoint = character.codePointAt(0) ?? 0
      return codePoint >= 32 && codePoint !== 127
    }) &&
    normalized.split('/').every((part) => part && part !== '.' && part !== '..')
}

export function renameProjectFile(
  files: ProjectFile[],
  currentPath: string,
  nextPath: string,
): ProjectFile[] | null {
  const normalizedPath = normalizeProjectFilePath(nextPath)
  if (!isValidProjectFilePath(normalizedPath)) return null
  if (currentPath !== normalizedPath && files.some((file) => file.path === normalizedPath)) return null
  return files.map((file) => file.path === currentPath ? { ...file, path: normalizedPath } : file)
}

export function deleteProjectFile(files: ProjectFile[], path: string) {
  return files.filter((file) => file.path !== path)
}

export function getNextActiveProjectFile(
  files: ProjectFile[],
  currentActivePath: string,
  removedPath: string,
): ProjectFile | undefined {
  if (currentActivePath !== removedPath) return files.find((file) => file.path === currentActivePath)
  return files[0]
}
