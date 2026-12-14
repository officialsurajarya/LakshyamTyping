import React, { Suspense, lazy } from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import RouteSeo from './components/RouteSeo.jsx';

const HomePage = lazy(() => import('./pages/HomePage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'));
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));
const AcademyPage = lazy(() => import('./pages/AcademyPage.jsx'));
const LessonDetailPage = lazy(() => import('./pages/LessonDetailPage.jsx'));
const PracticePage = lazy(() => import('./pages/PracticePage.jsx'));
const GamesPage = lazy(() => import('./pages/GamesPage.jsx'));
const GamePlayPage = lazy(() => import('./pages/GamePlayPage.jsx'));
const AITutorPage = lazy(() => import('./pages/AITutorPage.jsx'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage.jsx'));
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage.jsx'));
const CertificatesPage = lazy(() => import('./pages/CertificatesPage.jsx'));
const VerifyCertificatePage = lazy(() => import('./pages/VerifyCertificatePage.jsx'));
const KeyboardCenterPage = lazy(() => import('./pages/KeyboardCenterPage.jsx'));
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage.jsx'));

const PageLoader = () => (
  <div className="text-center py-5">
    <Spinner animation="border" variant="primary" />
  </div>
);

const DefaultRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <PageLoader />;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <HomePage />;
};

const isFileProtocol = typeof window !== 'undefined' && window.location.protocol === 'file:';
const Router = isFileProtocol ? HashRouter : BrowserRouter;

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <RouteSeo />
          <AppLayout>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<DefaultRoute />} />
                <Route path="/home" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/academy" element={<AcademyPage />} />
                <Route path="/academy/:slug" element={<LessonDetailPage />} />
                <Route path="/practice" element={<PracticePage />} />
                <Route path="/test" element={<PracticePage initialSessionType="test" />} />
                <Route path="/games" element={<GamesPage />} />
                <Route path="/games/:slug" element={<GamePlayPage />} />
                <Route path="/ai-tutor" element={<AITutorPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/leaderboard" element={<LeaderboardPage />} />
                <Route path="/certificates" element={<CertificatesPage />} />
                <Route path="/verify" element={<VerifyCertificatePage />} />
                <Route path="/verify/:certificateId" element={<VerifyCertificatePage />} />
                <Route path="/keyboard-center" element={<KeyboardCenterPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </AppLayout>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
