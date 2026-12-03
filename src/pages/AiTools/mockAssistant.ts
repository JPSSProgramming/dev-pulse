import { demoAnswers, fallbackDemoAnswer } from './demoData/answers'
import type { Language } from '../../translation/language.ts'

export function createDemoReply(prompt: string, language: Language) {
  const normalizedPrompt = prompt.toLocaleLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
  const matchingAnswer = demoAnswers
    .map((answer) => ({
      answer,
      score: answer.keywords.reduce((score, keyword) => {
        const normalizedKeyword = keyword.toLocaleLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
        if (!normalizedPrompt.includes(normalizedKeyword)) return score
        const apiIntentBonus = normalizedKeyword === 'api' || normalizedKeyword === 'апі' ? 16 : 0
        return score + normalizedKeyword.length + apiIntentBonus
      }, 0),
    }))
    .sort((left, right) => right.score - left.score)[0]

  if (matchingAnswer?.score) {
    return matchingAnswer.answer.response[language]
  }

  return fallbackDemoAnswer[language]
}
