# A.M.A. — AI Media Analysis

AI-powered media analysis and reporting. Upload files, track processing, and view generated insights and reports. Built with React, Vite, Tailwind, and Firebase.

## Features

- Email/password and anonymous guest sign-in (Firebase Auth)
- File upload with progress tracking and job history
- Report viewer with regenerate flow
- Light/dark theme toggle with persistence
- Clean, modern UI styled with Tailwind CSS

## Tech Stack

- `React` + `TypeScript` + `Vite`
- `Tailwind CSS`
- `Firebase` (Auth, Firestore, Storage)

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables (optional but recommended). Create `.env` from `.env.example` and set your Firebase values:

   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   ```

   If these are not set, the app uses safe demo defaults baked into `src/lib/firebase.ts` so local development still works.

3. Run the dev server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:5173/` in your browser.

## Project Structure

```
project/
├── index.html
├── src/
│   ├── App.tsx
│   ├── assets/
│   ├── components/
│   ├── hooks/
│   ├── index.css
│   ├── lib/
│   ├── main.tsx
│   ├── services/
│   ├── types/
│   └── vite-env.d.ts
├── tailwind.config.js
├── tsconfig*.json
├── vite.config.ts
└── README.md
```

## Deployment

### GitHub

1. Initialize and commit locally:

   ```bash
   git init
   git add -A
   git commit -m "chore: initial cleanup and docs"
   git branch -M main
   ```

2. Create a repo on GitHub (via UI) and add remote:

   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

### Production Build

```bash
npm run build
```

Outputs to `dist/`. Serve with any static host (Vercel, Netlify, Firebase Hosting, etc.).

## Notes

- Supabase artifacts were removed; the app uses Firebase.
- Some Firebase calls assume Firestore collections:
  - `processing_jobs`, `processing_files`, `file_chunks`, `reports`, `users`
  Ensure your security rules allow access for authenticated users.