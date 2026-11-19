/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import en from './en.json'
import uk from './uk.json'
import { type Language } from '../types/language'

const dictionaries = { en, uk }
const LANGUAGE_STORAGE_KEY = 'devpulse-language'
type Dictionary = typeof en

type TranslationContextValue = {
  language: Language
  setLanguage: (language: Language) => void
  t: (key: string) => string
}

const TranslationContext = createContext<TranslationContextValue | null>(null)

function getValue(dictionary: Dictionary, key: string): string {
  const value = key.split('.').reduce<unknown>((current, part) => {
    if (typeof current !== 'object' || current === null) return undefined
    return (current as Record<string, unknown>)[part]
  }, dictionary)

  return typeof value === 'string' ? value : key
}

export function TranslationProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en'
    return window.localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'uk' ? 'uk' : 'en'
  })
  const updateLanguage = (nextLanguage: Language) => {
    setLanguage(nextLanguage)
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage)
  }
  const value = useMemo(
    () => ({ language, setLanguage: updateLanguage, t: (key: string) => getValue(dictionaries[language], key) }),
    [language],
  )

  return <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>
}

export function useTranslation() {
  const context = useContext(TranslationContext)
  if (!context) throw new Error('useTranslation must be used within TranslationProvider')
  return context
}
