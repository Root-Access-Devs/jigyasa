import type { Locale, NodeKind } from './common.ts'
import type { ActionResult, CanvasIntent, GraphScene, RepairRubricResult } from './graph.ts'

export const APP_ROUTES = {
  home: '/',
  course: (courseId: string) => `/courses/${encodeURIComponent(courseId)}`,
  lesson: (lessonId: string) => `/lessons/${encodeURIComponent(lessonId)}`,
  authCallback: '/auth/callback',
} as const

export const API_ROUTES = {
  mentorTurn: '/api/mentor/turn',
  coursePlan: '/api/courses/plan',
  courseExpand: '/api/courses/expand',
  speechTranscribe: '/api/speech/transcribe',
  speechSynthesize: '/api/speech/synthesize',
  usageSummary: '/api/usage/summary',
} as const

export interface VisualNodeRegistration {
  kind: NodeKind
  version: number
  ports: { inputs: readonly ('in')[]; outputs: readonly ('out')[] }
  accessibleRoleDescription: Record<Locale, string>
}

export interface ActivityDefinition<TScene = GraphScene, TIntent = CanvasIntent> {
  id: string
  version: number
  titleKey: string
  initialScene(mode: 'learn' | 'draw' | 'test', startingRevision?: number): TScene
  applyIntent(scene: TScene, intent: TIntent): ActionResult
  gradeDraw(scene: TScene): RepairRubricResult
  accessibleSummary(scene: TScene, locale: Locale): string
}

export interface ActivityRegistry {
  register<TScene, TIntent>(activity: ActivityDefinition<TScene, TIntent>): void
  get(id: string): ActivityDefinition | undefined
  listIds(): string[]
}
