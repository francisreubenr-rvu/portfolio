<p align="center">
  <a href="https://francisreubenr-rvu.github.io/portfolio/"><img src="docs/images/hero.webp" alt="Field Notes, the portfolio of Francis Reuben R: I build systems and test where they break." width="100%"></a>
</p>

Field Notes is my portfolio: research and software set out like a ruled notebook, with results shown beside the baselines they had to beat.

**[Open the site](https://francisreubenr-rvu.github.io/portfolio/)**

| Research files | Hall of builds |
|---|---|
| ![Selected research, opening with R-PAST](docs/images/research.webp) | ![Project cards with filters](docs/images/builds.webp) |

## How it's made

Plain HTML, CSS and JavaScript, with no framework and no build step. It has no tracking, accounts or forms.

- **An intro that builds the page:** three design cursors assemble the hero in five seconds. Skip, Escape or a scroll ends it at once.
- **A curved strip of covers:** ordinary scrolling moves it, using CSS 3D instead of WebGL.
- **A button made of ink:** the Explore button stretches towards the pointer, then snaps back.
- **Calm when asked:** with reduced motion turned on, the intro and gallery movement give way to a still layout.

## Run it

```bash
git clone https://github.com/francisreubenr-rvu/portfolio.git
cd portfolio
python3 -m http.server 4187 --bind 127.0.0.1
```

Open `http://127.0.0.1:4187/`. A push to `main` publishes the site through GitHub Pages.

## Files

```text
index.html    all the content
styles.css    layout, type and colour
main.js       gallery, filters and the ink button
intro.js      the five-second opening
assets/       portrait
docs/         design notes, test notes and pictures for this page
```

[Design notes](docs/design-notes.md) list the references behind the look. [Design QA](docs/design-qa.md) records what was tested.
