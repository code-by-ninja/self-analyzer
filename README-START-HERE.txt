AETHER LIFE OS — PERSONAL WORKSPACE

WINDOWS QUICK START:
1. Install Node.js 22 LTS (22.12 or newer): https://nodejs.org/
2. Extract this ZIP into a normal folder.
3. Double-click "Start Aether Life OS.bat".
4. On the first launch, the script installs packages (internet required) and opens the app in your browser.
5. Keep the terminal window open while using the app. Press Ctrl+C to stop the local server.

MANUAL START:
Open PowerShell in the project folder and run:
  npm install
  npm run dev
Then open http://localhost:3000.

YOUR DATA:
- New workspaces start empty; no example activity is preloaded.
- Tasks, projects, goals, habits, events, notes, focus sessions, reviews, profile settings and profile photos are stored locally in this browser on this device.
- Refreshing the page or restarting the development server does not normally erase local data.
- Data does not automatically sync to another browser, device or computer.
- Export a JSON backup regularly in Settings. Keep a copy outside this project folder.
- Invalid backup files are rejected without replacing the current workspace.
- Clearing browser site data can erase the workspace.

BUILD CHECKS:
  npm run typecheck
  npm run build

For full instructions, see README.md.
