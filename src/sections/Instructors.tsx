import { Reveal } from '@/components/motion-primitives'
import Paragraphs from '@/components/Paragraphs'
import { INSTRUCTORS, type Instructor } from '@/data/content'

function TeacherProfile({ teacher }: { teacher: Instructor }) {
  return (
    <article className="grid gap-7 md:grid-cols-[18rem_1fr] md:gap-12 lg:grid-cols-[22rem_1fr] lg:gap-16">
      <Reveal>
        <div className="arch mx-auto max-w-[18rem] overflow-hidden bg-cream-200 shadow-lift md:max-w-none">
          <img
            src={teacher.image}
            srcSet={`${teacher.imageSmall} 480w, ${teacher.image} 800w`}
            sizes="(min-width: 1024px) 352px, 288px"
            width={800}
            height={800}
            alt={`Portrait of ${teacher.name}`}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover"
          />
        </div>
      </Reveal>
      <Reveal delay={0.1} className="md:pt-4">
        <h2 className="text-4xl sm:text-5xl">{teacher.name}</h2>
        <p className="mt-2 text-lg font-semibold text-amber-700">{teacher.role}</p>
        <blockquote className="mt-6 max-w-[40ch] border-l-2 border-amber-400 pl-5 font-serif text-2xl italic leading-snug text-ink-600">
          “{teacher.quote}”
        </blockquote>
        <Paragraphs text={teacher.bio} className="mt-6 max-w-[62ch] text-lg leading-relaxed text-ink-700/85" />
      </Reveal>
    </article>
  )
}

/** Both teachers get the same layout, so neither photo nor text jumps from side to side. */
export function TeacherProfiles() {
  return (
    <div className="space-y-14 sm:space-y-16">
      {INSTRUCTORS.map((t) => (
        <TeacherProfile key={t.name} teacher={t} />
      ))}
    </div>
  )
}
