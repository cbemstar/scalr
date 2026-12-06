/**
 * Fixed progressive blur strip along the bottom of the viewport (all pages, all widths).
 * Eight stacked backdrop-filter layers, each masked to its own band, so the blur ramps from
 * 0.08px to 10px towards the bottom edge. Purely decorative.
 */
const LAYERS = [
  { blur: 0.078125, mask: "transparent 0%, #000 12.5%, #000 25%, transparent 37.5%" },
  { blur: 0.15625, mask: "transparent 12.5%, #000 25%, #000 37.5%, transparent 50%" },
  { blur: 0.3125, mask: "transparent 25%, #000 37.5%, #000 50%, transparent 62.5%" },
  { blur: 0.625, mask: "transparent 37.5%, #000 50%, #000 62.5%, transparent 75%" },
  { blur: 1.25, mask: "transparent 50%, #000 62.5%, #000 75%, transparent 87.5%" },
  { blur: 2.5, mask: "transparent 62.5%, #000 75%, #000 87.5%, transparent 100%" },
  { blur: 5, mask: "transparent 75%, #000 87.5%, #000 100%" },
  { blur: 10, mask: "transparent 87.5%, #000 100%" },
] as const

export function BottomBlur() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-[100px]"
    >
      {LAYERS.map((layer, i) => {
        const mask = `linear-gradient(to bottom, ${layer.mask})`
        const filter = `blur(${layer.blur}px)`
        return (
          <div
            key={i}
            className="absolute inset-0"
            style={{
              zIndex: i + 1,
              backdropFilter: filter,
              WebkitBackdropFilter: filter,
              maskImage: mask,
              WebkitMaskImage: mask,
              transition: "backdrop-filter 0.3s linear",
            }}
          />
        )
      })}
    </div>
  )
}
