# shanu2409.github.io

Personal site for Shanukumar Singh. Plain HTML, CSS and JavaScript. No build step, no bundler, no framework.

## Editing content

Everything readable on the site lives in `content.json`. Change a line there and the page updates, no markup to touch. The files are:

- `content.json` all copy, roles, projects, papers, skills and links
- `styles.css` the design system, four colour schemes each with a light and a dark half
- `app.js` builds the pages from the JSON, plus the theme switch, menu and the paper reader
- `motion.js` the motion layer, described below
- `vendor/` the animation libraries, checked in rather than loaded from a CDN
- `index.html`, `about.html`, `experience.html`, `projects.html`, `publications.html`, `skills.html`, `contact.html` page shells

To add a paper, copy one object in `publications.items` and change the fields. The shelf, the index list and the reader all read from the same array. Projects work the same way, in `projects.work` and `projects.openSource`.

## Motion

`vendor/gsap.min.js` (GSAP 3.13.0), `vendor/ScrollTrigger.min.js` and `vendor/lenis.min.js` (Lenis 1.3.11) are vendored, so the site keeps working if a CDN does not. GSAP and ScrollTrigger are under the GSAP standard license, Lenis is MIT.

`motion.js` drives Lenis from the GSAP ticker so the smooth scroll and the scroll driven animation share one clock. On top of that:

- headings split into lines and words and rise in on scroll
- the shelf on the papers page pins and moves horizontally, with the covers drifting as it goes
- a small WebGL scene in the home hero, one fragment shader, no 3D library
- magnetic buttons, a cursor that changes state over links, tilt and a light spotlight on cards
- page transitions, a curtain that covers the old page and lifts off the new one

If any of that is too much, delete `motion.js` and the three `vendor/` scripts from the page shells. The CSS and `app.js` fall back to a plain reveal on intersection, and nothing else changes.

`prefers-reduced-motion` turns off the smooth scroll, the cursor, the pinning and the hero animation. The shelf becomes a plain grid, content still reveals, and the site stays readable.

## Hosting

Static. GitHub Pages serves the `main` branch from the repository root. Any static host works, and the site needs no server side code.

## Notes

Every fact here comes from the resume and profile it was built from. Update those first, then this file.
