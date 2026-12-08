// Loads every JSON file under /content at build time. Adding content = adding JSON, no code.
import glossaryRaw from '../content/glossary.json'
import jpGlossaryRaw from '../content/games/jurassic-park/glossary.json'
import jpGame from '../content/games/jurassic-park/game.json'
import catsRaw from '../content/tips/categories.json'

export type Term = { id: string; term: string; category?: string; short: string; aka?: string[]; tip?: string; related?: string[]; game?: string }
export type Step = { key: string; text: string }
export type Tip = {
  id: string; title: string; category: string; order?: number; level: 'beginner' | 'intermediate' | 'advanced'
  summary: string; why?: string; steps: Step[]; mistakes?: { problem: string; fix: string }[]
  animation?: { rig: string; script: string } | null; related?: string[]; source?: string; confidence?: string; verified?: string | null
}
export type Category = { id: string; title: string; blurb: string; order: number; comingSoon?: boolean }

const tipFiles = import.meta.glob<Tip>('../content/tips/*/*.json', { eager: true, import: 'default' })

export const categories: Category[] = [...(catsRaw as { categories: Category[] }).categories].sort((a, b) => a.order - b.order)
export const tips: Tip[] = Object.values(tipFiles).sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
export const tipsIn = (cat: string) => tips.filter(t => t.category === cat)
export const tipById = (id: string) => tips.find(t => t.id === id)

export const glossaryCategories: Record<string, string> = { ...(glossaryRaw as any).categories, 'jurassic-park': 'Jurassic Park' }
export const terms: Term[] = [
  ...(glossaryRaw as { terms: Term[] }).terms,
  ...(jpGlossaryRaw as { terms: Term[] }).terms.map(t => ({ ...t, category: 'jurassic-park', game: 'Jurassic Park' }))
]
export const termById = (id: string) => terms.find(t => t.id === id)

export const games = [{ ...(jpGame as any), id: 'jurassic-park' }]
