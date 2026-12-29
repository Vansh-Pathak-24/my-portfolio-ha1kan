# ha1kan — my webdev portfolio

Live at **[ha1kan.dev](https://ha1kan.dev)**

This is my personal web developer portfolio. The main idea behind building it wasn't just putting links on a page — I wanted a playground to explore web design, typography, spacing, and motion, and see how much character I could give a simple black-and-white site.

## Preview

![ha1kan.dev hero and pixel ink trail](docs/hero-pixel-trail.gif)

![ha1kan.dev marquee and scroll animations](docs/marquee-scroll.gif)

## What I focused on

- **Design & typography:** High-contrast black-and-white layout, thick borders, hard shadows, and oversized Geist type so the visual hierarchy does most of the work.
- **Motion & feel:** Smooth scrolling, scroll-driven word highlights in the About section, page transitions, and subtle reveals that stay out of the way when reduced motion is enabled.
- **Interactive details:** A pixel ink trail that reacts to hover and touch, plus a custom magnifying cursor over buttons and links.
- **Work previews:** Short autoplay video previews for projects (`4rthgrade.com`, 3D MacBook concept page) so you can see how the sites actually move instead of staring at static screenshots.
- **Navigation:** Quick keyboard shortcuts (`H`, `W`, `C`, `M`) on desktop and a clean bottom tab bar on mobile.

## Built with

React, Vite, Tailwind CSS, GSAP, and Lenis.

## Running locally

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```
