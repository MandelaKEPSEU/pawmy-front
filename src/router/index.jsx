import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import MobileShell from '../components/layout/MobileShell'
import PageTransition from '../components/layout/PageTransition'

import OnboardingPage    from '../pages/onboarding/OnboardingPage'
import LoginPage         from '../pages/auth/LoginPage'
import RegisterPage      from '../pages/auth/RegisterPage'
import DashboardPage     from '../pages/dashboard/DashboardPage'
import AnimalsPage       from '../pages/animals/AnimalsPage'
import AnimalFormPage    from '../pages/animals/AnimalFormPage'
import AnimalDetailPage  from '../pages/animals/AnimalDetailPage'
import RemindersPage     from '../pages/reminders/RemindersPage'
import EventsPage        from '../pages/events/EventsPage'
import DocumentsPage     from '../pages/documents/DocumentsPage'
import NotificationsPage from '../pages/notifications/NotificationsPage'
import ProfilePage       from '../pages/profile/ProfilePage'
import NotFoundPage      from '../pages/NotFoundPage'
import SharingPage       from '../pages/sharing/SharingPage'
import CareRequestsPage  from '../pages/care/CareRequestsPage'
import PetSitterPage     from '../pages/petsitter/PetSitterPage'


function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return null
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return null
  return !isAuthenticated ? children : <Navigate to="/dashboard" replace />
}

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={
          <PublicRoute>
            <PageTransition><OnboardingPage /></PageTransition>
          </PublicRoute>
        } />
        <Route path="/login" element={
          <PublicRoute>
            <PageTransition><LoginPage /></PageTransition>
          </PublicRoute>
        } />
        <Route path="/register" element={
          <PublicRoute>
            <PageTransition><RegisterPage /></PageTransition>
          </PublicRoute>
        } />
        <Route path="/dashboard" element={
          <PrivateRoute>
            <PageTransition><DashboardPage /></PageTransition>
          </PrivateRoute>
        } />
        <Route path="/animals" element={
          <PrivateRoute>
            <PageTransition><AnimalsPage /></PageTransition>
          </PrivateRoute>
        } />
        <Route path="/animals/add" element={
          <PrivateRoute>
            <PageTransition><AnimalFormPage /></PageTransition>
          </PrivateRoute>
        } />
        <Route path="/animals/:id" element={
          <PrivateRoute>
            <PageTransition><AnimalDetailPage /></PageTransition>
          </PrivateRoute>
        } />
        <Route path="/animals/:id/edit" element={
          <PrivateRoute>
            <PageTransition><AnimalFormPage /></PageTransition>
          </PrivateRoute>
        } />
        <Route path="/reminders" element={
          <PrivateRoute>
            <PageTransition><RemindersPage /></PageTransition>
          </PrivateRoute>
        } />
        <Route path="/events" element={
          <PrivateRoute>
            <PageTransition><EventsPage /></PageTransition>
          </PrivateRoute>
        } />
        <Route path="/documents" element={
          <PrivateRoute>
            <PageTransition><DocumentsPage /></PageTransition>
          </PrivateRoute>
        } />
        <Route path="/notifications" element={
          <PrivateRoute>
            <PageTransition><NotificationsPage /></PageTransition>
          </PrivateRoute>
        } />
        <Route path="/profile" element={
          <PrivateRoute>
            <PageTransition><ProfilePage /></PageTransition>
          </PrivateRoute>
        } />
        <Route path="*" element={<PageTransition><NotFoundPage /></PageTransition>} />

        <Route path="/sharing" element={<PrivateRoute><PageTransition><SharingPage /></PageTransition></PrivateRoute>} />

        <Route path="/care" element={<PrivateRoute><PageTransition><CareRequestsPage /></PageTransition></PrivateRoute>} />

        <Route path="/petsitter" element={<PrivateRoute><PageTransition><PetSitterPage /></PageTransition></PrivateRoute>} />
      </Routes>
    </AnimatePresence>
  )
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <MobileShell>
        <AnimatedRoutes />
      </MobileShell>
    </BrowserRouter>
  )
}