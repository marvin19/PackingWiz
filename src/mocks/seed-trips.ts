import type { PackingItem } from '@/domain/packing-item';
import type { PackingList } from '@/domain/packing-list';
import type { Trip } from '@/domain/trip';
import { toIsoDate } from '@/domain/dates';
import { createDestinationFromText } from '@/domain/destination';
import {
  normalizeTrip,
  primaryPackingListId,
  primaryPackingProfileId,
  type TripLike,
} from '@/domain/trip-compatibility';
import {
  createSeedPrimaryPackingList,
  createSeedSelfProfileSnapshot,
} from '@/mocks/seed-packing-lists';
import {
  seedChamonixWinterQaWeather,
  seedLisbonWeather,
  seedMallorcaWeather,
  seedTokyoWeather,
} from '@/mocks/seed-weather';

/** Stable mock-only id — never used for Supabase seeding. */
export const CHAMONIX_WINTER_QA_TRIP_ID = 'chamonix-winter-qa';

export const CHAMONIX_WINTER_QA_EMILIE_LIST_ID = `${CHAMONIX_WINTER_QA_TRIP_ID}-list-emilie`;

function localCalendarToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function addLocalCalendarDays(date: Date, dayCount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + dayCount);
  return next;
}

/** Departure +14 / return +21 from local today — keeps the QA fixture upcoming after reload. */
export function upcomingDevQaChamonixDateWindow(): { startDate: string; endDate: string } {
  const today = localCalendarToday();
  return {
    startDate: toIsoDate(addLocalCalendarDays(today, 14)),
    endDate: toIsoDate(addLocalCalendarDays(today, 21)),
  };
}

const LISBON_EMILIE_PROFILE_ID = 'profile-emilie';

function makeItem(
  id: string,
  name: string,
  category: PackingItem['category'],
  overrides: Partial<PackingItem> = {},
): PackingItem {
  return {
    id,
    name,
    quantity: overrides.quantity ?? 1,
    category,
    packed: overrides.packed ?? false,
    needToBuy: overrides.needToBuy ?? false,
    assignedTo: overrides.assignedTo ?? null,
    note: overrides.note,
    source: overrides.source ?? 'generated',
    importantItemId: overrides.importantItemId,
  };
}

function finalizeSeedTrip(
  input: Omit<TripLike, 'packingLists' | 'items' | 'packingMode' | 'generated'> & {
    packingLists: PackingList[];
  },
): TripLike {
  const primaryList = input.packingLists[0];

  const tripName = input.name?.trim() || input.title?.trim() || '';

  return {
    ...input,
    name: tripName,
    title: tripName,
    packingLists: input.packingLists.map((list) => ({
      ...list,
      profileSnapshot: { ...list.profileSnapshot },
      items: list.items.map((item) => ({ ...item })),
    })),
    items: primaryList.items.map((item) => ({ ...item })),
    packingMode: primaryList.packingMode,
    generated: primaryList.packingMode === 'generated',
  };
}

const tokyoMeItems: PackingItem[] = [
  makeItem('tokyo-1', 'Passport', 'Essentials', { packed: true }),
  makeItem('tokyo-2', 'Wallet & cards', 'Essentials', { packed: true }),
  makeItem('tokyo-3', 'Travel insurance', 'Essentials', { packed: true }),
  makeItem('tokyo-4', 'Medication', 'Essentials'),
  makeItem('tokyo-5', 'T-shirts', 'Clothing', { quantity: 6, packed: true }),
  makeItem('tokyo-6', 'Walking shoes', 'Shoes', { packed: true }),
  makeItem('tokyo-7', 'Running shoes', 'Shoes', { assignedTo: 'profile-emilie' }),
  makeItem('tokyo-8', 'Travel adapter', 'Electronics', { needToBuy: true }),
  makeItem('tokyo-9', 'Compact umbrella', 'Weather', { needToBuy: true }),
];

const tokyoEmilieItems: PackingItem[] = [
  makeItem('tokyo-emilie-jacket', 'Light rain jacket', 'Clothing', { packed: false }),
  makeItem('tokyo-emilie-snacks', 'Travel snacks', 'Essentials', { packed: true, note: 'For the flight' }),
];

const mockTokyoTripInput = finalizeSeedTrip({
  id: 'tokyo-kyoto',
  name: 'Tokyo & Kyoto',
  title: 'Tokyo & Kyoto',
  isTripNameUserEdited: true,
  destination: createDestinationFromText('Tokyo & Kyoto', 'Japan'),
  startDate: '2026-10-12',
  endDate: '2026-10-26',
  tripContext: ['Vacation', 'Hiking', 'Running', 'Half marathon'],
  accommodation: 'hotel',
  laundry: 'yes',
  travelers: [
    { id: 't-you', name: 'You', role: 'Adult' },
    { id: LISBON_EMILIE_PROFILE_ID, name: 'Emilie', role: 'Child', age: 8 },
  ],
  bags: [
    { id: 'bag-me-carry', name: 'Carry-on', type: 'carryon', ownerId: 't-you' },
    { id: 'bag-emilie-backpack', name: "Emilie's backpack", type: 'backpack', ownerId: LISBON_EMILIE_PROFILE_ID },
    { id: 'bag-shared', name: 'Shared checked suitcase', type: 'checked', ownerId: null },
  ],
  note: "We're running a half marathon during the trip and want to pack relatively light.",
  weather: seedTokyoWeather,
  insights: [
    'Your hotel has laundry available, so we reduced the amount of clothing you need for 14 days.',
    'Rain is common during your trip, so we added a compact umbrella and a light rain jacket.',
    'Because you are running a half marathon, we added race-day essentials like gels and your race confirmation.',
  ],
  status: 'upcoming',
  packingLists: [
    createSeedPrimaryPackingList('tokyo-kyoto', tokyoMeItems, 'generated'),
    {
      id: 'tokyo-kyoto-list-emilie',
      packingProfileId: LISBON_EMILIE_PROFILE_ID,
      profileSnapshot: {
        id: LISBON_EMILIE_PROFILE_ID,
        name: 'Emilie',
        age: 8,
        isSelf: false,
      },
      packingMode: 'manual',
      items: tokyoEmilieItems,
    },
  ],
});

export const mockTokyoTrip: Trip = normalizeTrip(mockTokyoTripInput);

const lisbonMeItems: PackingItem[] = [
  makeItem('lisbon-me-shirt', 'Linen shirt', 'Clothing', {
    packed: true,
    quantity: 2,
    note: 'Blue linen',
  }),
  makeItem('lisbon-me-trousers', 'Light trousers', 'Clothing', { packed: false }),
  makeItem('lisbon-me-sunscreen', 'Sunscreen SPF 50', 'Toiletries', { needToBuy: true }),
  makeItem('lisbon-me-manual', 'Evening wrap', 'Clothing', { note: 'Added manually' }),
  makeItem('lisbon-me-passport', 'Passport', 'Important', {
    source: 'important',
    importantItemId: 'imp-passport',
    packed: true,
  }),
];

const lisbonEmilieItems: PackingItem[] = [
  makeItem('lisbon-emilie-toy', 'Comfort toy', 'Essentials', {
    packed: true,
    note: 'Favorite bear',
  }),
  makeItem('lisbon-emilie-dress', 'Summer dress', 'Clothing', { quantity: 2, packed: false }),
];

const mockLisbonTripInput = finalizeSeedTrip({
  id: 'lisbon',
  name: 'Lisbon City Break',
  title: 'Lisbon City Break',
  destination: createDestinationFromText('Lisbon', 'Portugal'),
  startDate: '2026-08-03',
  endDate: '2026-08-08',
  tripContext: ['City break', 'Nice dinners'],
  accommodation: 'apartment',
  laundry: 'no',
  travelers: [
    { id: 't-you', name: 'You', role: 'Adult' },
    { id: LISBON_EMILIE_PROFILE_ID, name: 'Emilie', role: 'Child', age: 8 },
  ],
  bags: [
    { id: 'bag-l-me', name: 'Cabin bag', type: 'carryon', ownerId: 't-you' },
    { id: 'bag-l-emilie', name: "Emilie's cabin bag", type: 'carryon', ownerId: LISBON_EMILIE_PROFILE_ID },
  ],
  note: 'Late dinners most nights — pack one nicer outfit.',
  weather: seedLisbonWeather,
  insights: [],
  status: 'past',
  packingLists: [
    {
      id: primaryPackingListId('lisbon'),
      packingProfileId: primaryPackingProfileId('lisbon'),
      profileSnapshot: createSeedSelfProfileSnapshot('lisbon'),
      packingMode: 'generated',
      items: lisbonMeItems,
    },
    {
      id: 'lisbon-list-emilie',
      packingProfileId: LISBON_EMILIE_PROFILE_ID,
      profileSnapshot: {
        id: LISBON_EMILIE_PROFILE_ID,
        name: 'Emilie',
        age: 8,
        isSelf: false,
      },
      packingMode: 'manual',
      items: lisbonEmilieItems,
    },
  ],
});

export const mockLisbonTrip: Trip = normalizeTrip(mockLisbonTripInput);

const mockMallorcaTripInput = finalizeSeedTrip({
  id: 'mallorca',
  name: 'Mallorca Beach',
  title: 'Mallorca Beach',
  destination: createDestinationFromText('Mallorca', 'Spain'),
  startDate: '2025-07-19',
  endDate: '2025-07-28',
  tripContext: ['Beach', 'Vacation', 'Cycling'],
  accommodation: 'hotel',
  laundry: 'yes',
  travelers: [
    { id: 't-you', name: 'You', role: 'Adult' },
  ],
  bags: [
    { id: 'bag-m-1', name: 'Beach duffel', type: 'duffel', ownerId: null },
    { id: 'bag-m-2', name: 'Checked suitcase', type: 'checked', ownerId: null },
  ],
  note: '',
  weather: seedMallorcaWeather,
  insights: [],
  status: 'past',
  packingLists: [
    createSeedPrimaryPackingList('mallorca', [], 'generated'),
  ],
});

export const mockMallorcaTrip: Trip = normalizeTrip(mockMallorcaTripInput);

const chamonixMeItems: PackingItem[] = [
  makeItem('chamonix-me-jacket', 'Ski jacket', 'Clothing', { packed: true }),
  makeItem('chamonix-me-pants', 'Ski pants', 'Clothing', { packed: true }),
  makeItem('chamonix-me-boots', 'Ski boots', 'Shoes', { packed: false }),
  makeItem('chamonix-me-goggles', 'Goggles', 'Activities', { packed: false, needToBuy: true }),
  makeItem('chamonix-me-helmet', 'Helmet', 'Activities', { packed: true }),
  makeItem('chamonix-me-passport', 'Passport', 'Important', {
    source: 'important',
    importantItemId: 'imp-passport',
    packed: true,
  }),
];

const chamonixPartnerItems: PackingItem[] = [
  makeItem('chamonix-partner-gloves', 'Ski gloves', 'Clothing', { packed: true }),
  makeItem('chamonix-partner-layers', 'Thermal base layers', 'Clothing', { packed: false, quantity: 2 }),
];

const { startDate: chamonixStartDate, endDate: chamonixEndDate } = upcomingDevQaChamonixDateWindow();

const mockChamonixWinterQaTripInput = finalizeSeedTrip({
  id: CHAMONIX_WINTER_QA_TRIP_ID,
  name: 'Winter holiday in the French Alps',
  title: 'Winter holiday in the French Alps',
  isTripNameUserEdited: true,
  destination: createDestinationFromText('Chamonix', 'France'),
  startDate: chamonixStartDate,
  endDate: chamonixEndDate,
  tripContext: ['Skiing', 'Vacation'],
  accommodation: 'hotel',
  laundry: 'yes',
  travelers: [
    { id: 't-you', name: 'You', role: 'Adult' },
    { id: LISBON_EMILIE_PROFILE_ID, name: 'Emilie', role: 'Adult' },
  ],
  bags: [
    { id: 'bag-chamonix-carry', name: 'Carry-on', type: 'carryon', ownerId: 't-you' },
    { id: 'bag-chamonix-boot-bag', name: 'Boot bag', type: 'duffel', ownerId: null },
  ],
  note: 'Feb school holiday week — ski hire booked for both of us.',
  weather: seedChamonixWinterQaWeather,
  insights: [
    'Skiing is part of this trip, so cold-weather and slope-ready gear are included.',
    'Your hotel has laundry available, so we kept base layers to a practical minimum.',
  ],
  status: 'upcoming',
  packingLists: [
    createSeedPrimaryPackingList(CHAMONIX_WINTER_QA_TRIP_ID, chamonixMeItems, 'generated'),
    {
      id: CHAMONIX_WINTER_QA_EMILIE_LIST_ID,
      packingProfileId: LISBON_EMILIE_PROFILE_ID,
      profileSnapshot: {
        id: LISBON_EMILIE_PROFILE_ID,
        name: 'Emilie',
        isSelf: false,
      },
      packingMode: 'manual',
      items: chamonixPartnerItems,
    },
  ],
});

export const mockChamonixWinterQaTrip: Trip = normalizeTrip(mockChamonixWinterQaTripInput);

const CORE_MOCK_SEED_TRIPS: Trip[] = [mockTokyoTrip, mockLisbonTrip, mockMallorcaTrip];

/** Adds dev QA trips once — preserves caller-provided trips and never overwrites by id. */
export function appendDevQaSeedTrips(trips: Trip[]): Trip[] {
  if (trips.some((trip) => trip.id === CHAMONIX_WINTER_QA_TRIP_ID)) {
    return trips;
  }
  return [...trips, mockChamonixWinterQaTrip];
}

export const mockSeedTrips: Trip[] = appendDevQaSeedTrips(CORE_MOCK_SEED_TRIPS);

export const LISBON_REUSE_FIXTURE_ID = mockLisbonTrip.id;
export const LISBON_EMILIE_LIST_ID = 'lisbon-list-emilie';
