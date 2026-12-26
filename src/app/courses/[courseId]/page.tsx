import Link from 'next/link'
import { APP_ROUTES } from '../../../learning/contracts/registry'
import { content } from '../../../ui/shell/content'
import { Affordability, Breadcrumbs, Details, Unavailable } from '../../../ui/shell/Entry'

export default async function CoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const course = await content.getCourse((await params).courseId)
  if (!course) return <Unavailable />
  return <><Breadcrumbs course={course} />
  <main className="mx-auto max-w-3xl space-y-6 px-5 py-12">
    <Details course={course} />
    <h1 className="text-4xl font-bold tracking-tight">{course.title.en}</h1>
    <p lang="hi" className="text-xl text-ink-muted">{course.title.hi}</p>
    <p>{course.summary.en}</p>
    <section className="rounded-card border border-border bg-surface p-6">
      <h2 className="mb-4 text-xl font-semibold">What you’ll learn</h2>
      <ul className="list-disc space-y-3 pl-5 marker:text-accent">
        {course.objectives.map(item => <li key={item.en}>{item.en}</li>)}
      </ul>
    </section>
    <h2 className="text-xl font-semibold">Lessons</h2>
    <ol>{course.lessons.map((ref, index) => <li key={`${ref.lessonId}@${ref.revision}`}>
      <Link className="block rounded-control bg-accent p-4 font-medium text-white hover:bg-accent-hover"
        href={`${APP_ROUTES.lesson(ref.lessonId)}@${ref.revision}`}>
        {index + 1}. {ref.title.en} →
        <span className="mt-1 block text-sm font-normal">{ref.estimatedMinutes} min · {ref.lessonId}@{ref.revision}</span>
      </Link>
    </li>)}</ol>
    <Affordability />
    <section id="planner"><Link className="inline-flex min-h-11 items-center text-accent" href={`${APP_ROUTES.home}#goal`}>Set a learning goal →</Link></section>
  </main></>
}
