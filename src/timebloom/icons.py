"""Multi-resolution pixel-art potted sprout icon generator."""

import struct
from pathlib import Path

from PyQt5 import QtCore, QtGui
from PyQt5.QtCore import Qt

from .config import ICO_PATH, IS_FROZEN, LOGO_PNG_PATH

_SPROUT_ART = [
    "................",
    "....ooo..ooo....",
    "...oGGgooGGgo...",
    "..oGhGGooGGhGo..",
    "..oGGGg..gGGGo..",
    "...oggoggoggo...",
    "......oggo......",
    "......oggo......",
    "..oooooooooooo..",
    ".oRRRRRRRRRRRRo.",
    ".oRPPPPPPPPPPRo.",
    "..ooPPPPPPPPoo..",
    "...oPPddddPPo...",
    "...oPPPPPPPPo...",
    "....oooooooo....",
    "................",
]

_SPROUT_PALETTE = {
    "o": QtGui.QColor(22, 34, 24),
    "g": QtGui.QColor(46, 122, 62),
    "G": QtGui.QColor(121, 209, 107),
    "h": QtGui.QColor(196, 247, 166),
    "R": QtGui.QColor(242, 162, 128),
    "P": QtGui.QColor(217, 119, 87),
    "d": QtGui.QColor(168, 78, 52),
}


def render_sprout_qimage(size: int) -> QtGui.QImage:
    """Render a crisp nearest-neighbor pixel-art potted sprout at any multiple of 16."""
    img = QtGui.QImage(size, size, QtGui.QImage.Format_ARGB32)
    img.fill(Qt.transparent)
    scale = max(1, size // 16)
    offset = (size - scale * 16) // 2
    painter = QtGui.QPainter(img)
    for y, row in enumerate(_SPROUT_ART):
        for x, ch in enumerate(row):
            col = _SPROUT_PALETTE.get(ch)
            if col:
                painter.fillRect(offset + x * scale, offset + y * scale, scale, scale, col)
    painter.end()
    return img


def ensure_icon_assets() -> Path:
    """Write multi-resolution icon.ico and renderer/logo.png (skip overwrite in frozen bundle)."""
    if IS_FROZEN and ICO_PATH.exists() and LOGO_PNG_PATH.exists():
        return ICO_PATH
    sizes = [16, 32, 48, 64, 128, 256]
    png_blobs = []
    for sz in sizes:
        img = render_sprout_qimage(sz)
        ba = QtCore.QByteArray()
        buf = QtCore.QBuffer(ba)
        buf.open(QtCore.QIODevice.WriteOnly)
        img.save(buf, "PNG")
        buf.close()
        png_blobs.append((sz, bytes(ba)))

    header = struct.pack("<HHH", 0, 1, len(png_blobs))
    entries = bytearray()
    data_offset = 6 + 16 * len(png_blobs)
    body = bytearray()
    for sz, blob in png_blobs:
        w = 0 if sz >= 256 else sz
        h = 0 if sz >= 256 else sz
        entries += struct.pack("<BBBBHHII", w, h, 0, 0, 1, 32, len(blob), data_offset)
        body += blob
        data_offset += len(blob)

    try:
        ICO_PATH.write_bytes(header + bytes(entries) + bytes(body))
        render_sprout_qimage(32).save(str(LOGO_PNG_PATH), "PNG")
    except Exception:
        pass
    return ICO_PATH


def create_pixel_sprout_icon() -> QtGui.QIcon:
    """Build a multi-resolution QIcon for taskbar, Alt+Tab, and system tray."""
    icon = QtGui.QIcon()
    for sz in (16, 24, 32, 48, 64, 128, 256):
        icon.addPixmap(QtGui.QPixmap.fromImage(render_sprout_qimage(sz)))
    return icon
