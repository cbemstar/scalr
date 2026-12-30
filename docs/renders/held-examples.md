# Render examples taken down, 31 December 2026

These six before and after examples didn't match their drawings, so they are off the site. Their
image files are still in `public/v4/render-examples/`.

Before one goes back: redo the render, check every door, window, wall and driveway against the
drawing, then move its entry into the JSON file named beside it.

| Example | File | What to fix |
| --- | --- | --- |
| Floor plan to inside-out view (`plan-to-inside-out`) | `render-examples.json` | Two extra openings, in the bathroom and laundry. |
| Floor plan to interior view (`plan-to-interior`) | `render-examples.json` | A window to the outside sits in the wall shared with Bedroom 1. |
| Site plan to aerial view (`site-to-aerial`) | `render-examples.json` | The plan has one shared driveway; the render has four separate ones and joins homes the plan draws apart. |
| New-build kitchen and living (`new-build-kitchen-interior`) | `render-gallery.json` | The outside door became a window, and one of the two patio sliders became a narrow window. |
| Bach living room (`bach-living-interior`) | `render-gallery.json` | The room is mirrored: the kitchen is on the wrong side. The wood burner moved too. |
| Canterbury lifestyle block, aerial view (`lifestyle-block-aerial`) | `render-gallery.json` | The covered outdoor room is on the road side; the plan puts it at the back. |

The gallery section on /renders is hidden while `render-gallery.json` is empty. The two interior views
and both 3D views of the 14 by 10 m home are among the six, so /renders/interior-renders has no eye-level
example until one is redone; it leads with the bungalow's 3D floor plan for now.

## Entries

```json
[
  {
    "id": "plan-to-inside-out",
    "title": "Floor plan to inside-out view",
    "caption": "A flat floor plan becomes a see-through view of the finished home: every room furnished and lit, laid out exactly as drawn.",
    "before": {
      "src": "/v4/render-examples/example-floor-plan-aligned.webp",
      "alt": "2D floor plan of a three-bedroom single-level home, 14 by 10 metres"
    },
    "after": {
      "src": "/v4/render-examples/example-inside-out.webp",
      "alt": "Top-down render of the same home with a see-through roof, every room furnished"
    },
    "heroAfter": {
      "src": "/v4/render-examples/example-inside-out-angle.webp",
      "alt": "Angled render of the same home with a see-through roof, showing the furnished rooms like a cut-away model"
    },
    "aligned": true,
    "beforeLabel": "Floor plan",
    "afterLabel": "Inside-out render"
  },
  {
    "id": "plan-to-interior",
    "title": "Floor plan to interior view",
    "caption": "The same plan, from inside: an eye-level render of the open-plan living and kitchen that buyers can picture themselves in.",
    "before": {
      "src": "/v4/render-examples/example-floor-plan-interior.svg",
      "alt": "The same floor plan with a marker in the living room showing where the interior view is taken from"
    },
    "after": {
      "src": "/v4/render-examples/example-interior-render.webp",
      "alt": "Eye-level render of the open-plan living, dining and kitchen with timber floors, a stone island and sliding doors to the garden"
    },
    "beforeLabel": "Floor plan",
    "afterLabel": "Interior render"
  },
  {
    "id": "site-to-aerial",
    "title": "Site plan to aerial view",
    "caption": "A site plan becomes an aerial that shows the whole development, the driveways and the neighbourhood in one image.",
    "before": {
      "src": "/v4/render-examples/example-site-plan.svg",
      "alt": "Site plan of four townhouses on an 812 square metre section with a shared driveway"
    },
    "after": {
      "src": "/v4/render-examples/example-aerial-render.webp",
      "alt": "Aerial render of the four-townhouse development with driveways, courtyards and the surrounding street"
    },
    "beforeLabel": "Site plan",
    "afterLabel": "Aerial render"
  },
  {
    "id": "new-build-kitchen-interior",
    "type": "interior",
    "title": "New-build kitchen and living",
    "caption": "An eye-level view of the open-plan kitchen, dining and living, from the spot marked on the plan.",
    "drawing": {
      "src": "/v4/render-examples/gallery/g3-drawing.webp",
      "alt": "Plan of an open-plan kitchen, dining and living room with a scullery, covered patio and a marker showing the camera position"
    },
    "render": {
      "src": "/v4/render-examples/gallery/g3-render.webp",
      "alt": "Interior render of the open-plan kitchen with oak floors, white island, grey sofa, heat pump and sliders open to the patio"
    },
    "renderAlt": "Interior render of the open-plan kitchen with oak floors, white island, grey sofa, heat pump and sliders open to the patio"
  },
  {
    "id": "bach-living-interior",
    "type": "interior",
    "title": "Bach living room",
    "caption": "The living room of a Kiwi bach, looking out to the deck and the beach from the spot marked on the plan.",
    "drawing": {
      "src": "/v4/render-examples/gallery/g4-drawing.webp",
      "alt": "Plan of a two-bedroom bach with a marker in the living room looking toward the deck"
    },
    "render": {
      "src": "/v4/render-examples/gallery/g4-render.webp",
      "alt": "Interior render of a pine-lined bach living room with a wood burner, sliders open to the deck and a beach view"
    },
    "renderAlt": "Interior render of a pine-lined bach living room with a wood burner, sliders open to the deck and a beach view"
  },
  {
    "id": "lifestyle-block-aerial",
    "type": "aerial",
    "title": "Canterbury lifestyle block, aerial view",
    "caption": "A home, shed, vege garden, orchard and paddocks on a lifestyle block, laid out as the site plan.",
    "drawing": {
      "src": "/v4/render-examples/gallery/g6-drawing.webp",
      "alt": "Site plan of a lifestyle block with a house, implement shed, orchard, vegetable garden, paddocks and shelterbelt"
    },
    "render": {
      "src": "/v4/render-examples/gallery/g6-render.webp",
      "alt": "Aerial render of a dark-clad home and shed on a Canterbury lifestyle block with a gravel drive, shelterbelt and the Southern Alps behind"
    },
    "renderAlt": "Aerial render of a dark-clad home and shed on a Canterbury lifestyle block with a gravel drive, shelterbelt and the Southern Alps behind"
  }
]
```
