import type { ComponentType } from 'react'
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  FolderTree,
  Megaphone,
  TicketPercent,
  MessageSquareText,
  FileText,
  Users,
  Settings,
  ShieldCheck,
} from 'lucide-react'
import type { AdminPermissions, AdminSectionKey, PermissionLevel } from '../types/admin'

export interface AdminSectionDef {
  key: AdminSectionKey
  label: string
  path: string
  group: string
  icon: ComponentType<{ className?: string }>
  description: string
  /** Only the super admin can ever see or configure this section. */
  superOnly?: boolean
}

/**
 * Single source of truth for dashboard sections.
 * Used by the sidebar navigation, the route guard, and the permission matrix.
 */
export const ADMIN_SECTIONS: AdminSectionDef[] = [
  {
    key: 'overview',
    label: 'Overview',
    path: '/',
    group: 'Operations',
    icon: LayoutDashboard,
    description: 'Store KPIs, revenue and order health.',
  },
  {
    key: 'orders',
    label: 'Orders',
    path: '/orders',
    group: 'Operations',
    icon: ShoppingBag,
    description: 'Process orders, update status and tracking.',
  },
  {
    key: 'customers',
    label: 'Customers',
    path: '/customers',
    group: 'Operations',
    icon: Users,
    description: 'View customer accounts, addresses and status.',
  },
  {
    key: 'products',
    label: 'Products & Stock',
    path: '/products',
    group: 'Catalog',
    icon: Package,
    description: 'Manage catalog products, pricing and inventory.',
  },
  {
    key: 'categories',
    label: 'Categories',
    path: '/categories',
    group: 'Catalog',
    icon: FolderTree,
    description: 'Organise categories and featured collections.',
  },
  {
    key: 'storefront',
    label: 'Banners & Hero',
    path: '/storefront-cms',
    group: 'Storefront Control',
    icon: Megaphone,
    description: 'Homepage hero, promo banners and trust strip.',
  },
  {
    key: 'content',
    label: 'Blogs, FAQs & Pages',
    path: '/content',
    group: 'Storefront Control',
    icon: FileText,
    description: 'Blog posts, FAQs and policy / static pages.',
  },
  {
    key: 'coupons',
    label: 'Coupons',
    path: '/coupons',
    group: 'Marketing & Care',
    icon: TicketPercent,
    description: 'Discount codes, usage limits and expiry.',
  },
  {
    key: 'reviews',
    label: 'Reviews & Q&A',
    path: '/reviews',
    group: 'Marketing & Care',
    icon: MessageSquareText,
    description: 'Moderate product reviews and answer questions.',
  },
  {
    key: 'settings',
    label: 'Settings & API',
    path: '/settings',
    group: 'Configuration',
    icon: Settings,
    description: 'Store profile, shipping, payments and API sync.',
  },
  {
    key: 'admins',
    label: 'Admins & Roles',
    path: '/admins',
    group: 'Configuration',
    icon: ShieldCheck,
    description: 'Create sub-admins and control their permissions.',
    superOnly: true,
  },
]

export const PERMISSION_LEVELS: PermissionLevel[] = ['none', 'view', 'edit']

export const PERMISSION_LABELS: Record<PermissionLevel, string> = {
  none: 'No access',
  view: 'View only',
  edit: 'Full edit',
}

/** All sections fully editable — the default for the super admin. */
export function fullPermissions(): AdminPermissions {
  return ADMIN_SECTIONS.reduce((acc, section) => {
    acc[section.key] = 'edit'
    return acc
  }, {} as AdminPermissions)
}

/** Everything blocked — the starting point for a brand new sub-admin. */
export function nonePermissions(): AdminPermissions {
  return ADMIN_SECTIONS.reduce((acc, section) => {
    acc[section.key] = 'none'
    return acc
  }, {} as AdminPermissions)
}

export function sectionByPath(pathname: string): AdminSectionDef | undefined {
  if (pathname === '/') return ADMIN_SECTIONS.find((s) => s.key === 'overview')
  return ADMIN_SECTIONS.find((s) => s.path !== '/' && pathname.startsWith(s.path))
}

/** The first section a user is allowed to view — used as the post-login landing page. */
export function firstAllowedPath(canView: (key: AdminSectionKey) => boolean): string {
  const match = ADMIN_SECTIONS.find((s) => !s.superOnly && canView(s.key))
  return match?.path ?? '/'
}
