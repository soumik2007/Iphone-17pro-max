---
name: Obsidian Flare
colors:
  surface: '#121414'
  surface-dim: '#121414'
  surface-bright: '#383939'
  surface-container-lowest: '#0d0e0f'
  surface-container-low: '#1a1c1c'
  surface-container: '#1e2020'
  surface-container-high: '#292a2a'
  surface-container-highest: '#343535'
  on-surface: '#e3e2e2'
  on-surface-variant: '#e7bdb2'
  inverse-surface: '#e3e2e2'
  inverse-on-surface: '#2f3131'
  outline: '#ad887e'
  outline-variant: '#5d4038'
  surface-tint: '#ffb5a0'
  primary: '#ffb5a0'
  on-primary: '#601400'
  primary-container: '#ff5625'
  on-primary-container: '#541100'
  inverse-primary: '#b12d00'
  secondary: '#c8c6c5'
  on-secondary: '#313030'
  secondary-container: '#4a4949'
  on-secondary-container: '#bab8b7'
  tertiary: '#c6c6c6'
  on-tertiary: '#303030'
  tertiary-container: '#919191'
  on-tertiary-container: '#2a2a2a'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdbd1'
  primary-fixed-dim: '#ffb5a0'
  on-primary-fixed: '#3b0900'
  on-primary-fixed-variant: '#872000'
  secondary-fixed: '#e5e2e1'
  secondary-fixed-dim: '#c8c6c5'
  on-secondary-fixed: '#1c1b1b'
  on-secondary-fixed-variant: '#474646'
  tertiary-fixed: '#e2e2e2'
  tertiary-fixed-dim: '#c6c6c6'
  on-tertiary-fixed: '#1b1b1b'
  on-tertiary-fixed-variant: '#474747'
  background: '#121414'
  on-background: '#e3e2e2'
  surface-variant: '#343535'
typography:
  display-xl:
    fontFamily: Inter
    fontSize: 80px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  display-xl-mobile:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: 0.01em
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.1em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  section-gap: 160px
  section-gap-mobile: 80px
  container-padding: 24px
  grid-gutter: 24px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style
The design system is engineered to evoke a sense of precision, exclusivity, and technological mastery. It targets a discerning audience that values performance and industrial craft.

The aesthetic is **Minimalist / High-Contrast**, leveraging "darkspace" to create a cinematic atmosphere. Every element is treated as a piece of high-end hardware—functional, refined, and deliberate. The emotional response should be one of quiet power, where the UI steps back to let the product photography and technical specifications command full attention.

## Colors
This design system operates on a deep, obsidian-inspired foundation. 

- **Primary (Vibrant Orange):** Used exclusively for high-impact calls to action, active states, and highlighting key technological breakthroughs.
- **Secondary (Deep Charcoal):** The primary surface color for containers and cards, providing a subtle separation from the pure black background.
- **Tertiary (Matte Black):** The base background color, creating an infinite "darkspace" that eliminates visual noise.
- **Accent Lighting:** Use soft, radial gradients of the primary orange with low opacity (5-10%) to create "light leaks" and focal glows behind key product shots, mimicking high-end studio photography.

## Typography
The typography system utilizes **Inter** to maintain a clean, modernist utility. 

Large-scale headlines should use tight letter spacing to feel "locked" and engineered. Body text requires generous line height to ensure legibility against the dark background. Use `label-caps` for technical specs and category markers to reinforce a blueprint-like precision. All text should be pure white (#FFFFFF) for maximum contrast, or a muted silver (#A0A0A0) for secondary metadata.

## Layout & Spacing
The layout follows a **Fixed Grid** philosophy on desktop (12 columns, 1440px max-width) and a **Fluid** approach on mobile. 

The most critical spacing token is `section-gap`, which enforces the "darkspace" aesthetic, allowing the product to breathe. Content should be center-aligned for hero moments and left-aligned for technical breakdowns. Use asymmetrical layouts (e.g., text spanning 4 columns, image spanning 6 columns with an offset) to create dynamic tension similar to a premium editorial magazine.

## Elevation & Depth
Depth is achieved through **Tonal Layers** rather than traditional shadows. Surfaces "lift" by shifting from Matte Black to Deep Charcoal.

- **Level 0 (Base):** #000000 (Pure Black).
- **Level 1 (Cards/Surface):** #121212 (Deep Charcoal).
- **Interactive Depth:** Elements like buttons or active chips use a 1px "inner-glow" stroke (white at 10% opacity) on the top edge to simulate a beveled, machined metal edge.
- **Backdrop Blurs:** Use a 20px blur on navigation bars to maintain context while scrolling through high-contrast imagery.

## Shapes
The shape language is strictly **Soft (0.25rem)**. This mimics the subtle radius found on high-end precision components and glass panels. Avoid overly rounded "pill" shapes for buttons to maintain a professional, architectural feel. 

Large containers (product cards) may use `rounded-lg` (0.5rem), but primary interactive elements should remain sharp and precise to echo the smartphone's industrial design.

## Components
- **Buttons:** Primary buttons are Solid Orange (#FF4500) with Black text. Secondary buttons are Ghost-style with a 1px Charcoal border and White text.
- **Technical Chips:** Small, rectangular labels with `label-caps` typography, used for specs (e.g., "A19 CHIP"). Use a #121212 background with a 1px stroke.
- **Interactive Strips:** Lists of features should use a subtle 1px divider (#FFFFFF at 10% opacity).
- **Input Fields:** Minimalist lines rather than boxes. A bottom-border only approach reinforces the light-weight, modern feel.
- **Product Display Cards:** Dark charcoal backgrounds with a subtle "flare" gradient in the corner to highlight the product silhouette.
- **Feature Icons:** Mono-line weight, pure white icons. Keep stroke width consistent at 1.5px to match the precision of the typography.