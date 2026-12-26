import { GuidedLesson } from '../../../ui/GuidedLesson'
import { content, guided } from '../../../ui/shell/content'
import { Breadcrumbs, Unavailable } from '../../../ui/shell/Entry'

export default async function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const lessonId = (await params).lessonId.replace(/%40/i, '@')
  const pinned = guided.id + '@' + guided.revision
  if (lessonId !== guided.id && lessonId !== pinned) return <Unavailable />
  const { courses } = await content.getCatalogue()
  const published = courses.find(course => course.lessons.some(ref =>
    ref.lessonId === guided.id && ref.revision === guided.revision))
  if (!published || !await content.getLesson(guided.id, guided.revision)) return <Unavailable />
  return <>
    <Breadcrumbs course={published} lesson={guided.title} />
    <div className="legacy">
    <GuidedLesson lesson={guided} />
    </div>
  </>
}
