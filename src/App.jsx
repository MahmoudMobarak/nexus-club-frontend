import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { SiteSettingsProvider } from './context/SiteSettingsContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import About from './pages/About'
import Register from './pages/Register'
import Events from './pages/Events'
import Activities from './pages/Activities'
import Leaders from './pages/Leaders'
import HallOfFame from './pages/HallOfFame'
import Contact from './pages/Contact'
import Leader from './pages/Leader'
import Admin from './pages/Admin'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <BrowserRouter
      basename={import.meta.env.BASE_URL}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <SiteSettingsProvider>
        <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            {/* About is the main page. */}
            <Route path="/" element={<About />} />
            <Route path="/about" element={<About />} />
            {/* Every "Apply now" button opens the membership registration form. */}
            <Route path="/apply" element={<Navigate to="/register" replace />} />
            <Route path="/register" element={<Register />} />
            <Route path="/events" element={<Events />} />
            <Route path="/activities" element={<Activities />} />
            <Route path="/leaders" element={<Leaders />} />
            <Route path="/hall-of-fame" element={<HallOfFame />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/settings" element={<Navigate to="/" replace />} />
            <Route
              path="/leader"
              element={
                <ProtectedRoute>
                  <Leader />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <Admin />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        </AuthProvider>
      </SiteSettingsProvider>
    </BrowserRouter>
  )
}
