import type { CSSProperties } from "react"
import type { Shape } from "@/lib/types"

export const SHAPE_DIM: Record<Shape, [number, number]> = {
  rect: [29, 19], tall: [19, 66], box: [26, 37], circle: [25, 25], triangle: [28, 26], square: [24, 24], diamond: [26, 26], hexagon: [26, 24],
}
const CLIP: Partial<Record<Shape, string>> = {
  triangle: "polygon(50% 0,100% 100%,0 100%)",
  diamond: "polygon(50% 0,100% 50%,50% 100%,0 50%)",
  hexagon: "polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)",
}
export function shapeStyle(shape: Shape, color: string, scale = 1): CSSProperties {
  const [w, h] = SHAPE_DIM[shape]
  return {
    width: w * scale, height: h * scale, background: color,
    borderRadius: shape === "circle" ? "50%" : 2,
    clipPath: CLIP[shape], WebkitClipPath: CLIP[shape],
  }
}
/** small swatch used in lists / legend / pickers */
export function Swatch({ shape, color, size = 18 }: { shape: Shape; color: string; size?: number }) {
  const [w, h] = SHAPE_DIM[shape], k = size / Math.max(w, h)
  return <span className="inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}><span style={shapeStyle(shape, color, k)} /></span>
}
