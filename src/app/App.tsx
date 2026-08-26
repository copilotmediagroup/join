import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Compass,
  Home,
  LogOut,
  Map,
  MessageCircle,
  Plus,
  Search,
  Settings,
  UserRound,
  Zap,
} from 'lucide-react'

import {
  useLocation,
  useNavigate,
} from 'react-router-dom'

import {
  AppShell,
} from '../components/layout/AppShell'


import { useAuth } from '../features/auth/useAuth'
import { useUserLocation } from '../features/location/hooks/useUserLocation'
import { CityPicker } from '../features/location/components/CityPicker'

import { CityTimelineRail } from '../features/location/components/CityTimelineRail'

import {
  CityTimeline,
  type TimelineFilter,
} from '../features/plans/components/CityTimeline'

import {
  CityPulse,
} from '../features/location/components/CityPulse'

import './App.css'

const navItems = [
  {
    label: 'Home',
    icon: Home,
    path: '/',
  },
  {
    label: 'Explore',
    icon: Compass,
    path: '/explore',
  },
  {
    label: 'Map',
    icon: Map,
    path: '/map',
  },
  {
    label: "I'm Down",
    icon: Zap,
    path: '/down',
  },
  {
    label: 'My Plans',
    icon: CalendarDays,
    path: '/my-plans',
  },
  {
    label: 'Messages',
    icon: MessageCircle,
    path: '/messages',
  },
  {
    label: 'Notifications',
    icon: Bell,
    path: '/notifications',
    badge: '3',
  },
  {
    label: 'Profile',
    icon: UserRound,
    path: '/profile',
  },
]

const timelineFilters:
  TimelineFilter[] = [
    'All',
    'Today',
    'Tonight',
    'This Weekend',
    'Sports',
    'Outdoors',
    'Food & Drinks',
    'Music',
    'Games',
  ]

const groups = [
  ['🏀', 'Tampa Hoopers', '128 members'],
  ['☕', 'Cafe Crew', '68 members'],
  ['🌴', 'Weekend Warriors', '54 members'],
]

export default function App() {
  const navigate =
    useNavigate()

  const routeLocation =
    useLocation()

  const [
    activeFilter,
    setActiveFilter,
  ] =
    useState<TimelineFilter>(
      'All',
    )

  const {
    user,
    signOut,
  } = useAuth()

  const [
    accountMenuOpen,
    setAccountMenuOpen,
  ] = useState(false)

  const accountMenuRef =
    useRef<HTMLDivElement | null>(
      null,
    )

  const displayName =
    typeof user?.user_metadata
      ?.display_name === 'string'
      && user.user_metadata
        .display_name.trim()
      ? user.user_metadata
          .display_name.trim()
      : 'JOIN Member'

  const avatarUrl =
    typeof user?.user_metadata
      ?.avatar_url === 'string'
      && user.user_metadata
        .avatar_url.trim()
      ? user.user_metadata
          .avatar_url.trim()
      : null

  const avatarInitial =
    displayName
      .charAt(0)
      .toUpperCase()

  useEffect(() => {
    if (!accountMenuOpen) {
      return
    }

    const handleOutsideClick = (
      event: MouseEvent,
    ) => {
      if (
        accountMenuRef.current
        && !accountMenuRef.current
          .contains(
            event.target as Node,
          )
      ) {
        setAccountMenuOpen(false)
      }
    }

    const handleEscape = (
      event: KeyboardEvent,
    ) => {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false)
      }
    }

    document.addEventListener(
      'mousedown',
      handleOutsideClick,
    )

    document.addEventListener(
      'keydown',
      handleEscape,
    )

    return () => {
      document.removeEventListener(
        'mousedown',
        handleOutsideClick,
      )

      document.removeEventListener(
        'keydown',
        handleEscape,
      )
    }
  }, [
    accountMenuOpen,
  ])

  const handleSignOut =
    async () => {
      const {
        error,
      } = await signOut()

      if (error) {
        window.alert(
          error.message,
        )
        return
      }

      window.localStorage.removeItem(
        'join-location',
      )

      setAccountMenuOpen(false)

      navigate(
        '/signin',
        {
          replace: true,
        },
      )
    }


  const userLocation =
    useUserLocation()

  const {
    location,
    saving: locationSaving,
    chooseCity,
  } = userLocation

  const shellPath =
    routeLocation.pathname

  const isDiscoveryPath =
    shellPath === '/'
    || shellPath === '/explore'
    || shellPath === '/down'

  const timelineFilter:
    TimelineFilter =
      shellPath === '/down'
        ? 'Today'
        : activeFilter

  const shellFeature =
    shellPath === '/map'
      ? {
          eyebrow: 'LIVE MAP',
          title: `Explore ${location.city}`,
          description:
            'The live map experience will surface local plans spatially while keeping your JOIN navigation and city context in place.',
          icon: Map,
        }
      : shellPath === '/messages'
        ? {
            eyebrow: 'MESSAGES',
            title: 'Your conversations',
            description:
              'Plan conversations and direct messages will live here without taking you out of the JOIN experience.',
            icon: MessageCircle,
          }
        : shellPath === '/notifications'
          ? {
              eyebrow: 'NOTIFICATIONS',
              title: 'Stay in the loop',
              description:
                'Plan updates, requests, reminders, and connection activity will appear here.',
              icon: Bell,
            }
          : shellPath === '/groups'
            ? {
                eyebrow: 'GROUPS',
                title: 'Your communities',
                description:
                  'Discover, join, create, and manage local groups from one place.',
                icon: Compass,
              }
            : shellPath === '/pro'
              ? {
                  eyebrow: 'JOIN+ PRO',
                  title: 'Unlock more of JOIN',
                  description:
                    'Premium timeline access and advanced city discovery will live here.',
                  icon: Zap,
                }
              : null


  return (
    <AppShell>
      <header className="topbar">
        <div className="brand-zone">
          <button
            type="button"
            className="wordmark"
            onClick={() =>
              navigate('/')
            }
            aria-label="JOIN home"
          >
            <span>J</span>
            <span className="join-o">
              <i />
            </span>
            <span>IN</span>
          </button>
          {location && (
            <CityPicker
              city={location.city}
              state={location.state}
              saving={locationSaving}
              onSelect={chooseCity}
            />
          )}
        </div>

        <div className="topbar-center">
          <div className="global-search">
            <Search size={17} />

            <span>
              Search for activities, people, or places
            </span>
          </div>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="create-plan"
            onClick={() =>
              navigate('/plans/new')
            }
          >
            <Plus size={18} />
            Create a Plan
          </button>

          <button
            type="button"
            className="icon-button"
            aria-label="Messages"
            onClick={() =>
              navigate('/messages')
            }
          >
            <MessageCircle size={19} />
          </button>

          <button
            type="button"
            className="icon-button notification-icon"
            aria-label="Notifications"
            onClick={() =>
              navigate('/notifications')
            }
          >
            <Bell size={19} />

            <span className="notification-count">
              3
            </span>
          </button>

          <div
            className="account-menu"
            ref={accountMenuRef}
          >
            <button
              type="button"
              className="profile-button"
              aria-haspopup="menu"
              aria-expanded={
                accountMenuOpen
              }
              onClick={() =>
                setAccountMenuOpen(
                  (open) => !open,
                )
              }
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                />
              ) : (
                <span className="profile-avatar-fallback">
                  {avatarInitial}
                </span>
              )}

              <span className="profile-button-name">
                {displayName}
              </span>

              <ChevronDown
                size={14}
                className={
                  accountMenuOpen
                    ? 'account-chevron is-open'
                    : 'account-chevron'
                }
              />
            </button>

            {accountMenuOpen && (
              <div
                className="account-dropdown"
                role="menu"
              >
                <div className="account-dropdown-identity">
                  <strong>
                    {displayName}
                  </strong>

                  <span>
                    {user?.email
                      ?? 'JOIN account'}
                  </span>
                </div>

                <div className="account-dropdown-divider" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountMenuOpen(false)
                    navigate('/profile')
                  }}
                >
                  <UserRound size={16} />
                  Profile
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountMenuOpen(false)
                    navigate('/account')
                  }}
                >
                  <Settings size={16} />
                  Account Settings
                </button>

                <div className="account-dropdown-divider" />

                <button
                  type="button"
                  role="menuitem"
                  className="account-dropdown-signout"
                  onClick={() => {
                    void handleSignOut()
                  }}
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="app-grid">
        <aside className="sidebar">
          <nav className="sidebar-nav">
            {navItems.map(
              ({
                label,
                icon: Icon,
                path,
                badge,
              }) => (
                <button
                  type="button"
                  key={label}
                  className={`sidebar-link ${
                    routeLocation.pathname
                      === path
                      ? 'is-active'
                      : ''
                  }`}
                  onClick={() =>
                    navigate(path)
                  }
                >
                  <Icon size={18} />

                  <span>
                    {label}
                  </span>

                  {badge && (
                    <span className="sidebar-badge">
                      {badge}
                    </span>
                  )}
                </button>
              ),
            )}
          </nav>

          <div className="sidebar-divider" />

          <div className="sidebar-section-heading">
            <span>
              MY GROUPS
            </span>

            <Plus size={15} />
          </div>

          <div className="group-list">
            {groups.map(
              ([
                emoji,
                name,
                count,
              ]) => (
                <button
                  type="button"
                  className="group-row"
                  key={name}
                  onClick={() =>
                    navigate('/groups')
                  }
                >
                  <div className="group-icon">
                    {emoji}
                  </div>

                  <div>
                    <strong>
                      {name}
                    </strong>

                    <span>
                      {count}
                    </span>
                  </div>
                </button>
              ),
            )}
          </div>

          <button
            type="button"
            className="view-groups"
            onClick={() =>
              navigate('/groups')
            }
          >
            View all groups
          </button>

          <div className="pro-card">
            <div className="pro-crown">
              ♛
            </div>

            <div className="pro-title">
              JOIN+ <span>PRO</span>
            </div>

            <p>
              Unlock premium features
              <br />
              and boost your plans.
            </p>

            <button
              type="button"
              onClick={() =>
                navigate('/pro')
              }
            >
              Upgrade Now
            </button>
          </div>

          <footer className="sidebar-footer">
            <div>
              Help&nbsp;&nbsp;·&nbsp;&nbsp;
              Safety&nbsp;&nbsp;·&nbsp;&nbsp;
              Terms&nbsp;&nbsp;·&nbsp;&nbsp;
              Privacy
            </div>

            <div>
              © 2026 JOIN
            </div>
          </footer>
        </aside>

        <main className="main-content">
          {isDiscoveryPath ? (
            <>
              {shellPath === '/explore' ? (
                <section className="explore-hero">
                  <div className="explore-hero-copy">
                    <span className="explore-eyebrow">
                      DISCOVER YOUR CITY
                    </span>

                    <h1>
                      Explore{' '}
                      <span>{location.city}</span>
                    </h1>

                    <p>
                      Find the plans, people, and experiences
                      shaping what your city is doing next.
                    </p>
                  </div>

                  <div className="explore-hero-stat">
                    <strong>LOCAL</strong>
                    <span>
                      Real plans near you
                    </span>
                  </div>
                </section>
              ) : (
                <section className="discovery-header">
                  <h1>
                    {shellPath === '/down'
                      ? "I'm Down in "
                      : 'What’s happening in '}
                    <span>
                      {location.city}
                    </span>
                  </h1>

                  <p>
                    {shellPath === '/down'
                      ? 'Plans happening today. Find something and join in.'
                      : 'Real people. Real plans. Real connections.'}
                  </p>
                </section>
              )}

              {shellPath === '/explore' && (
                <section className="explore-category-strip">
                  <div className="explore-section-heading">
                    <div>
                      <span>EXPLORE BY INTEREST</span>
                      <h2>Find your kind of plan</h2>
                    </div>

                    <p>
                      Browse what feels right.
                    </p>
                  </div>

                  <div className="explore-category-grid">
                    {(
                      [
                        ['🏀', 'Sports', 'Get active'],
                        ['🍽️', 'Food & Drinks', 'Eat together'],
                        ['🎵', 'Music', 'Hear something live'],
                        ['🎲', 'Games', 'Play something'],
                        ['🌴', 'Outdoors', 'Get outside'],
                      ] as Array<
                        [
                          string,
                          TimelineFilter,
                          string,
                        ]
                      >
                    ).map(
                      ([
                        icon,
                        title,
                        description,
                      ]) => (
                        <button
                          type="button"
                          className="explore-category-card"
                          key={title}
                          onClick={() => {
                            setActiveFilter(
                              title,
                            )
                          }}
                        >
                          <span className="explore-category-icon">
                            {icon}
                          </span>

                          <span className="explore-category-copy">
                            <strong>{title}</strong>
                            <small>{description}</small>
                          </span>

                          <ChevronRight size={16} />
                        </button>
                      ),
                    )}
                  </div>
                </section>
              )}

              {shellPath === '/' ? (
            <CityPulse
              city={location.city}
              state={location.state}
            />
          ) : null}

          <div
                className={
                  shellPath === '/explore'
                    ? 'filters explore-filters'
                    : 'filters'
                }
              >
                {timelineFilters.map(
                  (label) => (
                    <button
                      type="button"
                      key={label}
                      className={
                        timelineFilter
                          === label
                          ? 'is-active'
                          : ''
                      }
                      onClick={() => {
                        if (
                          shellPath
                          === '/down'
                        ) {
                          navigate('/')
                        }

                        setActiveFilter(
                          label,
                        )
                      }}
                    >
                      {label}
                    </button>
                  ),
                )}

                {shellPath !== '/explore' && (
                  <button
                    type="button"
                    className="filter-more"
                    aria-label="Explore JOIN"
                    onClick={() => {
                      navigate(
                        '/explore',
                      )
                    }}
                  >
                    <ChevronRight
                      size={15}
                    />
                  </button>
                )}
              </div>

              {shellPath === '/explore' && (
                <div className="explore-feed-heading">
                  <div>
                    <span>DISCOVER</span>
                    <h2>
                      Happening in {location.city}
                    </h2>
                  </div>

                  <p>
                    Real plans from your city.
                  </p>
                </div>
              )}

              <CityTimeline
                city={location.city}
                state={location.state}
                filter={
                  timelineFilter
                }
              />
            </>
          ) : shellFeature ? (
            <section className="shell-feature-view">
              <div className="shell-feature-icon">
                <shellFeature.icon
                  size={26}
                />
              </div>

              <span className="shell-feature-eyebrow">
                {shellFeature.eyebrow}
              </span>

              <h1>
                {shellFeature.title}
              </h1>

              <p>
                {shellFeature.description}
              </p>

              <div className="shell-feature-status">
                <i />
                JOIN shell active
              </div>
            </section>
          ) : (
            <section className="shell-feature-view">
              <span className="shell-feature-eyebrow">
                JOIN
              </span>

              <h1>
                Continue exploring
              </h1>

              <p>
                Choose an area from the navigation.
              </p>
            </section>
          )}
        </main>

        <aside className="right-rail">
          <CityTimelineRail
            city={location.city}
            state={location.state}
          />
        </aside>
      </div>
    </AppShell>
  )
}
