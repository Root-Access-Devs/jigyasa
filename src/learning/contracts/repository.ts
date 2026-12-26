import type { Catalogue, Course } from './course.ts'
import type { BilingualLesson } from './lesson.ts'
import type { Glossary } from './speech.ts'

/**
 * Narrow read-only content interface (AGENTS.md Rule #2).
 * UI and player code read courses, lessons, and glossaries through this boundary
 * rather than importing raw file paths directly; storage swaps require zero UI edits.
 */
export interface ContentRepository {
  getCatalogue(): Promise<Catalogue>
  getCourse(courseId: string): Promise<Course | null>
  getLesson(lessonId: string, revision?: number): Promise<BilingualLesson | null>
  getGlossary(courseId: string): Promise<Glossary | null>
}

export function createStaticContentRepository(data: {
  catalogue: Catalogue
  lessons: readonly BilingualLesson[]
  glossaries: readonly Glossary[]
}): ContentRepository {
  return {
    async getCatalogue() {
      return data.catalogue
    },
    async getCourse(courseId) {
      return data.catalogue.courses.find(c => c.id === courseId) ?? null
    },
    async getLesson(lessonId, revision) {
      return (
        data.lessons.find(
          l => l.id === lessonId && (revision === undefined || l.revision === revision),
        ) ?? null
      )
    },
    async getGlossary(courseId) {
      return data.glossaries.find(g => g.courseId === courseId) ?? null
    },
  }
}
