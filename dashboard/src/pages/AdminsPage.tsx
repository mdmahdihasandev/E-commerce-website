import React, { useMemo, useState } from 'react'
import {
  Plus,
  X,
  ShieldCheck,
  UserCog,
  Trash2,
  Pencil,
  Power,
  LogIn,
  Users,
  CheckCircle2,
  Ban,
  Eye,
  Edit3,
  Crown,
} from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { ADMIN_SECTIONS, nonePermissions, PERMISSION_LABELS, PERMISSION_LEVELS } from '../config/sections'
import type { AdminSectionDef } from '../config/sections'
import { formatShortDate, formatTimeAgo } from '../utils/format'
import type { AdminAccount, AdminPermissions, AdminSectionKey, PermissionLevel } from '../types/admin'

const newAdminDraft = (): AdminAccount => ({
  id: `adm-${Date.now()}`,
  name: '',
  email: '',
  password: '',
  role: 'sub',
  status: 'active',
  permissions: nonePermissions(),
  createdAt: new Date().toISOString(),
})

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'AD'

export const AdminsPage: React.FC = () => {
  const { admins, currentAdmin, isSuperAdmin, saveAdmin, deleteAdmin, updateAdminStatus, switchAdmin, notify } =
    useAdmin()

  const [editing, setEditing] = useState<{ admin: AdminAccount; isNew: boolean } | null>(null)
  const [saving, setSaving] = useState(false)

  const subAdmins = useMemo(() => admins.filter((a) => a.role === 'sub'), [admins])

  const groupedSections = useMemo(() => {
    const map = new Map<string, AdminSectionDef[]>()
    ADMIN_SECTIONS.filter((s) => !s.superOnly).forEach((s) => {
      const list = map.get(s.group) ?? []
      list.push(s)
      map.set(s.group, list)
    })
    return Array.from(map.entries())
  }, [])

  if (!isSuperAdmin) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
        <Ban className="w-8 h-8 text-slate-300 mx-auto mb-2" />
        <p className="text-sm font-semibold text-slate-800">Super admin only</p>
        <p className="text-xs text-slate-500 mt-1">
          Only the store owner can manage admin accounts and permissions.
        </p>
      </div>
    )
  }

  const openNew = () => setEditing({ admin: newAdminDraft(), isNew: true })
  const openEdit = (admin: AdminAccount) => setEditing({ admin: { ...admin }, isNew: false })

  const setPermission = (key: AdminSectionKey, level: PermissionLevel) => {
    setEditing((prev) =>
      prev ? { ...prev, admin: { ...prev.admin, permissions: { ...prev.admin.permissions, [key]: level } } } : prev
    )
  }

  const setAllPermissions = (level: PermissionLevel) => {
    setEditing((prev) => {
      if (!prev) return prev
      const next = { ...prev.admin.permissions }
      ADMIN_SECTIONS.forEach((s) => {
        if (!s.superOnly) next[s.key] = level
      })
      return { ...prev, admin: { ...prev.admin, permissions: next } }
    })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    const { admin, isNew } = editing

    const name = admin.name.trim()
    const email = admin.email.trim().toLowerCase()
    if (!name || !email) {
      notify('error', 'Missing details', 'Name and email are required.')
      return
    }
    const clash = admins.find((a) => a.email.toLowerCase() === email && a.id !== admin.id)
    if (clash) {
      notify('error', 'Email in use', `${email} is already assigned to another admin.`)
      return
    }

    setSaving(true)
    try {
      await saveAdmin({ ...admin, name, email, role: 'sub' }, isNew)
      setEditing(null)
    } finally {
      setSaving(false)
    }
  }

  const permissionSummary = (perms: AdminPermissions) => {
    const edit = ADMIN_SECTIONS.filter((s) => !s.superOnly && perms[s.key] === 'edit').length
    const view = ADMIN_SECTIONS.filter((s) => !s.superOnly && perms[s.key] === 'view').length
    const none = ADMIN_SECTIONS.filter((s) => !s.superOnly && perms[s.key] === 'none').length
    return { edit, view, none }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <UserCog className="w-5 h-5 text-brand" />
            Admins &amp; Roles ({subAdmins.length})
          </h2>
          <p className="text-xs text-slate-500">
            Add sub-admins and decide exactly which sections they can view or edit.
          </p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary text-xs">
          <Plus className="w-4 h-4" />
          <span>Add Admin</span>
        </button>
      </div>

      {/* Super admin card */}
      {currentAdmin && (
        <div className="rounded-xl border border-brand/20 bg-brand/5 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-white font-bold">
              {initials(currentAdmin.name)}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-slate-900 truncate">{currentAdmin.name}</p>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">
                  <Crown className="w-3 h-3" />
                  SUPER ADMIN
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono truncate">{currentAdmin.email}</p>
            </div>
          </div>
          <p className="text-xs text-slate-500 sm:ml-auto sm:text-right">
            Full access to every section — this account cannot be removed or disabled.
          </p>
        </div>
      )}

      {/* Sub-admin list */}
      {subAdmins.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-800">No sub-admins yet</p>
          <p className="text-xs text-slate-500 mt-1">Create your first admin and assign their sections.</p>
          <button type="button" onClick={openNew} className="btn-secondary text-xs mt-3">
            Add Admin
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {subAdmins.map((admin) => {
            const summary = permissionSummary(admin.permissions)
            const disabled = admin.status === 'disabled'
            return (
              <div
                key={admin.id}
                className={`rounded-xl border bg-white p-4 flex flex-col gap-4 ${
                  disabled ? 'border-slate-200 opacity-80' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold ${
                      disabled ? 'bg-slate-200 text-slate-500' : 'bg-accent text-brand'
                    }`}
                  >
                    {initials(admin.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900 truncate">{admin.name}</p>
                    <p className="text-xs text-slate-500 font-mono truncate">{admin.email}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      disabled ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${disabled ? 'bg-slate-400' : 'bg-emerald-500'}`}
                    />
                    {disabled ? 'DISABLED' : 'ACTIVE'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 font-semibold text-emerald-700">
                    <Edit3 className="w-3 h-3" />
                    {summary.edit} can edit
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-1 font-semibold text-sky-700">
                    <Eye className="w-3 h-3" />
                    {summary.view} view-only
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-semibold text-slate-500">
                    <Ban className="w-3 h-3" />
                    {summary.none} blocked
                  </span>
                </div>

                <p className="text-[11px] text-slate-400">
                  {admin.lastLoginAt ? `Last login ${formatTimeAgo(admin.lastLoginAt)}` : 'Never signed in'}
                  <span aria-hidden="true"> · </span>
                  Added {formatShortDate(admin.createdAt)}
                </p>

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => openEdit(admin)}
                    className="btn-secondary text-xs px-2.5 py-1.5 flex-1 justify-center"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Permissions</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateAdminStatus(admin.id, disabled ? 'active' : 'disabled')}
                    className="btn-secondary text-xs px-2.5 py-1.5"
                    title={disabled ? 'Enable account' : 'Disable account'}
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => switchAdmin(admin.id)}
                    className="btn-secondary text-xs px-2.5 py-1.5"
                    title="View dashboard as this admin"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteAdmin(admin.id)}
                    className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Delete admin"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add / Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand" />
                <h3 className="text-base font-bold text-slate-900">
                  {editing.isNew ? 'Add New Admin' : `Edit ${editing.admin.name}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Full name</label>
                  <input
                    required
                    value={editing.admin.name}
                    onChange={(e) => setEditing({ ...editing, admin: { ...editing.admin, name: e.target.value } })}
                    placeholder="e.g. Rifat Karim"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">Email address</label>
                  <input
                    type="email"
                    required
                    value={editing.admin.email}
                    onChange={(e) => setEditing({ ...editing, admin: { ...editing.admin, email: e.target.value } })}
                    placeholder="name@fungearbd.com"
                    className="input-field"
                  />
                </div>
                {editing.isNew && (
                  <div className="sm:col-span-2">
                    <label className="label-field">Initial sign-in password</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={editing.admin.password}
                      onChange={(e) => setEditing({ ...editing, admin: { ...editing.admin, password: e.target.value } })}
                      placeholder="At least 8 characters"
                      className="input-field"
                    />
                  </div>
                )}
                <div>
                  <label className="label-field">Account status</label>
                  <select
                    value={editing.admin.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        admin: { ...editing.admin, status: e.target.value as AdminAccount['status'] },
                      })
                    }
                    className="input-field"
                  >
                    <option value="active">Active — can sign in</option>
                    <option value="disabled">Disabled — sign-in blocked</option>
                  </select>
                </div>
              </div>

              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                A new sub-admin account is created in Supabase Auth with this initial password. Passwords are never saved in the dashboard role table. If email confirmation is enabled in Supabase, ask the admin to confirm the account email before signing in.
              </p>

              {/* Permission matrix */}
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Section access</h4>
                    <p className="text-[11px] text-slate-500">
                      Choose what this admin can see and do in each section.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAllPermissions('edit')}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Grant all
                    </button>
                    <button
                      type="button"
                      onClick={() => setAllPermissions('view')}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      All view-only
                    </button>
                    <button
                      type="button"
                      onClick={() => setAllPermissions('none')}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Clear all
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {groupedSections.map(([group, sections]) => (
                    <div key={group} className="px-4 py-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-2">
                        {group}
                      </p>
                      <div className="space-y-2">
                        {sections.map((section) => {
                          const level = editing.admin.permissions[section.key] ?? 'none'
                          return (
                            <div
                              key={section.key}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-800">{section.label}</p>
                                <p className="text-[11px] text-slate-500">{section.description}</p>
                              </div>
                              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0 self-start sm:self-auto">
                                {PERMISSION_LEVELS.map((lvl) => (
                                  <button
                                    key={lvl}
                                    type="button"
                                    onClick={() => setPermission(section.key, lvl)}
                                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                                      level === lvl
                                        ? lvl === 'none'
                                          ? 'bg-white text-slate-500 shadow-sm'
                                          : lvl === 'view'
                                          ? 'bg-white text-sky-700 shadow-sm'
                                          : 'bg-white text-emerald-700 shadow-sm'
                                        : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                  >
                                    {PERMISSION_LABELS[lvl]}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-4 border-t border-slate-200">
                <button type="button" onClick={() => setEditing(null)} className="btn-secondary text-xs justify-center">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary text-xs px-5 justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                  {saving ? 'Saving...' : editing.isNew ? 'Create Admin' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminsPage
