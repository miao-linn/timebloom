# -*- mode: python ; coding: utf-8 -*-
"""PyInstaller spec for Timebloom (拾光花开) Windows desktop bundle (--onedir, trimmed)."""

from pathlib import Path

SPEC_DIR = Path(SPECPATH).resolve()
ROOT_DIR = SPEC_DIR.parent

a = Analysis(
    [str(ROOT_DIR / "app.py")],
    pathex=[str(ROOT_DIR / "src")],
    binaries=[],
    datas=[
        (str(ROOT_DIR / "renderer"), "renderer"),
        (str(ROOT_DIR / "icon.ico"), "."),
    ],
    hiddenimports=[
        "PyQt5.sip",
        "PyQt5.QtNetwork",
        "PyQt5.QtWebChannel",
        "PyQt5.QtWebEngineWidgets",
        "PyQt5.QtWebEngineCore",
    ],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[
        "tkinter",
        "unittest",
        "test",
        "pytest",
        "matplotlib",
        "numpy",
        "pandas",
        "scipy",
        "PyQt5.QtMultimedia",
        "PyQt5.QtMultimediaWidgets",
        "PyQt5.QtSql",
        "PyQt5.QtBluetooth",
        "PyQt5.QtNfc",
        "PyQt5.QtSensors",
        "PyQt5.QtSerialPort",
        "PyQt5.QtLocation",
        "PyQt5.QtXmlPatterns",
        "PyQt5.QtWebSockets",
        "PyQt5.QtSvg",
        "PyQt5.QtTest",
        "PyQt5.QtHelp",
        "PyQt5.QtDesigner",
    ],
    noarchive=False,
    optimize=1,
)

# --- Safe Qt5 / WebEngine Size Pruning (~75-80 MB savings, zero runtime impact) ---
_KEEP_LOCALES = {
    "zh-cn.pak",
    "zh-tw.pak",
    "en-us.pak",
    "en-gb.pak",
    "qtbase_zh_cn.qm",
    "qtbase_en.qm",
}

_DROP_BINARIES = {
    "opengl32sw.dll",              # 20 MB software Mesa fallback (Win10/11 uses ANGLE D3D11)
    "qt5xmlpatterns.dll",
    "qt5location.dll",
    "qt5quick3d.dll",
    "qt5quick3dassetimport.dll",
    "qt5quick3drender.dll",
    "qt5quick3druntimerender.dll",
    "qt5quick3dutils.dll",
    "qt5quicktemplates2.dll",
    "qt5quickcontrols2.dll",
    "qt5quickparticles.dll",
    "qt5quickshapes.dll",
    "qt5bluetooth.dll",
    "qt5nfc.dll",
    "qt5sensors.dll",
    "qt5serialport.dll",
    "qt5sql.dll",
    "qt5multimedia.dll",
    "qt5multimediawidgets.dll",
    "qt5multimediaquick.dll",
    "qt5test.dll",
    "qt5help.dll",
    "qt5designer.dll",
    "qt5designercomponents.dll",
    "qt5remoteobjects.dll",
    "qt5texttospeech.dll",
    "qt5websockets.dll",
    "qt5dbus.dll",
    "qt5svg.dll",
    "qt5winextras.dll",
    "qminimal.dll",
    "qoffscreen.dll",
    "qwebgl.dll",
    "qtiff.dll",
    "qwebp.dll",
    "qicns.dll",
    "qtga.dll",
    "qwbmp.dll",
    "qsvg.dll",
    "qsvgicon.dll",
}

_DROP_DIR_FRAGMENTS = (
    "pyqt5/qt5/qml/",
    "pyqt5/qt5/plugins/position/",
    "pyqt5/qt5/plugins/bearer/",
    "pyqt5/qt5/plugins/printsupport/",
    "pyqt5/qt5/plugins/generic/",
    "pyqt5/qt5/plugins/sqldrivers/",
    "pyqt5/qt5/plugins/mediaservice/",
    "pyqt5/qt5/plugins/geoservices/",
    "pyqt5/qt5/plugins/sensorgestures/",
    "pyqt5/qt5/plugins/sensors/",
)


def _should_keep(entry) -> bool:
    dest = entry[0].replace("\\", "/").lower()
    name = Path(dest).name

    if name in _DROP_BINARIES:
        return False
    if name == "qtwebengine_devtools_resources.pak":
        return False
    if any(frag in dest for frag in _DROP_DIR_FRAGMENTS):
        return False
    if "pyqt5/qt5/translations/" in dest:
        return name in _KEEP_LOCALES
    return True


a.binaries = [e for e in a.binaries if _should_keep(e)]
a.datas = [e for e in a.datas if _should_keep(e)]

pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name="Timebloom",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon=str(ROOT_DIR / "icon.ico"),
    version=str(SPEC_DIR / "version_info.txt"),
)

coll = COLLECT(
    exe,
    a.binaries,
    a.datas,
    strip=False,
    upx=False,
    upx_exclude=[],
    name="Timebloom",
)
