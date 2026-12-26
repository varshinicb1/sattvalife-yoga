import { lazy } from 'react'
import { Link } from 'react-router'
import PageHero from '@/components/PageHero'
import { isPostureLabOpen } from '@/config'

const PostureLabPage = lazy(() => import('@/pages/PostureLabPage'))

/** Shows the Posture Lab only where isPostureLabOpen() allows it. */
export default function PostureLabGate() {
  if (isPostureLabOpen()) return <PostureLabPage />
  return (
    <PageHero
      eyebrow="Posture Lab"
      title="Not open to visitors just yet"
      intro="We are still working on Posture Lab, so it is closed to visitors for now. If you would like to hear more, send us a message."
    >
      <div className="flex flex-wrap gap-3">
        <Link to="/contact#enquiry" className="btn-outline btn-lg">
          Ask about it
        </Link>
        <Link to="/services" className="btn-outline btn-lg">
          Explore our services
        </Link>
      </div>
    </PageHero>
  )
}
