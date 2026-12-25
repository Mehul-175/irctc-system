import { Route, Routes } from 'react-router-dom'
import HomePage from '../pages/HomePage'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import VerifyOtpPage from '../pages/VerifyOtpPage'
import ProfilePage from '../pages/ProfilePage'
import ProtectedRoute from './ProtectedRoute'
import AdminLayout from '../components/admin/AdminLayout'
import AdminOverviewPage from '../pages/admin/AdminOverviewPage'
import StationsPage from '../pages/admin/StationsPage'
import TrainsPage from '../pages/admin/TrainsPage'
import SchedulesPage from '../pages/admin/SchedulesPage'

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/register/verify" element={<VerifyOtpPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="stations" element={<StationsPage />} />
          <Route path="trains" element={<TrainsPage />} />
          <Route path="schedules" element={<SchedulesPage />} />
        </Route>
      </Route>
      <Route path="*" element={<LoginPage />} />
    </Routes>
  )
}
