# Aditya Anant — Portfolio

A responsive React and TypeScript portfolio built with Vite. Fonts and landscape artwork are served locally. The application uses a relative asset base for GitHub Pages.

## Local development

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

## Verification

```sh
npm run lint
npm run build
npx playwright install chromium webkit
npm test
TEST_BUILD=1 npm test
npm run preview
```

The Playwright suite starts a local dev server or uses the one running at 127.0.0.1 on port 5173. It checks desktop Chromium and mobile WebKit and intercepts FormSubmit requests. The live contact form sends to the email in the profile module.

## Project structure

- `src/content/` holds the profile, skills, history, project details and navigation. `src/data/data.ts` re-exports them.
- `src/App.tsx` composes the page. `src/layout/`, `src/sections/` and `src/ui/` hold navigation, individual chapters and shared components.
- `src/index.css` defines typography, colors, spacing and shared styles. Section styles live with their components.
- `src/motion/` coordinates Lenis, GSAP and ScrollTrigger. Touch uses native scrolling. Reduced motion disables scroll animations.
- `src/scene/` renders the WebGL2 sky and ring on demand. A CSS ring covers loading and unsupported browsers.
- `public/` holds WebP artwork, the favicon and the downloadable resume.
- `tests/` contains browser tests. The existing GitHub Actions workflow lints, builds and deploys pushes to main.
