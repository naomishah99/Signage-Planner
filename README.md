# Citi Field Wayfinding & Signage Planner

Interactive map for planning wayfinding signage. Drag pieces around, click one to add notes and content strategy.

- Built with Vite, React, TypeScript, Tailwind CSS and [shadcn/ui](https://ui.shadcn.com) (add components with `npx shadcn@latest add <name>`).
- **Maps:** the built-in CAD plan, plus any image you upload (PNG/JPG/WebP/GIF/SVG). Uploaded maps can be deleted; the built-in plan can't.
- **Signs:** built-in types plus custom ones ("New sign…": name, tag, shape, symbol, colour).
- Notes, positions, custom signs and uploaded maps are saved in the visitor's own browser (localStorage + IndexedDB). Use Export / Import for backups (JSON doesn't include uploaded images).

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

## Deploy

GitHub Pages: Settings > Pages > Source: **GitHub Actions**. `.github/workflows/deploy.yml` builds and publishes on every push to `main`.
