# Techfest 3D

An interactive 3D festival site. A 4,096-particle cloud morphs between shapes as you scroll,
reshapes on event hover, spins on drag and bursts on click. Built with three.js (r128) and plain JS.

## Run
    npm start        # then open http://localhost:3000
No dependencies to install. Needs Node 16+.

## Features
- Scroll-driven morphing (sphere, knot, lattice, helix), wireframe core, orbit rings, parallax star field
- Loader, scroll progress bar, trailing cursor, 3D tilt cards, live countdown
- Registration form: client validation, `POST /api/register`, duplicate check, rate limiting, JSON storage
- Keyboard focus styles, reduced-motion support, responsive layout, WebGL fallback

## Customise
Edit the countdown date (`new Date('2027-01-15...')`) and the placeholder copy in `public/index.html`.

## API
- `POST /api/register` with `{name, email}` returns 201, 400, 409 or 429
- `GET /api/count` returns the number of registrations
