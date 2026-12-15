export type Shape = "rect" | "tall" | "box" | "circle" | "triangle" | "square" | "diamond" | "hexagon"

export interface SignType {
  id: string
  name: string // plural, shown in legend
  single: string
  kind: string
  prefix: string // id prefix, also the "tag"
  color: string
  shape: Shape
  icon?: string // key into ICONS
  custom?: boolean
}

export interface ZoneDef {
  k: string
  n: string
  fmt: "ink" | "spon" | "stat"
  d: string | Record<string, string>
}
export interface FaceDef { f: string; zones: ZoneDef[] }
export interface ZoneSet { sides: string; note?: string; todo?: boolean; faces: FaceDef[] }

export type Status = "proposed" | "approved" | "review" | "hold"

export interface Piece {
  id: string
  type: string
  mapId: string
  x: number
  y: number
  rot: number
  ox: number
  oy: number
  orot: number
  status: Status
  loc: string
  stage: string
  strategy: string
  copy: string
  placement: string
  considerations: string
  notes: string
  zones: Record<string, string | Record<string, string>>
  cats: string[]
}

export interface MapDef {
  id: string
  name: string
  kind: "cad" | "image"
  w: number
  h: number
}

export type BaseMode = "cad" | "street" | "both"

export interface AppState {
  maps: MapDef[]
  mapId: string
  customTypes: SignType[]
  pieces: Piece[]
  hidden: Record<string, boolean>
  labels: boolean
  locked: boolean
  base: BaseMode
  op: number
  collapsed: Record<string, boolean>
}
