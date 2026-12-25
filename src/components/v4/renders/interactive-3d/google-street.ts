/**
 * Google Street View for the "on a real street" tool. It loads only when a visitor asks for an
 * address, and only where NEXT_PUBLIC_GOOGLE_MAPS_KEY is set. That key is seen by every visitor, so
 * in Google Cloud it must be limited to this site's addresses and to the Maps JavaScript API and
 * Geocoding API. Google bills Street View and address look-ups to the key's account.
 */

type LatLng = { lat: () => number; lng: () => number }
type Pov = { heading: number; pitch: number }
type Panorama = {
  getPov: () => Pov
  getZoom: () => number
  addListener: (event: string, done: () => void) => { remove: () => void }
}
type Maps = {
  importLibrary: (name: string) => Promise<Record<string, unknown>>
}

export const googleKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? ""

/** The car's camera is about this high above the road. */
export const CAR_HEIGHT = 2.5

let loading: Promise<Maps> | null = null

function loadMaps(): Promise<Maps> {
  loading ??= new Promise<Maps>((resolve, reject) => {
    const w = window as unknown as { google?: { maps?: Maps }; scalrMapsReady?: () => void }
    w.scalrMapsReady = () => (w.google?.maps ? resolve(w.google.maps) : reject(new Error("Maps: not there")))
    const script = document.createElement("script")
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(googleKey)}&v=weekly&loading=async&callback=scalrMapsReady`
    script.async = true
    script.onerror = () => reject(new Error("Maps: did not load"))
    document.head.append(script)
  }).catch((error: unknown) => {
    loading = null
    throw error
  })
  return loading
}

const rad = (d: number) => (d * Math.PI) / 180

/** Metres and compass bearing from one point to another nearby. */
function between(from: LatLng, to: LatLng) {
  const north = (to.lat() - from.lat()) * 111_320
  const east = (to.lng() - from.lng()) * 111_320 * Math.cos(rad(from.lat()))
  return { metres: Math.hypot(north, east), bearing: ((Math.atan2(east, north) * 180) / Math.PI + 360) % 360 }
}

/**
 * Street View's zoom as an across-the-picture angle: 90 degrees at zoom 1, halving in width with
 * each step. The home's camera needs the up-and-down angle, so it depends on the frame's shape.
 */
export function fovAt(zoom: number, aspect: number) {
  const across = 2 ** (1 - zoom)
  return (2 * Math.atan(across / aspect) * 180) / Math.PI
}

export type Street = {
  /** Metres and bearing from the camera to the address. */
  metres: number
  bearing: number
  look: () => Pov & { zoom: number }
  onLook: (done: () => void) => void
  close: () => void
}

/** Opens Street View at an address. Resolves to null when Google has no street picture there. */
export async function openStreet(frame: HTMLElement, address: string): Promise<Street | null> {
  const maps = await loadMaps()
  const { Geocoder } = (await maps.importLibrary("geocoding")) as {
    Geocoder: new () => { geocode: (q: object) => Promise<{ results: { geometry: { location: LatLng } }[] }> }
  }
  const { StreetViewPanorama, StreetViewService } = (await maps.importLibrary("streetView")) as {
    StreetViewPanorama: new (frame: HTMLElement, options: object) => Panorama
    StreetViewService: new () => { getPanorama: (q: object) => Promise<{ data: { location?: { pano: string; latLng: LatLng | null } } }> }
  }
  const found = await new Geocoder().geocode({ address, region: "nz" }).catch(() => null)
  const target = found?.results[0]?.geometry.location
  if (!target) return null
  const nearest = await new StreetViewService()
    .getPanorama({ location: target, radius: 80, preference: "nearest", source: "outdoor" })
    .catch(() => null)
  const spot = nearest?.data.location
  if (!spot?.latLng) return null
  const { metres, bearing } = between(spot.latLng, target)
  const panorama = new StreetViewPanorama(frame, {
    pano: spot.pano,
    pov: { heading: bearing, pitch: 2 },
    zoom: 0.8,
    // The home is placed for this one spot, so moving along the street is switched off.
    clickToGo: false,
    linksControl: false,
    addressControl: true,
    fullscreenControl: false,
    motionTrackingControl: false,
    showRoadLabels: false,
  })
  const listeners: { remove: () => void }[] = []
  return {
    metres,
    bearing,
    look: () => ({ ...panorama.getPov(), zoom: panorama.getZoom() }),
    onLook: (done) => {
      listeners.push(panorama.addListener("pov_changed", done), panorama.addListener("zoom_changed", done))
    },
    close: () => {
      listeners.forEach((l) => l.remove())
      frame.replaceChildren()
    },
  }
}
