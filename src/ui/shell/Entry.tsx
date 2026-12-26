import Link from 'next/link'
import { ArrowRight, ChevronRight } from 'lucide-react'
import type { AffordabilitySummary, Course } from '../../learning/contracts/course'
import { AffordabilitySummarySchema } from '../../learning/contracts/course'
import { APP_ROUTES } from '../../learning/contracts/registry'
import { unverifiedAffordabilityFixture } from '../../fixtures/catalogue'

export function Brand() {
  return <Link href={`${APP_ROUTES.home}#home`} className="logo"><i aria-hidden="true" />Jigyasa</Link>
}

export function Breadcrumbs({ course, lesson }: { course: Course, lesson?: string }) {
  return <header className="chapter">
    <nav aria-label="Breadcrumb">
      <Link href={APP_ROUTES.home}>Home</Link>
      <ChevronRight aria-hidden="true" />
      <Link href={`${APP_ROUTES.home}#courses`}>Explore</Link>
      <ChevronRight aria-hidden="true" />
      {lesson ? <>
        <Link href={APP_ROUTES.course(course.id)}>{course.title.en}</Link>
        <ChevronRight aria-hidden="true" />
        <span aria-current="page">{lesson}</span>
      </> : <span aria-current="page">{course.title.en}</span>}
    </nav>
  </header>
}

export function Entry() {
  return <Link href={APP_ROUTES.lesson('lb-health')} className="entry">
    Try load balancing <ArrowRight size={19} aria-hidden="true" />
  </Link>
}

export function Details({ course }: { course: Course }) {
  const langs = course.languages.map(lang => (lang === 'hi' ? 'Hindi' : 'English')).join(' & ')
  return <p className="text-sm text-ink-muted">
    {course.topic} · <span className="capitalize">{course.level}</span> · {course.estimatedMinutes} min · {langs} lesson content
  </p>
}

export function Affordability({ summary = unverifiedAffordabilityFixture }: { summary?: AffordabilitySummary }) {
  const data = AffordabilitySummarySchema.parse(summary)
  const verifiedParts: string[] = []
  if (data.verified && data.sampleSize > 0) {
    if (data.courseGenerationInr != null) verifiedParts.push(`course generation ₹${data.courseGenerationInr}`)
    if (data.translationPerLanguageInr != null) verifiedParts.push(`translation ₹${data.translationPerLanguageInr} per language`)
    if (data.studyDayExampleInr != null) verifiedParts.push(`daily study ₹${data.studyDayExampleInr}`)
  }
  return <aside className="text-sm text-ink-muted">
    {data.freeFallbackCopy.en}
    {verifiedParts.length > 0 && <p>
      Provider marginal estimates ({data.rateCardDate}, n={data.sampleSize}), separate from learner pricing: {verifiedParts.join(', ')}.
    </p>}
  </aside>
}

export function Unavailable() {
  return <main className="mx-auto max-w-xl px-5 py-20">
    <Link href={APP_ROUTES.home} className="inline-flex min-h-11 min-w-11 items-center text-accent">← Home</Link>
    <h1 className="my-6 text-3xl font-bold">This content is unavailable</h1>
    <Entry />
  </main>
}
