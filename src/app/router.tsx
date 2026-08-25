import {
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

import App from './App'

import {
  AdminApp,
} from '../admin/AdminApp'

import {
  AdminRoute,
} from '../admin/auth/AdminRoute'

import {
  ProtectedRoute,
} from '../features/auth/components/ProtectedRoute'

import {
  AccountPage,
} from '../features/auth/pages/AccountPage'

import {
  SignInPage,
} from '../features/auth/pages/SignInPage'

import {
  SignUpPage,
} from '../features/auth/pages/SignUpPage'

import {
  ExplorePage,
} from '../features/discovery/pages/ExplorePage'

import {
  MapPage,
} from '../features/discovery/pages/MapPage'

import {
  ImDownPage,
} from '../features/discovery/pages/ImDownPage'

import {
  MyPlansPage,
} from '../features/plans/pages/MyPlansPage'

import {
  CreatePlanPage,
} from '../features/plans/pages/CreatePlanPage'

import {
  EditPlanPage,
} from '../features/plans/pages/EditPlanPage'

import {
  PlanDetailPage,
} from '../features/plans/pages/PlanDetailPage'

import {
  MessagesPage,
} from '../features/messages/pages/MessagesPage'

import {
  NotificationsPage,
} from '../features/notifications/pages/NotificationsPage'

import {
  ProfilePage,
} from '../features/profile/pages/ProfilePage'

import {
  PublicProfilePage,
} from '../features/profile/pages/PublicProfilePage'

import {
  GroupsPage,
} from '../features/groups/pages/GroupsPage'

import {
  ProPage,
} from '../features/subscriptions/pages/ProPage'

export function AppRouter() {
  return (
    <Routes>
      <Route
        path="/"
        element={<App />}
      />

      <Route
        path="/signup"
        element={<SignUpPage />}
      />

      <Route
        path="/signin"
        element={<SignInPage />}
      />

      <Route
        path="/account"
        element={
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/users/:userId"
        element={
          <ProtectedRoute>
            <PublicProfilePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/explore"
        element={<ExplorePage />}
      />

      <Route
        path="/map"
        element={<MapPage />}
      />

      <Route
        path="/down"
        element={
          <ProtectedRoute>
            <ImDownPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-plans"
        element={
          <ProtectedRoute>
            <MyPlansPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/plans/new"
        element={
          <ProtectedRoute>
            <CreatePlanPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/plans/:planId"
        element={
          <ProtectedRoute>
            <PlanDetailPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/plans/:planId/edit"
        element={
          <ProtectedRoute>
            <EditPlanPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/messages"
        element={
          <ProtectedRoute>
            <MessagesPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/groups"
        element={
          <ProtectedRoute>
            <GroupsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/pro"
        element={
          <ProtectedRoute>
            <ProPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/*"
        element={
          <AdminRoute>
            <AdminApp />
          </AdminRoute>
        }
      />

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />
    </Routes>
  )
}
