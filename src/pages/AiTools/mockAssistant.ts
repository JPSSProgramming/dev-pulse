type Translate = (key: string) => string

export function createDemoReply(prompt: string, t: Translate) {
  const normalizedPrompt = prompt.toLowerCase()

  if (normalizedPrompt.includes('error') || normalizedPrompt.includes('bug') || normalizedPrompt.includes('exception')) {
    return `${t('aiTools.demo.troubleshootIntro')}\n\n${t('aiTools.demo.troubleshootSteps')}`
  }

  if (normalizedPrompt.includes('explain') || normalizedPrompt.includes('what is') || normalizedPrompt.includes('поясн')) {
    return `${t('aiTools.demo.explainIntro')}\n\n${t('aiTools.demo.explainSteps')}`
  }

  return `${t('aiTools.demo.planIntro')}\n\n${t('aiTools.demo.planSteps')}`
}
