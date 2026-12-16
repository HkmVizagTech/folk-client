import {
  Compass, Sunrise, HandHeart, MapPin, Users, Sparkles, BookOpen, Calendar,
  Home, CheckCircle2, Clock3, Heart, Music, Flame,
} from 'lucide-react';

export const HERO_STATS = [
  { value: 108, suffix: '', label: 'Beads on a japa mala' },
  { value: 16, suffix: '', label: 'Rounds in a full day of japa' },
  { value: 4, suffix: '', label: 'Regulative principles' },
  { value: 5, suffix: '', label: 'Stages on the FOLK journey' },
];

export const HERO_CHIPS = [
  { label: 'Sadhana Tracker', Icon: Flame },
  { label: 'Youth Programs', Icon: Users },
  { label: 'Seva & Outreach', Icon: HandHeart },
  { label: 'Yatras & Camps', Icon: Compass },
  { label: 'Temple Stays', Icon: Home },
];

export const PILLARS = [
  {
    title: 'Spiritual Guidance',
    Icon: Compass,
    body: 'Every new member is paired with a senior devotee who actually knows your name, your semester and what you are wrestling with. The questions students bring us are rarely abstract, so the answers are not either.',
  },
  {
    title: 'Daily Sadhana',
    Icon: Sunrise,
    body: 'Chanting, reading and early mornings hold up far better when you are not doing them alone. Log your rounds in the app, keep your streak alive and watch the rest of the Vizag circle moving alongside you.',
  },
  {
    title: 'Community & Seva',
    Icon: HandHeart,
    body: 'Serve in the temple kitchen, on book distribution and at city outreach beside people your own age. Seva is where the friendships here are actually made, not at the tea stall afterwards.',
  },
  {
    title: 'Events & Yatras',
    Icon: MapPin,
    body: 'Kirtan nights, Janmashtami, youth camps and yatras across Andhra, all bookable from your phone in under a minute. Come along once and the reason people keep returning stops needing an explanation.',
  },
];

export const PROGRAMS = [
  { title: 'The Weekly FOLK Class', meta: 'Weekly', Icon: Users, description: 'A Bhagavad-gita discussion, kirtan and an open question hour, closed with prasadam. This is the heart of FOLK, and the easiest first step: come once, with no commitment.' },
  { title: 'Mind & Life Workshops', meta: 'Workshops', Icon: BookOpen, description: 'Two-hour sessions on the mind, relationships, habits and diet, drawn from time-tested Vedic wisdom: self-management, the power of choice, karma and habits for happiness. The format FOLK clubs across India are known for.' },
  { title: 'Residency Classes', meta: 'Weekly, near you', Icon: Home, description: 'Each FOLK residency runs one class a week on a fixed day. Scan its QR to mark attendance, and visit any residency when you are in that part of the city.' },
  { title: 'Daily Sadhana', meta: 'Daily', Icon: Flame, description: 'Chant the Hare Krishna maha-mantra on a 108-bead mala: sixteen rounds is a full day. Log your rounds in the app and let your guide cheer you on.' },
  { title: 'Festivals', meta: 'Year-round', Icon: Sparkles, description: 'Janmashtami, Gaura Purnima, Radhashtami, Govardhan Puja and Gita Jayanti, celebrated with kirtan, abhisheka and a feast for everyone.' },
  { title: 'Seva & Yatras', meta: 'Ongoing', Icon: HandHeart, description: 'Prasadam distribution and temple service through the year, and pilgrimages to holy places such as Vrindavan, Puri and Tirupati with the FOLK group.' },
];

export const APP_FEATURES = [
  { title: 'Event Bookings', body: 'Reserve your spot before it fills up.' },
  { title: 'Digital ID Card', body: 'Your membership, scannable at the gate.' },
  { title: 'Stay Approvals', body: 'Request a temple stay and track it live.' },
  { title: 'Sadhana Streaks', body: 'Log rounds and keep the chain unbroken.' },
];

export const QUICK_ACCESS = [
  { title: 'Upcoming Events', Icon: Calendar },
  { title: 'Seva Activities', Icon: Heart },
  { title: 'Accommodation', Icon: Home },
];

export const STAY_INFO = [
  { title: 'Where', Icon: MapPin, description: 'Hare Krishna Vaikuntham Cultural Centre, IIM Road, Gambhiram, Visakhapatnam, close to the temple and its programs.' },
  { title: 'Who can stay', Icon: Users, description: 'FOLK members visiting for a festival, a camp or a weekend of seva. Send a request and the team confirms it.' },
  { title: 'Food', Icon: CheckCircle2, description: 'Simple, sattvic prasadam. The temple kitchen offers every meal to Krishna before it is served.' },
  { title: 'A day in the temple', Icon: Clock3, description: 'Mangala-arati before sunrise, japa, the morning class and evening arati. Join as much of it as you like.' },
  { title: 'Dates', Icon: Calendar, description: 'Choose your arrival and departure in the request. Festival days fill first, so ask early.' },
  { title: 'House guidelines', Icon: BookOpen, description: 'A temple stay follows the four regulative principles: no meat, intoxication, gambling or illicit relationships.' },
];

// `image` uses a real photo from /public; tiles without one fall back to a
// themed gradient so the mosaic never shows an empty frame.
export const GALLERY_TILES = [
  { title: 'Festivals', caption: 'Janmashtami, Gaura Purnima & more', Icon: Sparkles, image: '/krishna_toy.png', position: 'center 30%', span: 'lg:col-span-2 lg:row-span-2', tone: 'from-saffron to-navy-700' },
  { title: 'Youth Programs', caption: 'Weekly sessions across the city', Icon: Users, tone: 'from-navy-600 to-navy-900' },
  { title: 'Seva', caption: 'Kitchen, outreach & distribution', Icon: Heart, tone: 'from-saffron-dark to-navy-800' },
  { title: 'Workshops', caption: 'Mind, focus & daily discipline', Icon: BookOpen, tone: 'from-marigold-dark to-navy-700' },
  { title: 'Kirtan Nights', caption: 'Music that runs past midnight', Icon: Music, tone: 'from-navy-500 to-saffron-dark' },
  { title: 'Yatras', caption: 'Journeys across Andhra & beyond', Icon: MapPin, image: '/hero.png', position: '75% 70%', span: 'sm:col-span-2 lg:col-span-4', tone: 'from-marigold to-navy-700' },
];

export const VOICES = [
  {
    quote: 'Hear: the Bhagavad-gita As It Is, the text that FOLK classes are built on, discussed in plain language where no question is too basic.',
    role: 'Hear',
    detail: 'Bhagavad-gita As It Is',
  },
  {
    quote: 'Chant: the Hare Krishna maha-mantra, sung in kirtan together and chanted quietly on beads each morning. Sixteen rounds is the daily goal; every round counts.',
    role: 'Chant',
    detail: 'Kirtan and japa',
  },
  {
    quote: 'Serve: cooking, distributing prasadam and helping at festivals. Working a shift side by side is where friendships here are made.',
    role: 'Serve',
    detail: 'Seva and prasadam',
  },
];

export const JOIN_STEPS = [
  { step: '01', title: 'Create your membership', body: 'Name, phone, done. You get a digital ID card straight away.' },
  { step: '02', title: 'Come to a FOLK class', body: 'Scan the QR at a FOLK residency, or book any event on the calendar.' },
  { step: '03', title: 'Find your people', body: 'Join a sadhana group and a seva team. That is where it sticks.' },
];

export const JOIN_PERKS = ['Events', 'Seva', 'Sadhana', 'Accommodation', 'Community'];

/** Icons an admin can pick for a program or gallery card (the picker shows these keys). */
export const ICONS = {
  users: Users, sparkles: Sparkles, book: BookOpen, calendar: Calendar, seva: HandHeart,
  compass: Compass, heart: Heart, music: Music, pin: MapPin, home: Home, clock: Clock3, flame: Flame, sunrise: Sunrise,
};
