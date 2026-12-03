import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { Bell, RefreshCw } from 'lucide-react'
import RoadixMark from '../../../02_BRANDING_AND_ASSETS/logos/roadix-mark.png'
import {
  ArrowLeftIcon,
  CloseIcon,
  LogOutIcon,
  MenuIcon,
  PhoneAlertIcon,
  StatusBadge,
  UserAvatar,
} from '../../components/ui/index.ts'
import { useToast } from '../../components/ui/toastStore.ts'
import type { StatusTone } from '../../design-system/tokens.ts'
import {
  listMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationRow,
} from '../app-data/roadixApi.ts'
import { useAuth } from '../auth/authContextStore.ts'
import { formatTimestampShort } from './workspaceFormatters.ts'

export interface WorkspaceNavItem {
  to: string
  label: string
  icon: ReactNode
  end?: boolean
}

export function AppShell({
  workspaceTitle,
  roleLabel,
  roleTone = 'info',
  accentBarClass,
  navItems,
  onRefresh,
  children,
}: {
  workspaceTitle: string
  roleLabel: string
  roleTone?: StatusTone
  accentBarClass: string
  navItems: readonly WorkspaceNavItem[]
  onRefresh?: () => Promise<void>
  children: ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState<NotificationRow[]>([])
  const [notifError, setNotifError] = useState<string | null>(null)
  const [refreshingNotifs, setRefreshingNotifs] = useState(false)
  const [refreshingData, setRefreshingData] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const popoverContainerRef = useRef<HTMLDivElement | null>(null)
  const { profile, signOut } = useAuth()
  const { pushToast } = useToast()
  const navigate = useNavigate()

  const loadNotifications = useCallback(async () => {
    if (!profile) return
    setRefreshingNotifs(true)
    try {
      const items = await listMyNotifications(profile.id)
      setNotifications(items)
      setNotifError(null)
    } catch (err) {
      setNotifError(
        err instanceof Error ? err.message : 'Unable to fetch notifications.',
      )
    } finally {
      setRefreshingNotifs(false)
    }
  }, [profile])

  useEffect(() => {
    if (!profile) return
    let active = true
    void listMyNotifications(profile.id)
      .then((items) => {
        if (!active) return
        setNotifications(items)
        setNotifError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setNotifError(
          err instanceof Error ? err.message : 'Unable to fetch notifications.',
        )
      })
    return () => {
      active = false
    }
  }, [profile])

  useEffect(() => {
    if (!notificationsOpen) return
    function handleOutsideClick(event: MouseEvent) {
      if (
        popoverContainerRef.current &&
        !popoverContainerRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false)
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setNotificationsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    window.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      window.removeEventListener('keydown', handleEscape)
    }
  }, [notificationsOpen])

  useEffect(() => {
    if (!sidebarOpen) return
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => {
      window.removeEventListener('keydown', handleEscape)
    }
  }, [sidebarOpen])

  const unreadCount = notifications.filter((n) => !n.is_read).length

  async function handleMarkRead(id: string) {
    try {
      await markNotificationRead(id)
      setNotifications((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, is_read: true } : item,
        ),
      )
    } catch (err) {
      setNotifError(
        err instanceof Error ? err.message : 'Unable to mark notification read.',
      )
    }
  }

  async function handleMarkAllRead() {
    if (!profile) return
    try {
      await markAllNotificationsRead(profile.id)
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
    } catch (err) {
      setNotifError(
        err instanceof Error ? err.message : 'Unable to update notifications.',
      )
    }
  }

  async function handleManualRefresh() {
    if (!onRefresh || refreshingData) return
    setRefreshingData(true)
    try {
      await Promise.all([onRefresh(), loadNotifications()])
    } finally {
      setRefreshingData(false)
    }
  }

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      navigate('/login')
    } catch (err) {
      pushToast({
        title: 'Sign-out failed',
        description:
          err instanceof Error ? err.message : 'Unable to complete sign-out.',
        variant: 'error',
      })
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-porcelain text-chassis">
      {sidebarOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-chassis/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        aria-label={`${workspaceTitle} navigation`}
        className={[
          'fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col justify-between border-r border-border-subtle bg-surface text-chassis transition-transform duration-200 ease-[var(--ease-drawer)] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
        id="workspace-sidebar"
      >
        <div>
          <div className={`h-1 w-full ${accentBarClass}`} />

          <div className="flex h-16 items-center justify-between border-b border-border-subtle px-5">
            <Link
              className="flex min-h-11 items-center gap-2.5 rounded-xl no-underline"
              to="/"
            >
              <img
                alt="ROADIX"
                className="h-8 w-8 shrink-0 object-contain"
                height="32"
                src={RoadixMark}
                width="32"
              />
              <div>
                <span className="block font-display text-sm font-extrabold tracking-[-0.02em] text-chassis">
                  ROADIX
                </span>
                <span className="block text-[11px] font-medium text-ink-subtle">
                  {workspaceTitle}
                </span>
              </div>
            </Link>

            <button
              aria-label="Close navigation menu"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-ink-muted hover:bg-porcelain hover:text-chassis lg:hidden"
              onClick={() => setSidebarOpen(false)}
              type="button"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>

          <nav className="space-y-1 px-3 py-4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                className={({ isActive }) =>
                  [
                    'flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold no-underline transition-[background-color,color] duration-150',
                    isActive
                      ? 'bg-porcelain text-chassis ring-1 ring-border-strong shadow-2xs'
                      : 'text-ink-muted hover:bg-porcelain/70 hover:text-chassis',
                  ].join(' ')
                }
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                to={item.to}
              >
                <span className="shrink-0">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="border-t border-border-subtle p-3.5">
          {profile && (
            <div className="mb-3 flex items-center gap-3 rounded-2xl border border-border-subtle bg-porcelain px-3 py-2.5">
              <UserAvatar
                avatarUrl={profile.avatarUrl}
                fullName={profile.fullName}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-xs font-bold text-chassis">
                  {profile.fullName}
                </p>
                <p className="truncate text-[11px] text-ink-subtle">
                  {profile.email ?? roleLabel}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Link
              className="flex min-h-10 flex-1 items-center gap-1.5 rounded-xl border border-border-strong bg-white px-3 py-2 text-xs font-semibold text-chassis no-underline hover:bg-porcelain"
              to="/"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5 shrink-0" />
              <span>Homepage</span>
            </Link>

            <button
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border-strong bg-porcelain px-3 py-2 text-xs font-semibold text-chassis hover:bg-surface-subtle disabled:opacity-60"
              disabled={signingOut}
              onClick={() => void handleSignOut()}
              type="button"
            >
              <LogOutIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{signingOut ? 'Signing out…' : 'Sign out'}</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface/95 backdrop-blur-sm">
          <div className="flex h-16 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                aria-controls="workspace-sidebar"
                aria-expanded={sidebarOpen}
                aria-label={
                  sidebarOpen
                    ? 'Close workspace navigation'
                    : 'Open workspace navigation'
                }
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-surface text-chassis hover:bg-surface-subtle lg:hidden"
                onClick={() => setSidebarOpen((open) => !open)}
                type="button"
              >
                <MenuIcon className="h-5 w-5" />
              </button>

              <span className="font-display text-sm font-bold text-chassis sm:text-base">
                {workspaceTitle}
              </span>
              <span className="hidden sm:inline-flex">
                <StatusBadge tone={roleTone}>{roleLabel}</StatusBadge>
              </span>
            </div>

            <div
              ref={popoverContainerRef}
              className="relative flex items-center gap-2"
            >
              {onRefresh && (
                <button
                  aria-label="Refresh workspace data"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-border-strong bg-surface text-chassis hover:bg-surface-subtle disabled:opacity-60"
                  disabled={refreshingData}
                  onClick={() => void handleManualRefresh()}
                  type="button"
                >
                  <RefreshCw
                    className={[
                      'h-3.5 w-3.5',
                      refreshingData ? 'animate-spin' : '',
                    ].join(' ')}
                  />
                </button>
              )}

              <button
                aria-expanded={notificationsOpen}
                aria-label="Open notifications"
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-border-strong bg-surface px-3 py-2 text-xs font-semibold text-chassis hover:bg-surface-subtle"
                onClick={() => {
                  const nextOpen = !notificationsOpen
                  setNotificationsOpen(nextOpen)
                  if (nextOpen) {
                    void loadNotifications()
                  }
                }}
                type="button"
              >
                <Bell className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Updates</span>
                <span
                  className={[
                    'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums',
                    unreadCount > 0
                      ? 'bg-crimson text-white'
                      : 'bg-surface-subtle text-ink-muted',
                  ].join(' ')}
                >
                  {unreadCount}
                </span>
              </button>

              <a
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-crimson-border bg-crimson-soft px-3 py-2 text-xs font-bold text-crimson-hover no-underline hover:bg-crimson hover:text-white"
                href="tel:999"
              >
                <PhoneAlertIcon className="h-3.5 w-3.5" />
                <span className="tabular-nums">999</span>
              </a>

              {notificationsOpen && (
                <section
                  aria-label="Live notifications"
                  className="roadix-step-enter absolute right-0 top-14 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-border-strong bg-surface p-4 shadow-[var(--shadow-card-hover)] sm:w-96"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-2.5">
                    <h2 className="font-display text-sm font-bold text-chassis">
                      Notifications ({unreadCount} unread)
                    </h2>
                    <div className="flex items-center gap-1.5">
                      {unreadCount > 0 && (
                        <button
                          className="cursor-pointer text-xs font-semibold text-cat-tire-ink hover:underline"
                          onClick={() => void handleMarkAllRead()}
                          type="button"
                        >
                          Mark all read
                        </button>
                      )}
                      <button
                        aria-label="Refresh notifications"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-surface-subtle"
                        disabled={refreshingNotifs}
                        onClick={() => void loadNotifications()}
                        type="button"
                      >
                        <RefreshCw
                          className={[
                            'h-3.5 w-3.5',
                            refreshingNotifs ? 'animate-spin' : '',
                          ].join(' ')}
                        />
                      </button>
                      <button
                        aria-label="Close notifications"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-surface-subtle"
                        onClick={() => setNotificationsOpen(false)}
                        type="button"
                      >
                        <CloseIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {notifError && (
                    <p className="mt-2 text-xs text-crimson-hover">
                      {notifError}
                    </p>
                  )}

                  {notifications.length === 0 ? (
                    <p className="py-6 text-center text-xs text-ink-muted">
                      No database notifications yet.
                    </p>
                  ) : (
                    <ul className="mt-2.5 max-h-72 space-y-2 overflow-y-auto">
                      {notifications.map((item) => (
                        <li key={item.id}>
                          <button
                            className={[
                              'w-full cursor-pointer rounded-xl border p-3 text-left transition-[background-color] duration-150',
                              item.is_read
                                ? 'border-border-subtle bg-porcelain text-ink-muted'
                                : 'border-cat-tire-border bg-cat-tire-soft/50 text-chassis',
                            ].join(' ')}
                            onClick={() => void handleMarkRead(item.id)}
                            type="button"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-xs font-bold">
                                {item.title}
                              </span>
                              <span className="text-[11px] text-ink-subtle tabular-nums">
                                {formatTimestampShort(item.created_at)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-5">{item.body}</p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}
            </div>
          </div>
        </header>

        <main
          className="flex-1 px-4 py-7 sm:px-6 lg:px-8"
          id="main-content"
        >
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
