# AGENTS.md

Instructions for AI coding assistants helping a user set up and run **Nimbus Radio Widget** on Windows without building a full installer.

## Project Overview

- **Type:** Minimalist retro desktop radio widget (Electron + Web Audio API).
- **100% Offline:** All audio (Lo-Fi, Brown/White/Pink/Black noise, Rain, Beach, Fireplace) is synthesized procedurally in `audio-engine.js`. No external APIs, streams, or credentials are used.
- **Key Files:**
  - `main.js` — Electron main process (frameless `448x152` window, Always-on-Top, System Tray).
  - `preload.js` — Safe IPC bridge (`window.widgetAPI`).
  - `audio-engine.js` — Web Audio API procedural sound engine (`STATIONS`, `RadioAudioEngine`).
  - `index.html`, `styles.css`, `renderer.js` — Skeuomorphic retro radio UI and controls.
  - `start-widget.vbs` — Silent Windows launcher (no terminal window).
  - `icon.ico` / `icon.png` / `tray-icon.png` — App, shortcut, and tray icons.

## Setup Without Installer (Windows)

1. **Check Node.js:**
   - Ensure `node -v` is available (Node 18+ recommended).
   - On Windows PowerShell, if `npm` is blocked by ExecutionPolicy, use `npm.cmd` instead.
2. **Install dependencies:**
   ```powershell
   npm.cmd install --no-audit --no-fund
   ```
   - Verify `node_modules\electron\dist\electron.exe` exists.
   - If `npm` skipped `electron`'s postinstall script, run:
     ```powershell
     node node_modules/electron/install.js
     ```
3. **Create a Desktop Shortcut (optional, recommended):**
   Create `Nimbus Radio.lnk` on the user's Desktop pointing to `<repo-dir>\start-widget.vbs` with `<repo-dir>\icon.ico`:
   ```powershell
   $repo = (Get-Location).Path
   $desktop = [Environment]::GetFolderPath('Desktop')
   $wsh = New-Object -ComObject WScript.Shell
   $s = $wsh.CreateShortcut((Join-Path $desktop 'Nimbus Radio.lnk'))
   $s.TargetPath = Join-Path $repo 'start-widget.vbs'
   $s.WorkingDirectory = $repo
   $s.IconLocation = Join-Path $repo 'icon.ico'
   $s.Save()
   ```
4. **Run the widget:**
   - Double-click `start-widget.vbs` (or the Desktop shortcut), or run `.\node_modules\electron\dist\electron.exe .`.
