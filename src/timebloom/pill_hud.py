"""True per-pixel translucent floating Pill HUD for Timebloom.

Idle state (mouse away):
  - Completely frameless & background-free; only crisp outlined countdown digits
    and an ultra-thin 3px progress line float on screen.
  - All empty pixels around the timer are alpha=0 (100% click-through on Windows).

Hover state (mouse over timer):
  - Smoothly fades in the full themed pixel card with companion avatar,
    mode tag, progress bar, and 4 quick-action buttons (Play/Pause, Pin, Mini, Expand).
  - Supports smooth drag repositioning and double-click to restore Full View.
"""

from __future__ import annotations

import base64
import ctypes
import math
import random
import sys
import time
from typing import Callable, Optional

from PyQt5 import QtCore, QtGui, QtWidgets
from PyQt5.QtCore import QPoint, QRect, QRectF, Qt, pyqtProperty

from .win32_utils import bring_win32_window_to_front, set_win32_topmost


class PillHUDWindow(QtWidgets.QWidget):
    """Per-pixel alpha floating timer HUD with smooth hover-to-reveal."""

    HUD_W = 276
    HUD_H = 72

    def __init__(
        self,
        app_icon: QtGui.QIcon,
        on_toggle_timer: Callable[[], None],
        on_toggle_pin: Callable[[], None],
        on_switch_mode: Callable[[str], None],
        on_pet_avatar: Callable[[], None],
        on_scale_changed: Optional[Callable[[float], None]] = None,
    ):
        super().__init__(None)
        self._on_toggle_timer = on_toggle_timer
        self._on_toggle_pin = on_toggle_pin
        self._on_switch_mode = on_switch_mode
        self._on_pet_avatar = on_pet_avatar
        self._on_scale_changed = on_scale_changed

        self.setWindowTitle("Timebloom")
        self.setWindowIcon(app_icon)
        self.setWindowFlags(Qt.FramelessWindowHint | Qt.Window | Qt.WindowMinimizeButtonHint)
        self.setAttribute(Qt.WA_TranslucentBackground, True)
        self.setAttribute(Qt.WA_DeleteOnClose, False)
        self.setMouseTracking(True)
        self.setFixedSize(self.HUD_W, self.HUD_H)

        # Dynamic state synced from JS renderer
        self._state = {
            "time": "25:00",
            "progress": 0.0,
            "mode": "focus",
            "tag": "专注",
            "running": False,
            "pinned": False,
            "isLight": False,
            "bgPanel": "#202924",
            "bgCard": "#28332d",
            "bgDeep": "#171d1a",
            "border": "#3b4c42",
            "accent": "#79cf6b",
            "accentBreak": "#6ec4e8",
            "textMain": "#f4efe2",
            "textSub": "#a9baa9",
            "btnText": "#132114",
        }
        self._avatar_pm: Optional[QtGui.QPixmap] = None
        self._avatar_frames: dict[str, QtGui.QPixmap] = {}
        self._avatar_pose: str = "idle"
        self._avatar_step: int = 0
        self._last_avatar_url: str = ""

        # Smooth hover reveal animation (0.0 = digits + thin bar only, 1.0 = full pill card)
        self._reveal = 0.0
        self._hovered = False
        self._hover_btn: Optional[str] = None
        self._dragging = False
        self._drag_offset = QPoint()
        self._moved_during_press = False
        self._has_positioned = False
        self._scale = 1.0
        self._scale_badge_until = 0.0

        self._anim = QtCore.QPropertyAnimation(self, b"reveal", self)
        self._anim.setDuration(160)
        self._anim.setEasingCurve(QtCore.QEasingCurve.OutCubic)

        self._leave_timer = QtCore.QTimer(self)
        self._leave_timer.setSingleShot(True)
        self._leave_timer.setInterval(150)
        self._leave_timer.timeout.connect(self._collapse_to_idle)

        # Brief arrival spotlight timer so user immediately spots Pill HUD before it fades to digits-only
        self._intro_timer = QtCore.QTimer(self)
        self._intro_timer.setSingleShot(True)
        self._intro_timer.setInterval(1600)
        self._intro_timer.timeout.connect(self._collapse_to_idle)

        # Lightweight on-demand pet bounce + pixel heart/sparkle animation (0% CPU when idle)
        self._pet_start_ts = 0.0
        self._pet_particles = []
        self._pet_timer = QtCore.QTimer(self)
        self._pet_timer.setInterval(30)
        self._pet_timer.timeout.connect(self._step_pet_anim)

        # Gentle living companion animation (tail sway / hover / natural blink) ONLY while card is revealed!
        # Automatically stops whenever mouse moves away -> 0% background CPU.
        self._avatar_timer = QtCore.QTimer(self)
        self._avatar_timer.setSingleShot(True)
        self._avatar_timer.timeout.connect(self._step_avatar_idle)

        self._scale_badge_timer = QtCore.QTimer(self)
        self._scale_badge_timer.setSingleShot(True)
        self._scale_badge_timer.setInterval(950)
        self._scale_badge_timer.timeout.connect(self.update)

        # Layout rects (matching 276x72 footprint)
        self._avatar_rect = QRect(10, 12, 48, 48)
        self._timer_zone_rect = QRect(62, 13, 112, 42)
        self._btn_rects = {
            "play": QRect(216, 12, 24, 22),
            "pin": QRect(243, 12, 24, 22),
            "mini": QRect(216, 38, 24, 22),
            "expand": QRect(243, 38, 24, 22),
        }

    # --- Animated property ---
    def _get_reveal(self) -> float:
        return self._reveal

    def _set_reveal(self, val: float) -> None:
        self._reveal = max(0.0, min(1.0, float(val)))
        if self._reveal <= 0.01:
            self._stop_avatar_idle()
        elif self.isVisible() and not self._avatar_timer.isActive() and len(self._avatar_frames) > 1:
            self._start_avatar_idle()
        self.update()

    reveal = pyqtProperty(float, fget=_get_reveal, fset=_set_reveal)

    def _start_avatar_idle(self) -> None:
        if len(self._avatar_frames) <= 1 or self._reveal <= 0.01 or not self.isVisible():
            return
        self._avatar_pose = "idle"
        self._avatar_step = 0
        self._avatar_timer.start(520)

    def _stop_avatar_idle(self) -> None:
        self._avatar_timer.stop()
        self._avatar_pose = "idle"

    def _step_avatar_idle(self) -> None:
        if not self.isVisible() or self._reveal <= 0.01 or len(self._avatar_frames) <= 1:
            self._avatar_pose = "idle"
            return
        if self._avatar_pose == "blink":
            self._avatar_pose = "idle"
            self._avatar_timer.start(520)
        else:
            self._avatar_step += 1
            # Occasional crisp 160ms natural blink every ~3.8s, otherwise gentle 540ms sway/float
            if self._avatar_step >= 7 and "blink" in self._avatar_frames:
                self._avatar_step = 0
                self._avatar_pose = "blink"
                self._avatar_timer.start(160)
            else:
                self._avatar_pose = "alt" if self._avatar_pose == "idle" and "alt" in self._avatar_frames else "idle"
                self._avatar_timer.start(540)
        self.update()

    def _animate_reveal(self, target: float) -> None:
        self._anim.stop()
        self._anim.setStartValue(self._reveal)
        self._anim.setEndValue(float(target))
        self._anim.start()

    def _collapse_to_idle(self) -> None:
        if not self._dragging and not self.rect().contains(self.mapFromGlobal(QtGui.QCursor.pos())):
            self._hovered = False
            self._hover_btn = None
            self._animate_reveal(0.0)

    # --- Public API ---
    def apply_scale(self, new_scale: float, notify: bool = False, show_badge: bool = False) -> None:
        clamped = round(max(0.75, min(1.50, float(new_scale))), 2)
        if abs(clamped - self._scale) < 0.005 and not show_badge:
            return
        old_w, old_h = self.width(), self.height()
        old_cx = self.x() + old_w / 2.0
        old_cy = self.y() + old_h / 2.0

        self._scale = clamped
        new_w = int(round(self.HUD_W * clamped))
        new_h = int(round(self.HUD_H * clamped))
        self.setFixedSize(new_w, new_h)

        if self._has_positioned:
            nx = int(round(old_cx - new_w / 2.0))
            ny = int(round(old_cy - new_h / 2.0))
            screen = QtWidgets.QApplication.primaryScreen()
            if screen:
                geo = screen.availableGeometry()
                nx = max(geo.x() + 6, min(nx, geo.x() + geo.width() - new_w - 6))
                ny = max(geo.y() + 6, min(ny, geo.y() + geo.height() - new_h - 6))
            self.move(nx, ny)

        if show_badge:
            self._scale_badge_until = time.monotonic() + 0.9
            self._scale_badge_timer.start()
        if notify and self._on_scale_changed:
            self._on_scale_changed(self._scale)
        self.update()

    @staticmethod
    def _decode_data_url_pixmap(url: str) -> Optional[QtGui.QPixmap]:
        try:
            if isinstance(url, str) and "," in url:
                raw = base64.b64decode(url.split(",", 1)[1])
                pm = QtGui.QPixmap()
                if pm.loadFromData(raw, "PNG"):
                    return pm
        except Exception:
            pass
        return None

    def update_state(self, data: dict) -> None:
        if not isinstance(data, dict):
            return
        avatar_frames = data.pop("avatarFrames", None)
        avatar_url = data.pop("avatarDataUrl", None)
        saved_scale = data.pop("pillScale", None)
        self._state.update(data)

        if isinstance(saved_scale, (int, float)) and abs(float(saved_scale) - self._scale) > 0.01:
            self.apply_scale(float(saved_scale), notify=False, show_badge=False)

        if isinstance(avatar_frames, dict) and avatar_frames:
            idle_sig = str(avatar_frames.get("idle") or "")
            if idle_sig and idle_sig != self._last_avatar_url:
                decoded: dict[str, QtGui.QPixmap] = {}
                for pose, url in avatar_frames.items():
                    pm = self._decode_data_url_pixmap(url)
                    if pm is not None:
                        decoded[str(pose)] = pm
                if decoded:
                    self._avatar_frames = decoded
                    self._avatar_pm = decoded.get("idle") or next(iter(decoded.values()))
                    self._last_avatar_url = idle_sig
                    self._avatar_pose = "idle"
                    if self.isVisible() and self._reveal > 0.01:
                        if len(self._avatar_frames) > 1:
                            self._start_avatar_idle()
                        else:
                            self._stop_avatar_idle()
        elif avatar_url and avatar_url != self._last_avatar_url:
            pm = self._decode_data_url_pixmap(avatar_url)
            if pm is not None:
                self._last_avatar_url = avatar_url
                self._avatar_pm = pm
                self._avatar_frames = {"idle": pm}
                self._stop_avatar_idle()
        self.update()

    def apply_pin(self, pinned: bool) -> None:
        self._state["pinned"] = bool(pinned)
        handle = self.windowHandle()
        if handle is not None:
            handle.setFlag(Qt.WindowStaysOnTopHint, bool(pinned))
        if self.isVisible():
            self._ensure_taskbar_minbox()
            set_win32_topmost(int(self.winId()), bool(pinned))
        self.update()

    def _ensure_taskbar_minbox(self) -> None:
        """Ensure WS_MINIMIZEBOX is present so clicking taskbar icon minimizes/restores the Pill HUD."""
        if sys.platform != "win32":
            return
        try:
            u32 = ctypes.windll.user32
            hwnd = int(self.winId())
            GWL_STYLE = -16
            WS_MINIMIZEBOX = 0x00020000
            st = u32.GetWindowLongW(hwnd, GWL_STYLE)
            if not (st & WS_MINIMIZEBOX):
                u32.SetWindowLongW(hwnd, GWL_STYLE, st | WS_MINIMIZEBOX)
        except Exception:
            pass

    def showEvent(self, event: QtGui.QShowEvent) -> None:
        super().showEvent(event)
        self._ensure_taskbar_minbox()

    def hideEvent(self, event: QtGui.QHideEvent) -> None:
        super().hideEvent(event)
        self._stop_avatar_idle()

    def show_hud(self, pinned: bool = False) -> None:
        self._state["pinned"] = bool(pinned)
        if not self._has_positioned:
            screen = QtWidgets.QApplication.primaryScreen()
            if screen:
                geo = screen.availableGeometry()
                nx = geo.x() + geo.width() - self.width() - 24
                ny = geo.y() + 24
                self.move(nx, ny)
            self._has_positioned = True

        # Start briefly revealed at top-right corner so user immediately sees it, then fade to digits-only
        self._leave_timer.stop()
        self._intro_timer.stop()
        self._reveal = 1.0
        self._hovered = False
        self._hover_btn = None
        self.show()
        self._ensure_taskbar_minbox()
        self.apply_pin(pinned)
        self.raise_()
        self._start_avatar_idle()
        self.update()
        self._intro_timer.start()

    def bring_to_front(self) -> None:
        if self.isMinimized():
            self.showNormal()
        self.show()
        self.raise_()
        self.activateWindow()
        bring_win32_window_to_front(int(self.winId()))

    # --- Mouse & Hover Events ---
    def enterEvent(self, event: QtCore.QEvent) -> None:
        super().enterEvent(event)
        self._leave_timer.stop()
        self._intro_timer.stop()
        self._hovered = True
        self._animate_reveal(1.0)

    def leaveEvent(self, event: QtCore.QEvent) -> None:
        super().leaveEvent(event)
        if not self._dragging:
            self._leave_timer.start()

    def _to_logical(self, pos: QPoint) -> QPoint:
        s = self._scale if self._scale > 0 else 1.0
        return QPoint(int(round(pos.x() / s)), int(round(pos.y() / s)))

    def _hit_control(self, pos: QPoint) -> Optional[str]:
        if self._reveal < 0.35:
            return None
        lpos = self._to_logical(pos)
        for key, rect in self._btn_rects.items():
            if rect.contains(lpos):
                return key
        if self._avatar_rect.contains(lpos):
            return "avatar"
        return None

    def wheelEvent(self, event: QtGui.QWheelEvent) -> None:
        delta = event.angleDelta().y()
        if delta == 0:
            return
        step = 0.05 if delta > 0 else -0.05
        self._leave_timer.stop()
        self._intro_timer.stop()
        self._hovered = True
        if self._reveal < 1.0:
            self._animate_reveal(1.0)
        self.apply_scale(self._scale + step, notify=True, show_badge=True)
        event.accept()

    def mousePressEvent(self, event: QtGui.QMouseEvent) -> None:
        if event.button() == Qt.MiddleButton:
            self.apply_scale(1.0, notify=True, show_badge=True)
            event.accept()
            return
        if event.button() != Qt.LeftButton:
            return
        self._moved_during_press = False
        hit = self._hit_control(event.pos())
        if hit is None:
            self._dragging = True
            self._drag_offset = event.globalPos() - self.frameGeometry().topLeft()
            event.accept()
            return
        event.accept()

    def mouseMoveEvent(self, event: QtGui.QMouseEvent) -> None:
        if self._dragging and (event.buttons() & Qt.LeftButton):
            self._moved_during_press = True
            self.move(event.globalPos() - self._drag_offset)
            event.accept()
            return
        prev = self._hover_btn
        self._hover_btn = self._hit_control(event.pos())
        self.setCursor(Qt.PointingHandCursor if self._hover_btn else Qt.SizeAllCursor)
        if prev != self._hover_btn:
            self.update()

    def mouseReleaseEvent(self, event: QtGui.QMouseEvent) -> None:
        if event.button() != Qt.LeftButton:
            return
        was_drag = self._dragging and self._moved_during_press
        self._dragging = False
        if was_drag:
            return

        hit = self._hit_control(event.pos())
        if hit == "play":
            self._on_toggle_timer()
        elif hit == "pin":
            self._on_toggle_pin()
        elif hit == "mini":
            self._on_switch_mode("mini")
        elif hit == "expand":
            self._on_switch_mode("normal")
        elif hit == "avatar":
            self._trigger_pet_anim()
            self._on_pet_avatar()

    def _trigger_pet_anim(self) -> None:
        self._pet_start_ts = time.monotonic()
        self._pet_particles = []
        colors = ["#ff7b9c", "#ff9eb8", "#ffe066", "#8be9fd"]
        for i in range(6):
            self._pet_particles.append(
                {
                    "x": self._avatar_rect.center().x() + random.uniform(-13, 13),
                    "y": self._avatar_rect.top() + random.uniform(6, 20),
                    "vx": random.uniform(-0.35, 0.35),
                    "vy": random.uniform(-1.15, -0.55),
                    "life": 1.0,
                    "color": colors[i % len(colors)],
                    "heart": i % 2 == 0,
                }
            )
        if not self._pet_timer.isActive():
            self._pet_timer.start()
        self.update()

    def _step_pet_anim(self) -> None:
        elapsed = time.monotonic() - self._pet_start_ts
        alive = []
        for pt in self._pet_particles:
            pt["x"] += pt["vx"]
            pt["y"] += pt["vy"]
            pt["life"] -= 0.045
            if pt["life"] > 0:
                alive.append(pt)
        self._pet_particles = alive
        if elapsed >= 0.82 and not self._pet_particles:
            self._pet_timer.stop()
        self.update()

    def mouseDoubleClickEvent(self, event: QtGui.QMouseEvent) -> None:
        if event.button() == Qt.LeftButton and self._hit_control(event.pos()) is None:
            self._on_switch_mode("normal")

    def closeEvent(self, event: QtGui.QCloseEvent) -> None:
        event.ignore()
        self.hide()

    # --- Custom Crisp Pixel Painting ---
    def paintEvent(self, event: QtGui.QPaintEvent) -> None:
        p = QtGui.QPainter(self)
        p.setRenderHint(QtGui.QPainter.Antialiasing, False)
        if abs(self._scale - 1.0) > 0.005:
            p.setRenderHint(QtGui.QPainter.SmoothPixmapTransform, False)
            p.scale(self._scale, self._scale)

        r = self._reveal
        st = self._state
        is_break = st.get("mode") == "break"
        accent = QtGui.QColor(st["accentBreak"] if is_break else st["accent"])
        bg_panel = QtGui.QColor(st["bgPanel"])
        bg_card = QtGui.QColor(st["bgCard"])
        bg_deep = QtGui.QColor(st["bgDeep"])
        border_col = QtGui.QColor(st["border"])
        text_main = QtGui.QColor(st["textMain"])
        text_sub = QtGui.QColor(st["textSub"])
        btn_text = QtGui.QColor(st["btnText"])

        # 1. Idle minimal hit-zone (alpha=1/255: completely invisible yet catches hover on digits)
        #    Everything outside this compact timer rect stays alpha=0 -> 100% click-through!
        if r < 0.02:
            p.fillRect(self._timer_zone_rect, QtGui.QColor(0, 0, 0, 1))

        # 2. Full themed Pill Card (fades smoothly with `r`)
        if r > 0.01:
            p.save()
            p.setOpacity(r * 0.96)
            # Outer card panel + crisp 2px pixel border
            p.fillRect(0, 0, self.HUD_W, self.HUD_H, bg_panel)
            p.setPen(QtGui.QPen(border_col, 2))
            p.drawRect(1, 1, self.HUD_W - 2, self.HUD_H - 2)
            # Top 2px theme accent bar
            p.fillRect(2, 2, self.HUD_W - 4, 2, accent)

            # Left companion avatar frame (soft tinted inset on light themes so white/gold pixels pop!)
            av = self._avatar_rect
            av_bg = bg_deep if st.get("isLight") else bg_card
            p.fillRect(av, av_bg)
            av_border = QtGui.QColor("#f4c552") if self._hover_btn == "avatar" else border_col
            p.setPen(QtGui.QPen(av_border, 2))
            p.drawRect(av.adjusted(1, 1, -1, -1))
            active_pm = self._avatar_pm
            bounce_y = 0
            is_petting = False
            if self._pet_start_ts > 0:
                el = time.monotonic() - self._pet_start_ts
                if 0.0 <= el < 0.78:
                    is_petting = True
                    bounce_y = int(round(abs(math.sin((el / 0.78) * math.pi * 3)) * -5))
            if self._avatar_frames:
                if is_petting and "happy" in self._avatar_frames:
                    active_pm = self._avatar_frames["happy"]
                elif self._avatar_pose in self._avatar_frames:
                    active_pm = self._avatar_frames[self._avatar_pose]
                elif "idle" in self._avatar_frames:
                    active_pm = self._avatar_frames["idle"]
            if active_pm is not None and not active_pm.isNull():
                scaled = active_pm.scaled(42, 42, Qt.KeepAspectRatio, Qt.FastTransformation)
                px = av.x() + (av.width() - scaled.width()) // 2
                py = av.y() + (av.height() - scaled.height()) // 2 + bounce_y
                p.save()
                p.setClipRect(av.adjusted(2, 2, -2, -2))
                p.drawPixmap(px, py, scaled)
                p.restore()

            # Floating pixel hearts / sparkles when companion avatar is petted
            for pt in self._pet_particles:
                col = QtGui.QColor(pt["color"])
                col.setAlphaF(max(0.0, min(1.0, pt["life"])))
                sx = int(round(pt["x"]))
                sy = int(round(pt["y"]))
                if pt["heart"]:
                    p.fillRect(sx - 2, sy, 2, 2, col)
                    p.fillRect(sx + 1, sy, 2, 2, col)
                    p.fillRect(sx - 1, sy + 1, 3, 2, col)
                    p.fillRect(sx, sy + 3, 1, 1, col)
                else:
                    p.fillRect(sx, sy, 2, 2, col)

            # Mode tag right beside timer
            tag_txt = str(st.get("tag") or "")
            if tag_txt:
                tag_font = QtGui.QFont("Microsoft YaHei UI", 8)
                tag_font.setBold(True)
                p.setFont(tag_font)
                p.setPen(accent)
                p.drawText(QRect(156, 17, 52, 22), Qt.AlignRight | Qt.AlignVCenter, tag_txt)

            # Right 2x2 pixel control buttons
            self._draw_controls(p, bg_card, border_col, accent, text_main, text_sub, btn_text)
            p.restore()

        # 3. Always-visible Timer Digits (smoothly shifts from outlined floating white -> theme color)
        time_str = str(st.get("time") or "25:00")
        t_font = QtGui.QFont("Cascadia Mono", 17)
        t_font.setStyleHint(QtGui.QFont.Monospace)
        t_font.setBold(True)
        p.setFont(t_font)

        # In idle mode, keep digits centered in timer zone; on hover, align neatly with card
        t_rect = QRect(66, 15, 108, 30)

        # Soft dark 1px outline when floating transparently so digits pop on BOTH white & black apps
        if r < 0.95:
            outline_alpha = int(round((1.0 - r) * 215))
            if outline_alpha > 4:
                p.setPen(QtGui.QColor(12, 16, 20, outline_alpha))
                for ox, oy in ((-1, 0), (1, 0), (0, -1), (0, 1), (0, 2)):
                    p.drawText(t_rect.translated(ox, oy), Qt.AlignLeft | Qt.AlignVCenter, time_str)

        # Blend digit fill from crisp luminous ivory (#f9f7f2) in idle -> theme textMain when card shows
        fg = self._lerp_color(QtGui.QColor("#f9f7f2"), text_main, r)
        p.setPen(fg)
        p.drawText(t_rect, Qt.AlignLeft | Qt.AlignVCenter, time_str)

        # 4. Always-visible Progress Bar (ultra-thin 3px in idle -> crisp 6px framed bar on hover)
        prog = max(0.0, min(1.0, float(st.get("progress") or 0.0)))
        bar_x = 68
        bar_w = int(round(92 + r * 48))  # compact 92px under digits -> full 140px inside card
        bar_h = int(round(3 + r * 3))    # 3px ultra-thin line -> 6px pixel bar
        bar_y = 48

        track_col = self._lerp_color(QtGui.QColor(16, 22, 26, 145), bg_deep, r)
        p.fillRect(bar_x, bar_y, bar_w, bar_h, track_col)
        if r > 0.25:
            b_col = QtGui.QColor(border_col)
            b_col.setAlpha(int(round(r * 255)))
            p.setPen(QtGui.QPen(b_col, 1))
            p.drawRect(bar_x, bar_y, bar_w - 1, bar_h - 1)

        inner_w = max(0, bar_w - (2 if r > 0.25 else 0))
        fill_w = int(round(inner_w * prog))
        if fill_w > 0:
            inset = 1 if r > 0.25 else 0
            p.fillRect(bar_x + inset, bar_y + inset, fill_w, max(1, bar_h - inset * 2), accent)

        # Transient scale badge (e.g. "115%") while user adjusts size with mouse wheel
        if time.monotonic() < self._scale_badge_until:
            pct_str = f"{int(round(self._scale * 100))}%"
            badge_rect = QRect(12, 54, 42, 13)
            p.fillRect(badge_rect, QtGui.QColor(14, 18, 24, 215))
            p.setPen(QtGui.QPen(accent, 1))
            p.drawRect(badge_rect.adjusted(0, 0, -1, -1))
            bf = QtGui.QFont("Cascadia Mono", 7)
            bf.setBold(True)
            p.setFont(bf)
            p.setPen(QtGui.QColor("#f4efe2"))
            p.drawText(badge_rect, Qt.AlignCenter, pct_str)

        p.end()

    def _draw_controls(
        self,
        p: QtGui.QPainter,
        bg_card: QtGui.QColor,
        border_col: QtGui.QColor,
        accent: QtGui.QColor,
        text_main: QtGui.QColor,
        text_sub: QtGui.QColor,
        btn_text: QtGui.QColor,
    ) -> None:
        running = bool(self._state.get("running"))
        pinned = bool(self._state.get("pinned"))

        specs = [
            ("play", "⏸" if running else "▶", True, False),
            ("pin", "📌", False, pinned),
            ("mini", "🪴", False, False),
            ("expand", "⊞", False, False),
        ]

        btn_font = QtGui.QFont("Segoe UI Emoji", 9)
        sym_font = QtGui.QFont("Segoe UI Symbol", 10)
        sym_font.setBold(True)

        for key, label, is_primary, is_active in specs:
            rect = self._btn_rects[key]
            hovered = self._hover_btn == key

            if is_primary:
                fill = accent.lighter(110) if hovered else accent
                bdr = accent.darker(135)
                fg = btn_text
            elif is_active:
                fill = QtGui.QColor(accent.red(), accent.green(), accent.blue(), 55)
                bdr = accent
                fg = accent
            else:
                fill = bg_card.lighter(115) if hovered else bg_card
                bdr = accent if hovered else border_col
                fg = text_main if hovered else text_sub

            p.fillRect(rect, fill)
            p.setPen(QtGui.QPen(bdr, 1))
            p.drawRect(rect.adjusted(0, 0, -1, -1))

            p.setFont(sym_font if key in ("play", "expand") else btn_font)
            p.setPen(fg)
            p.drawText(rect, Qt.AlignCenter, label)

    @staticmethod
    def _lerp_color(c1: QtGui.QColor, c2: QtGui.QColor, t: float) -> QtGui.QColor:
        t = max(0.0, min(1.0, t))
        return QtGui.QColor(
            int(round(c1.red() + (c2.red() - c1.red()) * t)),
            int(round(c1.green() + (c2.green() - c1.green()) * t)),
            int(round(c1.blue() + (c2.blue() - c1.blue()) * t)),
            int(round(c1.alpha() + (c2.alpha() - c1.alpha()) * t)),
        )
