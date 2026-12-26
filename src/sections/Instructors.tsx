import { Reveal } from '@/components/motion-primitives'
import Paragraphs from '@/components/Paragraphs'
import { INSTRUCTORS, type Instructor } from '@/data/content'

function TeacherProfile({ teacher }: { teacher: Instructor }) {
  return (
    <article id={teacher.id} className="grid scroll-mt-24 gap-5 md:grid-cols-[16rem_1fr] md:gap-10 lg:grid-cols-[20rem_1fr] lg:gap-12">
      <Reveal>
        <div className="mx-auto max-w-[22rem] overflow-hidden rounded bg-cream-200 md:max-w-none">
          <img
            src={teacher.image}
            srcSet={`${teacher.imageSmall} 480w, ${teacher.image} 800w`}
            sizes="(min-width: 1024px) 320px, 288px"
            width={800}
            height={800}
            alt={`Portrait of ${teacher.name}`}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover"
          />
        </div>
      </Reveal>
      <Reveal delay={0.1} className="md:self-center">
        <h2 className="text-4xl sm:text-5xl lg:text-6xl">{teacher.name}</h2>
        <p className="mt-1 text-lg font-semibold text-amber-700">{teacher.role}</p>
        <blockquote className="mt-4 max-w-[40ch] border-l-2 border-amber-400 pl-5 font-display text-xl leading-snug text-ink-800 sm:text-2xl">
          “{teacher.quote}”
        </blockquote>
        <Paragraphs text={teacher.bio} className="mt-4 max-w-[62ch] text-lg leading-relaxed text-ink-700" />
      </Reveal>
    </article>
  )
}

/** Both teachers get the same layout, so neither photo nor text jumps from side to side. */
export function TeacherProfiles() {
  return (
    <div className="space-y-9 lg:space-y-10">
      {INSTRUCTORS.map((t) => (
        <TeacherProfile key={t.name} teacher={t} />
      ))}
    </div>
  )
}
