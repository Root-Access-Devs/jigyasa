import Link from 'next/link'
import { ArrowUpRight, Laptop, Waypoints, Server } from 'lucide-react'
import { APP_ROUTES } from '../learning/contracts/registry'
import { content } from '../ui/shell/content'
import { Details, Entry, Affordability } from '../ui/shell/Entry'
import { Goal, Lab } from '../ui/shell/Home'

export default async function Page() {
  const { courses } = await content.getCatalogue()
  return <div className="hub" id="home">
    <main className="desk">
      <div className="goal-band">
        <Goal />
        <section className="quick-start">
          <Entry />
          <span className="text-xs text-ink-muted">10 min · Free without sign-in</span>
        </section>
      </div>
      <Lab />
      <section id="courses" aria-label="Explore courses">
        <h2>Explore courses</h2>
        {courses.map(course => <Link className="course" key={course.id} href={APP_ROUTES.course(course.id)}>
          {course.id === 'system-design-lb' && <div className="course-art" aria-hidden="true">
            <Laptop /><Waypoints /><span><Server /><Server /></span>
          </div>}
          <div className="course-copy">
            <h3>{course.title.en}</h3>
            <Details course={course} />
          </div>
          <span className="course-action">View course <ArrowUpRight aria-hidden="true" /></span>
        </Link>)}
        <Affordability />
      </section>
    </main>
  </div>
}
