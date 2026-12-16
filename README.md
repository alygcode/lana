# Lana

An original, tactile creative-studio website inspired by the idea of a hand behind frosted glass. Built with HTML, CSS, SVG, and JavaScript. No dependencies or external assets.

## Run locally

Requires Node.js 22 or newer.

```sh
npm start
```

Open `http://localhost:3000`. Set `PORT` to use another port.

## The glass interaction

- Move the pointer across the opening section to move the hand behind the glass.
- Hold the primary mouse button to bring the hand into focus; drag upward to scroll.
- On touchscreens, touch and hold to reveal the hand. Native swipe scrolling remains available.
- The motion control pauses the effect. Reduced-motion preferences are respected automatically.
- Navigation and scrolling work without JavaScript; the SVG artwork is an original illustration, not an asset from the reference.

The hand combines translucent gradient layers, palm contours, rim lighting, depth-dependent blur, and a frame-rate-independent follow animation. Animation stops when the opening section or browser tab is hidden.

## Checks

```sh
npm run check
npm test
```

## Deployment

Serve `index.html`, `styles.css`, `app.js`, `interaction.js`, and `assets/` from any static web host, or run the included Node server with `npm start`. No build step is needed. Asset paths are relative, so project subpaths such as `/lana/` work too. For GitHub Pages, publish the root of `main`; `.nojekyll` disables unnecessary processing.

The copy is a Lana studio concept. Before launch, replace the reserved placeholder `hello@lana.example` email link in `index.html` with the studio’s confirmed contact address.
