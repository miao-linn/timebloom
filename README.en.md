# Timebloom · 拾光花开

[简体中文](README.md) | [English](README.en.md)

**Timebloom** is a cozy, offline-first Windows desktop Pomodoro timer featuring a click-through floating Pill HUD, a real-time procedural ambient soundscape mixer, and lighthearted pixel-art focus rewards.

Shrink it into a transparent floating countdown while you work or study with zero-download Web Audio soundscapes — and enjoy a fresh pixel bloom as a gentle reward after every completed focus session.

---

## 🖼️ Previews

| Dark Gradient · Starry Terrace & Sound Mixer | Light Theme · Sakura Shrine & Decor Studio |
| :---: | :---: |
| ![Dark Theme Preview](docs/preview-dark.png) | ![Light Theme Preview](docs/preview-light.png) |

<p align="center">
  <img src="docs/preview-widgets.png" alt="Mini Pot Widget and Compact Pill Bar" width="640" />
</p>

---

## ✨ Features

- **⏱️ Flexible Pomodoro Timer, Auto-Break & Focus–Break Cycles**
  - Wall-clock accurate timer (zero background drift) with built-in & custom duration presets (auto-deduplicated).
  - **Auto-start Short Break**: Optionally transition automatically into a 5-minute break as soon as focus completes.
  - **🔁 Focus–Break Cycle Mode**: Configure custom `Focus X min → Break Y min × N rounds` (or infinite) loops with automatic phase transitions.
  - Supports focus activity tags (`Coding`, `Study`, `Reading`, `Writing`, `Work`) and a toggleable offline focus-quote bar.

- **💊 Click-Through Floating Pill HUD & 3 Window Modes**
  - **Translucent Floating Pill HUD (Daily Driver)**: Stays completely background-free and click-through while idle — showing only crisp outlined countdown digits and a 3px progress line; smoothly reveals the full themed card, living companion, and controls on hover, with **75%–150% scroll-wheel scaling** and middle-click reset.
  - Also includes **Full Window** (`960×656`) and **Mini Widget** (`280×372`, with quick master volume control).
  - Native Win32 DWM frameless experience: smooth Windows minimize/maximize/restore animations, 8-edge resize, Aero Snap, double-click titlebar maximize/restore, single-instance guard, Always-on-Top, automatic GPU sleep in tray/pill mode, optional **Start with Windows**, and one-click Desktop shortcut.

- **🎧 9-Channel Offline Ambient Mixer (Web Audio API)**
  - 100% procedurally synthesized in real time — **zero external audio files, zero network requests**.
  - Mix *Soft Rain, Fireplace, Forest Wind, Mech Keys, Night Cafe, Night Crickets, Ocean Waves, Wind Chimes,* and *Music Box*.
  - Includes **5 built-in presets** plus unlimited **custom mixes** (auto-deduplicated), dynamically synced with scene weather particles.

- **📊 Focus Stats, Heatmap & Collectible Pixel Rewards**
  - Track today's focus time, daily goals, streaks, a 7-day bar chart, and a **16-week GitHub-style focus heatmap**.
  - Every 10+ minute focus session rewards you with one of **20 collectible pixel plants** across 4 rarities (longer sessions boost rare odds; a quick 10s trial mode is included), plus playful interactive watering (`-3–5s` boost).

- **🎨 12 Animated Scenes, 4 Companions & 12 Bilingual Themes**
  - Switch between **12 hand-crafted pixel backdrops** (*Sunlit Greenhouse, Sakura Shrine, Sunset Classroom, Rainy City, Seaside Cottage, Snowy Cabin, Starry Terrace, Bamboo Tea Room, Night Train, Autumn Ginkgo, Deep-Sea Sub,* and *Sky Airship*) with clickable focus cameo Easter eggs (shooting star, glowing butterfly, wish lantern).
  - Pick from **4 interactive pixel companions** (*Orange Cat, Little Witch, Neko Maid,* or *Fox Spirit*, or rest) — alive in both the main stage and Pill HUD.
  - **5 Light Themes + 7 Dark/Gradient Themes** and **instant Chinese / English (`中文 / EN`) switching** inside Settings (including Windows System Tray menu).

---

## 🚀 Quick Start

### Option 1: Download Installer or Portable Build (Recommended — No Python Required)

1. Go to [**Releases**](../../releases/latest):
   - **Standard Installer (Recommended)**: Download the single-file `Timebloom-v*-Setup.exe` (~58 MB, no admin rights needed, clean uninstall via Windows Settings);
   - **Portable Archive**: Download `Timebloom-v*-win64.zip`, extract, and double-click `Timebloom.exe`.
2. Open **⚙️ Settings** inside the app to create a Desktop shortcut or enable **Launch at Startup** in one click.

### Option 2: Run from Source (Developers)

**Prerequisites**: Windows 10 / 11 · Python 3.10+ (`PyQt5` & `PyQtWebEngine`) · [`uv`](https://docs.astral.sh/uv/) recommended

```powershell
# Clone the repository
git clone https://github.com/<your-username>/timebloom.git
cd timebloom

# Create virtual environment and install dependencies
uv venv
uv pip install -e .

# Launch Timebloom (or use `uv run timebloom-gui` for window-only launch)
uv run timebloom
```

> **Tip**: On Windows, if `PyQt5` and `PyQtWebEngine` are already installed in your system Python, you can reuse them with zero extra downloads:
> ```powershell
> uv venv --system-site-packages
> uv pip install --no-deps --no-build-isolation -e .
> uv run --no-sync timebloom
> ```

### Build Standalone Windows `.exe` & Installer

```powershell
# Build trimmed portable bundle at dist\Timebloom\Timebloom.exe
powershell -ExecutionPolicy Bypass -File .\packaging\build_exe.ps1

# Compile single-file installer at dist\Timebloom-v1.4.0-Setup.exe (requires Inno Setup 6)
powershell -ExecutionPolicy Bypass -File .\packaging\build_installer.ps1
```

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
| :---: | :--- |
| `Space` | Start / Pause timer |
| `M` | Mute / Unmute ambient mixer |
| `W` | Water your sprout |
| `S` | Cycle background scene |
| `P` | Toggle Always-on-Top pin |
| `Esc` | Close open dialog |

---

## 📁 Project Structure

```text
timebloom/
├── pyproject.toml              # Package metadata, dependencies & CLI entry points
├── app.py                      # Backward-compatible root launcher
├── LICENSE                     # MIT License
├── src/
│   └── timebloom/
│       ├── __init__.py
│       ├── config.py           # Paths, window geometry & atomic JSON persistence
│       ├── icons.py            # Procedural pixel-art .ico & logo.png generator
│       ├── win32_utils.py      # Win32 resize, topmost, autostart & .lnk shortcut
│       ├── bridge.py           # QWebChannel Python ↔ JS bridge
│       ├── pill_hud.py         # Per-pixel translucent Pill HUD (hover-reveal & wheel zoom)
│       ├── window.py           # Native DWM frameless window & bilingual tray
│       └── main.py             # Application bootstrap & single-instance guard
├── packaging/
│   ├── timebloom.spec          # PyInstaller bundle & Qt5 pruning spec
│   ├── version_info.txt        # Windows PE version & process metadata
│   ├── timebloom.iss           # Inno Setup 6 bilingual single-file installer script
│   ├── ChineseSimplified.isl   # Simplified Chinese wizard translation
│   ├── build_exe.ps1           # One-click portable Timebloom.exe build script
│   └── build_installer.ps1     # One-click bilingual Setup.exe build script
├── docs/                       # High-DPI README preview screenshots
└── renderer/
    ├── index.html              # App layout, modals & i18n hooks
    ├── styles.css              # 12 original themes, 3 window modes & pixel UI
    ├── i18n.js                 # Complete ZH/EN localization dictionary
    ├── plants.js               # 20 pixel plants, pot palettes & RPG leveling
    ├── canvas.js               # 12 animated pixel scenes, companions & particles
    ├── audio.js                # 9-channel procedural Web Audio engine & 8-bit SFX
    └── app.js                  # Timer, cycle runner, garden persistence & UI controller
```

---

## 💾 Data Storage

All user data (grown garden, unlocked Almanac species, custom timer/soundscape presets, theme, language, and preferences) is stored locally as plain JSON:

```text
%APPDATA%\Timebloom\timebloom-data.json
```

No telemetry, no cloud sync, no external network calls.

---

## 📄 License

Released under the [MIT License](LICENSE).
