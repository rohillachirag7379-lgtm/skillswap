export type SkillCategory =
  | 'Navigation & Cartography'
  | 'Swordsplay & Focus'
  | 'Coding & Log-Pose Systems'
  | 'Cooking & Nutrition'
  | 'Music & Shanties'
  | 'Design & Shipwrighting';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type ModuleId =
  | 'marketplace'
  | 'booking'
  | 'wallet'
  | 'sessions'
  | 'mentor';

export type BookingStatus = 'Booked' | 'Cancelled' | 'Completed';

export type LedgerEntryType = 'booking' | 'refund' | 'earning';

export type SortOption = 'rating-desc' | 'cost-asc' | 'cost-desc';

export interface Member {
  id: string;
  name: string;
  epithet: string;
  roleTitle: string;
  avatarBadge: string;
  accentColor: string;
}

export interface TimeSlot {
  id: string;
  startMs: number;
  isBooked: boolean;
  bookingId: string | null;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMinutes: 30 | 60;
  creditCost: number;
  createdAtMs: number;
  slots: TimeSlot[];
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  offerTitle: string;
  mentorId: string;
  learnerId: string;
  startMs: number;
  endMs: number;
  durationMinutes: 30 | 60;
  creditCost: number;
  status: BookingStatus;
  createdAtMs: number;
  cancelledAtMs: number | null;
  completedAtMs: number | null;
  refundCredits: number | null;
}

export interface Rating {
  id: string;
  bookingId: string;
  offerId: string;
  learnerId: string;
  score: number;
  createdAtMs: number;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  type: LedgerEntryType;
  delta: number;
  timestampMs: number;
  bookingId: string;
  offerId: string;
  offerTitle: string;
  note: string;
}

export interface SkillSwapState {
  members: Member[];
  activeMemberId: string;
  offers: Offer[];
  bookings: Booking[];
  ratings: Rating[];
  ledger: LedgerEntry[];
  nextIdCounter: number;
}

export interface MarketplaceFilters {
  search: string;
  category: SkillCategory | 'All';
  level: SkillLevel | 'All';
  sortBy: SortOption;
}

export interface OfferView {
  offer: Offer;
  mentorName: string;
  averageRating: number;
  ratingCount: number;
}

export interface CreateOfferInput {
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMinutes: 30 | 60;
  creditCost: number;
  slotStartTimesMs: number[];
}

export type ActionResult =
  | {
      ok: true;
      state: SkillSwapState;
      message: string;
      bookingId?: string;
      offerId?: string;
    }
  | {
      ok: false;
      error: string;
    };

export interface ToastNotice {
  id: number;
  kind: 'success' | 'error';
  text: string;
}
