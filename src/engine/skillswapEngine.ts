import type {
  ActionResult,
  Booking,
  CreateOfferInput,
  LedgerEntry,
  MarketplaceFilters,
  Member,
  Offer,
  OfferView,
  Rating,
  SkillCategory,
  SkillLevel,
  SkillSwapState,
  TimeSlot,
} from '../types/skillswap';

export const MINUTE_MS = 60 * 1000;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const REFUND_FULL_WINDOW_MS = 7200 * 1000; // 2 hours
export const ROLL_NUMBER = '2601010012';
export const STORAGE_KEY = 'skillswap_grandline_state_v1';

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Navigation & Cartography',
  'Swordsplay & Focus',
  'Coding & Log-Pose Systems',
  'Cooking & Nutrition',
  'Music & Shanties',
  'Design & Shipwrighting',
];

export const SKILL_LEVELS: SkillLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

export const CREW_LINES = {
  heroTagline:
    'Onigashima skies, honest credits — "I don\'t want to conquer anything. I just think the guy with the most freedom in this ocean is the Pirate King."',
  walletNote:
    'Every credit accounted for — "Power isn\'t determined by your size, but the size of your heart and dreams."',
  takenSlot:
    'That slot is already claimed by another crewmate — "A man\'s dream will never die," but this time slot just did. (Rule: Slot already taken.)',
  insufficientCredits:
    'Even Luffy can\'t feast without meat — you don\'t have enough credits for this session. (Rule: Insufficient credits.)',
  selfBooking:
    'A true captain doesn\'t book their own deck — you cannot book your own skill offer. (Rule: Self-booking blocked.)',
  emptyState:
    'Nothing on the horizon yet — "Inheriting the will of one\'s predecessor" starts with listing or booking a session.',
};

export const INITIAL_MEMBERS: Member[] = [
  {
    id: 'luffy',
    name: 'Monkey D. Luffy',
    epithet: 'Straw Hat Captain',
    roleTitle: 'Grit & Instinct Mentor',
    avatarBadge: '🍖',
    accentColor: '#EF4444',
  },
  {
    id: 'zoro',
    name: 'Roronoa Zoro',
    epithet: 'Pirate Hunter',
    roleTitle: 'Swordsplay & Discipline',
    avatarBadge: '⚔️',
    accentColor: '#10B981',
  },
  {
    id: 'nami',
    name: 'Nami',
    epithet: 'Cat Burglar Navigator',
    roleTitle: 'Charts & Log-Pose Ops',
    avatarBadge: '🧭',
    accentColor: '#F59E0B',
  },
  {
    id: 'usopp',
    name: 'Usopp',
    epithet: 'Sniper King Engineer',
    roleTitle: 'Gadgets & Shipcraft',
    avatarBadge: '🎯',
    accentColor: '#8B5CF6',
  },
];

function snapToFiveMinutes(baseMs: number, offsetMs: number): number {
  const raw = baseMs + offsetMs;
  return Math.round(raw / (5 * MINUTE_MS)) * (5 * MINUTE_MS);
}

export function createSeedState(nowMs: number = Date.now()): SkillSwapState {
  const in50Min = snapToFiveMinutes(nowMs, 50 * MINUTE_MS);
  const in4Hours = snapToFiveMinutes(nowMs, 4 * HOUR_MS);
  const in4Hours15Min = snapToFiveMinutes(nowMs, 4 * HOUR_MS + 15 * MINUTE_MS);
  const in7Hours = snapToFiveMinutes(nowMs, 7 * HOUR_MS);
  const started35MinAgo = snapToFiveMinutes(nowMs, -35 * MINUTE_MS);
  const twoDaysAgo = snapToFiveMinutes(nowMs, -2 * DAY_MS);
  const threeDaysAgo = snapToFiveMinutes(nowMs, -3 * DAY_MS);
  const fourDaysAgo = snapToFiveMinutes(nowMs, -4 * DAY_MS);

  const offers: Offer[] = [
    {
      id: 'OF-101',
      title: 'Grand Line Weather & Cyclone Reading',
      description:
        'Decode sudden barometric drops, Sea King currents, and sky-island updrafts before setting sail.',
      mentorId: 'nami',
      category: 'Navigation & Cartography',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 4,
      createdAtMs: fourDaysAgo,
      slots: [
        { id: 'OF-101-SL-1', startMs: in4Hours, isBooked: true, bookingId: 'BK-1001' },
        {
          id: 'OF-101-SL-2',
          startMs: snapToFiveMinutes(nowMs, 1 * DAY_MS + 3 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
        {
          id: 'OF-101-SL-3',
          startMs: snapToFiveMinutes(nowMs, 3 * DAY_MS + 2 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
      ],
    },
    {
      id: 'OF-102',
      title: 'Kabuto Precision Aim & Wind Compensation',
      description:
        'Master sling tension, parabolic trajectory math, and steady breathing under deck sway.',
      mentorId: 'usopp',
      category: 'Swordsplay & Focus',
      level: 'Intermediate',
      durationMinutes: 30,
      creditCost: 4,
      createdAtMs: fourDaysAgo,
      slots: [
        { id: 'OF-102-SL-1', startMs: in50Min, isBooked: true, bookingId: 'BK-1002' },
        {
          id: 'OF-102-SL-2',
          startMs: snapToFiveMinutes(nowMs, 95 * MINUTE_MS),
          isBooked: false,
          bookingId: null,
        },
        {
          id: 'OF-102-SL-3',
          startMs: snapToFiveMinutes(nowMs, 2 * DAY_MS + 5 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
      ],
    },
    {
      id: 'OF-103',
      title: 'Three-Sword Focus & Iron Breathwork',
      description:
        'Unbreakable posture, reaction timing, and mental calm in chaotic skirmishes. (Fully booked cohort!)',
      mentorId: 'zoro',
      category: 'Swordsplay & Focus',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 3,
      createdAtMs: fourDaysAgo,
      slots: [
        {
          id: 'OF-103-SL-1',
          startMs: snapToFiveMinutes(nowMs, 1 * DAY_MS + 6 * HOUR_MS),
          isBooked: true,
          bookingId: 'BK-1007',
        },
      ],
    },
    {
      id: 'OF-104',
      title: 'Log Pose Calibration & Tide Algorithms',
      description:
        'Build fault-tolerant magnetic island trackers and interval-overlap route planners.',
      mentorId: 'nami',
      category: 'Coding & Log-Pose Systems',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 3,
      createdAtMs: fourDaysAgo,
      slots: [
        {
          id: 'OF-104-SL-1',
          startMs: snapToFiveMinutes(nowMs, 2 * DAY_MS),
          isBooked: true,
          bookingId: 'BK-1006',
        },
        {
          id: 'OF-104-SL-2',
          startMs: snapToFiveMinutes(nowMs, 4 * DAY_MS + 2 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
        {
          id: 'OF-104-SL-3',
          startMs: snapToFiveMinutes(nowMs, 6 * DAY_MS + 1 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
      ],
    },
    {
      id: 'OF-105',
      title: 'Gear-Up Endurance & Captain Grit',
      description:
        'High-energy stamina conditioning and fearless decision making when the odds look impossible.',
      mentorId: 'luffy',
      category: 'Swordsplay & Focus',
      level: 'Beginner',
      durationMinutes: 60,
      creditCost: 2,
      createdAtMs: fourDaysAgo,
      slots: [
        { id: 'OF-105-SL-1', startMs: started35MinAgo, isBooked: true, bookingId: 'BK-1005' },
        {
          id: 'OF-105-SL-2',
          startMs: snapToFiveMinutes(nowMs, 6 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
        {
          id: 'OF-105-SL-3',
          startMs: snapToFiveMinutes(nowMs, 3 * DAY_MS + 4 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
      ],
    },
    {
      id: 'OF-106',
      title: 'Sniper Workshop: Dial Gadgets & Triggers',
      description:
        'Assemble lightweight Skypiea Dial mechanisms and spring-loaded deck tools in 30 minutes.',
      mentorId: 'usopp',
      category: 'Design & Shipwrighting',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      createdAtMs: fourDaysAgo,
      slots: [
        { id: 'OF-106-SL-1', startMs: in4Hours15Min, isBooked: false, bookingId: null },
        {
          id: 'OF-106-SL-2',
          startMs: snapToFiveMinutes(nowMs, 1 * DAY_MS + 8 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
        {
          id: 'OF-106-SL-3',
          startMs: snapToFiveMinutes(nowMs, 5 * DAY_MS + 3 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
      ],
    },
    {
      id: 'OF-107',
      title: 'Sea-King Feast & Galley Ration Prep',
      description:
        'Cook high-protein bento rations and scurvy-proof citrus tonics for multi-week voyages.',
      mentorId: 'luffy',
      category: 'Cooking & Nutrition',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      createdAtMs: fourDaysAgo,
      slots: [
        { id: 'OF-107-SL-1', startMs: in7Hours, isBooked: false, bookingId: null },
        {
          id: 'OF-107-SL-2',
          startMs: snapToFiveMinutes(nowMs, 2 * DAY_MS + 7 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
      ],
    },
    {
      id: 'OF-108',
      title: 'Binks’ Sake Harmonies & Deck Shanties',
      description:
        'Keep crew morale sky-high with call-and-response rhythm drills and acoustic shanty arrangements.',
      mentorId: 'usopp',
      category: 'Music & Shanties',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      createdAtMs: fourDaysAgo,
      slots: [
        {
          id: 'OF-108-SL-1',
          startMs: snapToFiveMinutes(nowMs, 90 * MINUTE_MS),
          isBooked: false,
          bookingId: null,
        },
        {
          id: 'OF-108-SL-2',
          startMs: snapToFiveMinutes(nowMs, 4 * DAY_MS + 5 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
      ],
    },
    {
      id: 'OF-109',
      title: 'Thousand Sunny Hull Patching & Joinery',
      description:
        'Rapid Adam-wood plank sealing, rigging tension checks, and storm-damage triage at sea.',
      mentorId: 'zoro',
      category: 'Design & Shipwrighting',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 2,
      createdAtMs: fourDaysAgo,
      slots: [
        {
          id: 'OF-109-SL-1',
          startMs: snapToFiveMinutes(nowMs, 10 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
        {
          id: 'OF-109-SL-2',
          startMs: snapToFiveMinutes(nowMs, 5 * DAY_MS + 2 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
      ],
    },
    {
      id: 'OF-110',
      title: 'Den Den Mushi Signal Routing (TypeScript)',
      description:
        'Design resilient message queues and zero-drift state reducers for fleet-wide comms.',
      mentorId: 'nami',
      category: 'Coding & Log-Pose Systems',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 5,
      createdAtMs: fourDaysAgo,
      slots: [
        {
          id: 'OF-110-SL-1',
          startMs: snapToFiveMinutes(nowMs, 2 * DAY_MS + 3 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
        {
          id: 'OF-110-SL-2',
          startMs: snapToFiveMinutes(nowMs, 6 * DAY_MS + 4 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
      ],
    },
    {
      id: 'OF-111',
      title: 'Tangerine Galley Preserves & Electrolytes',
      description:
        'Craft refreshing Cocoyashi citrus syrups and energy bars that survive humid Calm Belt days.',
      mentorId: 'nami',
      category: 'Cooking & Nutrition',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      createdAtMs: fourDaysAgo,
      slots: [
        {
          id: 'OF-111-SL-1',
          startMs: snapToFiveMinutes(nowMs, 14 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
        {
          id: 'OF-111-SL-2',
          startMs: snapToFiveMinutes(nowMs, 3 * DAY_MS + 6 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
      ],
    },
    {
      id: 'OF-112',
      title: 'Kaze-no-Uta: Victory Drums & Tempo Lock',
      description:
        'Sync rowing strokes and battle drums with unwavering polyrhythmic cueing.',
      mentorId: 'luffy',
      category: 'Music & Shanties',
      level: 'Intermediate',
      durationMinutes: 30,
      creditCost: 2,
      createdAtMs: fourDaysAgo,
      slots: [
        {
          id: 'OF-112-SL-1',
          startMs: snapToFiveMinutes(nowMs, 1 * DAY_MS + 1 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
        {
          id: 'OF-112-SL-2',
          startMs: snapToFiveMinutes(nowMs, 5 * DAY_MS + 6 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
      ],
    },
    {
      id: 'OF-113',
      title: 'No-Lost-Directions Island Mapping',
      description:
        'Practical landmark triangulation so even directionally challenged swordsmen find the dock.',
      mentorId: 'zoro',
      category: 'Navigation & Cartography',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      createdAtMs: fourDaysAgo,
      slots: [
        {
          id: 'OF-113-SL-1',
          startMs: snapToFiveMinutes(nowMs, 20 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
        {
          id: 'OF-113-SL-2',
          startMs: snapToFiveMinutes(nowMs, 4 * DAY_MS + 7 * HOUR_MS),
          isBooked: false,
          bookingId: null,
        },
      ],
    },
  ];

  const bookings: Booking[] = [
    {
      id: 'BK-1001',
      offerId: 'OF-101',
      slotId: 'OF-101-SL-1',
      offerTitle: 'Grand Line Weather & Cyclone Reading',
      mentorId: 'nami',
      learnerId: 'luffy',
      startMs: in4Hours,
      endMs: in4Hours + 60 * MINUTE_MS,
      durationMinutes: 60,
      creditCost: 4,
      status: 'Booked',
      createdAtMs: snapToFiveMinutes(nowMs, -1 * DAY_MS),
      cancelledAtMs: null,
      completedAtMs: null,
      refundCredits: null,
    },
    {
      id: 'BK-1002',
      offerId: 'OF-102',
      slotId: 'OF-102-SL-1',
      offerTitle: 'Kabuto Precision Aim & Wind Compensation',
      mentorId: 'usopp',
      learnerId: 'luffy',
      startMs: in50Min,
      endMs: in50Min + 30 * MINUTE_MS,
      durationMinutes: 30,
      creditCost: 4,
      status: 'Booked',
      createdAtMs: snapToFiveMinutes(nowMs, -18 * HOUR_MS),
      cancelledAtMs: null,
      completedAtMs: null,
      refundCredits: null,
    },
    {
      id: 'BK-1003',
      offerId: 'OF-109',
      slotId: 'SEED-PAST-1003',
      offerTitle: 'Thousand Sunny Hull Patching & Joinery',
      mentorId: 'zoro',
      learnerId: 'luffy',
      startMs: twoDaysAgo,
      endMs: twoDaysAgo + 60 * MINUTE_MS,
      durationMinutes: 60,
      creditCost: 2,
      status: 'Completed',
      createdAtMs: threeDaysAgo,
      cancelledAtMs: null,
      completedAtMs: twoDaysAgo + 65 * MINUTE_MS,
      refundCredits: null,
    },
    {
      id: 'BK-1004',
      offerId: 'OF-107',
      slotId: 'SEED-PAST-1004',
      offerTitle: 'Sea-King Feast & Galley Ration Prep',
      mentorId: 'luffy',
      learnerId: 'nami',
      startMs: threeDaysAgo,
      endMs: threeDaysAgo + 30 * MINUTE_MS,
      durationMinutes: 30,
      creditCost: 2,
      status: 'Completed',
      createdAtMs: fourDaysAgo,
      cancelledAtMs: null,
      completedAtMs: threeDaysAgo + 35 * MINUTE_MS,
      refundCredits: null,
    },
    {
      id: 'BK-1005',
      offerId: 'OF-105',
      slotId: 'OF-105-SL-1',
      offerTitle: 'Gear-Up Endurance & Captain Grit',
      mentorId: 'luffy',
      learnerId: 'zoro',
      startMs: started35MinAgo,
      endMs: started35MinAgo + 60 * MINUTE_MS,
      durationMinutes: 60,
      creditCost: 2,
      status: 'Booked',
      createdAtMs: snapToFiveMinutes(nowMs, -12 * HOUR_MS),
      cancelledAtMs: null,
      completedAtMs: null,
      refundCredits: null,
    },
    {
      id: 'BK-1006',
      offerId: 'OF-104',
      slotId: 'OF-104-SL-1',
      offerTitle: 'Log Pose Calibration & Tide Algorithms',
      mentorId: 'nami',
      learnerId: 'zoro',
      startMs: snapToFiveMinutes(nowMs, 2 * DAY_MS),
      endMs: snapToFiveMinutes(nowMs, 2 * DAY_MS) + 60 * MINUTE_MS,
      durationMinutes: 60,
      creditCost: 3,
      status: 'Booked',
      createdAtMs: snapToFiveMinutes(nowMs, -10 * HOUR_MS),
      cancelledAtMs: null,
      completedAtMs: null,
      refundCredits: null,
    },
    {
      id: 'BK-1007',
      offerId: 'OF-103',
      slotId: 'OF-103-SL-1',
      offerTitle: 'Three-Sword Focus & Iron Breathwork',
      mentorId: 'zoro',
      learnerId: 'nami',
      startMs: snapToFiveMinutes(nowMs, 1 * DAY_MS + 6 * HOUR_MS),
      endMs: snapToFiveMinutes(nowMs, 1 * DAY_MS + 6 * HOUR_MS) + 60 * MINUTE_MS,
      durationMinutes: 60,
      creditCost: 3,
      status: 'Booked',
      createdAtMs: snapToFiveMinutes(nowMs, -8 * HOUR_MS),
      cancelledAtMs: null,
      completedAtMs: null,
      refundCredits: null,
    },
    {
      id: 'BK-1008',
      offerId: 'OF-106',
      slotId: 'SEED-PAST-1008',
      offerTitle: 'Sniper Workshop: Dial Gadgets & Triggers',
      mentorId: 'usopp',
      learnerId: 'zoro',
      startMs: threeDaysAgo + 2 * HOUR_MS,
      endMs: threeDaysAgo + 2 * HOUR_MS + 30 * MINUTE_MS,
      durationMinutes: 30,
      creditCost: 1,
      status: 'Completed',
      createdAtMs: fourDaysAgo,
      cancelledAtMs: null,
      completedAtMs: threeDaysAgo + 3 * HOUR_MS,
      refundCredits: null,
    },
    {
      id: 'BK-1009',
      offerId: 'OF-101',
      slotId: 'SEED-PAST-1009',
      offerTitle: 'Grand Line Weather & Cyclone Reading',
      mentorId: 'nami',
      learnerId: 'zoro',
      startMs: twoDaysAgo + 3 * HOUR_MS,
      endMs: twoDaysAgo + 4 * HOUR_MS,
      durationMinutes: 60,
      creditCost: 4,
      status: 'Completed',
      createdAtMs: threeDaysAgo,
      cancelledAtMs: null,
      completedAtMs: twoDaysAgo + 4 * HOUR_MS + 5 * MINUTE_MS,
      refundCredits: null,
    },
  ];

  const ratings: Rating[] = [
    {
      id: 'RT-1001',
      bookingId: 'BK-1004',
      offerId: 'OF-107',
      learnerId: 'nami',
      score: 5,
      createdAtMs: threeDaysAgo + 40 * MINUTE_MS,
    },
    {
      id: 'RT-1002',
      bookingId: 'BK-1008',
      offerId: 'OF-106',
      learnerId: 'zoro',
      score: 4,
      createdAtMs: threeDaysAgo + 4 * HOUR_MS,
    },
    {
      id: 'RT-1003',
      bookingId: 'BK-1009',
      offerId: 'OF-101',
      learnerId: 'zoro',
      score: 5,
      createdAtMs: twoDaysAgo + 5 * HOUR_MS,
    },
  ];

  const ledger: LedgerEntry[] = [
    {
      id: 'LD-1001',
      memberId: 'luffy',
      type: 'booking',
      delta: -4,
      timestampMs: snapToFiveMinutes(nowMs, -1 * DAY_MS),
      bookingId: 'BK-1001',
      offerId: 'OF-101',
      offerTitle: 'Grand Line Weather & Cyclone Reading',
      note: 'Booked "Grand Line Weather & Cyclone Reading" (60m)',
    },
    {
      id: 'LD-1002',
      memberId: 'luffy',
      type: 'booking',
      delta: -4,
      timestampMs: snapToFiveMinutes(nowMs, -18 * HOUR_MS),
      bookingId: 'BK-1002',
      offerId: 'OF-102',
      offerTitle: 'Kabuto Precision Aim & Wind Compensation',
      note: 'Booked "Kabuto Precision Aim & Wind Compensation" (30m)',
    },
    {
      id: 'LD-1003',
      memberId: 'luffy',
      type: 'booking',
      delta: -2,
      timestampMs: threeDaysAgo,
      bookingId: 'BK-1003',
      offerId: 'OF-109',
      offerTitle: 'Thousand Sunny Hull Patching & Joinery',
      note: 'Booked "Thousand Sunny Hull Patching & Joinery" (60m)',
    },
    {
      id: 'LD-1004',
      memberId: 'zoro',
      type: 'earning',
      delta: 2,
      timestampMs: twoDaysAgo + 65 * MINUTE_MS,
      bookingId: 'BK-1003',
      offerId: 'OF-109',
      offerTitle: 'Thousand Sunny Hull Patching & Joinery',
      note: 'Earned from completed session "Thousand Sunny Hull Patching & Joinery" (BK-1003)',
    },
    {
      id: 'LD-1005',
      memberId: 'nami',
      type: 'booking',
      delta: -2,
      timestampMs: fourDaysAgo,
      bookingId: 'BK-1004',
      offerId: 'OF-107',
      offerTitle: 'Sea-King Feast & Galley Ration Prep',
      note: 'Booked "Sea-King Feast & Galley Ration Prep" (30m)',
    },
    {
      id: 'LD-1006',
      memberId: 'luffy',
      type: 'earning',
      delta: 2,
      timestampMs: threeDaysAgo + 35 * MINUTE_MS,
      bookingId: 'BK-1004',
      offerId: 'OF-107',
      offerTitle: 'Sea-King Feast & Galley Ration Prep',
      note: 'Earned from completed session "Sea-King Feast & Galley Ration Prep" (BK-1004)',
    },
    {
      id: 'LD-1007',
      memberId: 'zoro',
      type: 'booking',
      delta: -2,
      timestampMs: snapToFiveMinutes(nowMs, -12 * HOUR_MS),
      bookingId: 'BK-1005',
      offerId: 'OF-105',
      offerTitle: 'Gear-Up Endurance & Captain Grit',
      note: 'Booked "Gear-Up Endurance & Captain Grit" (60m)',
    },
    {
      id: 'LD-1008',
      memberId: 'zoro',
      type: 'booking',
      delta: -3,
      timestampMs: snapToFiveMinutes(nowMs, -10 * HOUR_MS),
      bookingId: 'BK-1006',
      offerId: 'OF-104',
      offerTitle: 'Log Pose Calibration & Tide Algorithms',
      note: 'Booked "Log Pose Calibration & Tide Algorithms" (60m)',
    },
    {
      id: 'LD-1009',
      memberId: 'nami',
      type: 'booking',
      delta: -3,
      timestampMs: snapToFiveMinutes(nowMs, -8 * HOUR_MS),
      bookingId: 'BK-1007',
      offerId: 'OF-103',
      offerTitle: 'Three-Sword Focus & Iron Breathwork',
      note: 'Booked "Three-Sword Focus & Iron Breathwork" (60m)',
    },
    {
      id: 'LD-1010',
      memberId: 'zoro',
      type: 'earning',
      delta: 3,
      timestampMs: snapToFiveMinutes(nowMs, -7 * HOUR_MS),
      bookingId: 'BK-1007-PRE',
      offerId: 'OF-103',
      offerTitle: 'Three-Sword Focus & Iron Breathwork',
      note: 'Earned from earlier completed cohort "Three-Sword Focus & Iron Breathwork"',
    },
    {
      id: 'LD-1011',
      memberId: 'zoro',
      type: 'booking',
      delta: -1,
      timestampMs: fourDaysAgo,
      bookingId: 'BK-1008',
      offerId: 'OF-106',
      offerTitle: 'Sniper Workshop: Dial Gadgets & Triggers',
      note: 'Booked "Sniper Workshop: Dial Gadgets & Triggers" (30m)',
    },
    {
      id: 'LD-1012',
      memberId: 'usopp',
      type: 'earning',
      delta: 1,
      timestampMs: threeDaysAgo + 3 * HOUR_MS,
      bookingId: 'BK-1008',
      offerId: 'OF-106',
      offerTitle: 'Sniper Workshop: Dial Gadgets & Triggers',
      note: 'Earned from completed session "Sniper Workshop: Dial Gadgets & Triggers" (BK-1008)',
    },
    {
      id: 'LD-1013',
      memberId: 'zoro',
      type: 'booking',
      delta: -4,
      timestampMs: threeDaysAgo,
      bookingId: 'BK-1009',
      offerId: 'OF-101',
      offerTitle: 'Grand Line Weather & Cyclone Reading',
      note: 'Booked "Grand Line Weather & Cyclone Reading" (60m)',
    },
    {
      id: 'LD-1014',
      memberId: 'nami',
      type: 'earning',
      delta: 4,
      timestampMs: twoDaysAgo + 4 * HOUR_MS + 5 * MINUTE_MS,
      bookingId: 'BK-1009',
      offerId: 'OF-101',
      offerTitle: 'Grand Line Weather & Cyclone Reading',
      note: 'Earned from completed session "Grand Line Weather & Cyclone Reading" (BK-1009)',
    },
  ];

  return {
    members: INITIAL_MEMBERS,
    activeMemberId: 'luffy',
    offers,
    bookings,
    ratings,
    ledger,
    nextIdCounter: 50,
  };
}

function isValidStateShape(value: unknown): value is SkillSwapState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<SkillSwapState>;
  return (
    Array.isArray(candidate.members) &&
    candidate.members.length > 0 &&
    typeof candidate.activeMemberId === 'string' &&
    Array.isArray(candidate.offers) &&
    Array.isArray(candidate.bookings) &&
    Array.isArray(candidate.ratings) &&
    Array.isArray(candidate.ledger) &&
    typeof candidate.nextIdCounter === 'number'
  );
}

export function loadState(nowMs: number = Date.now()): SkillSwapState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState(nowMs);
      saveState(seed);
      return seed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (isValidStateShape(parsed)) {
      return parsed;
    }
  } catch {
    // fallback to clean seed
  }
  const seed = createSeedState(nowMs);
  saveState(seed);
  return seed;
}

export function saveState(state: SkillSwapState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota failure
  }
}

export function resetState(nowMs: number = Date.now()): SkillSwapState {
  const seed = createSeedState(nowMs);
  saveState(seed);
  return seed;
}

// Reconciled Balance: 10 + sum(ledger) = balance
export function getMemberBalance(state: SkillSwapState, memberId: string): number {
  const deltaSum = state.ledger.reduce(
    (acc, entry) => (entry.memberId === memberId ? acc + entry.delta : acc),
    0
  );
  return STARTING_CREDITS + deltaSum;
}

export function getMemberLedger(state: SkillSwapState, memberId: string): LedgerEntry[] {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .sort((a, b) => b.timestampMs - a.timestampMs);
}

export function getMember(state: SkillSwapState, memberId: string): Member | undefined {
  return state.members.find((m) => m.id === memberId);
}

export function getOfferRatingSummary(
  state: SkillSwapState,
  offerId: string
): { averageRating: number; ratingCount: number } {
  const offerRatings = state.ratings.filter((r) => r.offerId === offerId);
  if (offerRatings.length === 0) {
    return { averageRating: 0, ratingCount: 0 };
  }
  const total = offerRatings.reduce((acc, r) => acc + r.score, 0);
  return {
    averageRating: Math.round((total / offerRatings.length) * 100) / 100,
    ratingCount: offerRatings.length,
  };
}

export function getSlotStatus(
  slot: TimeSlot,
  nowMs: number = Date.now()
): 'open' | 'taken' | 'past' {
  if (slot.isBooked) return 'taken';
  if (slot.startMs <= nowMs) return 'past';
  return 'open';
}

export function getOpenSlots(offer: Offer, nowMs: number = Date.now()): TimeSlot[] {
  return offer.slots
    .filter((slot) => getSlotStatus(slot, nowMs) === 'open')
    .sort((a, b) => a.startMs - b.startMs);
}

export function getActiveBookings(state: SkillSwapState, memberId: string): Booking[] {
  return state.bookings.filter(
    (b) => b.learnerId === memberId && b.status === 'Booked'
  );
}

export function hasIntervalOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

// 2-hour floor refund rule: 100% if >= 2h; Math.floor(cost * 0.5) if < 2h
export function calculateRefund(
  creditCost: number,
  startMs: number,
  nowMs: number = Date.now()
): { refundCredits: number; isFullRefund: boolean; noticeMs: number } {
  const noticeMs = startMs - nowMs;
  if (noticeMs >= REFUND_FULL_WINDOW_MS) {
    return { refundCredits: creditCost, isFullRefund: true, noticeMs };
  }
  return {
    refundCredits: Math.floor(creditCost * 0.5),
    isFullRefund: false,
    noticeMs,
  };
}

export function filterAndSortOffers(
  state: SkillSwapState,
  filters: MarketplaceFilters
): OfferView[] {
  const q = filters.search.trim().toLowerCase();
  const mapped: OfferView[] = state.offers
    .map((offer) => {
      const mentor = getMember(state, offer.mentorId);
      const mentorName = mentor ? mentor.name : 'Unknown Crewmate';
      const { averageRating, ratingCount } = getOfferRatingSummary(state, offer.id);
      return { offer, mentorName, averageRating, ratingCount };
    })
    .filter(({ offer, mentorName }) => {
      if (filters.category !== 'All' && offer.category !== filters.category) {
        return false;
      }
      if (filters.level !== 'All' && offer.level !== filters.level) {
        return false;
      }
      if (q.length > 0) {
        const matchTitle = offer.title.toLowerCase().includes(q);
        const matchMentor = mentorName.toLowerCase().includes(q);
        const matchDesc = offer.description.toLowerCase().includes(q);
        if (!matchTitle && !matchMentor && !matchDesc) return false;
      }
      return true;
    });

  mapped.sort((a, b) => {
    if (filters.sortBy === 'cost-asc') {
      return a.offer.creditCost !== b.offer.creditCost
        ? a.offer.creditCost - b.offer.creditCost
        : b.averageRating - a.averageRating;
    }
    if (filters.sortBy === 'cost-desc') {
      return a.offer.creditCost !== b.offer.creditCost
        ? b.offer.creditCost - a.offer.creditCost
        : b.averageRating - a.averageRating;
    }
    if (b.averageRating !== a.averageRating) {
      return b.averageRating - a.averageRating;
    }
    if (b.ratingCount !== a.ratingCount) {
      return b.ratingCount - a.ratingCount;
    }
    return a.offer.creditCost - b.offer.creditCost;
  });

  return mapped;
}

export function switchMember(state: SkillSwapState, memberId: string): ActionResult {
  const member = getMember(state, memberId);
  if (!member) {
    return { ok: false, error: 'Selected crew member was not found.' };
  }
  return {
    ok: true,
    state: { ...state, activeMemberId: member.id },
    message: `Switched helm to ${member.name} (${member.epithet}).`,
  };
}

export interface BookingPreflightReport {
  canBook: boolean;
  blockingReasons: string[];
  checks: {
    notSelfBooking: boolean;
    slotOpen: boolean;
    slotInFuture: boolean;
    sufficientCredits: boolean;
    underActiveLimit: boolean;
    noScheduleOverlap: boolean;
  };
}

export function inspectBookingPreflight(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string,
  nowMs: number = Date.now()
): BookingPreflightReport {
  const offer = state.offers.find((o) => o.id === offerId);
  const slot = offer?.slots.find((s) => s.id === slotId);

  if (!offer || !slot) {
    return {
      canBook: false,
      blockingReasons: ['Select a valid offer and time slot to run booking checks.'],
      checks: {
        notSelfBooking: false,
        slotOpen: false,
        slotInFuture: false,
        sufficientCredits: false,
        underActiveLimit: false,
        noScheduleOverlap: false,
      },
    };
  }

  const notSelfBooking = offer.mentorId !== learnerId;
  const slotOpen = !slot.isBooked;
  const slotInFuture = slot.startMs > nowMs;
  const balance = getMemberBalance(state, learnerId);
  const sufficientCredits = balance >= offer.creditCost;
  const activeBookings = getActiveBookings(state, learnerId);
  const underActiveLimit = activeBookings.length < MAX_ACTIVE_BOOKINGS;
  const endMs = slot.startMs + offer.durationMinutes * MINUTE_MS;
  const overlap = activeBookings.find((b) =>
    hasIntervalOverlap(slot.startMs, endMs, b.startMs, b.endMs)
  );
  const noScheduleOverlap = !overlap;

  const blockingReasons: string[] = [];
  if (!notSelfBooking) blockingReasons.push('Self-booking blocked (cannot book your own offer).');
  if (!slotOpen) blockingReasons.push('Slot already taken by another crewmate.');
  if (!slotInFuture) blockingReasons.push('Slot has already sailed into the past.');
  if (!sufficientCredits)
    blockingReasons.push(`Insufficient credits (need ${offer.creditCost} CR, have ${balance} CR).`);
  if (!underActiveLimit)
    blockingReasons.push(`Active booking cap reached (${activeBookings.length}/${MAX_ACTIVE_BOOKINGS}).`);
  if (overlap)
    blockingReasons.push(`Schedule overlap with "${overlap.offerTitle}" (${overlap.id}).`);

  return {
    canBook: blockingReasons.length === 0,
    blockingReasons,
    checks: {
      notSelfBooking,
      slotOpen,
      slotInFuture,
      sufficientCredits,
      underActiveLimit,
      noScheduleOverlap,
    },
  };
}

// Enforces all 5 booking blocks + schedule overlap
export function bookSession(
  state: SkillSwapState,
  params: { learnerId: string; offerId: string; slotId: string },
  nowMs: number = Date.now()
): ActionResult {
  const { learnerId, offerId, slotId } = params;
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer not found on the chart.' };
  }
  // Block 1: Self-booking
  if (offer.mentorId === learnerId) {
    return { ok: false, error: CREW_LINES.selfBooking };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot was not found on this offer.' };
  }
  // Block 2: Taken slot
  if (slot.isBooked) {
    return { ok: false, error: CREW_LINES.takenSlot };
  }
  // Block 3: Past slot
  if (slot.startMs <= nowMs) {
    return {
      ok: false,
      error:
        'That time slot has already sailed into the past (Rule: Start time must be in the future).',
    };
  }
  // Block 4: Insufficient credits
  const balance = getMemberBalance(state, learnerId);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      error: `${CREW_LINES.insufficientCredits} Needed ${offer.creditCost} CR, current balance is ${balance} CR.`,
    };
  }
  // Block 5: Max 3 active bookings + Schedule overlap
  const activeBookings = getActiveBookings(state, learnerId);
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `Crew limit reached — you already have ${MAX_ACTIVE_BOOKINGS} active (Booked) sessions. Complete or cancel one before booking another. (Rule: Max ${MAX_ACTIVE_BOOKINGS} active bookings.)`,
    };
  }

  const endMs = slot.startMs + offer.durationMinutes * MINUTE_MS;
  const overlapping = activeBookings.find((b) =>
    hasIntervalOverlap(slot.startMs, endMs, b.startMs, b.endMs)
  );
  if (overlapping) {
    return {
      ok: false,
      error: `Schedule clash — this slot overlaps with your active session "${overlapping.offerTitle}" (${overlapping.id}). (Rule: Overlapping booking interval blocked.)`,
    };
  }

  const nextCounter = state.nextIdCounter + 1;
  const bookingId = `BK-${String(1000 + nextCounter)}`;
  const ledgerId = `LD-${String(1000 + nextCounter)}`;

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    offerTitle: offer.title,
    mentorId: offer.mentorId,
    learnerId,
    startMs: slot.startMs,
    endMs,
    durationMinutes: offer.durationMinutes,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAtMs: nowMs,
    cancelledAtMs: null,
    completedAtMs: null,
    refundCredits: null,
  };

  const newLedgerEntry: LedgerEntry = {
    id: ledgerId,
    memberId: learnerId,
    type: 'booking',
    delta: -offer.creditCost,
    timestampMs: nowMs,
    bookingId,
    offerId: offer.id,
    offerTitle: offer.title,
    note: `Booked "${offer.title}" (${offer.durationMinutes}m)`,
  };

  const nextOffers = state.offers.map((o) =>
    o.id !== offer.id
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id !== slot.id ? s : { ...s, isBooked: true, bookingId }
          ),
        }
  );

  const mentor = getMember(state, offer.mentorId);
  return {
    ok: true,
    bookingId,
    state: {
      ...state,
      offers: nextOffers,
      bookings: [newBooking, ...state.bookings],
      ledger: [newLedgerEntry, ...state.ledger],
      nextIdCounter: nextCounter,
    },
    message: `Log Pose locked! Booking ${bookingId} confirmed with ${
      mentor ? mentor.name : 'your mentor'
    } for ${offer.creditCost} credit${offer.creditCost === 1 ? '' : 's'}.`,
  };
}

export function cancelBooking(
  state: SkillSwapState,
  params: { learnerId: string; bookingId: string },
  nowMs: number = Date.now()
): ActionResult {
  const { learnerId, bookingId } = params;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }
  if (booking.learnerId !== learnerId) {
    return {
      ok: false,
      error: 'Only the learner who booked this session can cancel it.',
    };
  }
  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Only sessions with status "Booked" can be cancelled (current status: ${booking.status}).`,
    };
  }

  const { refundCredits, isFullRefund } = calculateRefund(
    booking.creditCost,
    booking.startMs,
    nowMs
  );
  const nextCounter = state.nextIdCounter + 1;
  const refundEntry: LedgerEntry = {
    id: `LD-${String(1000 + nextCounter)}`,
    memberId: learnerId,
    type: 'refund',
    delta: refundCredits,
    timestampMs: nowMs,
    bookingId: booking.id,
    offerId: booking.offerId,
    offerTitle: booking.offerTitle,
    note: isFullRefund
      ? `100% refund (>= 2h notice) for "${booking.offerTitle}"`
      : `50% floor late-cancel refund (< 2h notice) for "${booking.offerTitle}"`,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id !== booking.id
      ? b
      : {
          ...b,
          status: 'Cancelled' as const,
          cancelledAtMs: nowMs,
          refundCredits,
        }
  );

  // Reopen the cancelled slot
  const nextOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id !== booking.slotId && s.bookingId !== booking.id
              ? s
              : { ...s, isBooked: false, bookingId: null }
          ),
        }
  );

  return {
    ok: true,
    state: {
      ...state,
      offers: nextOffers,
      bookings: nextBookings,
      ledger: [refundEntry, ...state.ledger],
      nextIdCounter: nextCounter,
    },
    message: isFullRefund
      ? `Session ${booking.id} cancelled with 2+ hours notice — full ${refundCredits} credit${
          refundCredits === 1 ? '' : 's'
        } refunded and slot reopened.`
      : `Session ${booking.id} cancelled inside 2 hours — 50% floor refund (${refundCredits} credit${
          refundCredits === 1 ? '' : 's'
        }) issued and slot reopened.`,
  };
}

export function completeSession(
  state: SkillSwapState,
  params: { mentorId: string; bookingId: string },
  nowMs: number = Date.now()
): ActionResult {
  const { mentorId, bookingId } = params;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }
  if (booking.mentorId !== mentorId) {
    return {
      ok: false,
      error: 'Only the mentor of this offer can mark the session Completed.',
    };
  }
  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      error: 'Cancelled sessions can never be marked Completed.',
    };
  }
  if (booking.status === 'Completed') {
    return {
      ok: false,
      error: 'This session has already been marked Completed.',
    };
  }
  if (nowMs < booking.startMs) {
    return {
      ok: false,
      error:
        'Session has not started yet — mentors can only mark a session Completed at or after its scheduled start time.',
    };
  }

  const nextCounter = state.nextIdCounter + 1;
  const earningEntry: LedgerEntry = {
    id: `LD-${String(1000 + nextCounter)}`,
    memberId: mentorId,
    type: 'earning',
    delta: booking.creditCost,
    timestampMs: nowMs,
    bookingId: booking.id,
    offerId: booking.offerId,
    offerTitle: booking.offerTitle,
    note: `Earned from completed session "${booking.offerTitle}" (${booking.id})`,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id !== booking.id
      ? b
      : {
          ...b,
          status: 'Completed' as const,
          completedAtMs: nowMs,
        }
  );

  return {
    ok: true,
    state: {
      ...state,
      bookings: nextBookings,
      ledger: [earningEntry, ...state.ledger],
      nextIdCounter: nextCounter,
    },
    message: `Victory bell! Session ${booking.id} marked Completed — +${booking.creditCost} credit${
      booking.creditCost === 1 ? '' : 's'
    } added to your ledger.`,
  };
}

export function rateSession(
  state: SkillSwapState,
  params: { learnerId: string; bookingId: string; score: number },
  nowMs: number = Date.now()
): ActionResult {
  const { learnerId, bookingId, score } = params;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }
  if (booking.learnerId !== learnerId) {
    return {
      ok: false,
      error: 'Only the learner who attended can rate this session.',
    };
  }
  if (booking.status !== 'Completed') {
    return {
      ok: false,
      error: 'You can only submit a rating after the session is marked Completed.',
    };
  }
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    return {
      ok: false,
      error: 'Rating must be a whole number between 1 and 5.',
    };
  }
  if (state.ratings.some((r) => r.bookingId === booking.id)) {
    return {
      ok: false,
      error: 'Duplicate rating blocked — you have already rated this session.',
    };
  }

  const nextCounter = state.nextIdCounter + 1;
  const newRating: Rating = {
    id: `RT-${String(1000 + nextCounter)}`,
    bookingId: booking.id,
    offerId: booking.offerId,
    learnerId,
    score,
    createdAtMs: nowMs,
  };

  return {
    ok: true,
    state: {
      ...state,
      ratings: [newRating, ...state.ratings],
      nextIdCounter: nextCounter,
    },
    message: `Rated "${booking.offerTitle}" ${score}/5 stars — average offer rating updated!`,
  };
}

export function createOffer(
  state: SkillSwapState,
  mentorId: string,
  input: CreateOfferInput,
  nowMs: number = Date.now()
): ActionResult {
  const mentor = getMember(state, mentorId);
  if (!mentor) {
    return { ok: false, error: 'Active crew member not found.' };
  }

  const title = input.title.trim();
  const description = input.description.trim();

  if (title.length < 3) {
    return {
      ok: false,
      error: 'Offer title is required (at least 3 characters).',
    };
  }
  if (!SKILL_CATEGORIES.includes(input.category)) {
    return { ok: false, error: 'Please select a valid skill category.' };
  }
  if (!SKILL_LEVELS.includes(input.level)) {
    return { ok: false, error: 'Please select a valid skill level.' };
  }
  if (input.durationMinutes !== 30 && input.durationMinutes !== 60) {
    return { ok: false, error: 'Duration must be either 30 or 60 minutes.' };
  }
  if (
    !Number.isInteger(input.creditCost) ||
    input.creditCost < 1 ||
    input.creditCost > 5
  ) {
    return {
      ok: false,
      error: 'Credit cost must be a whole number from 1 to 5.',
    };
  }
  if (!Array.isArray(input.slotStartTimesMs) || input.slotStartTimesMs.length === 0) {
    return {
      ok: false,
      error: 'Add at least one future time slot before publishing your offer.',
    };
  }
  if (
    input.slotStartTimesMs.some((ms) => !Number.isFinite(ms) || ms <= nowMs)
  ) {
    return {
      ok: false,
      error: 'Every time slot must be scheduled in the future.',
    };
  }

  const uniqueTimes = Array.from(new Set(input.slotStartTimesMs)).sort(
    (a, b) => a - b
  );
  const nextCounter = state.nextIdCounter + 1;
  const offerId = `OF-${String(100 + nextCounter)}`;

  const slots: TimeSlot[] = uniqueTimes.map((startMs, idx) => ({
    id: `${offerId}-SL-${idx + 1}`,
    startMs,
    isBooked: false,
    bookingId: null,
  }));

  const newOffer: Offer = {
    id: offerId,
    title,
    description:
      description.length > 0
        ? description
        : `Hands-on ${input.durationMinutes}-minute ${input.level.toLowerCase()} session led by ${mentor.name}.`,
    mentorId,
    category: input.category,
    level: input.level,
    durationMinutes: input.durationMinutes,
    creditCost: input.creditCost,
    slots,
    createdAtMs: nowMs,
  };

  return {
    ok: true,
    offerId,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
      nextIdCounter: nextCounter,
    },
    message: `New skill offer "${title}" hoisted onto the Marketplace with ${slots.length} open slot${
      slots.length === 1 ? '' : 's'
    }!`,
  };
}

export function getBookingRating(
  state: SkillSwapState,
  bookingId: string
): Rating | undefined {
  return state.ratings.find((r) => r.bookingId === bookingId);
}

export function getMentorBookings(
  state: SkillSwapState,
  mentorId: string
): Booking[] {
  return state.bookings
    .filter((b) => b.mentorId === mentorId)
    .sort((a, b) => a.startMs - b.startMs);
}

export function getLearnerBookings(
  state: SkillSwapState,
  learnerId: string
): Booking[] {
  return state.bookings
    .filter((b) => b.learnerId === learnerId)
    .sort((a, b) => {
      if (a.status === 'Booked' && b.status !== 'Booked') return -1;
      if (a.status !== 'Booked' && b.status === 'Booked') return 1;
      return a.startMs - b.startMs;
    });
}

export function formatDateTime(ms: number): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function formatTimeOnly(ms: number): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function formatRelativeTime(targetMs: number, nowMs: number): string {
  const diff = targetMs - nowMs;
  const totalMins = Math.round(Math.abs(diff) / MINUTE_MS);
  if (totalMins < 60) {
    return diff >= 0 ? `in ${totalMins}m` : `${totalMins}m ago`;
  }
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours < 24) {
    const label = mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    return diff >= 0 ? `in ${label}` : `${label} ago`;
  }
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  const label = remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
  return diff >= 0 ? `in ${label}` : `${label} ago`;
}

export function toDatetimeLocalValue(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}
