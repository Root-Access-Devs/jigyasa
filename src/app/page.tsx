import course from '../content/failover.json'
import { lessonSchema } from '../learning/contract'
import { GuidedLesson } from '../ui/GuidedLesson'

export default function Page() {
  return <GuidedLesson lesson={lessonSchema.parse(course)} />
}
