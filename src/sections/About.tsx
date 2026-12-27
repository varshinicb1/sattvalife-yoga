import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/motion-primitives'
import Folds from '@/components/Folds'
import GoldLotus from '@/components/GoldLotus'
import Paragraphs from '@/components/Paragraphs'
import Photo from '@/components/Photo'
import Tabs from '@/components/Tabs'
import { INSTRUCTORS, STORY } from '@/data/content'
import { useCmsContent } from '@/hooks/useCmsContent'
import { useWide } from '@/hooks/useWide'
import { splitParagraphs } from '@/lib/paragraphs'

const TEACHER_PHOTOS = ['teacherAmisha', 'teacherNish'] as const

/**
 * Home: the lotus, what Sattva means in one line, and the meaning, story, purpose
 * and philosophy one at a time. Words in STORY.
 */
export function Story() {
  return (
    <section id="sattva" className="section-y scroll-mt-16">
      <div className="container-page grid items-center gap-x-12 lg:grid-cols-[1fr_1.1fr]">
        <GoldLotus className="mx-auto w-[72%] max-w-[19rem] lg:w-full lg:max-w-[34rem]" />
        <Reveal className="text-center lg:text-left">
          <h2 className="text-4xl leading-[1.1] sm:text-5xl lg:text-6xl">{STORY.title}</h2>
          {STORY.text.map((p) => (
            <p key={p} className="mt-2 text-xl font-semibold text-amber-700 sm:text-2xl">{p}</p>
          ))}
          <Tabs items={STORY.parts} label={STORY.title} className="mt-5 lg:max-w-xl" textClassName="mx-auto max-w-[52ch] text-base leading-relaxed text-ink-700 sm:text-lg sm:leading-relaxed lg:mx-0 lg:min-h-[8.5rem]" />
        </Reveal>
      </div>
    </section>
  )
}

/** Home: the two founders. Each photograph opens that person's own profile. */
export function Founders() {
  return (
    <section className="section-y" aria-label="Meet the founders">
      <div className="container-page">
        <Reveal>
          <h2 className="text-4xl leading-[1.12] sm:text-5xl lg:text-6xl">The people behind Sattvalife</h2>
          <p className="lead mt-2">Amisha and Nish teach every session themselves.</p>
        </Reveal>
        <div className="section-body grid grid-cols-2 gap-3 md:gap-5">
          {INSTRUCTORS.map((t, i) => (
            <Reveal key={t.id} delay={i * 0.1}>
              <Link to={`/teachers#${t.id}`} aria-label={`${t.name}, ${t.role}. Read profile`} className="picture-card group aspect-[1/2] max-h-[24rem] w-full sm:aspect-[4/5] sm:max-h-[34rem]">
                <Photo slot={TEACHER_PHOTOS[i]} className="h-full w-full transition-transform duration-700 group-hover:scale-[1.02]" imgClassName="object-[50%_22%]" />
                <span className="picture-card-words">
                  <span className="mb-3 hidden max-w-[34ch] text-lg leading-snug text-cream-100 lg:block">“{t.quote}”</span>
                  <span className="block font-display text-2xl leading-tight text-cream-50 sm:text-4xl">{t.name}</span>
                  <span className="mt-1.5 inline-flex items-center gap-1.5 text-base font-semibold text-gold-pale">
                    Read profile
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Teachers page: the welcome in one line, the rest of it and the three pillars a tap away. */
export function WelcomeFull() {
  const { welcome, aboutVinyasa } = useCmsContent()
  const wide = useWide()
  const [first, ...rest] = splitParagraphs(welcome.body)
  const pillars = aboutVinyasa.pillars.map((p) => ({ title: p.title, content: <p className="text-base leading-relaxed text-ink-700">{p.text}</p> }))
  const words = 'text-base leading-relaxed text-ink-700 sm:text-lg sm:leading-relaxed'

  return (
    <section className="section-y">
      <div className="container-page">
        <Reveal className="grid gap-2 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <h2 className="text-4xl leading-[1.1] sm:text-5xl">{welcome.title}</h2>
          <div className={`max-w-[66ch] space-y-4 ${words}`}>
            <p>{first}</p>
            {wide && rest.map((p) => <p key={p}>{p}</p>)}
          </div>
        </Reveal>
        <div className="section-body">
          <Folds
            as="h3"
            items={[
              ...(!wide && rest.length > 0 ? [{ title: 'What we believe', content: <Paragraphs text={rest.join(' ')} className="text-base leading-relaxed text-ink-700" /> }] : []),
              ...pillars,
            ]}
          />
        </div>
      </div>
    </section>
  )
}
