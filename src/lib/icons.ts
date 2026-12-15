import {
  ArrowRight, ArrowUp, Accessibility, Info, CircleParking, TrainFront, Ticket, Utensils, Bath, DoorOpen,
  Bus, Car, TriangleAlert, ShieldCheck, Star, MapPin, Footprints, Baby, Cross, Beer, ShoppingBag, Wifi, Zap, Flag,
  type LucideIcon,
} from "lucide-react"

export const ICONS: Record<string, { label: string; Icon: LucideIcon }> = {
  arrowRight: { label: "Arrow", Icon: ArrowRight },
  arrowUp: { label: "Straight ahead", Icon: ArrowUp },
  accessible: { label: "Accessible", Icon: Accessibility },
  info: { label: "Information", Icon: Info },
  parking: { label: "Parking", Icon: CircleParking },
  train: { label: "Train", Icon: TrainFront },
  bus: { label: "Bus", Icon: Bus },
  car: { label: "Rideshare", Icon: Car },
  ticket: { label: "Tickets", Icon: Ticket },
  food: { label: "Food", Icon: Utensils },
  drinks: { label: "Drinks", Icon: Beer },
  shop: { label: "Shop", Icon: ShoppingBag },
  restroom: { label: "Restroom", Icon: Bath },
  gate: { label: "Gate / entry", Icon: DoorOpen },
  walk: { label: "Walking route", Icon: Footprints },
  family: { label: "Family", Icon: Baby },
  firstAid: { label: "First aid", Icon: Cross },
  security: { label: "Security", Icon: ShieldCheck },
  warning: { label: "Warning", Icon: TriangleAlert },
  wifi: { label: "Wi-Fi", Icon: Wifi },
  power: { label: "Power", Icon: Zap },
  pin: { label: "Location", Icon: MapPin },
  flag: { label: "Flag", Icon: Flag },
  star: { label: "Feature", Icon: Star },
}
export const SHAPES: { id: string; label: string }[] = [
  { id: "square", label: "Square" }, { id: "circle", label: "Circle" }, { id: "rect", label: "Panel" },
  { id: "tall", label: "Tall" }, { id: "triangle", label: "Triangle" }, { id: "diamond", label: "Diamond" }, { id: "hexagon", label: "Hexagon" },
]
export const COLORS = ["#8fcbe8", "#6fb24f", "#f48585", "#2f6fc0", "#b992e8", "#f5a742", "#f2d24b", "#1d2433", "#14a39a", "#e06fb1"]

/** readable text colour for a background */
export function inkOn(hex: string) {
  const n = parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16)
  const l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return l > 0.6 ? "#111" : "#fff"
}
