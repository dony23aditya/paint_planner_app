# CatSpace 3D reference notes

## PPG Paints visualizer
Source: https://www.ppgpaints.com/color/color-tools/visualizer

PPG emphasizes realistic colour preview on a personal room photo, one-stop in-browser use, curated colour palettes, family browsing, named colour search, and edge-detect functionality for automatically finding wall boundaries. The UX implication for CatSpace is to make the photo flow explicit: upload photo, choose target surface, select colour, preview the result, and allow a manual precision fallback.

## Dehome AI paint visualizer
Source: https://dehome.ai/paint-color-visualizer

Dehome exposes a clear staged flow: upload a room photo, select the target area (all area, wall, ceiling, floor), choose from curated palettes or custom shades, optionally describe lighting intent, then generate. Its palette groups include Modern Elegance, Cozy Warmth, Fresh Nature, Coastal Blues, Sunset Glow, Lavender Dreams, Earthy Tones, Sage Serenity, Charcoal Chic, and Blush Pink. CatSpace will adapt this information architecture without copying proprietary branding or imagery.

## PromeAI / isometric direction
Source: https://www.promeai.pro/cases/poster-design/Architecture%20%26%20Space_Isometric%20Room

The isometric reference direction suggests a cutaway room/facade with visible wall planes, floor plane, ceiling/roof, furniture or openings, and strong depth cues. CatSpace should use a perspective/isometric CSS/SVG scene rather than a flat gradient-only card: floor and wall planes should converge, objects should have shadows, and the active colour should be visibly applied to multiple surfaces.

## Implementation decisions from research

The new visualizer will use a layered SVG/CSS isometric scene with wall planes, floor plane, ceiling/roof, windows, furniture/facade details, perspective shadows, and target-surface controls. The photo feature will use AI vision to return a bounded wall polygon and confidence, then render an editable mask overlay and a before/after recolour view. Colour Studio will add named families, curated palette groups, HEX search, and expanded swatches; all colours are app-curated rather than copied wholesale from an external brand catalogue.
