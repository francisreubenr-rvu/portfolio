# Field Notes · Francis Reuben R
Francis’s static research and software portfolio, deployed through the GitHub Pages workflow.

## Preview
Run `python3 -m http.server 4187 --bind 127.0.0.1` from the site root and open http://127.0.0.1:4187/. There is no JS build step, and all paths work under the GitHub Pages project subdirectory. The existing workflow can publish it after review and merge. The layout falls back to system fonts if Google Fonts is unavailable.

## Reference → implementation
| Reference | Implementation |
|---|---|
| [Product designer template](https://in.pinterest.com/pin/1103944927437130085/) | Ruled notebook, slim tabbed nav, skewed oversized nameplate, handwritten accents and four paper stickers. |
| [Portfolio section system](https://in.pinterest.com/pin/1046312925949753467/) | Recurring section stamps, alternating color-tabbed research files, skills tags, filterable playground and closing contact sheet. |
| [Creative Studio motion](https://in.pinterest.com/pin/471892867229731360/) | Scroll-linked fan of covers, staggered arrival and smooth card-to-card changes; original project covers instead of embedded reference footage. |
| [HorizonX / Yohaku](https://in.pinterest.com/pin/1148488342520988192/) | Wide curved perspective strip; implemented in CSS 3D rather than WebGL. Ordinary vertical scrolling advances the strip. The reduced-motion fallback shows all cards in a static grid. |
| [Creator portfolio](https://in.pinterest.com/pin/1127729562978385241/) | Taped portrait, printed labels, scrapbook margin quote and airmail contact postcard. |

## Content and access
Keeps all four research entries, their published benchmark figures, eight project entries, credential timeline, and source links from the original checkout. Reference media aren’t redistributed; the portrait comes from the original repo and covers are coded here. The source remains a static page, with no tracking, accounts or forms. The local public-contact page uses the original university email and profile links; personal phone number is not required for the redesign.

Reduced-motion mode suppresses the gallery animation, CTA cursor latch, and smooth scrolling. Keyboard focus, intentional links and native scrolling remain. No autoplay, no scroll lock.


## Live Figma Canvas Build
A dependency-free, five-second page-load intro in `intro.js`. UI Designer, Motion and Product cursors assemble the actual hero where viewport space permits. Motion populates the existing project cover when visible or the field-test sticker on shorter desktop displays; narrow screens place a visible hero sticker instead if the cover is offscreen. No renders, images or simulated cursors are retained after handoff. Skip, Escape, starting to scroll, deep links and reduced motion take the reader directly to Field Notes. The intro plays again on each refresh of the home page.

The build cards use color-coded evidence slips and a mix of pencil underlines, swatches, and small type treatments. The project copy and source links are unchanged.

The design crew uses native-style pointer, grab, resize, and text cursors. Shared coordinates keep the navbar, resize handle, and temporary CTA attached to the worker carrying each layer.


The home page runs the five-second intro on each refresh, with Skip, deep links and reduced-motion safeguards. The Explore CTA draws out a glossy liquid neck and fine strands, coats the nearby pointer with ink, then snaps and drips after a hold and release. See the [Aleksei Budilov reference](https://in.pinterest.com/pin/581316264460232807/). Touch and reduced motion keep a normal stable click target.
