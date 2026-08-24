export type Plan = {
  id: string
  title: string
  image: string
  badge: string
  distance: string
  attendees: string
  venue: string
  cta: string
  ctaTone: 'green' | 'purple' | 'orange'
  avatars: string[]
}

export const rightNowPlans: Plan[] = [
  {
    id: 'pickup-basketball',
    title: 'Pickup Basketball 🏀',
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80',
    badge: 'LIVE',
    distance: '0.6 mi',
    attendees: '7 / 10 joined · Open',
    venue: 'Julian B. Lane Park',
    cta: 'JOIN',
    ctaTone: 'green',
    avatars: [
      'https://i.pravatar.cc/80?img=12',
      'https://i.pravatar.cc/80?img=13',
      'https://i.pravatar.cc/80?img=14',
    ],
  },
  {
    id: 'rooftop-drinks',
    title: 'Rooftop Drinks 🍸',
    image: 'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=800&q=80',
    badge: 'LIVE',
    distance: '1.2 mi',
    attendees: '12 joined · Open',
    venue: 'The Battery Tampa',
    cta: 'JOIN',
    ctaTone: 'green',
    avatars: [
      'https://i.pravatar.cc/80?img=5',
      'https://i.pravatar.cc/80?img=6',
      'https://i.pravatar.cc/80?img=7',
    ],
  },
  {
    id: 'bowling-night',
    title: 'Bowling Night 🎳',
    image: 'https://images.unsplash.com/photo-1511882150382-421056c89033?auto=format&fit=crop&w=800&q=80',
    badge: 'LIVE',
    distance: '2.1 mi',
    attendees: '8 / 12 joined · $15',
    venue: 'Splitsville Tampa',
    cta: 'JOIN',
    ctaTone: 'green',
    avatars: [
      'https://i.pravatar.cc/80?img=20',
      'https://i.pravatar.cc/80?img=21',
      'https://i.pravatar.cc/80?img=22',
    ],
  },
  {
    id: 'dinner-habana',
    title: 'Dinner at Habana 🍽️',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    badge: 'LIVE',
    distance: '2.4 mi',
    attendees: '5 / 6 joined · Open',
    venue: 'Habana Restaurant',
    cta: 'JOIN',
    ctaTone: 'green',
    avatars: [
      'https://i.pravatar.cc/80?img=24',
      'https://i.pravatar.cc/80?img=25',
      'https://i.pravatar.cc/80?img=26',
    ],
  },
]

export const laterTodayPlans: Plan[] = [
  {
    id: 'karaoke',
    title: 'Karaoke Downtown 🎤',
    image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=800&q=80',
    badge: '7:00 PM',
    distance: '3.0 mi',
    attendees: '14 joined · Open',
    venue: "Gaspar's Grotto",
    cta: 'JOIN',
    ctaTone: 'purple',
    avatars: [
      'https://i.pravatar.cc/80?img=27',
      'https://i.pravatar.cc/80?img=28',
      'https://i.pravatar.cc/80?img=29',
    ],
  },
  {
    id: 'car-meet',
    title: 'Car Meet 🚗',
    image: 'https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=800&q=80',
    badge: '7:30 PM',
    distance: '4.3 mi',
    attendees: '31 joined · Open',
    venue: 'Rally Point Tampa',
    cta: 'JOIN',
    ctaTone: 'purple',
    avatars: [
      'https://i.pravatar.cc/80?img=31',
      'https://i.pravatar.cc/80?img=32',
      'https://i.pravatar.cc/80?img=33',
    ],
  },
  {
    id: 'game-night',
    title: 'Game Night 🎲',
    image: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=800&q=80',
    badge: '8:00 PM',
    distance: '2.7 mi',
    attendees: '6 / 8 joined · Open',
    venue: 'Ybor City Game Haus',
    cta: 'JOIN',
    ctaTone: 'purple',
    avatars: [
      'https://i.pravatar.cc/80?img=34',
      'https://i.pravatar.cc/80?img=35',
      'https://i.pravatar.cc/80?img=36',
    ],
  },
  {
    id: 'live-music',
    title: 'Live Music 🎵',
    image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=80',
    badge: '8:30 PM',
    distance: '3.8 mi',
    attendees: '18 joined · $10 cover',
    venue: 'Crowbar Ybor',
    cta: 'JOIN',
    ctaTone: 'purple',
    avatars: [
      'https://i.pravatar.cc/80?img=37',
      'https://i.pravatar.cc/80?img=38',
      'https://i.pravatar.cc/80?img=39',
    ],
  },
]

export const tomorrowPlans: Plan[] = [
  {
    id: 'beach-day',
    title: 'Beach Day ☀️',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    badge: '11:00 AM',
    distance: '5.2 mi',
    attendees: '17 joined · Open',
    venue: 'Clearwater Beach',
    cta: 'JOIN',
    ctaTone: 'orange',
    avatars: [
      'https://i.pravatar.cc/80?img=40',
      'https://i.pravatar.cc/80?img=41',
      'https://i.pravatar.cc/80?img=42',
    ],
  },
  {
    id: 'morning-run',
    title: 'Morning Run 👟',
    image: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=800&q=80',
    badge: '8:00 AM',
    distance: '2.6 mi',
    attendees: '23 joined · Open',
    venue: 'Riverwalk Tampa',
    cta: 'JOIN',
    ctaTone: 'orange',
    avatars: [
      'https://i.pravatar.cc/80?img=43',
      'https://i.pravatar.cc/80?img=44',
      'https://i.pravatar.cc/80?img=45',
    ],
  },
  {
    id: 'brunch',
    title: 'Sunday Brunch 🥞',
    image: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80',
    badge: '12:00 PM',
    distance: '3.1 mi',
    attendees: '8 / 10 joined · Open',
    venue: 'Oxford Exchange',
    cta: 'JOIN',
    ctaTone: 'orange',
    avatars: [
      'https://i.pravatar.cc/80?img=46',
      'https://i.pravatar.cc/80?img=47',
      'https://i.pravatar.cc/80?img=48',
    ],
  },
  {
    id: 'fishing',
    title: 'Fishing Charter 🐟',
    image: 'https://images.unsplash.com/photo-1499403474843-04e72c14df8a?auto=format&fit=crop&w=800&q=80',
    badge: '7:00 AM',
    distance: '15.3 mi',
    attendees: '4 / 6 joined · $75',
    venue: 'Tampa Bay',
    cta: 'JOIN',
    ctaTone: 'orange',
    avatars: [
      'https://i.pravatar.cc/80?img=49',
      'https://i.pravatar.cc/80?img=50',
      'https://i.pravatar.cc/80?img=51',
    ],
  },
]
