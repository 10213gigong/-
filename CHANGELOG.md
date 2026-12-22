# Changelog

## 0.8 — Field calibration
- Added independent field-strength (0.50×–2.00×) and influence-radius (80–240px) controls.
- Kept energy drain constant while field strength changes.
- Limited force application to the remaining active-energy time when energy is depleted mid-frame.
- Cleared drag trails when pointer capture is lost and scaled drag coordinates on resize.

## 0.7 — Field stroke feedback
- Added a visible trail for the swept field path while dragging.
- Added a live counter for particles currently inside the field influence radius.
- Bounded trail history and cleared it on pointer release/cancel.

## 0.6 — Swept field control
- Applied field force along the complete pointer movement segment so fast drags do not leave gaps.

## 0.5 — Collision stability
- Reduced particle collision restitution from 1.12 to 0.55 to prevent super-elastic energy gain and reduce unstable bouncing.
- Added a static validation invariant for the collision damping coefficient.

## 0.4 — Core gameplay and physics corrections
- Reduced passive reactor drift to a subtle conveyor so field placement is necessary to meet stage targets on time.
- Fixed particles trapped inside obstacle rectangles by resolving them toward the nearest face.
- Added run-wide cumulative scoring; the best record now tracks the full run rather than a single stage.
- Scaled particle, burst, and pointer coordinates when the canvas is resized.

## 0.3 — Control refinement
- Added a velocity ceiling to reduce runaway particle acceleration under sustained field input.
- Changed the pulse ability to detonate at the current pointer position, with a center-screen fallback.
- Updated pointer tracking so pulse aiming works without holding the mouse button.

## 0.2 — Swarm physics update
- Added spatial-hash neighbor lookup and approximate particle-to-particle collision response.
- Added heavy and light particle classes with different mass and field response.
- Added consecutive reactor-entry combo scoring.
- Added three experimental stages with distinct targets, time limits, and obstacle layouts.
- Added stage-clear upgrade selection and credit-funded upgrades.
- Added optional synthesized sound effects.
- Improved pointer cancellation, responsive canvas resizing, and pause handling.
- Fixed the initial combo counter so the first processed particle starts at x1.

## 0.1 — First playable prototype
- Added particle spawning and movement.
- Added attract and repel fields.
- Added energy consumption and regeneration.
- Added pulse ability, timed objective, and local best score.
