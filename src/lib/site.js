export const site = {
  name: 'ha1kan',
  title: 'ha1kan',

  email: 'ha1kan.dev@gmail.com',
  socials: [
    { label: 'Behance', href: 'https://www.behance.net/ha1kan' },
    { label: 'Dribbble', href: 'https://dribbble.com/ha1kan' },
    { label: 'Instagram', href: 'https://www.instagram.com/ha1kan.dev/' },
  ],

  nav: [
    { label: 'Home', to: '/', key: 'h' },
    { label: 'Work', to: '/#work', key: 'w' },
    { label: 'Contact', to: '/#contact', key: 'c' },
  ],
  menu: { open: 'Menu', close: 'Close', mail: 'Email' },

  hero: {
    lines: ['I design & build', 'immersive visual', 'experiences.'],
    intro: 'Independent designer and developer.',
  },

  about: {
    text: "I'm ha1kan, a web developer exploring the space between design and code. Always learning, always making something.",
    highlight: ['ha1kan', 'design', 'code'],
  },

  band: { words: ['Design', 'Build', 'Motion', 'WebGL'] },

  work: {
    label: 'My Work',
    items: [
      {
        slug: '4rthgrade',
        title: '4rthgrade Portfolio',
        meta: 'Portfolio / Web',
        year: '2026',
        desc: 'A portfolio for 4rthgrade, a VFX artist and motion editor. A layered logo that reacts to the cursor, scroll-triggered animation, smooth transitions and a custom media player for his edits.',
        skills: ['React', 'GSAP', 'Lenis', 'Vidstack'],
        href: 'https://4rthgrade.com',
      },
      {
        slug: 'macbook',
        title: 'MacBook Product Page',
        meta: 'Concept · 3D web',
        year: '2026',
        desc: 'A concept product page with a live 3D MacBook you can rotate, resize and recolour. Scroll drives the animation and changes the laptop screen as you go.',
        skills: ['React', 'GSAP', 'Three.js'],
        href: 'https://macbook-site-apple-clone.vercel.app/',
      },
    ],
  },

  features: {
    title: 'Features',
    intro: 'Small studies in interaction and motion. Open one to see what is in it.',
    items: [
      {
        title: 'Background parallax',
        meta: 'Scroll',
        year: 'Soon',
        desc: 'Layered backgrounds that drift at different speeds under the content, to give flat pages real depth.',
        skills: ['GSAP', 'ScrollTrigger', 'Lenis'],
      },
      {
        title: 'Cursor warp',
        meta: 'Interaction',
        year: 'Soon',
        desc: 'A lens that bends the page under the pointer: an SVG displacement filter first, a WebGL shader next.',
        skills: ['SVG filters', 'WebGL', 'GLSL'],
      },
      {
        title: 'Text reveal',
        meta: 'Type',
        year: 'Soon',
        desc: 'Line-by-line and letter-by-letter type reveals, driven by scroll or by time.',
        skills: ['GSAP', 'Split text', 'Easing'],
      },
      {
        title: 'Page transition',
        meta: 'Routing',
        year: 'Soon',
        desc: 'Route changes covered by hard black bars while the old page tilts away and the next one unfolds.',
        skills: ['React Router', 'GSAP', 'Perspective'],
      },
    ],
    back: { title: 'Back home', label: 'Home', meta: 'Landing' },
  },

  contact: {
    label: 'Contact',
    prompt: "Got a project? Let's talk.",
  },

  sections: [
    { id: 'top', label: 'Intro' },
    { id: 'about', label: 'About' },
    { id: 'work', label: 'Work' },
    { id: 'contact', label: 'Contact' },
  ],
  footer: { left: '© 2026' },
  labels: {
    visit: 'Visit site',
    open: 'Open page',
    inProgress: 'In progress',
  },
}
