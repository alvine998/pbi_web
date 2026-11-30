import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import UserDetailPage from './pages/UserDetailPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import MediaPage from './pages/MediaPage';
import SocialMediaPage from './pages/SocialMediaPage';
import EventsPage from './pages/EventsPage';
import ForumPage from './pages/ForumPage';
import ForumDetailPage from './pages/ForumDetailPage';
import PollsPage from './pages/PollsPage';
import ChatPage from './pages/ChatPage';
import ActivityLogPage from './pages/ActivityLogPage';
import NewsPage from './pages/NewsPage';
import ProductFormPage from './pages/ProductFormPage';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import NotificationDetailPage from './pages/NotificationDetailPage';
import NotFoundPage from './pages/NotFoundPage';
import AspirationsPage from './pages/AspirationsPage';
import KycVerificationPage from './pages/KycVerificationPage';
import ProductCategoriesPage from './pages/ProductCategoriesPage';
import NewsDetailPage from './pages/NewsDetailPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import PrivacyPolicyPoshbloc from './pages/PrivacyPolicyPoshbloc';
import ChildSafetyStandardsPage from './pages/ChildSafetyStandardsPage';
import AppVersionPage from './pages/AppVersionPage';
import VolunteersPage from './pages/VolunteersPage';

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/users" element={<ProtectedRoute><UsersPage /></ProtectedRoute>} />
        <Route path="/users/:id" element={<ProtectedRoute><UserDetailPage /></ProtectedRoute>} />
        <Route path="/kyc" element={<ProtectedRoute><KycVerificationPage /></ProtectedRoute>} />
        <Route path="/products" element={<ProtectedRoute><ProductsPage /></ProtectedRoute>} />
        <Route path="/products/add" element={<ProtectedRoute><ProductFormPage /></ProtectedRoute>} />
        <Route path="/products/edit/:id" element={<ProtectedRoute><ProductFormPage /></ProtectedRoute>} />
        <Route path="/products/:id" element={<ProtectedRoute><ProductDetailPage /></ProtectedRoute>} />
        <Route path="/product/categories" element={<ProtectedRoute><ProductCategoriesPage /></ProtectedRoute>} />
        <Route path="/media" element={<ProtectedRoute><MediaPage /></ProtectedRoute>} />
        <Route path="/social-media" element={<ProtectedRoute><SocialMediaPage /></ProtectedRoute>} />
        <Route path="/app-version" element={<ProtectedRoute><AppVersionPage /></ProtectedRoute>} />
        <Route path="/events" element={<ProtectedRoute><EventsPage /></ProtectedRoute>} />
        <Route path="/forum" element={<ProtectedRoute><ForumPage /></ProtectedRoute>} />
        <Route path="/forum/:id" element={<ProtectedRoute><ForumDetailPage /></ProtectedRoute>} />
        <Route path="/polls" element={<ProtectedRoute><PollsPage /></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
        <Route path="/activity-log" element={<ProtectedRoute><ActivityLogPage /></ProtectedRoute>} />
        <Route path="/news" element={<ProtectedRoute><NewsPage /></ProtectedRoute>} />
        <Route path="/news/:id" element={<ProtectedRoute><NewsDetailPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
        <Route path="/notifications/:id" element={<ProtectedRoute><NotificationDetailPage /></ProtectedRoute>} />
        <Route path="/aspirations" element={<ProtectedRoute><AspirationsPage /></ProtectedRoute>} />
        <Route path="/volunteers" element={<ProtectedRoute><VolunteersPage /></ProtectedRoute>} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/privacy-policy-poshbloc" element={<PrivacyPolicyPoshbloc />} />
        <Route path="/child-safety" element={<ChildSafetyStandardsPage />} />
        <Route path="/child-safety-standards" element={<ChildSafetyStandardsPage />} />

        {/* 404 Page */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
