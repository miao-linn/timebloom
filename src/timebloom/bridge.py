"""QWebChannel JavaScript <-> Python bridge."""

import json
import sys
from typing import TYPE_CHECKING

from PyQt5 import QtCore
from PyQt5.QtCore import Qt, pyqtSignal, pyqtSlot

from .config import load_garden_data, save_garden_data
from .win32_utils import (
    create_desktop_shortcut,
    get_autostart_state,
    release_mouse_capture,
    set_autostart_state,
    start_win32_edge_resize,
)

if TYPE_CHECKING:
    from .window import GardenWindow


class GardenBridge(QtCore.QObject):
    """Exposed to JavaScript via QWebChannel as `window.qtBridge`."""

    trayAction = pyqtSignal(str)

    def __init__(self, window: "GardenWindow"):
        super().__init__(window)
        self._window = window

    @pyqtSlot(result=str)
    def loadData(self) -> str:
        return load_garden_data()

    @pyqtSlot(str, result=bool)
    def saveData(self, raw_json: str) -> bool:
        return save_garden_data(raw_json)

    @pyqtSlot(result=str)
    def getWindowState(self) -> str:
        return json.dumps(
            {
                "alwaysOnTop": self._window.always_on_top,
                "miniMode": self._window.mini_mode,
                "windowMode": self._window.window_mode,
                "maximized": self._window.isMaximized(),
            }
        )

    @pyqtSlot()
    def minimize(self) -> None:
        self._window.showMinimized()

    @pyqtSlot()
    def toggleMaximize(self) -> None:
        self._window.toggle_maximize()

    @pyqtSlot()
    def hideToTray(self) -> None:
        self._window.hide()
        if not self._window.tray_hint_shown:
            self._window.tray_hint_shown = True
            if self._window.lang == "en":
                self._window.show_notification(
                    "Timebloom minimized to tray",
                    "Still growing in the background — click the sprout tray icon anytime.",
                )
            else:
                self._window.show_notification(
                    "拾光花开已最小化到托盘",
                    "仍在后台陪伴专注～点击右下角小嫩芽图标可随时唤出。",
                )

    @pyqtSlot()
    def quitApp(self) -> None:
        self._window.force_quit()

    @pyqtSlot(bool)
    def setPin(self, flag: bool) -> None:
        self._window.apply_pin(flag)

    @pyqtSlot(bool)
    def setMiniMode(self, flag: bool) -> None:
        self._window.apply_window_mode("mini" if flag else "normal")

    @pyqtSlot(str)
    def setWindowMode(self, mode: str) -> None:
        self._window.apply_window_mode(mode)

    @pyqtSlot()
    def startDrag(self) -> None:
        release_mouse_capture()
        handle = self._window.windowHandle()
        if handle is not None and hasattr(handle, "startSystemMove"):
            handle.startSystemMove()

    @pyqtSlot(str)
    def startResize(self, edge: str) -> None:
        edge = (edge or "se").lower()
        if sys.platform == "win32":
            if start_win32_edge_resize(int(self._window.winId()), edge):
                return
        edge_map = {
            "n": Qt.TopEdge,
            "s": Qt.BottomEdge,
            "w": Qt.LeftEdge,
            "e": Qt.RightEdge,
            "nw": Qt.TopEdge | Qt.LeftEdge,
            "ne": Qt.TopEdge | Qt.RightEdge,
            "sw": Qt.BottomEdge | Qt.LeftEdge,
            "se": Qt.BottomEdge | Qt.RightEdge,
        }
        qt_edges = edge_map.get(edge, Qt.BottomEdge | Qt.RightEdge)
        handle = self._window.windowHandle()
        if handle is not None and hasattr(handle, "startSystemResize"):
            handle.startSystemResize(qt_edges)

    @pyqtSlot(str)
    def updateTrayStatus(self, tooltip: str) -> None:
        self._window.update_tray_tooltip(tooltip)

    @pyqtSlot(str, str)
    def notify(self, title: str, body: str) -> None:
        self._window.show_notification(title, body)

    @pyqtSlot(result=str)
    def getAutoStart(self) -> str:
        return json.dumps(get_autostart_state())

    @pyqtSlot(bool, bool, result=str)
    def setAutoStart(self, enabled: bool, minimized: bool) -> str:
        return json.dumps(set_autostart_state(bool(enabled), bool(minimized)))

    @pyqtSlot(result=str)
    def createDesktopShortcut(self) -> str:
        return json.dumps(create_desktop_shortcut(self._window.ico_path))

    @pyqtSlot(str)
    def setLanguage(self, lang: str) -> None:
        self._window.apply_language(lang)
