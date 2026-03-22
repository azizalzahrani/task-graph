<div align="center">
  <h1>TaskGraph</h1>
  <p><strong>Turn rough ideas into structured project plans, task boards, and next-step roadmaps.</strong></p>
  <p>Created by <strong>Aziz Alzahrani</strong> • <a href="https://azizo.dev">azizo.dev</a></p>
  <p>
    <img alt="Angular" src="https://img.shields.io/badge/Angular-21-DD0031?style=flat-square&logo=angular&logoColor=white">
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white">
    <img alt="Gemini" src="https://img.shields.io/badge/Gemini-2.5%20Flash-4285F4?style=flat-square&logo=google&logoColor=white">
    <img alt="Firebase Optional" src="https://img.shields.io/badge/Firebase-Optional-FFCA28?style=flat-square&logo=firebase&logoColor=black">
    <img alt="Bilingual" src="https://img.shields.io/badge/UI-English%20%2F%20Arabic-0F766E?style=flat-square">
  </p>
</div>

TaskGraph is a lightweight AI planning workspace for founders, product teams, agencies, and internal builders. Drop in a business idea or technical brief, generate a structured project plan, and manage the result inside a clean Kanban-style workspace.

## Screenshot

<p align="center">
  <img src="./docs/images/taskgraph-screenshot.png" alt="TaskGraph main interface showing the bilingual planning workspace" width="1200">
</p>

<p align="center">
  <em>Default Arabic-first layout with an in-app English switcher.</em>
</p>

## Why This Repo Exists

TaskGraph is built for the messy first step of execution:

- You have an idea, but not a plan.
- You want tasks, sequencing, and modules quickly.
- You need a simple UI instead of a prompt-only workflow.
- You may want cloud persistence, but local browser storage should still work out of the box.

## What It Does

- Generates a structured project plan from a free-form prompt using Gemini.
- Organizes work into modules and actionable tasks.
- Lets you edit tasks, update status, and mark work complete.
- Supports drag-and-drop task movement across Kanban columns.
- Ships with ready-made prompt templates for common project types.
- Supports both Arabic and English.
- Persists projects to Firebase when configured, with localStorage fallback when it is not.

## Quick Start

### Prerequisites

- Node.js 20+
- A Gemini API key

### Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your local config file:

   ```bash
   cp .env.example .env.local
   ```

3. Add your Gemini key to `.env.local`:

   ```bash
   API_KEY=your_gemini_api_key_here
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open:

   ```text
   http://localhost:3000
   ```

The runtime config file is generated automatically from `.env.local` before `dev`, `build`, and `preview`.

## Fastest Way To Use It

1. Open the app.
2. Choose a template or paste your own project idea.
3. Click `Generate Plan`.
4. Open the generated project from the sidebar.
5. Edit tasks, drag them between modules, and mark progress as you work.

If Firebase is not configured, the app still works and stores projects in the browser.

## Configuration

### Required

| Variable | Required | Purpose |
| --- | --- | --- |
| `API_KEY` | Yes | Gemini API key used to generate project plans |
| `GEMINI_API_KEY` | No | Alias for `API_KEY` if you prefer that name |

### Optional Firebase Persistence

| Variable | Required | Purpose |
| --- | --- | --- |
| `FIREBASE_API_KEY` | No | Firebase web app API key |
| `FIREBASE_AUTH_DOMAIN` | No | Firebase auth domain |
| `FIREBASE_PROJECT_ID` | No | Firestore project id |
| `FIREBASE_STORAGE_BUCKET` | No | Firebase storage bucket |
| `FIREBASE_MESSAGING_SENDER_ID` | No | Firebase messaging sender id |
| `FIREBASE_APP_ID` | No | Firebase app id |

When Firebase variables are missing, TaskGraph automatically falls back to localStorage.

## How It Works

```mermaid
flowchart LR
  A["User idea or template"] --> B["Gemini plan generation"]
  B --> C["Structured project plan JSON"]
  C --> D["Kanban workspace"]
  D --> E["Firebase Firestore (optional)"]
  D --> F["localStorage fallback"]
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Generates runtime config and starts the local dev server |
| `npm run build` | Generates runtime config and builds the production bundle |
| `npm run preview` | Generates runtime config and serves the production configuration locally |

## Project Structure

```text
.
├── docs/images/                 # README assets
├── scripts/                     # Local utility scripts
├── src/app/                     # App shell and routed features
├── src/config/                  # Firebase config and generated runtime config
├── src/models/                  # Shared domain types
├── src/services/                # Gemini, Firebase, language, and project logic
├── .env.example                 # Example local configuration
├── angular.json                 # Angular build config
├── index.html                   # Base HTML shell
└── index.tsx                    # App bootstrap entry
```

## Tech Stack

- Angular 21 with standalone components and signals
- TypeScript
- Gemini via `@google/genai`
- Firebase Firestore for optional persistence
- RxJS
- Tailwind CSS via CDN

## Creator

- Aziz Alzahrani
- Website: [azizo.dev](https://azizo.dev)

## Notes Before Public Deployment

- This is a client-rendered app. If you keep Gemini calls in the browser, use a restricted API key.
- For stronger key protection, move AI calls behind your own backend or edge function.
- The project is released under the MIT license.

## Contributing

- Use the GitHub issue templates for bugs and feature requests.
- Start with [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.
- Follow [SECURITY.md](./SECURITY.md) for vulnerability reports and do not file them publicly.
- Respect the project standards in [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).

## Status

The app builds successfully with:

```bash
npm run build
```
