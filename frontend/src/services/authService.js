import { ensureSeededStorage, hashPassword, readStorage, removeStorage, STORAGE_KEYS, writeStorage } from './storageService'

/**
 * Role-based Auth & Authorization service.
 * Designed around Redux + localStorage today with clean async-ready methods
 * so a REST/MongoDB backend can replace storage calls without changing UI components.
 */

export const isCustomerUser = (user) => Boolean(user && user.role === 'customer' && user.status !== 'blocked')

export const getDashboardHomePath = (user) => {
  if (!user) return '/login'
  return '/account'
}

export const authenticateUser = ({ email, password }) => {
  ensureSeededStorage()
  const cleanEmail = String(email || '').trim().toLowerCase()
  const users = readStorage(STORAGE_KEYS.USERS, [])
  const credentials = readStorage(STORAGE_KEYS.CREDENTIALS, {})

  const found = users.find((u) => u.email?.toLowerCase() === cleanEmail && u.role === 'customer')
  if (!found) {
    return { success: false, errorKey: 'authInvalidCredentials', error: 'Invalid email or password.' }
  }
  if (found.status === 'blocked') {
    return { success: false, errorKey: 'authAccountSuspended', error: 'This account has been suspended. Contact support.' }
  }
  const expectedHash = credentials[cleanEmail]
  if (!expectedHash || expectedHash !== hashPassword(password)) {
    return { success: false, errorKey: 'authInvalidCredentials', error: 'Invalid email or password.' }
  }

  const token = `fg_jwt_${found.role}_${found.id}_${Date.now()}`
  writeStorage(STORAGE_KEYS.USER, found)
  writeStorage(STORAGE_KEYS.TOKEN, token)
  return { success: true, user: found, token }
}

export const registerCustomerAccount = ({ name, email, password, phone = '' }) => {
  ensureSeededStorage()
  const cleanEmail = String(email || '').trim().toLowerCase()
  const users = readStorage(STORAGE_KEYS.USERS, [])
  const credentials = readStorage(STORAGE_KEYS.CREDENTIALS, {})

  if (users.some((u) => u.email?.toLowerCase() === cleanEmail)) {
    return { success: false, errorKey: 'authEmailExists', error: 'An account with this email already exists.' }
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    name: String(name || '').trim() || cleanEmail.split('@')[0],
    email: cleanEmail,
    phone: String(phone || '').trim(),
    role: 'customer',
    status: 'active',
    bio: '',
    joinedAt: new Date().toISOString(),
    addresses: [],
  }

  const nextUsers = [newUser, ...users]
  const nextCredentials = { ...credentials, [cleanEmail]: hashPassword(password) }
  writeStorage(STORAGE_KEYS.USERS, nextUsers)
  writeStorage(STORAGE_KEYS.CREDENTIALS, nextCredentials)

  const token = `fg_jwt_customer_${newUser.id}_${Date.now()}`
  writeStorage(STORAGE_KEYS.USER, newUser)
  writeStorage(STORAGE_KEYS.TOKEN, token)

  return { success: true, user: newUser, token, users: nextUsers }
}

export const verifyAndChangePassword = ({ userId, email, currentPassword, newPassword }) => {
  ensureSeededStorage()
  const cleanEmail = String(email || '').trim().toLowerCase()
  const credentials = readStorage(STORAGE_KEYS.CREDENTIALS, {})
  const users = readStorage(STORAGE_KEYS.USERS, [])

  const target = users.find((u) => u.id === userId || u.email?.toLowerCase() === cleanEmail)
  if (!target) {
    return { success: false, errorKey: 'authUserNotFound', error: 'User account not found.' }
  }

  const targetEmail = target.email.toLowerCase()
  if (credentials[targetEmail] !== hashPassword(currentPassword)) {
    return { success: false, errorKey: 'authCurrentPassWrong', error: 'Current password is incorrect.' }
  }

  if (String(newPassword || '').length < 6) {
    return { success: false, errorKey: 'newPasswordMin6', error: 'New password must be at least 6 characters.' }
  }

  const nextCredentials = { ...credentials, [targetEmail]: hashPassword(newPassword) }
  writeStorage(STORAGE_KEYS.CREDENTIALS, nextCredentials)
  return { success: true }
}

export const clearAuthSession = () => {
  removeStorage(STORAGE_KEYS.USER)
  removeStorage(STORAGE_KEYS.TOKEN)
}

/**
 * Authorization guard for service/data mutations.
 */
export const requireRole = (user, allowedRoles = ['customer']) => {
  if (!user) throw new Error('Authentication required')
  if (user.status === 'blocked') throw new Error('Account suspended')
  if (!allowedRoles.includes(user.role)) throw new Error('Forbidden: insufficient permissions')
  return true
}
