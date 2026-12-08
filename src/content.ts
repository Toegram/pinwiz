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

export const categories: Category[] = (catsRaw as { categories: Category[] }).categories.toSorted((a, b) => a.order - b.order)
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

// ---------- game guides (Phase 2) ----------
export type Pos = { x: number; y: number }
export type Shot = {
  id: string; name: string; aka?: string[]; kind: string; photoPos: Pos; does?: string[]; notes?: string
  shotFrom?: string[]; feedsTo?: string; variantNotes?: Record<string, string>; confidence?: string
}
export type Flipper = { id: string; name: string; photoPos: Pos; notes?: string }
export type ShotMap = { flippers: Flipper[]; shots: Shot[]; openQuestions?: string[]; codeVersion: string }
export type GameEntry = {
  id: string; title: string; level: 'beginner' | 'intermediate' | 'advanced'; summary: string
  steps?: { shot?: string; text: string }[]; points?: string[]; options?: { shot?: string; from?: string; award: string }[]
  table?: { columns: string[]; rows: string[][] }; proNote?: string; watchOut?: string; coachNote?: string
  shots?: string[]; link?: { section: string; entry?: string; label: string }; confidence?: string; verified?: string | null
}
export type GameSection = { id: string; game: string; title: string; order: number; blurb: string; intro: string; entries: GameEntry[]; source: string; codeVersion: string }

const gameOf = (path: string) => path.split('/')[3]
const sectionFiles = import.meta.glob<Omit<GameSection, 'game'>>('../content/games/*/rules/*.json', { eager: true, import: 'default' })
export const sections: GameSection[] = Object.entries(sectionFiles).map(([p, s]) => ({ ...s, game: gameOf(p) })).sort((a, b) => a.order - b.order)
export const sectionsFor = (game: string) => sections.filter(s => s.game === game)

const shotFiles = import.meta.glob<ShotMap>('../content/games/*/shots.json', { eager: true, import: 'default' })
const shotMaps: Record<string, ShotMap> = Object.fromEntries(Object.entries(shotFiles).map(([p, m]) => [gameOf(p), m]))
export const shotMapFor = (game: string) => shotMaps[game]
export const shotById = (game: string, id: string) => shotMaps[game]?.shots.find(s => s.id === id)
/** "left-flipper (backhand, easier on Pro)" -> { id: 'left-flipper', note: 'backhand, easier on Pro' } */
export const parseFrom = (s: string) => { const m = s.match(/^([a-z-]+)(?:\s*\((.*)\))?$/); return { id: m?.[1] ?? s, note: m?.[2] } }
/** Every rules entry that uses a shot, for "In the rules" links on the shot map. */
export const entriesUsingShot = (game: string, shot: string) =>
  sectionsFor(game).flatMap(s => s.entries.filter(e => e.shots?.includes(shot) || e.steps?.some(st => st.shot === shot) || e.options?.some(o => o.shot === shot)).map(e => ({ section: s, entry: e })))
