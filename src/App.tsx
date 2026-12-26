import { lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate } from 'react-router'
import { useCmsContent } from '@/hooks/useCmsContent'
import Layout from '@/sections/Layout'
import HomePage from '@/pages/HomePage'

// Home ships in the main bundle; every other page loads on demand
const ClassesPage = lazy(() => import('@/pages/ClassesPage'))
const ContactPage = lazy(() => import('@/pages/ContactPage'))
const FeedbackPage = lazy(() => import('@/pages/FeedbackPage'))
const CookiesPage = lazy(() => import('@/pages/CookiesPage'))
const AccessibilityPage = lazy(() => import('@/pages/AccessibilityPage'))
const TeachersPage = lazy(() => import('@/pages/TeachersPage'))
const CorporatePage = lazy(() => import('@/pages/CorporatePage'))
const ExperiencesPage = lazy(() => import('@/pages/ExperiencesPage'))
const ServicesPage = lazy(() => import('@/pages/ServicesPage'))
const ServicePage = lazy(() => import('@/pages/ServicePage'))
const PostureLabGate = lazy(() => import('@/pages/PostureLabGate'))
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'))
const ReviewsPage = lazy(() => import('@/pages/ReviewsPage'))
const BlogPage = lazy(() => import('@/pages/BlogPage'))
const BlogPostPage = lazy(() => import('@/pages/BlogPostPage'))
const RegistrationPage = lazy(() => import('@/pages/RegistrationPage'))
const PrivacyPolicyPage = lazy(() => import('@/pages/PrivacyPolicyPage'))
const TermsPage = lazy(() => import('@/pages/TermsPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

const page = (el: ReactNode) => <Suspense fallback={<div className="min-h-[100dvh]" aria-busy="true" />}>{el}</Suspense>

export default function App() {
  // Saved changes are laid over content.ts in place, so every page has to render again once they arrive.
  useCmsContent()
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="classes" element={page(<ClassesPage />)} />
        {/* Classes and Timetable merged into /classes; keep old links working */}
        <Route path="courses" element={<Navigate to="/classes" replace />} />
        <Route path="timetable" element={<Navigate to="/classes" replace />} />
        <Route path="contact" element={page(<ContactPage />)} />
        <Route path="feedback" element={page(<FeedbackPage />)} />
        <Route path="cookies" element={page(<CookiesPage />)} />
        <Route path="accessibility" element={page(<AccessibilityPage />)} />
        <Route path="teachers" element={page(<TeachersPage />)} />
        <Route path="posture-lab" element={page(<PostureLabGate />)} />
        <Route path="checkout" element={page(<CheckoutPage />)} />
        <Route path="join" element={<Navigate to="/checkout" replace />} />
        <Route path="book" element={<Navigate to="/checkout" replace />} />
        <Route path="services" element={page(<ServicesPage />)} />
        <Route path="services/corporate-wellness" element={page(<CorporatePage />)} />
        <Route path="services/special-occasions" element={page(<ExperiencesPage />)} />
        <Route path="services/:slug" element={page(<ServicePage />)} />
        {/* Moved under Our Services on 26 December 2026 */}
        <Route path="experiences" element={<Navigate to="/services/special-occasions" replace />} />
        <Route path="corporate" element={<Navigate to="/services/corporate-wellness" replace />} />
        <Route path="reviews" element={page(<ReviewsPage />)} />
        <Route path="blog" element={page(<BlogPage />)} />
        <Route path="blog/:slug" element={page(<BlogPostPage />)} />
        <Route path="registration" element={page(<RegistrationPage />)} />
        <Route path="privacy" element={page(<PrivacyPolicyPage />)} />
        <Route path="terms" element={page(<TermsPage />)} />
        <Route path="*" element={page(<NotFoundPage />)} />
      </Route>
    </Routes>
  )
}
