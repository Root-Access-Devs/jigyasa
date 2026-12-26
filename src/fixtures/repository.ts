import { createStaticContentRepository, type ContentRepository } from '../learning/contracts/repository.ts'
import { catalogueFixture } from './catalogue.ts'
import { bilingualFailoverLessonFixture } from './lesson.ts'
import { courseGlossaryFixture } from './speech.ts'

/** Default fixture-backed ContentRepository for offline dev and parallel UI work before JSON adapters land. */
export const fixtureContentRepository: ContentRepository = createStaticContentRepository({
  catalogue: catalogueFixture,
  lessons: [bilingualFailoverLessonFixture],
  glossaries: [courseGlossaryFixture],
})
