import React, { useEffect, useState } from 'react'
import { supabase } from '../../supabaseClient'
import Loader from '../../components/common/Loader'
import { toast } from 'react-toastify'
import { getInitials } from '../../utils/format'

// Admin screen to view all registered users and toggle admin access.
// Relies on RLS: only rows the caller is allowed to update will change.
export default function ManageUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
    if (error) toast.error('Could not load users')
    setUsers(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const toggleAdmin = async (u) => {
    const { error } = await supabase.from('profiles').update({ is_admin: !u.is_admin }).eq('id', u.id)
    if (error) {
      toast.error('Could not update user — check your admin RLS policy')
      return
    }
    setUsers((prev) => prev.map((p) => (p.id === u.id ? { ...p, is_admin: !p.is_admin } : p)))
    toast.success(`${u.username} is ${!u.is_admin ? 'now' : 'no longer'} an admin`)
  }

  if (loading) return <Loader fullPage />

  return (
    <div className="fade-in">
      <h1 className="h3 fw-bold mb-4">Manage Users</h1>

      {users.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-people"></i>
          <p className="mb-0">No users found.</p>
        </div>
      ) : (
        <table className="song-table">
          <thead>
            <tr>
              <th>User</th>
              <th className="d-none d-md-table-cell">Email</th>
              <th className="d-none d-lg-table-cell">Joined</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="song-row">
                <td>
                  <div className="d-flex align-items-center gap-2">
                    <span className="avatar-circle">{getInitials(u.username)}</span>
                    <span className="song-row-title">{u.username}</span>
                    {u.is_admin && <span className="badge bg-success ms-1">Admin</span>}
                  </div>
                </td>
                <td className="d-none d-md-table-cell">{u.email}</td>
                <td className="d-none d-lg-table-cell">{new Date(u.created_at).toLocaleDateString()}</td>
                <td className="text-end">
                  <button className="btn-pill btn-pill-outline py-1 px-3" onClick={() => toggleAdmin(u)}>
                    {u.is_admin ? 'Revoke Admin' : 'Make Admin'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
