# DevTrack Mobile & Web App

The cross-platform frontend for **DevTrack**, built with Expo, React Native, Expo Router, and NativeWind (Tailwind CSS). It connects to the Python backend (`/api/v1`) to manage developer authentication, live focus sessions, projects, activity logs, and productivity goals.

---

## Features

- **Authentication & Persistent Sessions:** Welcome, Sign Up, and Login screens (`src/app/(auth)/`, `src/features/auth/`) with local token/session storage (`src/lib/storage/app-storage.ts`, `auth-session.tsx`).
- **Home Dashboard & Stats:** Overview screen (`src/features/home/screens/home.tsx`) displaying developer metrics and progress via reusable `StatCard` components (`src/features/stats/`).
- **Live Work Session Tracker:** Dedicated session screen (`src/app/(main)/session.tsx`, `src/features/session/`) with a quick-launch tab bar trigger (`start-session-trigger.tsx`), shared session context (`session-context.tsx`), and real-time `TrackerCard` UI.
- **Project Management:** Browse all tracked projects (`src/app/(main)/(tabs)/projects.tsx`) and inspect individual project views (`src/app/(main)/projects/[id].tsx`, `project-detail-screen.tsx`).
- **Activity Feed:** Chronological history of logged development work (`src/app/(main)/activities.tsx`, `src/features/activity/`).
- **Goal Tracking:** Services and hooks (`src/features/goals/`) for creating and tracking coding targets.
- **Light & Dark Theme Support:** Custom color tokens (`src/theme/`) paired with NativeWind (`global.css`, `tailwind.config.js`) and an interactive `ThemeToggle` (`src/components/ui/theme-toggle.tsx`).

---

## Directory Structure

```text
app/
├── app.json                     # Expo app manifest and platform settings
├── eas.json                     # Expo Application Services (EAS) build profiles
├── global.css                   # Global Tailwind / NativeWind stylesheet
├── metro.config.js              # Metro bundler configuration
├── package.json                 # Dependencies and npm scripts
├── tailwind.config.js           # Tailwind CSS theme and content paths
├── tsconfig.json                # TypeScript configuration
└── src/
    ├── app/                     # Expo Router file-based routes
    │   ├── _layout.tsx          # Root navigation layout
    │   ├── +not-found.tsx       # Fallback 404 screen
    │   ├── (auth)/              # Unauthenticated routes (welcome, login, signup)
    │   └── (main)/              # Authenticated stack & bottom-tab routes
    │       ├── (tabs)/          # Home, Projects, and Start Session trigger tabs
    │       ├── activities.tsx   # Activity feed screen
    │       ├── session.tsx      # Active session screen
    │       └── projects/[id].tsx# Dynamic project detail route
    ├── components/ui/           # Shared UI primitives (Button, Card, Icon, Screen, TabBar, ThemeToggle)
    ├── features/                # Domain modules (activity, auth, goals, home, projects, session, stats)
    ├── lib/
    │   ├── api/                 # Backend HTTP client and API types (api.ts, types.ts)
    │   └── storage/             # Local device persistence (app-storage.ts)
    ├── theme/                   # Color palette and theme configuration
    └── utils/                   # Shared helper utilities
```

---

## Prerequisites

- **Node.js** (LTS recommended) and **npm**
- **Running DevTrack Backend** (see the root `README.md` to start the Python API server)
- **Expo Go** on iOS or Android, or a local **Xcode iOS Simulator / Android Studio Emulator**

---

## How to Run

### 1. Install Dependencies

From the `app/` directory:

```bash
cd app
npm install
```

### 2. Configure the Backend API URL

Check `src/lib/api/api.ts` (and any local `.env` variables referenced there) to ensure the API base URL points to your running backend server:
- **iOS Simulator / Web:** `http://localhost:<PORT>`
- **Android Emulator:** `http://10.0.2.2:<PORT>`
- **Physical Device (Expo Go):** `http://<YOUR_LOCAL_LAN_IP>:<PORT>`

### 3. Start the Expo Development Server

```bash
npx expo start
```

Once the Metro bundler starts, choose your target environment:
- Press **`i`** to launch in the **iOS Simulator**
- Press **`a`** to launch in the **Android Emulator**
- Press **`w`** to open in a **web browser**
- Scan the QR code with **Expo Go** on your phone

---

## Building with EAS

Build profiles for development, preview, and production binaries are configured in `eas.json`:

```bash
npx eas build --platform all
```

Check `package.json` for any additional project-specific scripts.
