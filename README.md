# Aether Life OS

Aether Life OS is a local-first personal workspace for tasks, projects, goals, habits, calendar events, notes, focus sessions and weekly reviews. It starts with an empty personal workspace and does not preload demo activity.

## Requirements

- Windows 10/11, macOS or Linux
- Node.js 22.12 or newer (Node.js 22 LTS recommended)
- npm (included with Node.js)

## Windows quick start

1. Extract the project ZIP into a normal folder, for example `C:\Users\YourName\Documents\Aether-Life-OS`.
2. Install Node.js 22 LTS if it is not already installed: https://nodejs.org/
3. Double-click **Start Aether Life OS.bat**.
4. On the first launch, the script installs the dependencies. This requires an internet connection.
5. Your browser opens at `http://localhost:3000`.
6. Keep the terminal window open while using the application. Press `Ctrl+C` in that window to stop it.

## Start manually

Open PowerShell in the project folder and run:

```powershell
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Production build

```powershell
npm run typecheck
npm run build
npm run preview
```

The production files are written to `dist/`.

## Your data and privacy

- The first launch starts with an empty workspace. No fake tasks, habits, projects, events, goals or notes are inserted.
- Your workspace is stored in this browser's local storage on this device.
- Data remains available after refreshes, closing the browser and restarting the development server, as long as the browser's site data is not cleared and you continue using the same browser profile and origin.
- Data does **not** automatically sync between different browsers, devices or computers.
- Profile photos are resized before being stored locally.
- Use **Settings → Export JSON Backup** regularly. Keep backup files somewhere safe outside the project folder.
- Use **Settings → Import JSON Backup** to restore a backup. The application validates the backup before replacing the current workspace; invalid files do not replace existing data.
- Clearing browser site data can erase the local workspace. Export a backup before clearing it.

## Troubleshooting

- **`npm` is not recognised:** install Node.js 22 LTS, close and reopen PowerShell, then run `node -v` and `npm -v`.
- **Port 3000 is already in use:** stop the other development server or change the port in the `dev` script in `package.json`.
- **Dependency installation fails:** check your internet connection, then run `npm install` again. Do not mix files from different project ZIPs.
- **A stale Vite dependency error appears:** stop the server with `Ctrl+C`, run `npm run clean`, then `npm run dev`.
- **Your workspace is missing:** check that you are using the same browser profile and `http://localhost:3000` origin. Restore your latest JSON backup if needed.
- **Storage warning appears:** export a backup and check whether browser storage is full or restricted.

## Project structure

- `src/components/` — application views and reusable UI components
- `src/context/` — workspace data and appearance state
- `src/data/` — empty initial workspace defaults
- `src/types/` — shared TypeScript data types
- `src/utils/` — date, sound and backup validation utilities
