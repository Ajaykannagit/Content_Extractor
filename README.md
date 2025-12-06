# A.M.A. — AI Media Analysis

**AI-powered media analysis and reporting platform**

A.M.A. (AI Media Analysis) is a web application that allows users to upload various media files (PDFs, documents, images, audio, video) and receive comprehensive AI-powered analysis reports. The system processes uploaded files, extracts content, analyzes patterns and entities, and generates detailed reports in multiple formats (executive, research, student, bullet points).

**What it does:**
- Users can upload up to 20 files at once (PDF, DOCX, images, audio, video)
- Files are processed asynchronously with real-time progress tracking
- AI generates comprehensive analysis reports with:
  - Executive summaries
  - Key insights and highlights
  - Contradictions and patterns
  - Trends and recommendations
- Reports can be regenerated in different tones/styles
- Full job history and notification system
- Modern, responsive UI with dark mode support

Built with React, TypeScript, Vite, Tailwind CSS, and Firebase (Authentication, Firestore, Storage).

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

## Project Overview

### What This Project Does

**A.M.A.** is a comprehensive media analysis platform that:

1. **File Upload & Processing**
   - Accepts multiple file types: PDF, DOCX, images (JPG, PNG), audio (MP3, WAV), video (MP4)
   - Uploads files to Firebase Storage
   - Tracks processing jobs with real-time progress updates

2. **AI-Powered Analysis**
   - Extracts and analyzes content from uploaded files
   - Identifies key entities, patterns, and insights
   - Detects contradictions and trends across multiple documents

3. **Report Generation**
   - Creates comprehensive analysis reports
   - Supports multiple report tones: Executive, Research, Student, Bullet Points
   - Reports include executive summaries, key insights, highlights, contradictions, trends, and recommendations
   - Reports can be downloaded as Markdown files

4. **User Features**
   - Email/password authentication or anonymous guest access
   - Job history tracking
   - Real-time notifications
   - Light/dark theme toggle
   - User profile management

### Architecture

- **Frontend**: React 18 with TypeScript, Vite for fast development
- **Styling**: Tailwind CSS with custom theme
- **Backend Services**: Firebase
  - Authentication (Email/Password, Anonymous)
  - Firestore (jobs, files, reports, users)
  - Storage (file uploads)
- **State Management**: React Hooks (useState, useEffect, useCallback)
- **Icons**: Lucide React

### Firebase Collections

The app uses the following Firestore collections:
- `processing_jobs` - Job metadata and status
- `processing_files` - Uploaded file information
- `file_chunks` - Processed file chunks
- `reports` - Generated analysis reports
- `users` - User profile data

**Important**: Configure Firebase Security Rules to allow authenticated users to read/write their own data.

### Development Notes

- The app includes demo Firebase configuration for local development (no real Firebase project required to start)
- For production, create a `.env` file from `.env.example` with your Firebase credentials
- File processing is currently simulated - integrate with actual AI services as needed
# Content_Extractor
