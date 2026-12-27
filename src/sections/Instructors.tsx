import { useLocation } from 'react-router'
import { Fold } from '@/components/Folds'
import { Reveal } from '@/components/motion-primitives'
import Paragraphs from '@/components/Paragraphs'
import { INSTRUCTORS, type Instructor } from '@/data/content'
import { useWide } from '@/hooks/useWide'

function TeacherProfile({ teacher }: { teacher: Instructor }) {
  const wide = useWide()
  const { hash } = useLocation()
  const words = <Paragraphs text={teacher.bio} className="max-w-[62ch] text-base leading-relaxed text-ink-700 sm:text-lg sm:leading-relaxed" />
  return (
    <article id={teacher.id} className="grid scroll-mt-24 gap-4 lg:grid-cols-[24rem_1fr] lg:gap-12">
      <Reveal>
        <div className="picture-card aspect-[4/5] max-h-[34rem] w-full lg:max-h-none">
          <img
            src={teacher.image}
            srcSet={`${teacher.imageSmall} 480w, ${teacher.image} 800w`}
            sizes="(min-width: 1024px) 384px, 92vw"
            width={800}
            height={800}
            alt={`Portrait of ${teacher.name}`}
            loading="lazy"
            className="h-full w-full object-cover object-[50%_20%]"
          />
          <div className="picture-card-words">
            <h2 className="text-4xl !text-cream-50">{teacher.name}</h2>
            <p className="mt-1 text-base font-semibold text-gold-pale">{teacher.role}</p>
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.1} className="lg:self-center">
        <blockquote className="max-w-[30ch] font-display text-2xl leading-snug text-ink-900 sm:text-3xl lg:text-4xl lg:leading-snug">“{teacher.quote}”</blockquote>
        {wide ? (
          <div className="mt-5">{words}</div>
        ) : (
          <Fold as="p" title={`Read ${teacher.name.split(' ')[0]}’s story`} open={hash === `#${teacher.id}`} className="panel mt-4 px-4 sm:px-5">
            {words}
          </Fold>
        )}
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
