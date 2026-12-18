import React, { useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import {
  Menu,
  X,
  Server,
  ExternalLink,
  ChevronDown,
  LogOut,
  UserCog,
  Crown,
  ArrowLeftRight,
  Eye,
  Ban,
} from 'lucide-react'
import { useAdmin } from '../../context/AdminContext'
import { isSupabaseConfigured } from '../../services/supabaseProducts'
import { ADMIN_SECTIONS, sectionByPath } from '../../config/sections'
import type { AdminSectionKey } from '../../types/admin'
import { ApiInspectorDrawer } from './ApiInspectorDrawer'
import { ToastContainer } from '../common/ToastContainer'
import logoLight from '../../assets/images/logo-light.png'

interface NavItem {
  key: AdminSectionKey
  path: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number
}

interface NavGroup {
  title: string
  items: NavItem[]
}

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'AD'

export const AdminLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const {
    orderStats,
    reviews,
    questions,
    settings,
    backendConfig,
    apiLogs,
    setInspectorOpen,
    currentAdmin,
    isSuperAdmin,
    impersonator,
    isImpersonating,
    admins,
    canView,
    canEdit,
    switchAdmin,
    returnToImpersonator,
    logout,
  } = useAdmin()
  const location = useLocation()

  const pendingReviews = reviews.filter((r) => r.status === 'pending').length
  const unansweredQna = questions.filter((q) => !q.answer?.trim()).length
  const moderationCount = pendingReviews + unansweredQna

  const navGroups = useMemo<NavGroup[]>(() => {
    const badges: Partial<Record<AdminSectionKey, number>> = {
      orders: orderStats.pending,
      reviews: moderationCount,
    }
    const groups: NavGroup[] = []
    ADMIN_SECTIONS.forEach((section) => {
      if (!canView(section.key)) return
      let group = groups.find((g) => g.title === section.group)
      if (!group) {
        group = { title: section.group, items: [] }
        groups.push(group)
      }
      group.items.push({
        key: section.key,
        path: section.path,
        label: section.label,
        icon: section.icon,
        badge: badges[section.key],
      })
    })
    return groups
  }, [canView, orderStats.pending, moderationCount])

  const activeSection = sectionByPath(location.pathname)
  const currentTitle = activeSection?.label || 'Dashboard'
  const sectionLocked = Boolean(activeSection && !canView(activeSection.key))
  const viewOnly = Boolean(activeSection && canView(activeSection.key) && !canEdit(activeSection.key))

  const otherAdmins = admins.filter((a) => a.id !== currentAdmin?.id && a.status === 'active')

  const renderNav = (onSelect?: () => void) => (
    <div className="flex flex-col h-full bg-brand text-white">
      <div className="px-5 h-16 flex items-center justify-between border-b border-white/10 shrink-0">
        <NavLink to="/" onClick={onSelect} className="flex items-center min-w-0">
          <img
            src={logoLight}
            alt={settings.name || 'FunGearBD Logo'}
            className="h-9 w-auto max-w-[170px] object-contain select-none"
          />
        </NavLink>
        {onSelect && (
          <button
            type="button"
            onClick={onSelect}
            className="lg:hidden p-1 text-white/70 hover:text-white cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="px-3 mb-1.5 text-[11px] font-semibold text-white/45 tracking-wide">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map(({ path, label, icon: Icon, badge }) => (
                <li key={path}>
                  <NavLink
                    to={path}
                    end={path === '/'}
                    onClick={onSelect}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-accent text-brand font-semibold'
                          : 'text-white/80 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{label}</span>
                    </span>
                    {badge !== undefined && badge > 0 && (
                      <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-white/15 text-current tabular-nums shrink-0">
                        {badge}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 shrink-0">
        <a
          href={backendConfig.storefrontUrl || 'http://localhost:5173'}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/8 text-xs font-medium text-white/85 hover:bg-white/15 transition-colors whitespace-nowrap"
        >
          <span>Open Storefront</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </a>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen border-r border-slate-200">
        {renderNav()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="w-64 max-w-[85vw] h-full shrink-0 shadow-2xl">{renderNav(() => setMobileOpen(false))}</div>
          <div className="flex-1 bg-slate-950/40" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 font-medium hidden sm:inline whitespace-nowrap">Admin</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
              <h1 className="font-display font-bold text-slate-900 text-base truncate">
                {currentTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden xl:inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 font-mono whitespace-nowrap">
              {isSupabaseConfigured ? 'Supabase Live' : backendConfig.mode === 'api' ? 'Live API' : 'Local Sync'}
              <span aria-hidden="true">·</span>
              <span>{settings.maintenanceMode ? 'Maintenance On' : 'Storefront Live'}</span>
            </span>

            <button
              type="button"
              onClick={() => setInspectorOpen(true)}
              className="btn-secondary text-xs px-3 py-2 hidden sm:inline-flex"
            >
              <Server className="w-3.5 h-3.5 text-brand" />
              <span>API Payloads ({apiLogs.length})</span>
            </button>

            {/* User menu */}
            {currentAdmin && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 pl-1.5 pr-2 py-1.5 hover:bg-slate-50 cursor-pointer"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      isSuperAdmin ? 'bg-brand text-white' : 'bg-accent text-brand'
                    }`}
                  >
                    {initials(currentAdmin.name)}
                  </span>
                  <span className="hidden md:flex flex-col items-start leading-tight max-w-[130px]">
                    <span className="text-xs font-semibold text-slate-800 truncate w-full text-left">
                      {currentAdmin.name}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {isSuperAdmin ? 'Super Admin' : 'Sub Admin'}
                    </span>
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>

                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                    <div
                      className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white shadow-lg z-50 overflow-hidden"
                      role="menu"
                    >
                      <div className="px-4 py-3 border-b border-slate-100">
                        <p className="text-sm font-semibold text-slate-900 truncate">{currentAdmin.name}</p>
                        <p className="text-[11px] text-slate-500 font-mono truncate">{currentAdmin.email}</p>
                        <span
                          className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isSuperAdmin ? 'bg-brand text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {isSuperAdmin && <Crown className="w-3 h-3" />}
                          {isSuperAdmin ? 'SUPER ADMIN' : 'SUB ADMIN'}
                        </span>
                      </div>

                      {isImpersonating && impersonator && (
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false)
                            returnToImpersonator()
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-brand hover:bg-slate-50 cursor-pointer"
                        >
                          <ArrowLeftRight className="w-4 h-4" />
                          <span>Return to {impersonator.name}</span>
                        </button>
                      )}

                      {isSuperAdmin && (
                        <>
                          <NavLink
                            to="/admins"
                            onClick={() => setMenuOpen(false)}
                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <UserCog className="w-4 h-4" />
                            <span>Manage Admins &amp; Roles</span>
                          </NavLink>
                          {otherAdmins.length > 0 && (
                            <div className="border-t border-slate-100">
                              <p className="px-4 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                View dashboard as
                              </p>
                              <div className="max-h-44 overflow-y-auto">
                                {otherAdmins.map((a) => (
                                  <button
                                    key={a.id}
                                    type="button"
                                    onClick={() => {
                                      setMenuOpen(false)
                                      switchAdmin(a.id)
                                    }}
                                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                                      {initials(a.name)}
                                    </span>
                                    <span className="truncate">{a.name}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      <div className="border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false)
                            logout()
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {isImpersonating && impersonator && (
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-brand/20 bg-brand/5 px-4 py-2.5">
              <p className="text-xs font-medium text-brand flex items-center gap-2">
                <ArrowLeftRight className="w-4 h-4" />
                You are viewing the dashboard as <span className="font-bold">{currentAdmin?.name}</span>.
              </p>
              <button type="button" onClick={returnToImpersonator} className="btn-secondary text-xs px-3 py-1.5 self-start sm:self-auto">
                Return to {impersonator.name}
              </button>
            </div>
          )}

          {sectionLocked ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
              <Ban className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-800">You don't have access to this section</p>
              <p className="text-xs text-slate-500 mt-1">
                Ask the store owner to grant you access from Admins &amp; Roles.
              </p>
            </div>
          ) : (
            <>
              {viewOnly && (
                <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5">
                  <Eye className="w-4 h-4 text-amber-600 shrink-0" />
                  <p className="text-xs font-medium text-amber-800">
                    View-only access — you can browse this section but cannot make changes.
                  </p>
                </div>
              )}
              <Outlet />
            </>
          )}
        </main>
      </div>

      <ApiInspectorDrawer />
      <ToastContainer />
    </div>
  )
}
