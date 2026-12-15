"""Windows-specific desktop helpers (topmost, 8-edge resize, taskbar icon, autostart, shortcut)."""

import ctypes
from ctypes import wintypes
import os
import subprocess
import sys
from pathlib import Path

from .config import APP_NAME, APP_USER_MODEL_ID, IS_FROZEN, LAUNCHER_SCRIPT, LEGACY_APP_NAME

if sys.platform == "win32":
    import winreg

RUN_REG_PATH = r"Software\Microsoft\Windows\CurrentVersion\Run"


class _POINT(ctypes.Structure):
    _fields_ = [("x", ctypes.c_long), ("y", ctypes.c_long)]


def get_pythonw_path() -> Path:
    exe = Path(sys.executable)
    pyw = exe.with_name("pythonw.exe")
    return pyw if pyw.exists() else exe


def set_app_user_model_id() -> None:
    if sys.platform != "win32":
        return
    try:
        ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID(APP_USER_MODEL_ID)
    except Exception:
        pass


def acquire_single_instance_mutex(mutex_name: str):
    """Acquire a Windows named mutex to prevent rapid double-launch races.

    Returns `(acquired: bool, handle: int)`. Keep `handle` alive for process lifetime.
    """
    if sys.platform != "win32":
        return True, 0
    try:
        kernel32 = ctypes.windll.kernel32
        ERROR_ALREADY_EXISTS = 183
        handle = kernel32.CreateMutexW(None, False, mutex_name)
        if not handle:
            return True, 0
        if kernel32.GetLastError() == ERROR_ALREADY_EXISTS:
            kernel32.CloseHandle(handle)
            return False, 0
        return True, handle
    except Exception:
        return True, 0


def bring_win32_window_to_front(hwnd: int) -> None:
    """Best-effort Win32 foreground activation when woken from another instance."""
    if sys.platform != "win32":
        return
    try:
        user32 = ctypes.windll.user32
        SW_RESTORE = 9
        if user32.IsIconic(hwnd):
            user32.ShowWindow(hwnd, SW_RESTORE)
        user32.SetForegroundWindow(hwnd)
    except Exception:
        pass


def release_mouse_capture() -> None:
    if sys.platform == "win32":
        try:
            ctypes.windll.user32.ReleaseCapture()
        except Exception:
            pass


def set_win32_topmost(hwnd: int, topmost: bool) -> bool:
    """Toggle Windows HWND_TOPMOST cleanly on 64-bit Windows without flickering."""
    if sys.platform != "win32":
        return False
    try:
        user32 = ctypes.windll.user32
        fn = user32.SetWindowPos
        fn.argtypes = [
            wintypes.HWND,
            wintypes.HWND,
            ctypes.c_int,
            ctypes.c_int,
            ctypes.c_int,
            ctypes.c_int,
            wintypes.UINT,
        ]
        fn.restype = wintypes.BOOL

        get_long = user32.GetWindowLongW
        get_long.argtypes = [wintypes.HWND, ctypes.c_int]
        get_long.restype = ctypes.c_long

        HWND_TOP = wintypes.HWND(0)
        HWND_TOPMOST = wintypes.HWND(-1)
        HWND_NOTOPMOST = wintypes.HWND(-2)
        SWP_NOMOVE = 0x0002
        SWP_NOSIZE = 0x0001
        SWP_NOACTIVATE = 0x0010

        hw = wintypes.HWND(hwnd)
        # Never pass SWP_SHOWWINDOW — modifying Z-order must not surface a hidden window
        if topmost:
            ok = bool(fn(hw, HWND_TOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE))
        else:
            ok = bool(fn(hw, HWND_NOTOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE))
            if user32.IsWindowVisible(hw):
                fn(hw, HWND_TOP, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE)

        if not ok:
            return False

        GWL_EXSTYLE = -20
        WS_EX_TOPMOST = 0x00000008
        ex_style = get_long(hw, GWL_EXSTYLE)
        return bool(ex_style & WS_EX_TOPMOST) == bool(topmost)
    except Exception:
        return False


def start_win32_edge_resize(hwnd: int, edge: str) -> bool:
    """Trigger native Windows 8-direction border resizing over QWebEngineView."""
    if sys.platform != "win32":
        return False
    ht_map = {
        "w": 10,   # HTLEFT
        "e": 11,   # HTRIGHT
        "n": 12,   # HTTOP
        "nw": 13,  # HTTOPLEFT
        "ne": 14,  # HTTOPRIGHT
        "s": 15,   # HTBOTTOM
        "sw": 16,  # HTBOTTOMLEFT
        "se": 17,  # HTBOTTOMRIGHT
    }
    ht_code = ht_map.get(edge)
    if not ht_code:
        return False
    try:
        WM_NCLBUTTONDOWN = 0x00A1
        pt = _POINT()
        ctypes.windll.user32.GetCursorPos(ctypes.byref(pt))
        lparam = ((pt.y & 0xFFFF) << 16) | (pt.x & 0xFFFF)
        ctypes.windll.user32.ReleaseCapture()
        ctypes.windll.user32.PostMessageW(hwnd, WM_NCLBUTTONDOWN, ht_code, lparam)
        return True
    except Exception:
        return False


class _MARGINS(ctypes.Structure):
    _fields_ = [
        ("cxLeftWidth", ctypes.c_int),
        ("cxRightWidth", ctypes.c_int),
        ("cyTopHeight", ctypes.c_int),
        ("cyBottomHeight", ctypes.c_int),
    ]


class _NCCALCSIZE_PARAMS(ctypes.Structure):
    _fields_ = [("rgrc", wintypes.RECT * 3), ("lppos", ctypes.c_void_p)]


class _WIN_MSG(ctypes.Structure):
    _fields_ = [
        ("hwnd", wintypes.HWND),
        ("message", wintypes.UINT),
        ("wParam", ctypes.c_size_t),
        ("lParam", ctypes.c_ssize_t),
        ("time", wintypes.DWORD),
        ("pt", wintypes.POINT),
    ]


WM_NCCALCSIZE = 0x0083
WM_ENTERSIZEMOVE = 0x0231
WM_EXITSIZEMOVE = 0x0232


def enable_native_dwm_frameless(hwnd: int) -> None:
    """Enable native Win32 frame flags + DWM shadow & smooth minimize/maximize/restore animations.

    Pairs with `handle_win32_native_event` (WM_NCCALCSIZE) to hide the native titlebar
    while retaining GPU-accelerated Windows 10/11 animations, Aero Snap, taskbar toggle,
    and smooth native 8-direction resizing.
    """
    if sys.platform != "win32":
        return
    try:
        user32 = ctypes.windll.user32
        dwmapi = ctypes.windll.dwmapi
        GWL_STYLE = -16
        WS_CAPTION = 0x00C00000
        WS_THICKFRAME = 0x00040000
        WS_MINIMIZEBOX = 0x00020000
        WS_MAXIMIZEBOX = 0x00010000
        WS_SYSMENU = 0x00080000
        SWP_NOMOVE = 0x0002
        SWP_NOSIZE = 0x0001
        SWP_NOZORDER = 0x0004
        SWP_FRAMECHANGED = 0x0020
        SWP_NOACTIVATE = 0x0010

        style = user32.GetWindowLongW(hwnd, GWL_STYLE)
        wanted = WS_CAPTION | WS_THICKFRAME | WS_MINIMIZEBOX | WS_MAXIMIZEBOX | WS_SYSMENU
        if (style & wanted) != wanted:
            user32.SetWindowLongW(hwnd, GWL_STYLE, style | wanted)
            user32.SetWindowPos(
                hwnd,
                0,
                0,
                0,
                0,
                0,
                SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER | SWP_FRAMECHANGED | SWP_NOACTIVATE,
            )

        # Bottom 1px DWM margin activates native shadow + smooth zoom/fade animations
        # without ever drawing a white line along the top edge.
        margins = _MARGINS(0, 0, 0, 1)
        dwmapi.DwmExtendFrameIntoClientArea(hwnd, ctypes.byref(margins))

        # Disable forced corner rounding so our crisp 2px pixel border stays razor-sharp
        DWMWA_WINDOW_CORNER_PREFERENCE = 33
        DWMWCP_DONOTROUND = ctypes.c_int(1)
        dwmapi.DwmSetWindowAttribute(
            hwnd,
            DWMWA_WINDOW_CORNER_PREFERENCE,
            ctypes.byref(DWMWCP_DONOTROUND),
            ctypes.sizeof(DWMWCP_DONOTROUND),
        )
    except Exception:
        pass


def _get_maximized_frame_padding(hwnd: int) -> tuple:
    """Return DPI-accurate (pad_x, pad_y) for maximized WM_NCCALCSIZE inset."""
    user32 = ctypes.windll.user32
    SM_CXSIZEFRAME = 32
    SM_CYSIZEFRAME = 33
    SM_CXPADDEDBORDER = 92
    try:
        dpi = user32.GetDpiForWindow(hwnd)
        if dpi and hasattr(user32, "GetSystemMetricsForDpi"):
            pad_b = user32.GetSystemMetricsForDpi(SM_CXPADDEDBORDER, dpi)
            px = user32.GetSystemMetricsForDpi(SM_CXSIZEFRAME, dpi) + pad_b
            py = user32.GetSystemMetricsForDpi(SM_CYSIZEFRAME, dpi) + pad_b
            return px, py
    except Exception:
        pass
    pad_b = user32.GetSystemMetrics(SM_CXPADDEDBORDER)
    return (
        user32.GetSystemMetrics(SM_CXSIZEFRAME) + pad_b,
        user32.GetSystemMetrics(SM_CYSIZEFRAME) + pad_b,
    )


def inspect_win32_native_message(message) -> tuple:
    """Inspect Win32 MSG from Qt nativeEvent.

    Returns `(kind, handled_result)` where `kind` is:
      - `'nccalcsize'` (caller should return `(True, 0)`)
      - `'enter_sizemove'`
      - `'exit_sizemove'`
      - `None`
    """
    if sys.platform != "win32":
        return None, 0
    try:
        m = _WIN_MSG.from_address(int(message))
        if m.message == WM_NCCALCSIZE and m.wParam:
            if ctypes.windll.user32.IsZoomed(m.hwnd):
                params = _NCCALCSIZE_PARAMS.from_address(m.lParam)
                px, py = _get_maximized_frame_padding(m.hwnd)
                params.rgrc[0].left += px
                params.rgrc[0].top += py
                params.rgrc[0].right -= px
                params.rgrc[0].bottom -= py
            return "nccalcsize", 0
        if m.message == WM_ENTERSIZEMOVE:
            return "enter_sizemove", 0
        if m.message == WM_EXITSIZEMOVE:
            return "exit_sizemove", 0
    except Exception:
        pass
    return None, 0


def enable_win32_taskbar_toggle(hwnd: int) -> None:
    """Backward-compatible alias delegating to native DWM frameless setup."""
    enable_native_dwm_frameless(hwnd)


def apply_win32_taskbar_icon(hwnd: int, ico_path: Path) -> None:
    """Assign small and large Win32 HICONs so Windows taskbar shows our logo."""
    if sys.platform != "win32" or not ico_path.exists():
        return
    try:
        user32 = ctypes.windll.user32
        IMAGE_ICON = 1
        LR_LOADFROMFILE = 0x00000010
        WM_SETICON = 0x0080
        ICON_SMALL = 0
        ICON_BIG = 1
        path_str = str(ico_path)

        h_small = user32.LoadImageW(0, path_str, IMAGE_ICON, 16, 16, LR_LOADFROMFILE)
        h_big = user32.LoadImageW(0, path_str, IMAGE_ICON, 48, 48, LR_LOADFROMFILE)
        if h_small:
            user32.SendMessageW(hwnd, WM_SETICON, ICON_SMALL, h_small)
        if h_big:
            user32.SendMessageW(hwnd, WM_SETICON, ICON_BIG, h_big)
    except Exception:
        pass


def get_autostart_state() -> dict:
    """Read current Windows HKCU Run registry entry for this app."""
    if sys.platform != "win32":
        return {"enabled": False, "minimized": False}
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, RUN_REG_PATH, 0, winreg.KEY_READ) as key:
            val, _ = winreg.QueryValueEx(key, APP_NAME)
            val_str = str(val or "")
            return {
                "enabled": bool(val_str.strip()),
                "minimized": "--minimized" in val_str,
            }
    except FileNotFoundError:
        return {"enabled": False, "minimized": False}
    except Exception:
        return {"enabled": False, "minimized": False}


def set_autostart_state(enabled: bool, minimized: bool = False) -> dict:
    """Write or remove Windows HKCU Run registry entry (no admin rights needed)."""
    if sys.platform != "win32":
        return {"ok": False, "enabled": False, "minimized": False, "error": "仅支持 Windows 系统"}
    try:
        with winreg.OpenKey(
            winreg.HKEY_CURRENT_USER, RUN_REG_PATH, 0, winreg.KEY_SET_VALUE
        ) as key:
            # Clean up any legacy registry entry from earlier naming
            try:
                winreg.DeleteValue(key, LEGACY_APP_NAME)
            except FileNotFoundError:
                pass
            if enabled:
                if IS_FROZEN:
                    cmd = f'"{Path(sys.executable).resolve()}"'
                else:
                    pyw = get_pythonw_path()
                    cmd = f'"{pyw}" "{LAUNCHER_SCRIPT}"'
                if minimized:
                    cmd += " --minimized"
                winreg.SetValueEx(key, APP_NAME, 0, winreg.REG_SZ, cmd)
            else:
                try:
                    winreg.DeleteValue(key, APP_NAME)
                except FileNotFoundError:
                    pass
        return {"ok": True, "enabled": bool(enabled), "minimized": bool(minimized)}
    except Exception as err:
        return {"ok": False, "enabled": False, "minimized": False, "error": str(err)}


def create_desktop_shortcut(ico_path: Path) -> dict:
    """Create a Windows Desktop shortcut (.lnk) with our pixel sprout icon."""
    if sys.platform != "win32":
        return {"ok": False, "error": "仅支持 Windows 系统"}
    try:
        if IS_FROZEN:
            exe_path = Path(sys.executable).resolve()
            target_path = str(exe_path)
            args_str = ""
            workdir = exe_path.parent
            icon_loc = f"{exe_path},0"
        else:
            target_path = str(get_pythonw_path())
            args_str = f'"{LAUNCHER_SCRIPT}"'
            workdir = LAUNCHER_SCRIPT.parent
            icon_loc = f"{ico_path},0"

        def ps_escape(s: str) -> str:
            return s.replace("'", "''")

        ps_script = (
            "[Console]::OutputEncoding = [System.Text.Encoding]::UTF8;"
            "$desktop = [Environment]::GetFolderPath('Desktop');"
            "$lnk = Join-Path $desktop 'Timebloom.lnk';"
            "$ws = New-Object -ComObject WScript.Shell;"
            "$sc = $ws.CreateShortcut($lnk);"
            f"$sc.TargetPath = '{ps_escape(target_path)}';"
            f"$sc.Arguments = '{ps_escape(args_str)}';"
            f"$sc.WorkingDirectory = '{ps_escape(str(workdir))}';"
            f"$sc.IconLocation = '{ps_escape(icon_loc)}';"
            "$sc.Description = 'Timebloom · 拾光花开';"
            "$sc.Save();"
            "Write-Output $lnk"
        )
        creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
        res = subprocess.run(
            ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", ps_script],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            creationflags=creationflags,
            timeout=10,
        )
        if res.returncode == 0:
            return {"ok": True, "path": res.stdout.strip()}
        return {"ok": False, "error": (res.stderr or "创建快捷方式失败").strip()}
    except Exception as err:
        return {"ok": False, "error": str(err)}


def open_in_explorer(target: Path, select_file: bool = False) -> dict:
    """Open a directory or highlight a file in Windows File Explorer."""
    try:
        resolved = target.resolve()
        if sys.platform == "win32":
            if select_file and resolved.is_file():
                subprocess.Popen(["explorer", f"/select,{resolved}"])
            else:
                folder = resolved if resolved.is_dir() else resolved.parent
                folder.mkdir(parents=True, exist_ok=True)
                os.startfile(str(folder))
            return {"ok": True, "path": str(resolved)}
        return {"ok": False, "error": "仅支持 Windows 系统"}
    except Exception as err:
        return {"ok": False, "error": str(err)}
