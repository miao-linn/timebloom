"""Main frameless desktop window, WebEngine view, and system tray."""

import json
import sys

from PyQt5 import QtCore, QtGui, QtWidgets
from PyQt5.QtCore import Qt, QUrl
from PyQt5.QtWebChannel import QWebChannel
from PyQt5.QtWebEngineWidgets import (
    QWebEnginePage,
    QWebEngineProfile,
    QWebEngineSettings,
    QWebEngineView,
)

from .bridge import GardenBridge
from .config import (
    APP_WINDOW_TITLE,
    APP_WINDOW_TITLE_EN,
    MINI_HEIGHT,
    MINI_MAX_H,
    MINI_MAX_W,
    MINI_MIN_H,
    MINI_MIN_W,
    MINI_WIDTH,
    NORMAL_HEIGHT,
    NORMAL_MIN_H,
    NORMAL_MIN_W,
    NORMAL_WIDTH,
    PILL_HEIGHT,
    PILL_MAX_H,
    PILL_MAX_W,
    PILL_MIN_H,
    PILL_MIN_W,
    PILL_WIDTH,
    RENDERER_DIR,
)
from .icons import create_pixel_sprout_icon, ensure_icon_assets
from .win32_utils import (
    apply_win32_taskbar_icon,
    bring_win32_window_to_front,
    enable_native_dwm_frameless,
    inspect_win32_native_message,
    set_win32_topmost,
)


class QuietWebPage(QWebEnginePage):
    def javaScriptConsoleMessage(self, level, message, lineNumber, sourceID):
        if level == QWebEnginePage.ErrorMessageLevel:
            print(f"[JS Error] {sourceID}:{lineNumber} {message}", file=sys.stderr)


class GardenWindow(QtWidgets.QMainWindow):
    def __init__(self):
        super().__init__()
        self.always_on_top = False
        self.window_mode = "normal"  # "normal" | "mini" | "pill"
        self.mini_mode = False
        self.lang = "zh"
        self.normal_geometry = None
        self._force_quitting = False
        self._opacity_anim = QtCore.QPropertyAnimation(self, b"windowOpacity", self)
        self._opacity_anim.setDuration(140)
        self._opacity_anim.setEasingCurve(QtCore.QEasingCurve.OutCubic)

        self.ico_path = ensure_icon_assets()
        self.app_icon = create_pixel_sprout_icon()
        self.setWindowTitle(APP_WINDOW_TITLE)
        self.setWindowIcon(self.app_icon)
        self.setWindowFlags(Qt.FramelessWindowHint | Qt.Window)
        self.setAttribute(Qt.WA_DeleteOnClose, False)
        self.setMinimumSize(NORMAL_MIN_W, NORMAL_MIN_H)
        self.resize(NORMAL_WIDTH, NORMAL_HEIGHT)
        self.setStyleSheet("QMainWindow { background: #171d1a; }")
        enable_native_dwm_frameless(int(self.winId()))
        apply_win32_taskbar_icon(int(self.winId()), self.ico_path)

        # WebEngine setup (disable unused browser HTTP/cookie caches for offline app)
        profile = QWebEngineProfile.defaultProfile()
        profile.setHttpCacheType(QWebEngineProfile.NoCache)
        profile.setHttpCacheMaximumSize(0)
        profile.setPersistentCookiesPolicy(QWebEngineProfile.NoPersistentCookies)

        self.view = QWebEngineView(self)
        self.page = QuietWebPage(self.view)
        self.view.setPage(self.page)
        self.view.setContextMenuPolicy(Qt.NoContextMenu)

        settings = self.page.settings()
        settings.setAttribute(QWebEngineSettings.LocalContentCanAccessFileUrls, True)
        settings.setAttribute(QWebEngineSettings.PlaybackRequiresUserGesture, False)
        settings.setAttribute(QWebEngineSettings.ScrollAnimatorEnabled, True)
        self.page.setBackgroundColor(QtGui.QColor("#141413"))

        # JS <-> Python WebChannel bridge
        self.channel = QWebChannel(self.page)
        self.bridge = GardenBridge(self)
        self.channel.registerObject("qtBridge", self.bridge)
        self.page.setWebChannel(self.channel)

        self.setCentralWidget(self.view)

        html_path = RENDERER_DIR / "index.html"
        self.view.load(QUrl.fromLocalFile(str(html_path)))

        # Center window on primary display
        screen = QtWidgets.QApplication.primaryScreen()
        if screen:
            geo = screen.availableGeometry()
            self.move(
                geo.x() + (geo.width() - NORMAL_WIDTH) // 2,
                geo.y() + (geo.height() - NORMAL_HEIGHT) // 2,
            )

        self._setup_tray()

    def _setup_tray(self) -> None:
        self.tray = QtWidgets.QSystemTrayIcon(self.app_icon, self)
        self.tray.setToolTip(APP_WINDOW_TITLE)
        self.tray.activated.connect(self._on_tray_activated)
        self._rebuild_tray_menu()
        self.tray.show()

    def _rebuild_tray_menu(self) -> None:
        menu = QtWidgets.QMenu()
        is_en = self.lang == "en"

        open_act = menu.addAction("🌱 Full View" if is_en else "🌱 完整视图")
        open_act.triggered.connect(lambda: self._switch_mode_from_tray("normal"))

        mini_act = menu.addAction("🪴 Mini Pot Widget" if is_en else "🪴 迷你花盆挂件")
        mini_act.triggered.connect(lambda: self._switch_mode_from_tray("mini"))

        pill_act = menu.addAction("💊 Compact Pill Bar" if is_en else "💊 超迷你胶囊条")
        pill_act.triggered.connect(lambda: self._switch_mode_from_tray("pill"))

        if is_en:
            pin_label = "📌 Unpin Window" if self.always_on_top else "📌 Pin Always on Top"
        else:
            pin_label = "📌 取消窗口置顶" if self.always_on_top else "📌 窗口置顶常驻"
        pin_act = menu.addAction(pin_label)
        pin_act.triggered.connect(self._toggle_pin_from_tray)

        menu.addSeparator()

        timer_act = menu.addAction("⏯️ Start / Pause Focus" if is_en else "⏯️ 开始 / 暂停专注")
        timer_act.triggered.connect(
            lambda: self.bridge.trayAction.emit(json.dumps({"type": "toggle-timer"}))
        )

        menu.addSeparator()

        quit_act = menu.addAction("Quit Timebloom" if is_en else "退出拾光花开")
        quit_act.triggered.connect(self.force_quit)

        self.tray.setContextMenu(menu)

    def apply_language(self, lang: str) -> None:
        self.lang = "en" if lang == "en" else "zh"
        title = APP_WINDOW_TITLE_EN if self.lang == "en" else APP_WINDOW_TITLE
        self.setWindowTitle(title)
        self.tray.setToolTip(title)
        self._rebuild_tray_menu()

    def _on_tray_activated(self, reason) -> None:
        if reason == QtWidgets.QSystemTrayIcon.Trigger:
            if self.isVisible() and not self.isMinimized():
                self.hide()
            else:
                self.bring_to_front()
        elif reason == QtWidgets.QSystemTrayIcon.DoubleClick:
            self.bring_to_front()

    def _switch_mode_from_tray(self, mode: str) -> None:
        self.bring_to_front()
        self.apply_window_mode(mode)
        self.bridge.trayAction.emit(
            json.dumps({"type": "window-mode-changed", "value": self.window_mode})
        )

    def _toggle_pin_from_tray(self) -> None:
        self.apply_pin(not self.always_on_top)
        self.bridge.trayAction.emit(
            json.dumps({"type": "pin-changed", "value": self.always_on_top})
        )

    def bring_to_front(self) -> None:
        if self.isMinimized():
            self.showNormal()
        self.show()
        self.raise_()
        self.activateWindow()
        bring_win32_window_to_front(int(self.winId()))

    def apply_pin(self, flag: bool) -> None:
        self.always_on_top = bool(flag)
        handle = self.windowHandle()
        if handle is not None:
            handle.setFlag(Qt.WindowStaysOnTopHint, self.always_on_top)
        hwnd = int(self.winId())
        enable_native_dwm_frameless(hwnd)
        ok = set_win32_topmost(hwnd, self.always_on_top)
        if not ok and handle is None:
            flags = self.windowFlags()
            if self.always_on_top:
                flags |= Qt.WindowStaysOnTopHint
            else:
                flags &= ~Qt.WindowStaysOnTopHint
            self.setWindowFlags(flags)
            self.show()
            enable_native_dwm_frameless(int(self.winId()))
        if self.always_on_top:
            self.raise_()
        self._rebuild_tray_menu()

    def apply_window_mode(self, mode: str) -> None:
        target = mode if mode in ("normal", "mini", "pill") else "normal"
        if target == self.window_mode:
            return

        if self.window_mode == "normal":
            if self.isMaximized():
                self.showNormal()
            self.normal_geometry = self.geometry()

        self.window_mode = target
        self.mini_mode = target == "mini"

        if target == "pill":
            self.setMinimumSize(PILL_MIN_W, PILL_MIN_H)
            self.setMaximumSize(PILL_MAX_W, PILL_MAX_H)
            self.resize(PILL_WIDTH, PILL_HEIGHT)
            screen = QtWidgets.QApplication.primaryScreen()
            if screen:
                geo = screen.availableGeometry()
                nx = min(self.x(), geo.x() + geo.width() - PILL_WIDTH - 24)
                ny = max(self.y(), geo.y() + 24)
                self.move(nx, ny)
        elif target == "mini":
            self.setMinimumSize(MINI_MIN_W, MINI_MIN_H)
            self.setMaximumSize(MINI_MAX_W, MINI_MAX_H)
            self.resize(MINI_WIDTH, MINI_HEIGHT)
            screen = QtWidgets.QApplication.primaryScreen()
            if screen:
                geo = screen.availableGeometry()
                nx = min(self.x(), geo.x() + geo.width() - MINI_WIDTH - 24)
                ny = max(self.y(), geo.y() + 24)
                self.move(nx, ny)
        else:
            self.setMaximumSize(16777215, 16777215)
            self.setMinimumSize(NORMAL_MIN_W, NORMAL_MIN_H)
            if self.normal_geometry is not None:
                self.setGeometry(self.normal_geometry)
            else:
                self.resize(NORMAL_WIDTH, NORMAL_HEIGHT)

        if self.always_on_top:
            set_win32_topmost(int(self.winId()), True)
        self._animate_opacity(0.68 if target == "pill" else 1.0)
        self._rebuild_tray_menu()
        self._emit_maximize_state()

    def _animate_opacity(self, target_opacity: float) -> None:
        self._opacity_anim.stop()
        self._opacity_anim.setStartValue(self.windowOpacity())
        self._opacity_anim.setEndValue(float(target_opacity))
        self._opacity_anim.start()

    def set_pill_hover(self, hovered: bool) -> None:
        if self.window_mode != "pill":
            if self.windowOpacity() < 0.99:
                self._animate_opacity(1.0)
            return
        self._animate_opacity(0.96 if hovered else 0.68)

    def leaveEvent(self, event: QtCore.QEvent) -> None:
        super().leaveEvent(event)
        if self.window_mode == "pill":
            self._animate_opacity(0.68)

    def apply_mini_mode(self, flag: bool) -> None:
        self.apply_window_mode("mini" if flag else "normal")

    def toggle_maximize(self) -> None:
        if self.window_mode != "normal":
            self.apply_window_mode("normal")
            self.bridge.trayAction.emit(
                json.dumps({"type": "window-mode-changed", "value": "normal"})
            )
        if self.isMaximized():
            self.showNormal()
        else:
            self.showMaximized()
        if self.always_on_top:
            set_win32_topmost(int(self.winId()), True)
        self._emit_maximize_state()

    def _emit_maximize_state(self) -> None:
        if hasattr(self, "bridge") and self.bridge is not None:
            self.bridge.trayAction.emit(
                json.dumps({"type": "maximized-changed", "value": self.isMaximized()})
            )

    def apply_bg_color(self, hex_color: str) -> None:
        col = QtGui.QColor(hex_color or "#171d1a")
        if col.isValid():
            self.setStyleSheet(f"QMainWindow {{ background: {col.name()}; }}")
            self.page.setBackgroundColor(col)

    def _emit_visibility(self, visible: bool) -> None:
        if hasattr(self, "bridge") and self.bridge is not None:
            self.bridge.trayAction.emit(
                json.dumps({"type": "visibility-changed", "value": bool(visible)})
            )

    def showEvent(self, event: QtGui.QShowEvent) -> None:
        super().showEvent(event)
        hwnd = int(self.winId())
        enable_native_dwm_frameless(hwnd)
        if self.always_on_top:
            set_win32_topmost(hwnd, True)
        self._emit_visibility(not self.isMinimized())

    def hideEvent(self, event: QtGui.QHideEvent) -> None:
        super().hideEvent(event)
        self._emit_visibility(False)

    def nativeEvent(self, eventType, message):
        if eventType in (b"windows_generic_MSG", "windows_generic_MSG"):
            kind, res = inspect_win32_native_message(message)
            if kind == "nccalcsize":
                return True, res
            if kind == "enter_sizemove":
                if hasattr(self, "bridge") and self.bridge is not None:
                    self.bridge.trayAction.emit(json.dumps({"type": "resizing", "value": True}))
            elif kind == "exit_sizemove":
                if hasattr(self, "bridge") and self.bridge is not None:
                    self.bridge.trayAction.emit(json.dumps({"type": "resizing", "value": False}))
        return super().nativeEvent(eventType, message)

    def changeEvent(self, event: QtCore.QEvent) -> None:
        super().changeEvent(event)
        if event.type() == QtCore.QEvent.WindowStateChange:
            self._emit_maximize_state()
            self._emit_visibility(self.isVisible() and not self.isMinimized())

    def update_tray_tooltip(self, tooltip: str) -> None:
        self.tray.setToolTip(tooltip or APP_WINDOW_TITLE)

    def show_notification(self, title: str, body: str) -> None:
        if self.tray.supportsMessages():
            fallback_title = "Timebloom" if self.lang == "en" else "拾光花开"
            self.tray.showMessage(
                title or fallback_title,
                body or "",
                self.app_icon,
                4000,
            )

    def closeEvent(self, event: QtGui.QCloseEvent) -> None:
        if self._force_quitting:
            self.tray.hide()
            event.accept()
        else:
            event.ignore()
            self.hide()

    def force_quit(self) -> None:
        self._force_quitting = True
        server = getattr(self, "_instance_server", None)
        if server is not None:
            try:
                server.close()
            except Exception:
                pass
        self.tray.hide()
        QtWidgets.QApplication.quit()
