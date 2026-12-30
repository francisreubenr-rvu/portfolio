# Design QA: Field Notes

Reference review: all five supplied Pinterest pins opened in the same browser used for verification. Compared the notebook nameplate and section layouts, collage portrait, fanning motion, and perspective gallery against the running redesign. The exact reference-to-implementation decisions are in [design-notes.md](design-notes.md). The picture tunnel uses CSS perspective rather than WebGL.

Verified in the ChatGPT in-app browser:
- Desktop visual inspection at 1280 px and phone visual inspection at 390 px. Checked document widths at 320, 390 and 768 px; no horizontal overflow.
- Explore the work anchor, button-driven carousel, pointer drag, keyboard arrows and focus transfer, slide index and selected-card links.
- Battery case deep link, expandable benchmark measurements, Systems filter output (SignBridge and suzune), and restoration of all eight projects.
- No browser warning/error entries during tested flows; source links retained, but not all external destinations were opened.
- Reduced-motion behavior is defined in the CSS and JS; the operating-system preference was not toggled during this browser pass.

Changed after inspection: widened carousel spacing and moved the selected card forward; converted densely laid out benchmark labels into semantic details/tables; verified the compact mobile heading and contact postcard.

## Annotated revision

- At 840 px, verified the kraft border, cleaner name spacing, Bangalore label, contrasting type on “systems” and “break,” desktop cursor latch and tendril path, and the 262 × 168 px tilted photo crop.
- Confirmed native page scroll moved the sticky gallery from 01/09 to 06/09 without the control bar. The selected project remains a direct link.
- At 390 px, verified no document-width overflow and tested Systems → All with styled phrases intact. Every build has deliberate highlights; no browser warning or error entries in the verified flows.
- Reduced-motion fallback is present in source; the OS preference was not toggled during this pass.

## Live canvas intro

Real-browser fixture tests passed: 840 px initial assembly, three named cursors and 12 handles when the cover is in view, mid-sequence headline reveal, natural cleanup, settled geometry equality with reload, one-play-per-tab repeat guard, Skip with focus restoration, Escape, scroll interruption, anchor navigation, and 390 px layout without overflow. A browser fixture supplied the reduced-motion preference to verify the no-intro branch. Inspected a time-frozen desktop midpoint in the browser. No fixture is shipped in the Pages artifact.

final result: passed

## Five-second cut and build-card evidence
Reran the desktop/phone fixture against the new timeline: headline reveal, approximately five-second completed handoff, cleanup, matching settled geometry, reload guard, Skip, Escape, scroll, deep-link and reduced-motion guards passed. Inspected the updated build typography and color annotations in-browser; eight distinct proof notes rendered, Systems showed SignBridge and suzune, and the desktop page had no horizontal overflow.

## Design crew revision
Verified three task-sensitive pointers, the grab hotspot on the moving navbar, independent resize and text cursor states, and the button traveling with the Product hand. Inspected the 3.02-second desktop frame and checked the 390 px run keeps three workers and no overflow. Five-second natural completion, same settled layout, Skip/Escape, scroll, reduced-motion guard, reload and deep links still passed. Test fixtures are local only.

## Replay access
Verified a returning tab can click Replay intro despite the once-per-tab flag, the query is consumed, and Skip still works. Tested 390 px, ordinary reduced-motion bypass, and explicit playback with reduced motion simulated. Test fixtures remain excluded from deployment.

## Reference-matched Venom and refresh playback
The final hover is based on Aleksei Budilov’s supplied “Black Liquid Tendrils on Hover” video. Kept the effect local to the hero button: glossy black, directional neck and fine strands, capture that coats the cursor, contraction on hold, and a short snap with drips on release. Local browser checks covered reach, distinct strands, capture, hold, release, return of the native cursor, page width, and functioning CTA. The homepage now restarts the five-second intro on actual refresh in the same tab. Verified absence of Replay, plus Skip, Escape and deep-link behavior. No local test fixture is included in the deploy.
