/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import en from './en.json'
import uk from './uk.json'
import { type Language } from './language.ts'
import { readStorageItem, writeStorageItem } from '../utils/browserStorage'

const dictionaries = { en, uk }
const LANGUAGE_STORAGE_KEY = 'devpulse-language'
type Dictionary = typeof en
type TranslationParams = Record<string, string | number>

type TranslationContextValue = {
  language: Language
  setLanguage: (language: Language) => void
  t: (key: string, params?: TranslationParams) => string
}

const TranslationContext = createContext<TranslationContextValue | null>(null)

function getValue(dictionary: Dictionary, key: string, params?: TranslationParams): string {
  const value = key.split('.').reduce<unknown>((current, part) => {
    if (typeof current !== 'object' || current === null) return undefined
    return (current as Record<string, unknown>)[part]
  }, dictionary)

  if (typeof value !== 'string') return key
  return value.replace(/\{\{(\w+)\}\}/g, (placeholder, name: string) =>
    params?.[name] === undefined ? placeholder : String(params[name]),
  )
}

export function TranslationProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en'
    return readStorageItem(LANGUAGE_STORAGE_KEY) === 'uk' ? 'uk' : 'en'
  })
  const updateLanguage = (nextLanguage: Language) => {
    setLanguage(nextLanguage)
    writeStorageItem(LANGUAGE_STORAGE_KEY, nextLanguage)
  }
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])
  const value = useMemo(
    () => ({ language, setLanguage: updateLanguage, t: (key: string, params?: TranslationParams) => getValue(dictionaries[language], key, params) }),
    [language],
  )

  return <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>
}

export function useTranslation() {
  const context = useContext(TranslationContext)
  if (!context) throw new Error('useTranslation must be used within TranslationProvider')
  return context
}
