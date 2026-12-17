# 拾光花开 · Timebloom

[简体中文](README.md) | [English](README.en.md)

**拾光花开（Timebloom）** 是一款完全离线运行的 Windows 桌面番茄钟，主打无打扰悬浮胶囊条、实时合成白噪音混音台与轻量像素风专注陪伴。

日常可缩成透明倒计时静静悬浮在屏幕一角，专注工作学习的同时伴随零下载的 Web Audio 环境音；每完成一轮番茄计时，还会悄悄绽放一株像素植物作为专注记录与小小犒劳。

---

## 🖼️ 界面预览

| 暗色渐变 · 星空露台 & 白噪音混音台 | 亮色主题 · 樱吹雪神社 & 装扮工坊 |
| :---: | :---: |
| ![暗色主题预览](docs/preview-dark.png) | ![亮色主题预览](docs/preview-light.png) |

<p align="center">
  <img src="docs/preview-widgets.png" alt="迷你花盆挂件与超迷你胶囊条" width="640" />
</p>

---

## ✨ 核心特性

- **⏱️ 精准番茄钟、自动短休与专注循环**
  - 基于真实系统时钟（Wall-clock）计时，后台挂机零漂移；内置常用时长并支持保存自定义时长预设（自动去重）。
  - **自动进入短休**：可在设置中开启「专注完成后自动进入 5 分钟短休」，无缝衔接休息节奏。
  - **🔁 专注–休息循环模式**：自定义「专注 X 分钟 → 休息 Y 分钟 × N 轮（或无限循环）」，自动连播每轮专注与休息。
  - 支持专注标签分类（编程 / 学习 / 阅读 / 写作 / 工作）与计时卡片下方可开关的离线激励名言。

- **💊 无打扰悬浮胶囊条 & 3 种桌面形态**
  - **全透明悬浮胶囊条（日常主力形态）**：鼠标移开时只浮现带清晰描边的倒计时数字与 3px 极细进度线，空白区域 100% 鼠标穿透不挡视线；鼠标移上丝滑展开完整主题卡片、灵动陪伴角色与快捷按钮，支持 **滚轮 75%–150% 自由缩放** 与中键还原。
  - 同时支持 **标准完整窗口**（`960×656`）与 **迷你挂件**（`280×372`，带主音量快捷调节）。
  - 原生 Win32 DWM 无边框体验：8 方向边缘拖拽缩放、Windows 原生最大化/最小化渐变动画、双击标题栏最大化/还原、贴边分屏、单实例防多开、置顶常驻、托盘/胶囊条自动 GPU 休眠省电、可选 **开机自启** 与一键创建桌面快捷方式。

- **🎧 9 通道离线白噪音混音台（Web Audio API）**
  - 纯代码实时合成声波——**无需下载任何音频素材、完全离线零网络请求**。
  - 自由混音 *细雨滴答、温暖壁炉、林间微风、机械键盘、深夜咖啡馆、夏夜虫鸣、海浪轻拍、清脆风铃、八音盒*。
  - 内置 **5 套氛围预设**，并支持无限保存 **自定义混音预设**（自动去重）；音频通道可与画面天气粒子实时联动。

- **📊 专注统计、热力图与轻量植物收藏反馈**
  - 记录今日专注时长、每日目标进度、连续打卡天数、近 7 天柱状图与 **近 16 周 GitHub 风格专注热力图**。
  - 每次专注满 10 分钟会随机收获并点亮 **20 种像素植物图鉴**（普通 / 稀有 / 史诗 / 传说 4 档，专注越久稀有概率越高；另内置 10 秒快速体验模式），为专注增添轻松的正向反馈；专注中点击浇水还可小幅加速（随机 `-3~5s`）。

- **🎨 12 套动态场景、4 位陪伴角色与双语原创主题**
  - 内置 **12 套像素背景场景**（阳光温室、樱吹雪神社、放学后教室、城市雨夜、海边木屋、雪夜木屋、星空露台、竹林茶室、夜行电车、秋日银杏、深海潜艇、云端飞艇）与专注偶遇微彩蛋（像素流星 / 荧光小蝶 / 祈愿孔明灯）。
  - 可选 **4 位互动陪伴角色**（小橘猫、小魔女、猫耳女仆、狐灵，亦可暂休），主界面与胶囊条均可点击互动。
  - 提供 **5 套清新亮色主题 + 7 套暗色/渐变主题**，设置面板支持 **中文 / EN 即时切换**（同步刷新全界面与系统托盘菜单）。

---

## 🚀 快速开始

### 方式一：直接下载即用（推荐，无需 Python）

1. 前往本仓库右侧的 [**Releases**](../../releases/latest) 页面：
   - **安装版（推荐）**：下载单个安装包 `Timebloom-v*-Setup.exe`（约 58 MB，免管理员权限一键安装，系统设置中可随时干净卸载）；
   - **绿色便携版**：下载 `Timebloom-v*-win64.zip`，解压后双击 `Timebloom.exe` 直接运行。
2. 安装/启动后，可在应用右上角 **⚙️ 设置** 中一键创建桌面快捷方式或开启开机自启动。

### 方式二：从源码运行（开发者）

**环境要求**：Windows 10 / 11 · Python 3.10+（含 `PyQt5` 与 `PyQtWebEngine`）· 推荐使用 [`uv`](https://docs.astral.sh/uv/)

```powershell
# 克隆仓库
git clone https://github.com/<your-username>/timebloom.git
cd timebloom

# 创建虚拟环境并安装
uv venv
uv pip install -e .

# 启动拾光花开（无黑框静默启动可用 uv run timebloom-gui）
uv run timebloom
```

> **提示**：如果你的系统 Python 已经安装了 `PyQt5` 和 `PyQtWebEngine`，可直接复用系统包实现零下载启动：
> ```powershell
> uv venv --system-site-packages
> uv pip install --no-deps --no-build-isolation -e .
> uv run --no-sync timebloom
> ```

### 自行打包 Windows `.exe` 与安装包

```powershell
# 构建精简便携版 dist\Timebloom\Timebloom.exe
powershell -ExecutionPolicy Bypass -File .\packaging\build_exe.ps1

# 进一步编译为单文件安装包 dist\Timebloom-v1.4.0-Setup.exe（需 Inno Setup 6）
powershell -ExecutionPolicy Bypass -File .\packaging\build_installer.ps1
```

---

## ⌨️ 快捷键

| 快捷键 | 功能 |
| :---: | :--- |
| `Space` | 开始 / 暂停当前计时 |
| `M` | 一键静音 / 恢复白噪音 |
| `W` | 给当前小苗浇水打气 |
| `S` | 快速轮换背景场景 |
| `P` | 切换窗口置顶常驻 |
| `Esc` | 关闭当前弹窗 |

---

## 📁 项目结构

```text
timebloom/
├── pyproject.toml              # 项目元数据、依赖与命令行入口
├── app.py                      # 兼容根目录启动入口
├── LICENSE                     # MIT 开源协议
├── src/
│   └── timebloom/
│       ├── __init__.py
│       ├── config.py           # 路径、窗口尺寸与原子 JSON 持久化
│       ├── icons.py            # 像素风 .ico 与 logo.png 生成器
│       ├── win32_utils.py      # Win32 边缘缩放、置顶、开机自启与快捷方式
│       ├── bridge.py           # QWebChannel Python ↔ JS 桥接层
│       ├── pill_hud.py         # 全透明悬浮胶囊条（悬停展开与滚轮缩放）
│       ├── window.py           # 原生 DWM 无边框窗口与双语系统托盘
│       └── main.py             # 应用入口、单实例锁与初始化流程
├── packaging/
│   ├── timebloom.spec          # PyInstaller 打包与 Qt5 瘦身裁剪配置
│   ├── version_info.txt        # Windows PE 版本与进程名元数据
│   ├── timebloom.iss           # Inno Setup 6 双语单文件安装包脚本
│   ├── ChineseSimplified.isl   # 安装向导简体中文语言包
│   ├── build_exe.ps1           # 一键构建便携版 Timebloom.exe 脚本
│   └── build_installer.ps1     # 一键编译双语 Setup.exe 安装包脚本
├── docs/                       # README 高清界面预览截图
└── renderer/
    ├── index.html              # 主界面布局、弹窗与 i18n 标记
    ├── styles.css              # 12 套原创主题、3 种窗口形态与像素风样式
    ├── i18n.js                 # 完整中英双语词典与模板插值
    ├── plants.js               # 20 种像素植物数据、花盆配色与等级系统
    ├── canvas.js               # 12 套动态场景、陪伴角色与天气粒子引擎
    ├── audio.js                # 9 通道 Web Audio 离线合成器与 8-bit 音效
    └── app.js                  # 番茄钟、循环控制、本地存档与交互控制器
```

---

## 💾 本地存档位置

所有个人数据（已种植花圃、已解锁图鉴、自定义时长/白噪音预设、主题与语言设置）均以明文 JSON 保存在本地：

```text
%APPDATA%\Timebloom\timebloom-data.json
```

无任何遥测、无云端上传、零外部网络请求。

---

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源。
