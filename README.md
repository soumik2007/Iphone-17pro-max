# iPhone 17 Pro Max — Interactive Showcase

An unofficial, interactive product showcase concept for the **iPhone 17 Pro Max (Matte Orange / Grade 5 Titanium)**, featuring WebCodecs scroll-bound canvas animations, a Three.js 3D bento grid, a custom telemetry preloader, and a Firebase Firestore pre-order reservation form.

> **Disclaimer:** This project is an unofficial educational concept study created solely for design and web programming practice. It is not affiliated with, endorsed by, or associated with Apple Inc.

---

## Features

- **Interactive CAD Telemetry Preloader**
  - Custom `<canvas>` engineering grid with cursor-repelling micro-particles.
  - Programmatic SVG laser-trace outline for the phone silhouette and Apple logo synchronized to asset decode progress.
  - Real-time corner telemetry HUD overlays (`SYS.STATUS`, `A19.NEURAL.LINK`, `CHASSIS.ALIGNMENT`, `THERMAL.SHIELD`).
- **Scroll-Bound WebP Frame Sequences (WebCodecs)**
  - Uses the browser `ImageDecoder` API (`preloadWebP`) to decode animated WebP assets directly into GPU-ready `ImageBitmap` frames, eliminating hundreds of individual HTTP frame requests (with an `Image` fallback if `ImageDecoder` is unavailable).
  - **Hero Sequence (`Animation 2.webp`)**: 112-frame sequence showing two phones separating as you scroll.
  - **Design Sequence (`Animation 1.webp`)**: 136-frame modular disassembly sequence with floating glassmorphic spec cards.
  - Adaptive velocity linear interpolation (lerp) and `IntersectionObserver` viewport gating for smooth scrolling and low idle overhead.
- **3D WebGL Spec Cards (`Three.js r128`)**
  - Cursor-reactive 3D wireframes and shaders inside the Technical Specifications bento grid:
    - **Strength-to-Weight (`45%`)**: Rotating Grade 5 Titanium icosahedron lattice with vertex points.
    - **Thermal Dissipation (`17.2 W/m·K`)**: Real-time sine-wave heat-ripple plane mesh.
    - **Corrosion Resistance (`PH-13`)**: Counter-rotating geodesic shield layers with a pulsing core.
  - Off-screen WebGL loops pause automatically via `IntersectionObserver`.
- **Internal Architecture & Material Showcase**
  - High-resolution exploded internal hardware view with an A19 Pro silicon callout and Grade 5 Titanium Matte Orange material panel.
- **Pre-Order Reservation Gateway (Firebase Firestore)**
  - Collects email reservations in the Firestore `subscriptions` collection using the Firebase v10.8.0 compatibility SDK, with an automatic offline simulation fallback if Firebase is unavailable.

---

## Tech Stack

- **Core:** HTML5, CSS3 (CSS custom properties, glassmorphism, responsive layout), Vanilla JavaScript (ES6+)
- **Graphics & Animation:** WebCodecs API (`ImageDecoder`, `ImageBitmap`), HTML5 2D Canvas, [Three.js r128](https://threejs.org/)
- **Fonts & Icons:** Google Fonts (`Inter`, `Material Symbols Outlined`)
- **Backend / Database:** [Firebase Firestore](https://firebase.google.com/docs/firestore) (`10.8.0` compat CDN)

---

## Project Structure

```text
Iphone 17pro max/
├── index.html                                         # Page markup, preloader SVG/HUD, sections & CDN scripts
├── index.css                                          # Design tokens, typography, glass cards & responsive styles
├── index.js                                           # Preloader, WebCodecs WebP decoder, lerp scroll engine, Three.js & Firestore
├── Animation 1.webp                                   # 136-frame animated WebP (Design modular disassembly)
├── Animation 2.webp                                   # 112-frame animated WebP (Hero dual-phone separation)
├── zoom_more_inside_the_phone_202605281152.jpeg       # Exploded internal architecture render
├── those_2_phones_are_separating_202605281153.jpeg    # Grade 5 Titanium Matte Orange showcase render
└── README.md                                          # Project documentation
```

---

## Running Locally

Because `preloadWebP()` fetches `Animation 1.webp` and `Animation 2.webp` via `fetch()`, serve the directory over a local HTTP server rather than opening `index.html` directly via `file://`:

```bash
# Using Python
python -m http.server 8000

# Or using Node.js
npx serve .
```

Then open `http://localhost:8000` (or the port shown in your terminal).

---

## Deployment

This is a zero-build static site and can be deployed directly on **Cloudflare Pages**, **Vercel**, or **GitHub Pages**:

- **Build command:** *(none / leave empty)*
- **Output / publish directory:** `.` (repository root)

### Firestore Security Rules

The pre-order form writes new documents to the `subscriptions` collection. Ensure your Firestore security rules allow `create` on `subscriptions` without exposing reads/updates/deletes publicly:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /subscriptions/{document} {
      allow create: if true;
      allow read, update, delete: if false;
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```
