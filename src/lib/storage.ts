import { BUILTIN_TYPES, CAD_H, CAD_ID, CAD_W, blank, cx, cy, defaultPieces } from "./data"
import type { AppState, MapDef, Piece, SignType } from "./types"

const KEY2 = "citifield-signage-v2"
const KEY1 = "citifield-signage-v1"

export const CAD_MAP: MapDef = { id: CAD_ID, name: "Citi Field CAD plan", kind: "cad", w: CAD_W, h: CAD_H }

export function initialState(): AppState {
  const base: AppState = { maps: [CAD_MAP], mapId: CAD_ID, customTypes: [], pieces: defaultPieces(), hidden: {}, labels: true, locked: false, base: "cad", op: 50, collapsed: {} }
  try {
    const v2 = localStorage.getItem(KEY2)
    if (v2) return normalize({ ...base, ...JSON.parse(v2) })
    // migrate from the original single-file app
    const v1 = JSON.parse(localStorage.getItem(KEY1) || "null")
    if (v1 && Array.isArray(v1.pieces)) {
      // the earliest saves (no ver:2) stored street-map pixels
      const pieces = v1.ver === 2 ? v1.pieces : v1.pieces.map((p: Piece) => ({ ...p, x: cx(p.x), y: cy(p.y), ox: cx(p.ox), oy: cy(p.oy) }))
      return normalize({ ...base, pieces, hidden: v1.hidden || {}, base: v1.base || "cad", op: v1.op || 50, labels: v1.labels !== false, locked: !!v1.locked, collapsed: v1.collapsed || {} })
    }
  } catch { /* ignore */ }
  return base
}

export function normalize(s: AppState): AppState {
  const maps = s.maps?.some((m) => m.id === CAD_ID) ? s.maps : [CAD_MAP, ...(s.maps || [])]
  const ids = new Set(maps.map((m) => m.id))
  const pieces: Piece[] = (s.pieces || []).map((p) => ({ ...blank(p.id, p.type, CAD_ID, p.x, p.y, p.rot), ...p, mapId: ids.has(p.mapId) ? p.mapId : CAD_ID, zones: p.zones || {}, cats: p.cats || [] }))
  return { ...s, maps, pieces, customTypes: s.customTypes || [], mapId: ids.has(s.mapId) ? s.mapId : CAD_ID }
}

export function saveState(s: AppState) {
  try { localStorage.setItem(KEY2, JSON.stringify(s)) } catch { /* quota */ }
}

export const allTypes = (custom: SignType[]) => [...BUILTIN_TYPES, ...custom]

/* ---------- uploaded map images live in IndexedDB (too big for localStorage) ---------- */
const DB = "signage-planner", STORE = "maps"
function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(STORE)
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}
async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise((res, rej) => {
    const r = fn(db.transaction(STORE, mode).objectStore(STORE))
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}
export const putMapImage = (id: string, blob: Blob) => tx("readwrite", (s) => s.put(blob, id))
export const getMapImage = (id: string) => tx<Blob | undefined>("readonly", (s) => s.get(id))
export const deleteMapImage = (id: string) => tx("readwrite", (s) => s.delete(id))
