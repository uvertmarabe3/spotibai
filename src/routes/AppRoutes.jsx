import React from 'react'
import { Routes, Route } from 'react-router-dom'

import MainLayout from '../components/layout/MainLayout'
import ProtectedRoute from './ProtectedRoute'
import AdminRoute from './AdminRoute'

import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import ForgotPassword from '../pages/auth/ForgotPassword'
import ResetPassword from '../pages/auth/ResetPassword'

import Home from '../pages/Home'
import Search from '../pages/Search'
import Library from '../pages/Library'
import LikedSongs from '../pages/LikedSongs'
import PlaylistDetail from '../pages/PlaylistDetail'
import NotFound from '../pages/NotFound'

import AdminDashboard from '../pages/admin/AdminDashboard'
import ManageSongs from '../pages/admin/ManageSongs'
import ManageUsers from '../pages/admin/ManageUsers'

// Centralized route table. Public auth routes live outside MainLayout;
// everything else shares the sidebar/topbar/player shell.
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/playlist/:id" element={<PlaylistDetail />} />

        <Route path="/library" element={<ProtectedRoute><Library /></ProtectedRoute>} />
        <Route path="/liked-songs" element={<ProtectedRoute><LikedSongs /></ProtectedRoute>} />

        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/songs" element={<AdminRoute><ManageSongs /></AdminRoute>} />
        <Route path="/admin/users" element={<AdminRoute><ManageUsers /></AdminRoute>} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
