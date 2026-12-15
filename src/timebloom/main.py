"""Application entry point for Timebloom (拾光花开)."""

import os
import sys
import time

from PyQt5 import QtCore, QtWidgets
from PyQt5.QtCore import Qt
from PyQt5.QtNetwork import QLocalServer, QLocalSocket

from .config import APP_DISPLAY_NAME, SINGLE_INSTANCE_KEY, SINGLE_INSTANCE_MUTEX
from .icons import create_pixel_sprout_icon
from .win32_utils import (
    acquire_single_instance_mutex,
    apply_win32_taskbar_icon,
    set_app_user_model_id,
)
from .window import GardenWindow


def _notify_running_instance(show_window: bool) -> bool:
    """Connect to an already-running Timebloom instance and ask it to surface."""
    sock = QLocalSocket()
    sock.connectToServer(SINGLE_INSTANCE_KEY)
    if not sock.waitForConnected(250):
        return False
    if show_window:
        sock.write(b"SHOW")
        sock.flush()
        sock.waitForBytesWritten(250)
    sock.disconnectFromServer()
    return True


def main() -> None:
    show_on_start = "--minimized" not in sys.argv
    set_app_user_model_id()

    # Fast single-instance guard (Win32 named mutex + Qt local IPC wake-up)
    acquired, _mutex_handle = acquire_single_instance_mutex(SINGLE_INSTANCE_MUTEX)
    if not acquired:
        for _ in range(5):
            if _notify_running_instance(show_on_start):
                break
            time.sleep(0.12)
        sys.exit(0)

    # Trim Chromium background disk/JS cache overhead for our 100% offline local app
    os.environ.setdefault(
        "QTWEBENGINE_CHROMIUM_FLAGS",
        "--disable-gpu-shader-disk-cache --js-flags=--max-old-space-size=96",
    )

    QtCore.QCoreApplication.setAttribute(Qt.AA_EnableHighDpiScaling, True)
    QtCore.QCoreApplication.setAttribute(Qt.AA_UseHighDpiPixmaps, True)

    app = QtWidgets.QApplication(sys.argv)
    app.setApplicationName(APP_DISPLAY_NAME)
    app.setWindowIcon(create_pixel_sprout_icon())
    app.setQuitOnLastWindowClosed(False)

    # Also check IPC server directly on non-Windows platforms
    if _notify_running_instance(show_on_start):
        sys.exit(0)

    win = GardenWindow()

    QLocalServer.removeServer(SINGLE_INSTANCE_KEY)
    server = QLocalServer(win)

    def _on_second_instance() -> None:
        while server.hasPendingConnections():
            client = server.nextPendingConnection()
            if client is None:
                continue
            client.waitForReadyRead(150)
            payload = bytes(client.readAll()).strip()
            client.disconnectFromServer()
            client.deleteLater()
            if payload in (b"", b"SHOW"):
                win.bring_to_front()

    server.newConnection.connect(_on_second_instance)
    server.listen(SINGLE_INSTANCE_KEY)
    win._instance_server = server

    if show_on_start:
        win.show()
        apply_win32_taskbar_icon(int(win.winId()), win.ico_path)

    sys.exit(app.exec_())


if __name__ == "__main__":
    main()
