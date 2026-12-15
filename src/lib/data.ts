import type { Piece, SignType, ZoneSet, ZoneDef } from "./types"

export const CAD_W = 3024
export const CAD_H = 2160
export const CAD_ID = "cad"

export const BUILTIN_TYPES: SignType[] = [
  { id: "T", name: "Totems", single: "Totem", kind: "Static + one e-ink side", prefix: "T", color: "#8fcbe8", shape: "rect" },
  { id: "A", name: "E-ink A-frames", single: "E-ink A-frame", kind: "Dynamic", prefix: "A", color: "#6fb24f", shape: "triangle" },
  { id: "R", name: "Tall trusses", single: "Tall truss", kind: "Dynamic", prefix: "R", color: "#f48585", shape: "tall" },
  { id: "E", name: "Totem e-ink boxes", single: "Totem e-ink box", kind: "Dynamic", prefix: "E", color: "#2f6fc0", shape: "box" },
  { id: "C", name: "Illuminated circle signs", single: "Illuminated circle sign", kind: "Illuminated", prefix: "C", color: "#b992e8", shape: "circle" },
]
export const SHORT: Record<string, string> = { T: "Totem", A: "A-frame", R: "Truss", E: "E-ink box", C: "Circle" }

export const STATUS: [string, string][] = [["proposed", "Proposed"], ["approved", "Approved"], ["review", "Needs review"], ["hold", "On hold"]]
export const STAGES = ["—", "Arrival: subway / LIRR (Mets–Willets Pt)", "Arrival: driving & parking", "Arrival: bus / rideshare / walking", "Approach to gates", "Gate entry", "Exit / egress", "Accessible route", "Other"]
export const CHIPS = ["ADA / clearance", "Sightlines", "Power & data", "Permits / approvals", "Game-day crowd flow", "Glare / weather", "Night visibility", "Install / maintenance", "Language / accessibility"]

// [id, type, x, y, rot]  (x,y in original street-map pixels)
const D: [string, string, number, number, number][] = [
  ["R-1", "R", 297, 100, 0], ["R-2", "R", 384, 340, 0], ["R-3", "R", 304, 483, 0], ["R-4", "R", 464, 641, 0], ["R-5", "R", 755, 738, 0], ["R-6", "R", 758, 496, 0],
  ["T-1", "T", 686, 601, 0], ["T-2", "T", 621, 630, 0], ["T-3", "T", 573, 655, 0], ["T-4", "T", 475, 698, 0], ["T-5", "T", 517, 664, 0], ["T-6", "T", 493, 623, 0],
  ["T-7", "T", 491, 547, 0], ["T-8", "T", 493, 500, 0], ["T-9", "T", 493, 435, 0], ["T-10", "T", 417, 358, 0], ["T-11", "T", 757, 438, 0], ["T-12", "T", 757, 557, 0],
  ["A-1", "A", 436, 784, 0], ["A-2", "A", 537, 730, 0], ["A-3", "A", 643, 784, 0], ["A-4", "A", 726, 706, 0], ["A-5", "A", 280, 382, 0], ["A-6", "A", 370, 632, 0],
  ["E-1", "E", 482, 576, 0], ["E-2", "E", 656, 640, 0], ["E-3", "E", 751, 639, 0],
  ["C-1", "C", 388, 296, 0], ["C-2", "C", 475, 406, 0], ["C-3", "C", 475, 474, 0], ["C-4", "C", 475, 521, 0], ["C-5", "C", 476, 614, 0], ["C-6", "C", 494, 657, 0], ["C-7", "C", 561, 682, 0], ["C-8", "C", 603, 666, 0],
]
// street-map pixel -> CAD pixel transform (also used to place the street overlay)
export const TA = 2.691, TX = 407.3, TY = -168.6
export const cx = (x: number) => Math.round(TA * x + TX)
export const cy = (y: number) => Math.round(TA * y + TY)

export function blank(id: string, type: string, mapId: string, x: number, y: number, rot = 0): Piece {
  return { id, type, mapId, x, y, rot, ox: x, oy: y, orot: rot, status: "proposed", loc: "", stage: "—", strategy: "", copy: "", placement: "", considerations: "", notes: "", zones: {}, cats: [] }
}
export const defaultPieces = (): Piece[] => D.map((d) => blank(d[0], d[1], CAD_ID, cx(d[2]), cy(d[3]), d[4]))

/* ---------- faces, zones & content (from the Content Structure System sheet) ---------- */
export const STATES: [string, string, string][] = [["pre", "Pre-Game", "Gates open to first pitch"], ["in", "In-Game", "First pitch to final out"], ["post", "Post-Game", "Final out to exit clear"], ["alert", "Alert", "Weather, security, transit disruption"]]
export const FMT = { ink: "E-ink", spon: "Static sponsored", stat: "Static" }
export const CATS = ["Game Day", "Fan Engagement", "Wayfinding", "Transit & Utilities"]

export const ZONES: Record<string, ZoneSet> = {
  E: { sides: "2 sides", faces: [
    { f: "Front (F)", zones: [{ k: "f", n: "Full face", fmt: "stat", d: "Brand + Stadium Map" }] },
    { f: "Back (B)", zones: [{ k: "b1", n: "Upper panel", fmt: "stat", d: "Gate Directory" }, { k: "b2", n: "Lower e-ink strip", fmt: "ink", d: { pre: "Gate Times", in: "Line Score", post: "Final Score", alert: "Alert Message" } }] }] },
  R: { sides: "4 sides", faces: [
    { f: "Face 1", zones: [{ k: "f1", n: "Full face", fmt: "stat", d: "Citi Field Map" }] },
    { f: "Face 2", zones: [{ k: "f2a", n: "Upper panel", fmt: "stat", d: "Section Finder" }, { k: "f2b", n: "Lower sponsor panel", fmt: "spon", d: "Presenting Partner" }] },
    { f: "Face 3", zones: [{ k: "f3", n: "Full-face e-ink (stacked tiles)", fmt: "ink", d: { pre: "First Pitch + Matchup\nProbable Pitchers\nGiveaway Today\n7 Train Status", in: "Line Score\nToday's Lineup\nNext Homestand", post: "Final + Recap\nExit Plan\nNext Game", alert: "Alert Takeover" } }] },
    { f: "Face 4", zones: [{ k: "f4", n: "Full face", fmt: "stat", d: "Fan Info + Safety" }] }] },
  C: { sides: "1 side", faces: [{ f: "Single face", zones: [{ k: "f", n: "Full face", fmt: "stat", d: "Gate / Section ID" }] }] },
  A: { sides: "1 live face", note: "The content sheet defines one live e-ink face for A-frames. If yours is double-sided, note the second face in Notes.", faces: [
    { f: "Live face", zones: [{ k: "f", n: "Full-face e-ink (stacked tiles)", fmt: "ink", d: { pre: "Promo Today\nGate Wait Times\nTransit Status", in: "Promo / Fan Poll\nConcessions Open", post: "Exit Plan\n7 Train / LIRR", alert: "Alert Takeover" } }] }] },
  T: { sides: "2 sides", todo: true, note: "Totems are not on the content sheet yet. This is a placeholder based on your original key (one side e-ink): Side A static, Side B e-ink. Fill in what each side carries.", faces: [
    { f: "Side A", zones: [{ k: "a", n: "Static face", fmt: "stat", d: "" }] },
    { f: "Side B", zones: [{ k: "b", n: "E-ink face", fmt: "ink", d: { pre: "", in: "", post: "", alert: "Alert Takeover" } }] }] },
}
// custom signs get one plain content zone
export const CUSTOM_ZONES: ZoneSet = { sides: "1 side", note: "Custom sign. Describe what it carries below.", faces: [{ f: "Face", zones: [{ k: "f", n: "Content", fmt: "stat", d: "" }] }] }
export const zonesFor = (type: string): ZoneSet => ZONES[type] || CUSTOM_ZONES

export const LIB: [string, [string, "ink" | "spon" | "stat", string[]][]][] = [
  ["Game Day", [["Small Card", "ink", ["Score / Inning", "First Pitch Time", "Weather at Citi Field"]], ["Medium Card", "ink", ["Starting Lineup", "Probable Pitchers"]], ["Large Card", "ink", ["Series Preview", "Homestand Schedule"]], ["Poster Card", "ink", ["Monthly Schedule", "Promo Calendar"]]]],
  ["Fan Engagement", [["Small Sponsor Card", "spon", ["Presenting Partner", "Giveaway Today"]], ["Medium Sponsor Card", "spon", ["Partner Offer", "Concessions Deal"]], ["Large Call To Action", "ink", ["Ticket / App QR", "Fan Poll", "Survey"]], ["Poster / Campaign", "spon", ["Season Campaign", "Partner Takeover"]]]],
  ["Wayfinding", [["Small Static Card", "stat", ["Gate Number", "Section Range", "Restroom Arrow"]], ["Medium Static Card", "stat", ["Concessions Directory", "Level Directory"]], ["Large Live Card", "ink", ["Gate Wait Times", "Open / Closed Concessions"]], ["Poster Map", "stat", ["Stadium Map", "Level / Section Map"]]]],
  ["Transit & Utilities", [["Small Status Card", "ink", ["7 Train Status", "Parking Lot Status"]], ["Medium Transit Card", "ink", ["LIRR Departures", "Next 7 Trains"]], ["Large Exit Plan", "ink", ["Post-Game Exit Routes", "Rideshare Zones"]], ["Alert Takeover", "ink", ["Weather Delay", "Security Notice", "Service Disruption"]]]],
]

type ZoneVal = string | Record<string, string>
export function zdef(type: string, k: string): ZoneDef {
  for (const f of zonesFor(type).faces) for (const z of f.zones) if (z.k === k) return z
  throw new Error("zone " + k)
}
export const zdefault = (z: ZoneDef, st?: string | null) => st ? ((typeof z.d === "object" && z.d[st]) || "") : typeof z.d === "string" ? z.d : ""
export function zget(p: Piece, k: string, st?: string | null): string {
  const z = zdef(p.type, k), o = p.zones?.[k] as ZoneVal | undefined
  if (st) return o && typeof o === "object" && o[st] !== undefined ? o[st] : zdefault(z, st)
  return typeof o === "string" ? o : zdefault(z)
}
/** returns new zones object with value set (default values are dropped) */
export function zset(p: Piece, k: string, st: string | null, v: string): Piece["zones"] {
  const z = zdef(p.type, k), zones = { ...p.zones }
  if (st) {
    const cur = zones[k]
    const o: Record<string, string> = cur && typeof cur === "object" ? { ...cur } : {}
    if (v === zdefault(z, st)) delete o[st]; else o[st] = v
    if (Object.keys(o).length) zones[k] = o; else delete zones[k]
  } else if (v === zdefault(z)) delete zones[k]; else zones[k] = v
  return zones
}
export function zsummary(p: Piece): string {
  const out: string[] = []
  zonesFor(p.type).faces.forEach((f) => f.zones.forEach((z) => {
    const s = z.fmt === "ink" ? STATES.map((x) => x[1] + ": " + zget(p, z.k, x[0]).replace(/\n+/g, " + ")).join(" | ") : zget(p, z.k).replace(/\n+/g, " + ")
    out.push(f.f + " · " + z.n + " [" + FMT[z.fmt] + "]: " + s)
  }))
  return out.join("\n")
}
export const filled = (p: Piece) => !!(p.strategy || p.copy || p.placement || p.considerations || p.notes || p.loc || p.cats?.length || Object.keys(p.zones || {}).length)
