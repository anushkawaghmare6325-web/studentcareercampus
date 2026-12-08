# CampusCare — Smart Campus Complaint Management Portal

## Problem
Students may not have a simple, transparent way to report campus issues and check whether action has been taken.

## Chosen vertical
Campus environment.

## Solution
CampusCare is a responsive web application that lets students submit campus complaints and view their status. An admin demonstration view can review all reports, filter them, update their status, and delete reports.

## Features
- Dashboard with total, submitted, in-progress and resolved counts.
- Complaint submission with category, location, priority and description.
- Complaint search and status/category filters.
- Admin demonstration view with status updates and delete action.
- Browser local storage so data remains after refreshing the same browser.
- Responsive layout for desktop and mobile.

## Technology stack
- React
- Vite
- CSS
- Browser localStorage
- Lucide React icons

## Run locally
1. Install Node.js (LTS).
2. Open a terminal in the project root folder (`CampusCare_website_source`).
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed in the terminal (usually `http://localhost:5173`).

## Build
Run `npm run build`. The production website will be generated in the `dist` folder.

## Deploy to Vercel (via GitHub)
Make sure your GitHub repository root contains `index.html`, `package.json`, `package-lock.json`, `vite.config.js`, `vercel.json`, and the `src/` folder (`src/main.jsx`, `src/App.jsx`, `src/styles.css`).

> **Important if using GitHub "Add files via upload":**
> Do **not** upload `node_modules/` or `dist/` (they exceed GitHub's web upload file limit and can cause `src/` to be skipped, resulting in `Failed to resolve /src/main.jsx` during the Vercel build). Upload only:
> - `index.html`
> - `package.json`
> - `package-lock.json`
> - `vite.config.js`
> - `vercel.json`
> - `.gitignore`
> - `README.md`
> - `src/` (containing `App.jsx`, `main.jsx`, `styles.css`)

Vercel build settings (also configured automatically by `vercel.json`):
- **Framework Preset:** Vite
- **Root Directory:** `./`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

## Important assumptions and limitations
- This is a front-end demonstration prototype. Student/admin roles are a view switch, not secure authentication.
- Data is stored only in the current browser using localStorage. It is not shared between different devices or users.
- For a real college deployment, add a backend API, shared database, secure login/role permissions, server-side validation, backups, and file upload storage.
- Sample complaints are included to demonstrate the dashboard.

## Suggested production improvements
1. Add Firebase or a backend such as Node.js/Express with a database.
2. Implement real student and administrator accounts.
3. Add email/in-app notifications and complaint comments.
4. Add audit logs and protect administrative actions.
5. Add automated tests.
