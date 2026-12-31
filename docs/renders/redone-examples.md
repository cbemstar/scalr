# Render examples redone, 1 January 2027

Six before and after examples didn't match their drawings, so they came off the site on 31 December
2026. All six were made again from the drawing up. A separate AI reviewer that had not made them checked
each one against its drawing twice. Karan has not signed them off yet.

| Example | What was wrong | Images now (`public/v4/render-examples/gallery/`) |
| --- | --- | --- |
| `plan-to-inside-out` | Two extra openings, in the bathroom and laundry. | `home-plan-*` |
| `plan-to-interior` | An outside window in the wall shared with Bedroom 1. | `home-living-*` |
| `site-to-aerial` | Four driveways instead of one shared one, and homes joined that stand apart. | `four-townhouses-*` |
| `new-build-kitchen-interior` | The outside door became a window and a patio slider shrank. | `kitchen-living-*` |
| `bach-living-interior` | The room was mirrored. | `bach-living-*` |
| `lifestyle-block-aerial` | The covered outdoor room was on the road side. | `lifestyle-block-*` |

## How they were made

1. The drawing was measured and the home built as a plain 3D model to scale, so walls, doors,
   windows and counts come from the plan and not from the image model.
2. A plain picture of that model went to Gemini (`gemini-nano-banana-3`, 4K), told to change only
   materials, light and planting and to keep every wall and opening where it is.
3. A fresh check against the drawing, then corrections, then a second check.

Two drawings changed. The home's floor plan was redrawn, because the front door only reached the
living room through Bedroom 3; it now has a hall. The four-townhouse site plan was redrawn at the
same layout. The other three had the camera marker moved or a stray mark removed.

The first versions (`example-inside-out*`, `example-interior-render`, `example-aerial-render`,
`g3-*`, `g4-*`, `g6-*`) are still in the folder but nothing uses them. `example-floor-plan.svg` is
still the drawing beside the 3D home on /renders, which was built from the first plan.
