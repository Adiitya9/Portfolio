# Aditya Anant — Portfolio

Personal portfolio site with self-hosted fonts, local WebP artwork, and a WebGL2 hero ring, configured with a relative asset base for GitHub Pages.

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

Playwright uses the development server on port 5173 by default. `TEST_BUILD=1` starts a preview of `dist/` on port 4173. The suite checks desktop Chromium and mobile WebKit, with mocked FormSubmit responses.

## Configuration and deployment

The static site requires no custom environment variables or API keys. Vite provides `import.meta.env.BASE_URL`. Everything in the client bundle is public, including the contact email in `src/content/profile.ts`.

- GitHub Actions installs the locked dependencies, lints, type-checks, builds, and runs Playwright before publishing `dist/` on pushes to `main`.
- The production URL is [adiitya9.github.io/Portfolio/](https://adiitya9.github.io/Portfolio/). Navigation uses fragments such as `#projects`, so the host only needs to serve one index page and the custom `404.html` for unknown paths.
- When changing the domain or repository path, update the canonical, social and structured metadata in `index.html`, the links in `public/404.html`, and the URLs in `public/robots.txt` and `public/sitemap.xml`. Crawlers look for `robots.txt` at the origin root. Submit the sitemap directly if you only control the project subdirectory.
- Confirm FormSubmit activation and inbox delivery with a live test. Client validation, the honeypot and duplicate-submit protection supplement the provider's server-side controls. Verify provider spam and rate-limit settings separately.
- On hosts with configurable response headers, set `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` and a framing policy appropriate to your embedding needs.

## Project structure

- `src/content/` holds the profile, skills, history, project details and navigation.
- `src/App.tsx` composes the page. `src/layout/`, `src/sections/` and `src/ui/` hold navigation, individual chapters and shared components.
- `src/index.css` defines typography, colors, spacing and shared styles. Section styles live with their components.
- `src/motion/` coordinates Lenis, GSAP and ScrollTrigger. Touch uses native scrolling. Reduced motion disables scroll animations.
- `src/scene/` renders the WebGL2 sky and ring on demand. A CSS ring covers loading and unsupported browsers.
- `public/` holds WebP artwork, the favicon and the downloadable resume.
- `src/hooks/` manages contact submissions and the active navigation state.
- `tests/` contains the browser tests.
