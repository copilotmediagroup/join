import {
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Compass,
  Home,
  Map,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  UserRound,
  Zap,
} from 'lucide-react'

import { AppShell } from '../components/layout/AppShell'
import { PlanSection } from '../components/discovery/PlanSection'

import {
  laterTodayPlans,
  rightNowPlans,
  tomorrowPlans,
} from '../data/mockData'

import './App.css'

const navItems = [
  { label: 'Home', icon: Home, active: true },
  { label: 'Explore', icon: Compass },
  { label: 'Map', icon: Map },
  { label: "I'm Down", icon: Zap },
  { label: 'My Plans', icon: CalendarDays },
  { label: 'Messages', icon: MessageCircle },
  { label: 'Notifications', icon: Bell, badge: '3' },
  { label: 'Profile', icon: UserRound },
]

const groups = [
  ['🏀', 'Tampa Hoopers', '128 members'],
  ['☕', 'Cafe Crew', '68 members'],
  ['🌴', 'Weekend Warriors', '54 members'],
]

const people = [
  [
    'https://i.pravatar.cc/160?img=32',
    'Jasmine',
    '2 mutual plans',
  ],
  [
    'https://i.pravatar.cc/160?img=12',
    'Marcus',
    '3 mutual plans',
  ],
  [
    'https://i.pravatar.cc/160?img=47',
    'Aaliyah',
    '1 mutual plan',
  ],
  [
    'https://i.pravatar.cc/160?img=11',
    'Chris',
    '2 mutual plans',
  ],
]

const trending = [
  {
    rank: '1',
    title: 'Sunset Yacht Party',
    meta: '42 joined',
    image:
      'https://images.unsplash.com/photo-1540946485063-a40da27545f8?auto=format&fit=crop&w=240&q=80',
  },
  {
    rank: '2',
    title: 'Pickleball Tournament',
    meta: '36 joined',
    image:
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=240&q=80',
  },
  {
    rank: '3',
    title: 'Comedy Night',
    meta: '29 joined',
    image:
      'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=240&q=80',
  },
]

export default function App() {
  return (
    <AppShell>
      <header className="topbar">
        <div className="brand-zone">
          <div
            className="wordmark"
            aria-label="JOIN"
          >
            <span className="letter-j">J</span>

            <span className="join-o">
              <i />
            </span>

            <span className="letter-i">I</span>
            <span className="letter-n">N</span>
          </div>

          <button
            type="button"
            className="location-button"
          >
            <MapPin size={15} />
            Tampa, FL
            <ChevronDown size={13} />
          </button>
        </div>

        <div className="topbar-center">
          <button
            type="button"
            className="global-search"
          >
            <Search size={17} />
            <span>
              Search for activities, people, or places
            </span>
          </button>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="create-plan"
          >
            <Plus size={18} />
            Create a Plan
          </button>

          <button
            type="button"
            className="icon-button"
            aria-label="Messages"
          >
            <MessageCircle size={19} />
          </button>

          <button
            type="button"
            className="icon-button notification-icon"
            aria-label="Notifications"
          >
            <Bell size={19} />
            <span>3</span>
          </button>

          <button
            type="button"
            className="profile-button"
          >
            <img
              src="https://i.pravatar.cc/100?img=68"
              alt=""
            />

            <span>Tony</span>

            <ChevronDown size={14} />
          </button>
        </div>
      </header>

      <div className="app-grid">
        <aside className="sidebar">
          <nav className="sidebar-nav">
            {navItems.map(
              ({
                label,
                icon: Icon,
                active,
                badge,
              }) => (
                <button
                  type="button"
                  key={label}
                  className={`sidebar-link ${
                    active ? 'is-active' : ''
                  }`}
                >
                  <Icon size={18} />

                  <span>{label}</span>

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
            <span>MY GROUPS</span>
            <Plus size={15} />
          </div>

          <div className="group-list">
            {groups.map(
              ([emoji, name, count]) => (
                <button
                  type="button"
                  className="group-row"
                  key={name}
                >
                  <div className="group-icon">
                    {emoji}
                  </div>

                  <div>
                    <strong>{name}</strong>
                    <span>{count}</span>
                  </div>
                </button>
              ),
            )}
          </div>

          <button
            type="button"
            className="view-groups"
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

            <button type="button">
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

            <div>© 2026 JOIN</div>
          </footer>
        </aside>

        <main className="main-content">
          <section className="discovery-header">
            <h1>
              What’s happening in{' '}
              <span>Tampa</span>
            </h1>

            <p>
              Real people. Real plans.
              Real connections.
            </p>
          </section>

          <div className="filters">
            {[
              'All',
              'Today',
              'Tonight',
              'This Weekend',
              'Sports',
              'Outdoors',
              'Food & Drinks',
              'Music',
              'Games',
            ].map((label, index) => (
              <button
                type="button"
                key={label}
                className={
                  index === 0 ? 'is-active' : ''
                }
              >
                {label}
              </button>
            ))}

            <button
              type="button"
              className="filter-more"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          <PlanSection
            title="RIGHT NOW"
            subtitle="Nearby plans happening live"
            plans={rightNowPlans}
            live
          />

          <PlanSection
            title="LATER TODAY"
            subtitle="Plans you can still join"
            plans={laterTodayPlans}
          />

          <PlanSection
            title="TOMORROW"
            subtitle="Plan ahead and make it happen"
            plans={tomorrowPlans}
          />
        </main>

        <aside className="right-rail">
          <section className="rail-card map-card">
            <div className="rail-title">
              <span className="join-live-dot" />
              LIVE MAP
            </div>

            <p>
              See what’s happening around you
            </p>

            <div className="mock-map">
              <div className="map-road road-1" />
              <div className="map-road road-2" />
              <div className="map-road road-3" />
              <div className="map-road road-4" />
              <div className="map-road road-5" />

              <span className="map-label label-1">
                WEST TAMPA
              </span>

              <span className="map-label label-2">
                YBOR CITY
              </span>

              <span className="map-label label-3">
                DOWNTOWN
              </span>

              <span className="map-label label-4">
                HYDE PARK
              </span>

              <span className="map-label label-5">
                SOUTH TAMPA
              </span>

              <span className="map-city">
                Tampa
              </span>

              <span className="map-water" />

              <i className="pin p1" />
              <i className="pin p2" />
              <i className="pin p3" />
              <i className="pin p4" />
              <i className="pin p5" />
              <i className="pin p6" />
              <i className="pin p7" />

              <span className="you-marker">
                <i />
              </span>

              <div className="map-controls">
                <button type="button">+</button>
                <button type="button">−</button>
                <button type="button">◎</button>
              </div>

              <div className="nearby-people">
                <div className="avatar-stack">
                  <img
                    src="https://i.pravatar.cc/60?img=11"
                    alt=""
                  />
                  <img
                    src="https://i.pravatar.cc/60?img=12"
                    alt=""
                  />
                  <img
                    src="https://i.pravatar.cc/60?img=13"
                    alt=""
                  />
                  <img
                    src="https://i.pravatar.cc/60?img=14"
                    alt=""
                  />
                </div>

                <span>
                  +46 people active nearby
                </span>
              </div>
            </div>
          </section>

          <section className="rail-card trending-card">
            <div className="rail-title">
              🔥 TRENDING PLANS
            </div>

            <p>
              Popular plans this week
            </p>

            {trending.map(
              ({
                rank,
                title,
                meta,
                image,
              }) => (
                <div
                  className="trending-row"
                  key={title}
                >
                  <span className="trend-rank">
                    {rank}
                  </span>

                  <img
                    className="trend-thumb"
                    src={image}
                    alt=""
                  />

                  <div>
                    <strong>{title}</strong>
                    <span>{meta}</span>
                  </div>

                  <em>🔥 Hot</em>
                </div>
              ),
            )}

            <button
              type="button"
              className="rail-link"
            >
              View all trending
            </button>
          </section>

          <section className="rail-card people-card">
            <div className="rail-title">
              PEOPLE YOU MAY KNOW
            </div>

            <p>
              Connect with awesome people
            </p>

            <div className="people-grid">
              {people.map(
                ([avatar, name, mutual]) => (
                  <div
                    className="person"
                    key={name}
                  >
                    <img
                      src={avatar}
                      alt=""
                    />

                    <strong>{name}</strong>

                    <span>{mutual}</span>

                    <button type="button">
                      Connect
                    </button>
                  </div>
                ),
              )}
            </div>

            <button
              type="button"
              className="rail-link"
            >
              View more people
            </button>
          </section>
        </aside>
      </div>
    </AppShell>
  )
}
