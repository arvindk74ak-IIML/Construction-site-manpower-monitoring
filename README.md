# SiteForce — Construction Manpower Monitoring Web App

A zero-build, flat-directory web application for tracking daily construction manpower deployment, trade-wise attendance (Planned vs Actual), site front allocation, PPE/Toolbox Talk compliance, and daily wage/overtime estimates.

## Project Structure (Flat Root — No Subdirectories)

- `index.html` — Main application layout, KPI dashboard, entry form, and deployment register.
- `styles.css` — Responsive industrial UI styling.
- `app.js` — Client-side state management, LocalStorage persistence, charts, filtering, and CSV export.
- `vercel.json` — Vercel static hosting configuration.
- `README.md` — Deployment and usage guide.

## Deploy via GitHub & Vercel

1. Create a new repository on GitHub and upload all 5 files directly to the root directory (no folders).
2. Log in to [Vercel](https://vercel.com), click **Add New Project**, and import your GitHub repository.
3. Leave **Framework Preset** as `Other` and **Root Directory** as `./`, then click **Deploy**.
