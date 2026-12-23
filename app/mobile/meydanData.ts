// Demo data from the Meydan repo's backend/meydan.sql seed (users, venues, opening hours, bookings, reviews).
// Booking dates are relative to today, the same way the SQL seed uses CURDATE().

export type Sport = "futsal" | "cricket" | "padel" | "squash" | "table_tennis" | "swimming" | "event_hall" | "workshop";

export type Venue = {
  id: number;
  ownerId: number;
  name: string;
  sport: Sport;
  description: string;
  address: string;
  area: string;
  city: string;
  size: string;
  surface: string;
  courts: number;
  facilities: string[];
  price: number;
  peak: number | null;
  peakStart: number; // hour
  peakEnd: number;
  open: number; // hour, 0-23
  close: number; // hour; can be past midnight (27 = 3 AM)
  rating: number;
  ratingCount: number;
  closedSunday?: boolean;
};

export type BookingStatus = "pending" | "accepted" | "declined" | "cancelled";
export type Booking = {
  id: number;
  venueId: number;
  playerId: number;
  court: number;
  day: number; // days from today (negative = past)
  start: number; // hour (24+ = after midnight)
  hours: number;
  players: number;
  note: string;
  total: number;
  status: BookingStatus;
  reviewed?: boolean;
  createdAgo: string;
};

export const USERS: Record<number, { name: string; phone: string; role: "player" | "owner" }> = {
  1: { name: "Bilal Ahmed", phone: "0300 1111111", role: "owner" },
  2: { name: "Sana Malik", phone: "0300 2222222", role: "owner" },
  3: { name: "Hamza Khan", phone: "0300 3333333", role: "player" },
  4: { name: "Ayesha Raza", phone: "0300 4444444", role: "player" },
  5: { name: "Usman Tariq", phone: "0300 5555555", role: "player" },
};
export const PLAYER_ID = 3; // Hamza
export const OWNER_ID = 1; // Bilal

export const SPORTS: { id: Sport; label: string; art: string }[] = [
  { id: "futsal", label: "Futsal", art: "court_futsal" },
  { id: "cricket", label: "Cricket", art: "court_cricket" },
  { id: "padel", label: "Padel", art: "court_padel" },
  { id: "squash", label: "Squash", art: "court_squash" },
  { id: "table_tennis", label: "Table tennis", art: "court_tabletennis" },
  { id: "swimming", label: "Swimming", art: "court_pool" },
  { id: "event_hall", label: "Event halls", art: "court_hall" },
  { id: "workshop", label: "Workshops", art: "court_hall" },
];
export const sportOf = (s: Sport) => SPORTS.find((x) => x.id === s)!;

export const FACILITY: Record<string, { label: string; icon: string }> = {
  parking: { label: "Parking", icon: "ic_parking" },
  floodlights: { label: "Floodlights", icon: "ic_bolt" },
  changing_rooms: { label: "Changing rooms", icon: "ic_users" },
  water: { label: "Drinking water", icon: "ic_droplet" },
  indoor: { label: "Indoor / covered", icon: "ic_building" },
  washrooms: { label: "Washrooms", icon: "ic_shield" },
  cafe: { label: "Cafe", icon: "ic_cash" },
};

export const VENUES: Venue[] = [
  { id: 1, ownerId: 1, name: "Kickoff Futsal Arena", sport: "futsal", description: "Indoor 5-a-side court with artificial turf and floodlights. Open late.", address: "F-11 Markaz, Islamabad", area: "F-11", city: "Islamabad", size: "5-a-side", surface: "Artificial turf", courts: 3, facilities: ["parking", "floodlights", "changing_rooms", "water", "indoor"], price: 3000, peak: 3800, peakStart: 18, peakEnd: 23, open: 16, close: 27, rating: 4.5, ratingCount: 2 },
  { id: 2, ownerId: 1, name: "Margalla Cricket Ground", sport: "cricket", description: "Full-size turf wicket with practice nets. Day and night matches.", address: "Sector E-7, near Margalla Road", area: "E-7", city: "Islamabad", size: "Full ground", surface: "Natural grass", courts: 1, facilities: ["parking", "floodlights", "changing_rooms", "water", "washrooms"], price: 6000, peak: 8000, peakStart: 18, peakEnd: 23, open: 8, close: 23, rating: 5.0, ratingCount: 1 },
  { id: 3, ownerId: 2, name: "Smash Padel Club", sport: "padel", description: "Two glass-walled panoramic padel courts. Rackets available on request.", address: "Street 12, E-11/3", area: "E-11", city: "Islamabad", size: "Doubles", surface: "Synthetic grass", courts: 2, facilities: ["parking", "floodlights", "water", "washrooms", "cafe"], price: 4000, peak: 5000, peakStart: 17, peakEnd: 23, open: 9, close: 22, rating: 0, ratingCount: 0 },
  { id: 4, ownerId: 2, name: "Blue Area Squash Courts", sport: "squash", description: "Air-conditioned glass-back squash courts in the heart of Blue Area.", address: "Jinnah Avenue, Blue Area", area: "Blue Area", city: "Islamabad", size: "Standard", surface: "Maple wood", courts: 2, facilities: ["changing_rooms", "water", "indoor", "washrooms"], price: 1500, peak: null, peakStart: 0, peakEnd: 0, open: 9, close: 22, rating: 0, ratingCount: 0 },
  { id: 5, ownerId: 1, name: "Spin Table Tennis Hub", sport: "table_tennis", description: "Six tournament tables with good lighting. Paddles and balls included.", address: "G-9 Markaz", area: "G-9", city: "Islamabad", size: "Tournament table", surface: "Rubber floor", courts: 6, facilities: ["water", "indoor", "washrooms"], price: 800, peak: null, peakStart: 0, peakEnd: 0, open: 9, close: 22, rating: 0, ratingCount: 0 },
  { id: 6, ownerId: 2, name: "Aqua Swim Centre", sport: "swimming", description: "25 m heated indoor pool with lanes for laps and a shallow end.", address: "I-8 Markaz", area: "I-8", city: "Islamabad", size: "25 m, 6 lanes", surface: "Heated pool", courts: 1, facilities: ["parking", "changing_rooms", "indoor", "washrooms"], price: 2500, peak: null, peakStart: 0, peakEnd: 0, open: 7, close: 21, rating: 0, ratingCount: 0 },
  { id: 7, ownerId: 1, name: "Grand Courtyard Hall", sport: "event_hall", description: "Indoor hall for concerts, birthdays and corporate events. Seats 300.", address: "F-7 Markaz, Jinnah Super", area: "F-7", city: "Islamabad", size: "300 guests", surface: "Marble", courts: 1, facilities: ["parking", "water", "indoor", "washrooms"], price: 25000, peak: null, peakStart: 0, peakEnd: 0, open: 10, close: 24, rating: 0, ratingCount: 0 },
  { id: 8, ownerId: 2, name: "Studio Nine Workshop Space", sport: "workshop", description: "Bright studio with projector and whiteboards for workshops and classes.", address: "Saddar, Rawalpindi", area: "Saddar", city: "Rawalpindi", size: "40 people", surface: "Carpet", courts: 1, facilities: ["parking", "water", "indoor", "washrooms"], price: 5000, peak: null, peakStart: 0, peakEnd: 0, open: 9, close: 22, rating: 0, ratingCount: 0, closedSunday: true },
];
export const venueBy = (id: number) => VENUES.find((v) => v.id === id)!;

export const REVIEWS = [
  { venueId: 1, playerId: 3, ground: 5, owner: 4, tags: ["Good turf", "Bright lights", "Quick replies"], text: "Turf was in great shape and the lights are really bright. Will book again.", ago: "5 days ago" },
  { venueId: 1, playerId: 5, ground: 4, owner: 5, tags: ["Clean", "Friendly", "Ready on time"], text: "Good court, owner was ready on time.", ago: "13 days ago" },
  { venueId: 2, playerId: 4, ground: 5, owner: 5, tags: ["Good turf", "Easy parking"], text: "Proper wicket and plenty of parking.", ago: "19 days ago" },
];

export type Alert = { id: number; to: number; title: string; body: string; ago: string; read: boolean; bookingId?: number };
export const INITIAL_ALERTS: Alert[] = [
  { id: 1, to: 3, title: "Booking accepted", body: "Kickoff Futsal Arena accepted your request for tomorrow, 8–10 PM.", ago: "now", read: false, bookingId: 1 },
  { id: 2, to: 3, title: "Rate your game", body: "How was Margalla Cricket Ground? Tell other players about it.", ago: "1d", read: false, bookingId: 4 },
  { id: 3, to: 1, title: "New booking request", body: "Ayesha Raza wants Court 1 tomorrow, 6–7 PM.", ago: "25m", read: false, bookingId: 5 },
  { id: 4, to: 1, title: "New booking request", body: "Usman Tariq wants Court 2 tomorrow, 11 PM – 1 AM.", ago: "1h", read: false, bookingId: 6 },
];

export const INITIAL_BOOKINGS: Booking[] = [
  { id: 1, venueId: 1, playerId: 3, court: 1, day: 1, start: 20, hours: 2, players: 10, note: "We'll bring our own ball. Can we get bibs?", total: 7600, status: "accepted", createdAgo: "2d ago" },
  { id: 2, venueId: 3, playerId: 3, court: 2, day: 2, start: 19, hours: 1, players: 4, note: "", total: 5000, status: "pending", createdAgo: "3h ago" },
  { id: 3, venueId: 1, playerId: 3, court: 2, day: -6, start: 21, hours: 1, players: 10, note: "", total: 3800, status: "accepted", reviewed: true, createdAgo: "8d ago" },
  { id: 4, venueId: 2, playerId: 3, court: 1, day: -2, start: 16, hours: 2, players: 22, note: "Tape-ball match, 11 a side.", total: 12000, status: "accepted", createdAgo: "4d ago" },
  { id: 5, venueId: 1, playerId: 4, court: 1, day: 1, start: 18, hours: 1, players: 8, note: "First time here, is parking free?", total: 3800, status: "pending", createdAgo: "25m ago" },
  { id: 6, venueId: 1, playerId: 5, court: 2, day: 1, start: 23, hours: 2, players: 10, note: "Late-night game after office.", total: 6000, status: "pending", createdAgo: "1h ago" },
  { id: 7, venueId: 2, playerId: 5, court: 1, day: 3, start: 10, hours: 3, players: 22, note: "", total: 18000, status: "declined", createdAgo: "1d ago" },
  { id: 8, venueId: 1, playerId: 4, court: 3, day: 2, start: 20, hours: 1, players: 10, note: "", total: 3800, status: "accepted", createdAgo: "1d ago" },
];

export function rateAt(v: Venue, hour: number) {
  const h = hour % 24;
  if (v.peak && h >= v.peakStart && h < v.peakEnd) return v.peak;
  return v.price;
}

export function hourLabel(h: number) {
  const x = h % 24;
  const ap = x < 12 ? "AM" : "PM";
  const n = x % 12 === 0 ? 12 : x % 12;
  return `${n} ${ap}`;
}

export function dayDate(day: number) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + day);
  return d;
}

export function dayLabel(day: number, long = false) {
  if (day === 0) return "Today";
  if (day === 1) return "Tomorrow";
  if (day === -1) return "Yesterday";
  const d = dayDate(day);
  return d.toLocaleDateString("en-GB", long ? { weekday: "long", day: "numeric", month: "short" } : { weekday: "short", day: "numeric", month: "short" });
}

export const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

/** Deterministic "already taken" slots so each ground looks used, without randomness between renders. */
export function busy(venueId: number, day: number, court: number, hour: number) {
  const x = Math.sin(venueId * 97.3 + day * 13.1 + court * 7.7 + hour * 3.3) * 10000;
  return x - Math.floor(x) < 0.28;
}
