import english from './en.json'

export type Language = 'zh-CN' | 'en'
const preference = document.cookie.split('; ').find(item => item.startsWith('paperwatch_lang='))?.split('=')[1]
export const language: Language = preference === 'en' || (!preference && document.documentElement.lang === 'en') ? 'en' : 'zh-CN'
document.documentElement.lang = language

const catalog: Record<string, string> = english
export function uiText(message: string): string {
  return language === 'en' ? catalog[message] ?? message : message
}
