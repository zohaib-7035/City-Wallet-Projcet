/**
 * Mia's walking route through Stuttgart Old Town.
 *
 * Path: Schlossplatz → Königstraße → Marktplatz → Marktstraße →
 *       Bohnenviertel → Wilhelmsplatz → loop back.
 *
 * Covers all 8 merchants from data/merchants.json within 80m trigger radius.
 * Hand-crafted coordinates on real Stuttgart streets.
 */

export interface Waypoint {
  lat: number
  lon: number
  /** Label shown in the HUD when Mia is near this waypoint */
  label: string
  /** Simulated minutes elapsed since sim start when Mia reaches this point */
  sim_minute: number
}

/** Total simulated walk time in minutes */
export const TOTAL_SIM_MINUTES = 15

/** Real-world meters between adjacent waypoints (approximate) */
export const STEP_METERS = 55

export const MIA_PATH: Waypoint[] = [
  // START — Schlossplatz north plaza (near Wittwer)
  { lat: 48.7790, lon: 9.1792, label: "Schlossplatz",    sim_minute: 0 },
  // Wittwer Buchhandlung (48.7785, 9.1789)
  { lat: 48.7785, lon: 9.1789, label: "Wittwer / Schlossplatz", sim_minute: 1 },
  // Walk east along Schlossplatz
  { lat: 48.7782, lon: 9.1800, label: "Königsbau",       sim_minute: 2 },
  // Head south on Königstraße — near Trattoria Sole (48.7771, 9.1768)
  { lat: 48.7773, lon: 9.1778, label: "Calwer Str.",     sim_minute: 3.5 },
  // Bäckerei Scholl (48.7766, 9.1815) — cross east
  { lat: 48.7766, lon: 9.1815, label: "Bäckerei Scholl", sim_minute: 5 },
  // Continue south toward Marktplatz
  { lat: 48.7760, lon: 9.1820, label: "Toward Marktplatz", sim_minute: 6.5 },
  // Café Müller at Marktplatz (48.7754, 9.1822)
  { lat: 48.7754, lon: 9.1822, label: "Marktplatz / Café Müller", sim_minute: 8 },
  // Short walk south — Apotheke am Markt (48.7747, 9.1829)
  { lat: 48.7747, lon: 9.1830, label: "Apotheke am Markt", sim_minute: 9.5 },
  // SportScheck (48.7741, 9.1808) — west side jog
  { lat: 48.7741, lon: 9.1808, label: "Königstraße / SportScheck", sim_minute: 10.5 },
  // Turn southeast toward Bohnenviertel
  { lat: 48.7737, lon: 9.1835, label: "Bohnenviertel",  sim_minute: 11.5 },
  // Gelateria Roma (48.7732, 9.1854)
  { lat: 48.7732, lon: 9.1854, label: "Gelateria Roma", sim_minute: 12.5 },
  // Head south to Wilhelmsplatz (48.7708, 9.1831)
  { lat: 48.7720, lon: 9.1843, label: "Toward Wilhelmsplatz", sim_minute: 13.5 },
  // Bistro Wilhelmsplatz
  { lat: 48.7708, lon: 9.1831, label: "Wilhelmsplatz",  sim_minute: 15 },
]

/** Starting sim hour (11:00 — Mia's Tuesday lunch break) */
export const SIM_START_HOUR = 11
