import data from '../../content/catalogue.json'
import original from '../../content/failover.json'
import { lessonSchema } from '../../learning/contract'
import { CatalogueSchema } from '../../learning/contracts/course'
import { createStaticContentRepository } from '../../learning/contracts/repository'
import { bilingualFailoverLessonFixture } from '../../fixtures/lesson'

const catalogue = CatalogueSchema.parse(data)
export const content = createStaticContentRepository({
  catalogue: { ...catalogue, courses: catalogue.courses.filter(course => course.status === 'published') },
  lessons: [bilingualFailoverLessonFixture],
  glossaries: [],
})

// The current player consumes the original lesson format until #7.
export const guided = lessonSchema.parse(original)
