import Link from 'next/link'
import { ArrowRight, ChevronRight } from 'lucide-react'
import type { Course } from '../../learning/contracts/course'
import { AffordabilitySummarySchema } from '../../learning/contracts/course'
import { unverifiedAffordabilityFixture } from '../../fixtures/catalogue'

export function Brand() {
  return <a href="/#home" className="logo"><i aria-hidden="true" />Jigyasa</a>
}

export function Breadcrumbs({ course, lesson }: { course: Course, lesson?: string }) {
  return <header className="chapter">
    <nav aria-label="Breadcrumb">
      <Link href="/">Home</Link>
      <ChevronRight />
      <Link href="/#courses">Explore</Link>
      <ChevronRight />
      {lesson ? <>
        <Link href={'/courses/' + course.id}>{course.title.en}</Link>
        <ChevronRight />
        <span aria-current="page">{lesson}</span>
      </> : <span aria-current="page">{course.title.en}</span>}
    </nav>
  </header>
}

export function Entry() {
  return <form action="/lessons/lb-health">
    <button className="entry">Try load balancing <ArrowRight size={19} /></button>
  </form>
}

export function Details({ course }: { course: Course }) {
  return <p className="text-sm text-ink-muted">
    {course.topic} · <span className="capitalize">{course.level}</span> · {course.estimatedMinutes} min · {course.languages.map(lang => lang === 'hi' ? 'Hindi' : 'English').join(' & ')}
  </p>
}

export function Affordability() {
  const data = AffordabilitySummarySchema.parse(unverifiedAffordabilityFixture)
  return <aside className="text-sm text-ink-muted">
    Practice this lesson without signing in
    {data.verified && data.sampleSize > 0 && <p>
      Provider costs ({data.rateCardDate}), separate from learner pricing:
      course generation ₹{data.courseGenerationInr}, translation ₹{data.translationPerLanguageInr} per language,
      daily study ₹{data.studyDayExampleInr}.
    </p>}
  </aside>
}

export function Unavailable() {
  return <main className="mx-auto max-w-xl px-5 py-20">
    <Link href="/" className="inline-flex min-h-11 min-w-11 items-center text-accent">← Home</Link>
    <h1 className="my-6 text-3xl font-bold">This content is unavailable</h1>
    <Entry />
  </main>
}
