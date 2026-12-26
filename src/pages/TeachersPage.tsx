import { Link } from 'react-router'
import PageHero from '@/components/PageHero'
import { Reveal } from '@/components/motion-primitives'
import { TeacherProfiles } from '@/sections/Instructors'
import { WelcomeFull } from '@/sections/About'
import { JOURNEY } from '@/data/content'

export default function TeachersPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="Who we are & what we stand for"
        intro="Sattvalife was founded to share yoga as it changed our own lives: gently, personally, and with room for every body."
        photo="serviceWomen"
        crop="object-[50%_35%]"
      />

      <section className="section-y">
        <div className="container-page">
          <TeacherProfiles />
        </div>
      </section>

      <WelcomeFull />

      <section className="on-dark section-y bg-forest-600 text-center">
        <div className="container-page">
          <Reveal>
            <blockquote className="mx-auto max-w-3xl font-display text-2xl leading-snug text-gold-pale sm:text-4xl sm:leading-snug">“{JOURNEY.quote}”</blockquote>
            <Link to="/services" className="btn-ghost-light btn-lg mt-5">
              Explore our services
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}
