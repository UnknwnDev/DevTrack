# DevTrack

A full-stack developer productivity and work-session tracking application built with a Python backend (`src/devtracks`) and a cross-platform Expo / React Native mobile and web client (`app/`).

---

## Features

### Authentication & Session Persistence
- **Account Onboarding:** Dedicated Welcome, Sign Up, and Login flows (`app/src/app/(auth)/`, `app/src/features/auth/`).
- **Token & Session Management:** Client-side session persistence (`auth-session.tsx`, `app-storage.ts`) backed by `/api/v1` authentication endpoints (`src/devtracks/api/v1/auth.py`) and security utilities (`src/devtracks/core/security.py`).

### Live Focus & Work Session Tracking
- **Session Launcher & Timer:** Dedicated session flow (`app/src/app/(main)/session.tsx`, `start-session-screen.tsx`) with a quick-launch tab bar trigger (`start-session-trigger.tsx`).
- **Real-Time Tracker UI:** Interactive tracker cards (`tracker-card.tsx`) and shared session state (`session-context.tsx`) for monitoring active work sessions.

### Project Management
- **Project Directory & Details:** Browse all tracked projects (`projects-screen.tsx`, `project-card.tsx`) and drill into individual project views (`app/src/app/(main)/projects/[id].tsx`, `project-detail-screen.tsx`).
- **Backend Project API:** Project schemas, service layer, and `/api/v1` routes (`src/devtracks/api/v1/projects.py`, `src/devtracks/services/projects.py`).

### Activity Feed & Logging
- **Chronological Activity History:** View recent development sessions and logged events via `activities-screen.tsx`, `activity-list.tsx`, and `activity-card.tsx`.
- **Activity Service & Endpoints:** Persistent activity records managed through `src/devtracks/api/v1/activity.py` and `src/devtracks/services/activity.py`.

### Goal Tracking & Developer Stats
- **Development Goals:** Create and track progress toward coding and productivity targets (`app/src/features/goals/`, `src/devtracks/api/v1/goals.py`).
- **Home Dashboard & Metrics:** Summary overview (`home.tsx`) featuring reusable stat cards (`app/src/features/stats/components/stat-card.tsx`).

### Cross-Platform UI & Theming
- **Expo Router Navigation:** File-based routing separating unauthenticated `(auth)` and authenticated `(main)` tab and stack flows.
- **Light & Dark Mode:** Styled with NativeWind (Tailwind CSS) and custom theme tokens (`app/src/theme/`) with an interactive `theme-toggle.tsx` component.

---

## Project Structure

```text
devtrack/
├── .env.example                 # Environment variable template
├── .python-version              # Pinned Python version
├── Dockerfile                   # Backend container image definition
├── docker-compose.yml           # Multi-container orchestration
├── pyproject.toml               # Python dependencies and project metadata
├── uv.lock                      # Locked Python dependency graph (uv)
├── src/devtracks/               # Python backend
│   ├── main.py                  # Application entrypoint
│   ├── api/v1/                  # Versioned REST endpoints (auth, projects, activity, goals)
│   ├── core/                    # App config, security, and shared helpers
│   ├── db/                      # Database connection and schema definitions
│   ├── exceptions/              # Custom application exceptions
│   ├── schemas/                 # Request/response validation schemas
│   └── services/                # Business logic layer
└── app/                         # Expo / React Native frontend
    ├── app.json                 # Expo app configuration
    ├── eas.json                 # Expo Application Services (EAS) build profiles
    ├── package.json             # Frontend dependencies and scripts
    ├── tailwind.config.js       # NativeWind / Tailwind configuration
    └── src/
        ├── app/                 # Expo Router screens ((auth) and (main) routes)
        ├── components/ui/       # Shared UI primitives (button, card, icon, screen, tab-bar, theme-toggle)
        ├── features/            # Feature modules (auth, home, projects, session, activity, goals, stats)
        ├── lib/                 # API client and local storage wrappers
        ├── theme/               # Color palette and theme configuration
        └── utils/               # Frontend utility functions
```

---

## How to Run

### Prerequisites
- **Python** (version specified in `.python-version`) and **[uv](https://docs.astral.sh/uv/)**
- **Node.js & npm** (for the Expo frontend in `app/`)
- **Docker & Docker Compose** (optional, for containerized backend execution)
- **Expo Go** on a physical device, or an **iOS Simulator / Android Emulator**

---

### 1. Configure Environment Variables

Copy the example environment file at the repository root and populate the required values:

```bash
cp .env.example .env
```

*(Ensure the frontend API configuration in `app/src/lib/api/` points to your running backend host and port.)*

---

### 2. Run the Backend (`src/devtracks`)

#### Option A: Using Docker Compose
Build and start the backend services defined in `docker-compose.yml`:

```bash
docker compose up --build
```

#### Option B: Running Locally with `uv`
Install dependencies from `uv.lock` and start the application entrypoint:

```bash
uv sync
uv run python -m devtracks.main
```

*(If your `pyproject.toml` or `Dockerfile` launches `src/devtracks/main.py` via an ASGI server such as `uvicorn` or `fastapi`, use that command instead.)*

---

### 3. Run the Mobile / Web App (`app/`)

Navigate into the `app/` directory, install packages, and start the Expo development server:

```bash
cd app
npm install
npx expo start
```

From the Expo CLI prompt, launch the client on your target platform:
- Press **`i`** to open in the iOS Simulator
- Press **`a`** to open in the Android Emulator
- # DevTrack

A full-stack developer productivity and work-session tracking application built with a Python backend (`src/devtracks`) and a cross-platform Expo / React Native mobile and web client (`app/`).

---

## Features

### Authentication & Session Persistence
- **Account Onboarding:** Dedicated Welcome, Sign Up, and Login flows (`app/src/app/(auth)/`, `app/src/features/auth/`).
- **Token & Session Management:** Client-side session persistence (`auth-session.tsx`, `app-storage.ts`) backed by `/api/v1` authentication endpoints (`src/devtracks/api/v1/auth.py`) and security utilities (`src/devtracks/core/security.py`).

### Live Focus & Work Session Tracking
- **Session Launcher & Timer:** Dedicated session flow (`app/src/app/(main)/session.tsx`, `start-session-screen.tsx`) with a quick-launch tab bar trigger (`start-session-trigger.tsx`).
- **Real-Time Tracker UI:** Interactive tracker cards (`tracker-card.tsx`) and shared session state (`session-context.tsx`) for monitoring active work sessions.

### Project Management
- **Project Directory & Details:** Browse all tracked projects (`projects-screen.tsx`, `project-card.tsx`) and drill into individual project views (`app/src/app/(main)/projects/[id].tsx`, `project-detail-screen.tsx`).
- **Backend Project API:** Project schemas, service layer, and `/api/v1` routes (`src/devtracks/api/v1/projects.py`, `src/devtracks/services/projects.py`).

### Activity Feed & Logging
- **Chronological Activity History:** View recent development sessions and logged events via `activities-screen.tsx`, `activity-list.tsx`, and `activity-card.tsx`.
- **Activity Service & Endpoints:** Persistent activity records managed through `src/devtracks/api/v1/activity.py` and `src/devtracks/services/activity.py`.

### Goal Tracking & Developer Stats
- **Development Goals:** Create and track progress toward coding and productivity targets (`app/src/features/goals/`, `src/devtracks/api/v1/goals.py`).
- **Home Dashboard & Metrics:** Summary overview (`home.tsx`) featuring reusable stat cards (`app/src/features/stats/components/stat-card.tsx`).

### Cross-Platform UI & Theming
- **Expo Router Navigation:** File-based routing separating unauthenticated `(auth)` and authenticated `(main)` tab and stack flows.
- **Light & Dark Mode:** Styled with NativeWind (Tailwind CSS) and custom theme tokens (`app/src/theme/`) with an interactive `theme-toggle.tsx` component.

---

## Project Structure

```text
devtrack/
├── .env.example                 # Environment variable template
├── .python-version              # Pinned Python version
├── Dockerfile                   # Backend container image definition
├── docker-compose.yml           # Multi-container orchestration
├── pyproject.toml               # Python dependencies and project metadata
├── uv.lock                      # Locked Python dependency graph (uv)
├── src/devtracks/               # Python backend
│   ├── main.py                  # Application entrypoint
│   ├── api/v1/                  # Versioned REST endpoints (auth, projects, activity, goals)
│   ├── core/                    # App config, security, and shared helpers
│   ├── db/                      # Database connection and schema definitions
│   ├── exceptions/              # Custom application exceptions
│   ├── schemas/                 # Request/response validation schemas
│   └── services/                # Business logic layer
└── app/                         # Expo / React Native frontend
    ├── app.json                 # Expo app configuration
    ├── eas.json                 # Expo Application Services (EAS) build profiles
    ├── package.json             # Frontend dependencies and scripts
    ├── tailwind.config.js       # NativeWind / Tailwind configuration
    └── src/
        ├── app/                 # Expo Router screens ((auth) and (main) routes)
        ├── components/ui/       # Shared UI primitives (button, card, icon, screen, tab-bar, theme-toggle)
        ├── features/            # Feature modules (auth, home, projects, session, activity, goals, stats)
        ├── lib/                 # API client and local storage wrappers
        ├── theme/               # Color palette and theme configuration
        └── utils/               # Frontend utility functions
```

---

## How to Run

### Prerequisites
- **Python** (version specified in `.python-version`) and **[uv](https://docs.astral.sh/uv/)**
- **Node.js & npm** (for the Expo frontend in `app/`)
- **Docker & Docker Compose** (optional, for containerized backend execution)
- **Expo Go** on a physical device, or an **iOS Simulator / Android Emulator**

---

### 1. Configure Environment Variables

Copy the example environment file at the repository root and populate the required values:

```bash
cp .env.example .env
```

*(Ensure the frontend API configuration in `app/src/lib/api/` points to your running backend host and port.)*

---

### 2. Run the Backend (`src/devtracks`)

#### Option A: Using Docker Compose
Build and start the backend services defined in `docker-compose.yml`:

```bash
docker compose up --build
```

#### Option B: Running Locally with `uv`
Install dependencies from `uv.lock` and start the application entrypoint:

```bash
uv sync
uv run python -m devtracks.main
```

*(If your `pyproject.toml` or `Dockerfile` launches `src/devtracks/main.py` via an ASGI server such as `uvicorn` or `fastapi`, use that command instead.)*

---

### 3. Run the Mobile / Web App (`app/`)

Navigate into the `app/` directory, install packages, and start the Expo development server:

```bash
cd app
npm install
npx expo start
```

From the Expo CLI prompt, launch the client on your target platform:
- Press **`i`** to open in the iOS Simulator
- Press **`a`** to open in the Android Emulator
- Press **`w`** to open in a web browser
- Scan the QR code with **Expo Go** on iOS or Android

For additional frontend-specific scripts and build instructions, see [`app/README.md`](app/README.md) and [`app/package.json`](app/package.json).
- Scan the QR code with **Expo Go** on iOS or Android

For additional frontend-specific scripts and build instructions, see [`app/README.md`](app/README.md) and [`app/package.json`](app/package.json).
