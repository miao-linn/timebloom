"""Application entry point for Timebloom (拾光花开)."""

import sys

from PyQt5 import QtCore, QtWidgets
from PyQt5.QtCore import Qt

from .config import APP_DISPLAY_NAME
from .icons import create_pixel_sprout_icon
from .win32_utils import apply_win32_taskbar_icon, set_app_user_model_id
from .window import GardenWindow


def main() -> None:
    set_app_user_model_id()
    QtCore.QCoreApplication.setAttribute(Qt.AA_EnableHighDpiScaling, True)
    QtCore.QCoreApplication.setAttribute(Qt.AA_UseHighDpiPixmaps, True)

    app = QtWidgets.QApplication(sys.argv)
    app.setApplicationName(APP_DISPLAY_NAME)
    app.setWindowIcon(create_pixel_sprout_icon())
    app.setQuitOnLastWindowClosed(False)

    win = GardenWindow()
    if "--minimized" not in sys.argv:
        win.show()
        apply_win32_taskbar_icon(int(win.winId()), win.ico_path)

    sys.exit(app.exec_())


if __name__ == "__main__":
    main()
