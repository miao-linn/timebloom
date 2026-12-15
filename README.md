# 拾光花开 · Timebloom

[简体中文](README.md) | [English](README.en.md)

**拾光花开（Timebloom）** 是一款完全离线运行的 Windows 桌面像素风番茄钟、实时合成白噪音混音台与电子专注小花园。

拾起每一段专注时光，静待一株独一无二的像素植物绽放——伴随着 12 套实时动态场景、可互动的像素陪伴角色、自定义专注–休息循环，以及零下载的 Web Audio 环境音混音台。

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

- **🌱 专注养花与植物图鉴**
  - 内置 **20 种可收集像素植物**（普通 / 稀有 / 史诗 / 传说 4 档稀有度）、4 阶段实时生长动画与 7 款花盆样式。
  - **专注越久，越容易开出稀有/传说品种**（满 10 分钟正式计入图鉴与成长统计；内置 10 秒快速试种体验）。
  - **互动浇水加速**：专注过程中点击浇水，每次可随机缩短 **3–5 秒** 剩余时长（单次专注最高加速 10%，浇太勤还会有可爱的积水冷却提示）。
  - **园丁等级、图鉴与像素花田热力图**：记录累计专注时长、每日目标、连续打卡天数、近 16 周 GitHub 风格专注热力图，并为每株植物刻上专注标签（编程 / 学习 / 阅读 / 写作 / 工作）。
  - **精选离线激励名言**：计时卡片下方自带可点击切换的中英双语励志短句（支持在设置中自由开关）。

- **🪟 12 套动态场景 & 4 位像素陪伴角色**
  - 随心切换 **12 个像素风主题场景**：*阳光温室、樱花神社、夕阳教室、夜雨都市、海边小屋、雪夜木屋、星空露台、竹林茶室、夜行列车、银杏秋庭、深海潜艇、云端飞艇*。
  - **专注偶遇微彩蛋**：专注过程中偶有像素流星、荧光小蝶或祈愿孔明灯飘过，点击即可收获 `+15 EXP` 与一句暖心小寄语。
  - 可选 **4 位精致像素陪伴角色**：*小橘猫、小魔女、猫耳女仆、狐灵*（也可暂休），点击摸头即可触发专属 8-bit 音效与元气对话。

- **🎧 9 通道离线白噪音混音台（Web Audio API）**
  - 纯代码实时合成声波——**无需下载任何音频素材、完全离线零网络请求**。
  - 自由混音 *细雨滴答、温暖壁炉、林间微风、机械键盘、深夜咖啡馆、夏夜虫鸣、海浪轻拍、清脆风铃、八音盒*。
  - 内置 **5 套氛围预设**，并支持无限保存 **自定义混音预设**（自动去重）。
  - 音频通道与画面实时联动：开雨声飘雨丝、开壁炉冒火星、开微风吹落叶、开风铃落樱与音符。

- **⏱️ 精准番茄钟与自动循环**
  - 基于真实系统时钟（Wall-clock）计时，后台挂机零漂移；支持内置与自定义时长预设。
  - **🔁 专注–休息循环模式**：自定义「专注 X 分钟 → 休息 Y 分钟 × N 轮」，自动无缝衔接每轮节奏。

- **🖥️ 原生桌面体验（3 种窗口形态）**
  - 支持 **标准窗口**（`960×656`）、**迷你花盆挂件**（`280×372`）与 **全透明悬浮胶囊条**（平时仅浮现带描边的倒计时与极细进度线、空白处鼠标穿透；鼠标移上丝滑展开完整宠物卡片与按钮，支持**滚轮 75%–150% 自由缩放**与中键还原）。
  - 原生 Win32 DWM 无边框体验：支持 8 方向边缘自由拖拽缩放、系统原生最大化/最小化渐变动画、双击标题栏最大化/还原、贴边分屏、单实例防多开、置顶常驻、系统托盘收起自动省电休眠、可选 **开机自启动** 及一键创建桌面快捷方式。

- **🎨 12 套原创主题与中英双语实时切换**
  - 内置 **5 套清新亮色主题** 与 **7 套柔和暗色/渐变主题**。
  - 设置面板内置 **中文 / EN 实时切换开关**，无需重启即可同步刷新全部界面、图鉴、角色台词与 Windows 系统托盘菜单。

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
