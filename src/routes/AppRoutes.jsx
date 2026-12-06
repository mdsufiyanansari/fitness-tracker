import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { LoadingState } from '../components/common/LoadingState';

const Login = lazy(() => import('../pages/auth/Login'));
const Register = lazy(() => import('../pages/auth/Register'));
const ForgotPassword = lazy(() => import('../pages/auth/ForgotPassword'));
const ProfileSetup = lazy(() => import('../pages/auth/ProfileSetup'));

const Dashboard = lazy(() => import('../pages/Dashboard'));
const Activity = lazy(() => import('../pages/Activity'));
const Workouts = lazy(() => import('../pages/Workouts'));
const WorkoutDetail = lazy(() => import('../pages/WorkoutDetail'));
const Nutrition = lazy(() => import('../pages/Nutrition'));
const WaterTracker = lazy(() => import('../pages/WaterTracker'));
const SleepTracker = lazy(() => import('../pages/SleepTracker'));
const HealthMetrics = lazy(() => import('../pages/HealthMetrics'));
const Goals = lazy(() => import('../pages/Goals'));
const Challenges = lazy(() => import('../pages/Challenges'));
const Analytics = lazy(() => import('../pages/Analytics'));
const Notifications = lazy(() => import('../pages/Notifications'));
const Profile = lazy(() => import('../pages/Profile'));
const Settings = lazy(() => import('../pages/Settings'));

export function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl p-6">
          <LoadingState />
        </div>
      }
    >
      <Routes>
        {/* Public Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route
            path="/setup-profile"
            element={
              <ProtectedRoute>
                <ProfileSetup />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Protected App Routes */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/activity" element={<Activity />} />
          <Route path="/workouts" element={<Workouts />} />
          <Route path="/workout/:id" element={<WorkoutDetail />} />
          <Route path="/nutrition" element={<Nutrition />} />
          <Route path="/water" element={<WaterTracker />} />
          <Route path="/sleep" element={<SleepTracker />} />
          <Route path="/health-metrics" element={<HealthMetrics />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}
