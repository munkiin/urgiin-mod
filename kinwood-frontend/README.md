# Kinwood / Urgiin Mod frontend

Reconstructed Next.js frontend based on the earlier Kinwood project design. The animated canvas and interactive sample family tree run entirely in the browser; there is no backend connection. All sample data is fictional.

## Run locally

Open this directory in VS Code, then run:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Source

- app/page.tsx — landing page and family tree interface
- app/globals.css — styles and responsive layout
- public/kinwood.js — canvas illustrations, animation, and browser-only tree behavior
- standalone.html — open directly in Chrome, no installation needed

Next.js and React versions match the previously identified family-tree repository package.json.
