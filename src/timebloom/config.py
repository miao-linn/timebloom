"""Application paths, window constants, and atomic JSON persistence."""

import json
import os
import sys
from pathlib import Path

APP_NAME = "Timebloom"
LEGACY_APP_NAME = "PixelGardenPomodoro"
APP_DISPLAY_NAME = "Timebloom"
APP_WINDOW_TITLE = "拾光花开 · Timebloom"
APP_WINDOW_TITLE_EN = "Timebloom · Pixel Focus Garden"
APP_USER_MODEL_ID = "Timebloom"
SINGLE_INSTANCE_KEY = "Timebloom_SingleInstance_IPC_v1"
SINGLE_INSTANCE_MUTEX = "Local\\Timebloom_SingleInstance_Mutex_v1"

# Window geometry bounds
NORMAL_WIDTH = 960
NORMAL_HEIGHT = 656
NORMAL_MIN_W = 640
NORMAL_MIN_H = 480

MINI_WIDTH = 280
MINI_HEIGHT = 372
MINI_MIN_W = 236
MINI_MIN_H = 296
MINI_MAX_W = 460
MINI_MAX_H = 560

PILL_WIDTH = 274
PILL_HEIGHT = 70
PILL_MIN_W = 236
PILL_MIN_H = 60
PILL_MAX_W = 360
PILL_MAX_H = 96

# Project directories (works both from src/ layout and PyInstaller frozen bundle)
IS_FROZEN = bool(getattr(sys, "frozen", False))
if IS_FROZEN:
    BUNDLE_DIR = Path(getattr(sys, "_MEIPASS", Path(sys.executable).resolve().parent))
    PROJECT_ROOT = Path(sys.executable).resolve().parent
    LAUNCHER_SCRIPT = Path(sys.executable).resolve()
else:
    PACKAGE_DIR = Path(__file__).resolve().parent
    PROJECT_ROOT = PACKAGE_DIR.parent.parent
    BUNDLE_DIR = PROJECT_ROOT
    LAUNCHER_SCRIPT = PROJECT_ROOT / "app.py"

RENDERER_DIR = BUNDLE_DIR / "renderer"
ICO_PATH = BUNDLE_DIR / "icon.ico"
LOGO_PNG_PATH = RENDERER_DIR / "logo.png"


def get_data_path() -> Path:
    appdata = os.environ.get("APPDATA") or str(Path.home())
    folder = Path(appdata) / APP_NAME
    folder.mkdir(parents=True, exist_ok=True)
    return folder / "timebloom-data.json"


def _get_legacy_data_path() -> Path:
    appdata = os.environ.get("APPDATA") or str(Path.home())
    return Path(appdata) / LEGACY_APP_NAME / "pixel-garden-data.json"


def load_garden_data() -> str:
    path = get_data_path()
    if not path.exists():
        legacy = _get_legacy_data_path()
        if legacy.exists():
            try:
                raw = legacy.read_text(encoding="utf-8")
                save_garden_data(raw)
                return raw
            except Exception:
                return ""
        return ""
    try:
        return path.read_text(encoding="utf-8")
    except Exception:
        return ""


def save_garden_data(raw_json: str) -> bool:
    path = get_data_path()
    tmp = path.with_suffix(".json.tmp")
    try:
        parsed = json.loads(raw_json)
        tmp.write_text(json.dumps(parsed, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(path)
        return True
    except Exception:
        return False
