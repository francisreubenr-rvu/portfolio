# Francis Reuben R | Personal Portfolio

Live deployment: https://francisreubenr-rvu.github.io/portfolio/

Graphite and signal-orange portfolio. The hero is flat `#111111`, the same value as the portrait's own background, so the photo blends into the page. Type is wide, heavy Mona Sans with italic emphasis and JetBrains Mono for data.

## Motion

Text and interaction patterns are ports of [Componentry](https://componentry.dev) components, rewritten as dependency-free CSS and JavaScript:

- Letter Cascade: 3D letter flip on nav links and buttons
- Text Repel: section heading letters spring away from the cursor
- Kinetic Text Reveal: scroll-scrubbed blur-in, word by word
- Scroll Based Velocity: marquee that speeds up and reverses with scroll
- Magnetic Dock: proximity magnification on the section dock
- Annotated Text: hand-drawn marks that draw on scroll in the manifesto

The hero is a pinned scroll story: progress fills the outlined name, zooms the portrait, and steps through four research chapters. Touch and narrow screens fall back to a static layout. `prefers-reduced-motion` disables animation.

## Files

- `index.html`: Pinned hero, manifesto, research benchmarks, filterable Hall of Builds, credentials, contact footer
- `styles.css`: Tokens, hero scroll story, Componentry-style text motion, native CSS scroll-driven animations, responsive rules
- `main.js`: Hero scroll progress, velocity marquee, magnetic dock, text repel, project filter
- `.github/workflows/deploy.yml`: GitHub Pages deployment on push to `main`
