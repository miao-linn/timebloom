// Complete Bilingual (zh / en) Localization Dictionary for Timebloom (拾光花开)

(function (global) {
  let currentLang = 'zh';

  const STRINGS = {
    zh: {
      appTitle: '拾光花开 · Timebloom',
      brandName: '拾光花开',
      hdrStreakPrefix: '🔥 连续',
      hdrStreakSuffix: '天',
      hdrTodayPrefix: '⏱️ 今日',
      hdrTodaySuffix: '分钟',
      hdrPlantsSuffix: '株',
      btnSettings: '设置',
      btnPill: '胶囊条',
      btnMini: '迷你挂件',
      btnExpand: '展开',
      btnPin: '置顶',
      tipSettings: '应用设置（语言 / 开机自启 / 桌面快捷方式）',
      tipPill: '超迷你胶囊条（仅显示时间与陪伴角色）',
      tipMini: '切换迷你挂件模式（悬浮在屏幕角落）',
      tipPin: '窗口置顶常驻',
      tipMin: '最小化',
      tipMax: '最大化',
      tipRestore: '向下还原',
      tipClose: '隐藏到系统托盘（右键托盘可退出）',
      waterBtn: '💧 浇水',
      waterCooldown: '💦 透透气 {s}s',
      waterTip: '给小苗浇水打气',
      stageReady: '🌱 准备播种',
      stageWithered: '🥀 小苗枯萎了',
      stageBloomed: '🌸 {name} 盛开！',
      stageBreakRun: '☕ 休息中 · {pct}%',
      stageBreakReady: '☕ 准备休息',
      stageGrowing: '🌿 {stage} · {pct}%',
      modeFocus: '🌱 专注种花',
      modeBreak: '☕ 轻松休息',
      cycleBadgeFocus: '🔁 {round} 专注',
      cycleBadgeBreak: '🔁 {round} 休息',
      roundNth: '第{n}轮',
      pillFocus: '专注',
      pillBreak: '休息',
      pillRoundFocus: '{r}专',
      pillRoundBreak: '{r}休',
      btnStartFocus: '🌱 开始种花',
      btnStartBreak: '☕ 开始休息',
      btnPause: '⏸️ 暂停',
      btnResume: '▶ 继续种花',
      btnReset: '重置',
      btnAbandon: '放弃',
      btnContinue: '继续',
      secDuration: '专注时长',
      tipDuration: '单次专注满 10 分钟可解锁图鉴并收入温室，时长越久越易种出稀有/传说品种',
      secTags: '专注标签',
      tipTags: '选中的标签会刻在收获植物的出生档案里',
      preset25: '专注 25m',
      preset50: '深度 50m',
      presetShortBreak: '短休 5m',
      presetLongBreak: '长休 15m',
      presetCustom: '自定义',
      presetCycle: '🔁 循环',
      presetDemo: '✨ 10s试种',
      tipDemo: '10秒快速体验发芽开花！',
      optFocus: '专注',
      optBreak: '休息',
      unitMin: '分',
      placeholderNameOpt: '名称(可选)',
      btnApply: '应用',
      btnSaveTimerPreset: '+ 存预设',
      cycleFocusLbl: '专注',
      cycleBreakLbl: '分 → 休息',
      cycleTimesLbl: '分 ×',
      cycleRoundOpt: '{n} 轮',
      cycleInfinite: '无限 ∞',
      cycleAutoNext: '自动连播下一阶段',
      btnStartCycle: '▶ 启动循环',
      btnStopCycle: '⏹ 结束循环',
      tabSound: '🎵 白噪音',
      tabGarden: '🪴 小花园',
      tabDecor: '🎨 装扮',
      tabAlmanac: '📖 图鉴',
      secSoundPresets: '默认氛围预设',
      tipSoundPresets: '开启白噪音后会实时联动改变温室天气与粒子特效',
      btnSaveMix: '+ 存当前混音为预设',
      secCustomPresets: '⭐ 我的自定义白噪音预设',
      countItems: '{n} 个',
      soundOn: '🔊 声音开',
      soundMuted: '🔇 已静音',
      masterVol: '主音量',
      gardenSummary: '温室已收集 <strong>{n}</strong> 株盛开植物 · 点击盆栽可查看出生档案或浇水互动',
      btnClearWithered: '🧹 清理枯草',
      emptySlot: '空花位',
      secScenes: '🖼️ 温室背景场景',
      tipScenes: '切换不同画风的动态像素窗景，也可以直接点画布右下角快速轮换',
      secThemes: '🎨 界面配色主题',
      secPots: '🪴 花盆款式',
      tipPots: '选「随稀有度」时不同稀有度植物会自动匹配专属花盆；也可固定成你最喜欢的款式',
      secCompanions: '✨ 窗台陪伴角色',
      tipCompanions: '切换陪你专注的窗台小家伙，直接点击画布里的角色可互动触发专属音效与台词',
      metricTodayMin: '今日专注',
      metricTodayCount: '今日收获',
      metricStreak: '连续天数',
      metricTotal: '累计专注',
      unitPlants: '{n}株',
      unitDays: '{n}天',
      secGoal: '🎯 今日专注目标',
      goalText: '{cur} / {goal} 分钟 ({pct}%)',
      secWeekChart: '近 7 天专注记录（分钟）',
      weekTotal: '近 7 天共 {n} 分钟',
      secHeatmap: '🌱 专注花田热力图（近 16 周）',
      heatmapActiveDays: '活跃 {n} 天',
      heatmapLess: '少',
      heatmapMore: '多',
      heatmapCellTip: '{date} · 专注 {m} 分钟',
      heatmapCellEmpty: '{date} · 暂未播种',
      tipQuoteClick: '点击换一句专注激励语',
      cameoMeteor: '🌠 捕捉到一颗像素流星！EXP +15 · {wish}',
      cameoButterfly: '🦋 荧光小蝶停在了花苞上！EXP +15 · {wish}',
      cameoLantern: '🏮 接住了一盏祈愿孔明灯！EXP +15 · {wish}',
      cameoWishes: [
        '「心之所向，步履不停。」',
        '「你认真度过的每一分钟，都在悄悄发光。」',
        '「慢慢来，好花总在静候中盛开。」',
        '「今天的微小积累，会成为明天的惊喜。」',
        '「保持热爱，奔赴下一场山海。」',
      ],
      toastQuotesOn: '💬 已开启专注激励名言',
      toastQuotesOff: '已隐藏专注激励名言',
      todayLabel: '今天',
      weekdays: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
      secAlmanac: '像素植物图鉴',
      tipAlmanac: '共 20 种像素植物，单次专注越久越容易遇见史诗与传说品种',
      almanacLocked: '??? 未解锁',
      almanacCount: '已收获 {n} 次',
      almanacHint: '专注有概率遇见',
      modalWater: '💧 给它浇水',
      modalRemove: '移除',
      modalClose: '关闭',
      metaTag: '🏷️ 标签：<strong>{v}</strong>',
      metaDur: '⏱️ 时长：<strong>{v}</strong>',
      metaWater: '💧 浇水：<strong>{n} 次</strong>',
      metaDate: '📅 收获：<strong>{v}</strong>',
      durTrial: '{s} 秒（试种）',
      durMin: '{m} 分钟',
      saveMixTitle: '🎵 保存自定义白噪音预设',
      saveMixPreviewHdr: '当前混音组合：',
      saveMixNameLbl: '预设名称',
      saveMixPlaceholder: '例如：深夜写代码 / 雨天午休',
      saveMixIconLbl: '选择图标',
      btnCancel: '取消',
      btnSavePreset: '保存预设',
      settingsTitle: '⚙️ 应用设置',
      setLangTitle: '🌐 界面语言 / Language',
      setLangDesc: '中英文即时切换，无需重启应用',
      setAutoStartTitle: '🚀 开机自动启动',
      setAutoStartDesc: '登录 Windows 后自动运行 Timebloom',
      setAutoMinTitle: '📥 自启时静默隐藏到托盘',
      setAutoMinDesc: '开机后不弹窗，安静待在右下角托盘',
      setGoalTitle: '🎯 每日专注目标（分钟）',
      setGoalDesc: '达成目标后会有专属鼓励提示',
      setAutoBreakTitle: '🔄 专注完成后自动切到短休',
      setAutoBreakDesc: '正式收获植物后自动切好 5 分钟休息计时',
      setQuotesTitle: '💬 显示专注激励名言',
      setQuotesDesc: '在计时卡片下方展示精选励志短句，点击可切换',
      setShortcutTitle: '🖥️ 桌面快捷方式',
      setShortcutDesc: '在桌面生成带小花盆图标的快捷启动方式',
      btnCreateShortcut: '一键创建',
      btnCreating: '创建中...',
      setResetTitle: '🧹 清空花园与图鉴记录',
      setResetDesc: '保留你的自定义预设，仅重置植物和统计',
      btnResetConfirm: '再点确认',
      btnDone: '完成',
      abandonTitle: '🥀 确定放弃这株小苗吗？',
      abandonBody: '小苗正在努力长大，现在放弃会让它变成一株垂头小草。也可以先点「暂停」喘口气哦～',
      abandonCancel: '继续专注',
      abandonOk: '确认放弃',
      // Dynamic messages & toasts
      trayStatusRun: '拾光花开 · {mode} {time}',
      trayModeFocus: '专注中',
      trayModeBreak: '休息中',
      toastPauseFirst: '请先暂停或完成当前计时再切换哦',
      toastCycleStart: '🔁 已启动循环：{f}m 专注 → {b}m 休息（{r}）',
      toastCycleStop: '⏹ 已退出循环模式',
      toastCycleRounds: '共 {n} 轮',
      toastCycleInf: '无限循环',
      toastCycleToBreakAuto: '☕ 循环 {r} · 自动进入 {m} 分钟休息',
      toastCycleToBreakWait: '☕ 已切到休息阶段（{m}m），准备好就点开始休息吧',
      toastCycleToFocusAuto: '🔁 自动开始 {r} 专注（{m}m）',
      toastCycleToFocusWait: '🔁 已就绪 {r} 专注，点开始种花继续循环',
      toastCycleAllDone: '🏆 恭喜！全部 {n} 轮专注循环已完成！',
      toastBreakDone: '☕ 休息结束，精神满满继续种花吧！',
      toastWithered: '🥀 小苗枯萎了，下次再接再厉～',
      toastLevelUp: '✨ 升级啦！晋升为 Lv.{lv} {icon} {title}！',
      toastSceneSwitched: '{icon} 已切换场景：{name}',
      toastThemeSwitched: '🎨 已切换界面主题：{name}',
      toastPotSwitched: '{icon} 花盆已切换为：{name}',
      toastCompActive: '{icon} {name}来到窗台陪你专注啦！',
      toastCompRest: '☕ 窗台角色已休息，恢复安静的热茶杯',
      toastPinned: '📌 已置顶常驻桌面',
      toastUnpinned: '📌 已取消窗口置顶',
      toastMuted: '🔇 已全局静音',
      toastUnmuted: '🔊 已恢复声音',
      toastSoundPreset: '{icon} 已切换「{name}」氛围',
      toastSoundSilent: '🔇 已关闭全部白噪音',
      toastSoundNeedActive: '先拖动下方白噪音滑块调出喜欢的组合再保存哦～',
      toastSoundSaved: '{icon} 已保存自定义预设：{name}',
      toastSoundDeleted: '🗑️ 已删除预设「{name}」',
      toastTimerApplied: '⏱️ 已应用{mode}时长：{m} 分钟',
      toastTimerSaved: '✨ 已保存时长预设「{name}」',
      toastTimerDeleted: '🗑️ 已删除自定义时长预设',
      toastWaterBoost: '💧 浇水加速成长！剩余时间 -{s} 秒（本轮已加速 {used}/{max} 秒）',
      toastWaterMax: '🌿 本轮小苗已经吸饱营养啦（已达加速上限 {max} 秒），静待盛开吧～',
      toastWaterIdle: '💧 浇了一点清泉～开始专注后浇水还能帮小苗加速成长哦！',
      toastWaterBreak: '💧 浇了一点清泉，小植物开心得晃了晃叶子！',
      toastWaterFull: '💧 小苗快喝饱啦，歇会儿再浇才有加速效果哦～',
      toastWaterSoaked: '💦 咕嘟咕嘟…小植物喝太撑啦！先让土壤透透气（12 秒后再浇）',
      toastWaterWait: '💦 土壤太湿啦，等 {s} 秒透透气再浇吧～',
      toastModalWatered: '💧 浇水成功！植物显得更精神啦',
      toastModalWaterFull: '💧 浇水成功！它已经喝得饱饱的啦～',
      toastModalWaterLimit: '🌿 这株盆栽刚刚喝饱啦，歇几秒再给它浇水吧～',
      toastRemoved: '🪴 已从花架移出',
      toastClearedWithered: '🧹 已清理花架上的枯萎小草',
      toastGoalUpdated: '🎯 今日专注目标已更新为 {m} 分钟',
      toastAutoBreakOn: '🔄 已开启：专注完成后自动切入 5 分钟短休',
      toastAutoBreakOff: '已关闭自动切入短休',
      toastAutoBreakReady: '☕ 已为你切好 5 分钟短休，点开始休息一下吧～',
      toastAutoStartOn: '🚀 已开启开机自动启动',
      toastAutoStartMinOn: '🚀 已开启开机自启（启动后静默隐藏到托盘）',
      toastAutoStartOff: '已关闭开机自动启动',
      toastShortcutOk: '🖥️ 已在桌面创建「Timebloom」快捷方式！',
      toastResetOk: '🧹 已清空花园、图鉴与统计记录（自定义预设已保留）',
      toastFail: '操作失败：{err}',
      harvestTrialHtml:
        '✨ 试种/热身完成！收获固定体验植物 <strong style="color:#a8e68c">{name}</strong><br><span style="color:var(--text-sub); font-size:11px;">不足 10 分钟不解锁图鉴也不计入统计，专注满 10 分钟即可解锁 20 种图鉴并收入温室</span>',
      harvestFormalHtml:
        '🎉 收获 <strong style="color:{color}">【{rarity}】{name}</strong>{newTag}{goalTag}<br><span style="color:var(--text-sub); font-size:11px;">EXP +{exp} · 已摆上你的像素温室花架{breakHint}</span>',
      harvestNewTag: ' ✨新图鉴！',
      harvestGoalTag: ' 🏆达成今日目标！',
      harvestBreakHint: ' · 点击继续进入 5 分钟短休',
      notifyTrialPool: [
        { title: '🌱 小芽开好花啦，歇口气吧～', body: '花开了，该休息一下咯！下次专注满 10 分钟还能解锁 20 种图鉴植物哦～' },
        { title: '✨ 花开啦！起来伸个懒腰吧', body: '试种小豆苗顺利绽放啦～喝口温水放松下眼睛，准备好随时开启正式种花！' },
        { title: '🌼 叮咚，你的小花开啦～', body: '花都开好了，你也该休息几分钟啦！专注满 10 分钟即可正式收藏进花架哦。' },
        { title: '🍃 小豆苗舒展叶子啦～', body: '辛苦热身！活动一下肩颈，接下来试试种一株真正的图鉴植物吧～' },
      ],
      notifyHarvestPool: [
        { title: '🌸 花开了，该休息一下啦！', body: '收获了【{rarity}】{name}～喝口温水、眺望一下远方再继续吧！' },
        { title: '🌷 {name}盛开啦，歇口气吧～', body: '【{rarity}】{name} 已摆上你的小花架！离开屏幕闭眼放松几分钟，眼睛会谢谢你哦。' },
        { title: '✨ 叮！这朵{name}为你绽放啦', body: '本轮专注开出了【{rarity}】{name}，该休息啦！起来走两步、活动下肩颈吧～' },
        { title: '🌿 花开正好，你也该充个电咯', body: '【{rarity}】{name} 悄然盛放～放下手头的事，给自己几分钟温柔的发呆时间吧。' },
        { title: '💐 恭喜收获【{rarity}】{name}！', body: '花都开好啦，辛苦这么久快去伸个大大的懒腰、倒杯水喝吧～' },
        { title: '🌺 拾光成花，休息时间到～', body: '【{rarity}】{name} 已收录进花园！稍微松口气，下一轮会更有灵感哦。' },
      ],
      notifyGoalPrefix: '🎉 今日 {goal} 分钟专注目标已达成！',
      notifyBreakPool: [
        { title: '☕ 休息结束，精神满格啦～', body: '深呼吸一下，准备种下今天的新一株小植物吧！' },
        { title: '🌤️ 充电完成，继续拾光吧！', body: '肩颈放松好啦？慢慢进入状态，下一朵花已经在路上了～' },
        { title: '🌱 小花园在等你种新种子啦', body: '清风正好，把思绪收回来，开启下一段温柔的专注时光吧！' },
        { title: '✨ 元气恢复完毕～', body: '歇够了就点一下「开始种花」，静待下一株像素植物发芽吧！' },
        { title: '🍵 茶喝完啦，回来继续吧～', body: '保持自己的节奏就好，这一轮也会开出很美的花哦。' },
      ],
      notifyCycleNextPool: [
        { title: '☕ 休息好了，准备下一轮吧～', body: '即将开启 {r} 专注种花，深呼吸进入状态！' },
        { title: '🌱 充电完毕，继续出发！', body: '轮到 {r} 专注啦，下一颗小种子正等着发芽呢～' },
        { title: '✨ 歇够啦，迎接下一朵花！', body: '{r} 专注即将开始，保持节奏慢慢来～' },
      ],
      notifyCycleDonePool: [
        { title: '🏆 {n} 轮花田全部开满啦！', body: '太棒了！全部 {n} 轮专注循环圆满完成，好好犒劳一下自己、彻底放松吧～' },
        { title: '🎉 恭喜通关全部 {n} 轮循环！', body: '今天的你超厉害！花都开好了，安心合上工作去享受休息时光吧～' },
        { title: '🌟 满园花开，大功告成！', body: '顺利完成 {n} 轮专注与休息循环，站起来好好休息一下吧！' },
      ],
      pillSceneTip: '当前场景：{name}（点击快速切换下一个场景）',
      pillAvatarTip: '点我互动～',
      pillPlayTip: '开始 / 暂停',
      pillMiniTip: '切换迷你花盆',
      pillExpandTip: '恢复完整视图',
      delPresetTip: '删除此预设',
      quickToggleTip: '点击快速开关',
    },

    en: {
      appTitle: 'Timebloom · Pixel Focus Garden',
      brandName: 'Timebloom',
      hdrStreakPrefix: '🔥 Streak',
      hdrStreakSuffix: 'd',
      hdrTodayPrefix: '⏱️ Today',
      hdrTodaySuffix: 'm',
      hdrPlantsSuffix: '',
      btnSettings: 'Settings',
      btnPill: 'Pill',
      btnMini: 'Mini',
      btnExpand: 'Expand',
      btnPin: 'Pin',
      tipSettings: 'Settings (Language / Auto-start / Shortcut)',
      tipPill: 'Compact Pill Bar (Avatar + Timer only)',
      tipMini: 'Mini Pot Widget',
      tipPin: 'Pin Always on Top',
      tipMin: 'Minimize',
      tipMax: 'Maximize',
      tipRestore: 'Restore',
      tipClose: 'Hide to System Tray (right-click tray to quit)',
      waterBtn: '💧 Water',
      waterCooldown: '💦 Drying {s}s',
      waterTip: 'Water your sprout to cheer it on',
      stageReady: '🌱 Ready to Plant',
      stageWithered: '🥀 Withered',
      stageBloomed: '🌸 {name} Bloomed!',
      stageBreakRun: '☕ Break · {pct}%',
      stageBreakReady: '☕ Ready for Break',
      stageGrowing: '🌿 {stage} · {pct}%',
      modeFocus: '🌱 Focus',
      modeBreak: '☕ Break',
      cycleBadgeFocus: '🔁 {round} Focus',
      cycleBadgeBreak: '🔁 {round} Break',
      roundNth: 'R{n}',
      pillFocus: 'Focus',
      pillBreak: 'Break',
      pillRoundFocus: '{r} F',
      pillRoundBreak: '{r} B',
      btnStartFocus: '🌱 Plant Seed',
      btnStartBreak: '☕ Start Break',
      btnPause: '⏸️ Pause',
      btnResume: '▶ Resume',
      btnReset: 'Reset',
      btnAbandon: 'Give Up',
      btnContinue: 'Next',
      secDuration: 'Duration',
      tipDuration: 'Focus 10+ min to unlock Almanac plants. Longer sessions boost Rare, Epic & Legendary odds.',
      secTags: 'Focus Tag',
      tipTags: 'Saved on each harvested plant card in your garden.',
      preset25: 'Focus 25m',
      preset50: 'Deep 50m',
      presetShortBreak: 'Short 5m',
      presetLongBreak: 'Long 15m',
      presetCustom: 'Custom',
      presetCycle: '🔁 Cycle',
      presetDemo: '✨ 10s Demo',
      tipDemo: 'Quick 10-second growth preview!',
      optFocus: 'Focus',
      optBreak: 'Break',
      unitMin: 'm',
      placeholderNameOpt: 'Label (opt)',
      btnApply: 'Apply',
      btnSaveTimerPreset: '+ Save',
      cycleFocusLbl: 'Focus',
      cycleBreakLbl: 'm → Break',
      cycleTimesLbl: 'm ×',
      cycleRoundOpt: '{n}×',
      cycleInfinite: 'Loop ∞',
      cycleAutoNext: 'Auto-start next phase',
      btnStartCycle: '▶ Start Cycle',
      btnStopCycle: '⏹ Stop Cycle',
      tabSound: '🎵 Sounds',
      tabGarden: '🪴 Garden',
      tabDecor: '🎨 Decor',
      tabAlmanac: '📖 Almanac',
      secSoundPresets: 'Ambient Presets',
      tipSoundPresets: 'Active sounds dynamically sync weather & particles in your windowsill scene.',
      btnSaveMix: '+ Save Current Mix',
      secCustomPresets: '⭐ My Custom Mixes',
      countItems: '{n}',
      soundOn: '🔊 Audio On',
      soundMuted: '🔇 Muted',
      masterVol: 'Master',
      gardenSummary: 'Collected <strong>{n}</strong> blooming plants · Click any pot to inspect or water',
      btnClearWithered: '🧹 Clear Withered',
      emptySlot: 'Empty Pot',
      secScenes: '🖼️ Windowsill Scenes',
      tipScenes: 'Pick a live pixel backdrop, or click the corner badge on the canvas to cycle.',
      secThemes: '🎨 Color Themes',
      secPots: '🪴 Pot Styles',
      tipPots: '"By Rarity" matches pot ceramics to plant rarity, or lock your favorite style.',
      secCompanions: '✨ Sill Companions',
      tipCompanions: 'Choose a pixel friend to keep you company — click them on the sill to interact!',
      metricTodayMin: 'Today',
      metricTodayCount: 'Harvested',
      metricStreak: 'Streak',
      metricTotal: 'Total Focus',
      unitPlants: '{n}',
      unitDays: '{n}d',
      secGoal: '🎯 Daily Focus Goal',
      goalText: '{cur} / {goal} min ({pct}%)',
      secWeekChart: 'Last 7 Days (minutes)',
      weekTotal: '7-day total: {n}m',
      secHeatmap: '🌱 Focus Garden Heatmap (16 Weeks)',
      heatmapActiveDays: '{n} active days',
      heatmapLess: 'Less',
      heatmapMore: 'More',
      heatmapCellTip: '{date} · {m} min focused',
      heatmapCellEmpty: '{date} · No focus yet',
      tipQuoteClick: 'Click for another focus quote',
      cameoMeteor: '🌠 Caught a pixel shooting star! EXP +15 · {wish}',
      cameoButterfly: '🦋 A glowing butterfly visited your bud! EXP +15 · {wish}',
      cameoLantern: '🏮 Caught a floating wish lantern! EXP +15 · {wish}',
      cameoWishes: [
        '"Quiet minutes bloom into bright milestones."',
        '"Every focused breath brings your goal closer."',
        '"Good things grow gently—keep going."',
        '"Today’s small steps become tomorrow’s garden."',
        '"Stay curious, stay calm, stay steady."',
      ],
      toastQuotesOn: '💬 Focus quotes enabled',
      toastQuotesOff: 'Focus quotes hidden',
      todayLabel: 'Today',
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      secAlmanac: 'Plant Almanac',
      tipAlmanac: '20 pixel species to discover. Longer focus sessions increase Epic & Legendary odds.',
      almanacLocked: '??? Locked',
      almanacCount: 'Harvested ×{n}',
      almanacHint: 'Discover via focus',
      modalWater: '💧 Water Plant',
      modalRemove: 'Remove',
      modalClose: 'Close',
      metaTag: '🏷️ Tag: <strong>{v}</strong>',
      metaDur: '⏱️ Time: <strong>{v}</strong>',
      metaWater: '💧 Watered: <strong>{n}×</strong>',
      metaDate: '📅 Date: <strong>{v}</strong>',
      durTrial: '{s}s (Demo)',
      durMin: '{m} min',
      saveMixTitle: '🎵 Save Custom Sound Mix',
      saveMixPreviewHdr: 'Active channels:',
      saveMixNameLbl: 'Preset Name',
      saveMixPlaceholder: 'e.g. Late Night Coding / Rainy Tea',
      saveMixIconLbl: 'Icon',
      btnCancel: 'Cancel',
      btnSavePreset: 'Save Preset',
      settingsTitle: '⚙️ Settings',
      setLangTitle: '🌐 Language / 界面语言',
      setLangDesc: 'Switch between Chinese and English instantly',
      setAutoStartTitle: '🚀 Launch at Startup',
      setAutoStartDesc: 'Start Timebloom automatically on Windows sign-in',
      setAutoMinTitle: '📥 Start Minimized to Tray',
      setAutoMinDesc: 'Launch quietly into the system tray on boot',
      setGoalTitle: '🎯 Daily Focus Goal (min)',
      setGoalDesc: 'Celebrates when you hit your daily focus target',
      setAutoBreakTitle: '🔄 Auto-switch to Short Break',
      setAutoBreakDesc: 'Queue a 5-min break after each formal harvest',
      setQuotesTitle: '💬 Show Focus Quotes',
      setQuotesDesc: 'Display a subtle uplifting quote below the timer (click to rotate)',
      setShortcutTitle: '🖥️ Desktop Shortcut',
      setShortcutDesc: 'Create a Timebloom shortcut with pixel icon on Desktop',
      btnCreateShortcut: 'Create',
      btnCreating: 'Creating...',
      setResetTitle: '🧹 Reset Garden & Almanac',
      setResetDesc: 'Clears plants & stats while keeping your custom presets',
      btnResetConfirm: 'Confirm?',
      btnDone: 'Done',
      abandonTitle: '🥀 Give up on this sprout?',
      abandonBody: 'Your sprout is growing steadily — quitting now will leave it withered. You can pause for a breather instead.',
      abandonCancel: 'Keep Focusing',
      abandonOk: 'Give Up',
      // Dynamic messages & toasts
      trayStatusRun: 'Timebloom · {mode} {time}',
      trayModeFocus: 'Focusing',
      trayModeBreak: 'Break',
      toastPauseFirst: 'Pause or finish the current timer first',
      toastCycleStart: '🔁 Cycle started: {f}m focus → {b}m break ({r})',
      toastCycleStop: '⏹ Exited cycle mode',
      toastCycleRounds: '{n} rounds',
      toastCycleInf: 'infinite loop',
      toastCycleToBreakAuto: '☕ Cycle {r} · Starting {m}m break',
      toastCycleToBreakWait: '☕ Break ready ({m}m) — click Start when ready',
      toastCycleToFocusAuto: '🔁 Auto-starting {r} focus ({m}m)',
      toastCycleToFocusWait: '🔁 Ready for {r} focus — click Plant Seed to continue',
      toastCycleAllDone: '🏆 Amazing! Completed all {n} focus cycles!',
      toastBreakDone: '☕ Break finished — ready to plant the next seed!',
      toastWithered: '🥀 Sprout withered — you’ve got this next time!',
      toastLevelUp: '✨ Level Up! You are now Lv.{lv} {icon} {title}!',
      toastSceneSwitched: '{icon} Scene: {name}',
      toastThemeSwitched: '🎨 Theme: {name}',
      toastPotSwitched: '{icon} Pot style: {name}',
      toastCompActive: '{icon} {name} hopped onto the windowsill!',
      toastCompRest: '☕ Companion is resting — cozy tea mug is back',
      toastPinned: '📌 Window pinned on top',
      toastUnpinned: '📌 Window unpinned',
      toastMuted: '🔇 Sound muted',
      toastUnmuted: '🔊 Sound restored',
      toastSoundPreset: '{icon} Applied "{name}" mix',
      toastSoundSilent: '🔇 All ambient sounds off',
      toastSoundNeedActive: 'Turn up at least one ambient channel before saving a mix',
      toastSoundSaved: '{icon} Saved custom mix: {name}',
      toastSoundDeleted: '🗑️ Deleted preset "{name}"',
      toastTimerApplied: '⏱️ Set {mode} timer: {m} min',
      toastTimerSaved: '✨ Saved timer preset "{name}"',
      toastTimerDeleted: '🗑️ Deleted custom timer preset',
      toastWaterBoost: '💧 Sprout boosted! -{s}s ({used}/{max}s used this round)',
      toastWaterMax: '🌿 Fully nourished ({max}s boost cap reached) — almost ready to bloom!',
      toastWaterIdle: '💧 Fresh water! Watering during active focus gently speeds up growth.',
      toastWaterBreak: '💧 Refreshed the leaves — looking happy!',
      toastWaterFull: '💧 Almost full! Give it a moment before watering again.',
      toastWaterSoaked: '💦 Glug glug… too much water! Let the soil breathe for 12s.',
      toastWaterWait: '💦 Soil is still soaking — wait {s}s before watering.',
      toastModalWatered: '💧 Watered! Looking perkier already.',
      toastModalWaterFull: '💧 Watered! Happily hydrated.',
      toastModalWaterLimit: '🌿 Freshly watered — check back in a few seconds!',
      toastRemoved: '🪴 Removed from shelf',
      toastClearedWithered: '🧹 Cleared withered sprouts',
      toastGoalUpdated: '🎯 Daily focus goal updated to {m} min',
      toastAutoBreakOn: '🔄 Auto short-break enabled',
      toastAutoBreakOff: 'Auto short-break disabled',
      toastAutoBreakReady: '☕ 5-minute break queued — click Start to relax!',
      toastAutoStartOn: '🚀 Auto-start on sign-in enabled',
      toastAutoStartMinOn: '🚀 Auto-start enabled (quietly minimized to tray)',
      toastAutoStartOff: 'Auto-start disabled',
      toastShortcutOk: '🖥️ Created "Timebloom" shortcut on Desktop!',
      toastResetOk: '🧹 Garden, Almanac & stats reset (presets preserved)',
      toastFail: 'Failed: {err}',
      harvestTrialHtml:
        '✨ Demo bloomed <strong style="color:#a8e68c">{name}</strong>!<br><span style="color:var(--text-sub); font-size:11px;">Sessions under 10m are demo-only. Focus 10+ min to unlock 20 Almanac species.</span>',
      harvestFormalHtml:
        '🎉 Harvested <strong style="color:{color}">[{rarity}] {name}</strong>{newTag}{goalTag}<br><span style="color:var(--text-sub); font-size:11px;">EXP +{exp} · Added to your windowsill garden{breakHint}</span>',
      harvestNewTag: ' ✨NEW!',
      harvestGoalTag: ' 🏆Goal Met!',
      harvestBreakHint: ' · Click Next for 5m break',
      notifyTrialPool: [
        { title: '🌱 Your sprout bloomed—take a breather!', body: 'Flower’s out! Stretch your shoulders—focus 10+ min next time to unlock 20 Almanac species.' },
        { title: '✨ It bloomed! Time to relax a bit', body: 'Your warm-up sprout is in full bloom. Sip some water before planting a formal seed!' },
        { title: '🌼 Ding! A fresh little bloom for you', body: 'Take a quick pause—sessions of 10+ minutes unlock collectible plants in your garden.' },
        { title: '🍃 Demo sprout fully grown!', body: 'Nice warm-up! Rest your eyes for a moment, then grow a rare species.' },
      ],
      notifyHarvestPool: [
        { title: '🌸 It bloomed—time for a break!', body: 'Harvested [{rarity}] {name}! Step back, sip some water, and let your eyes rest.' },
        { title: '🌷 {name} is in full bloom!', body: '[{rarity}] {name} joined your garden! Take a cozy breather—you earned it.' },
        { title: '✨ A fresh {name} bloomed for you', body: 'Your focus grew [{rarity}] {name}. Time to stand up, stretch, and recharge!' },
        { title: '🌿 Flowers are out—rest time!', body: '[{rarity}] {name} blossomed gently. Pause for a few quiet minutes before the next round.' },
        { title: '💐 Harvested [{rarity}] {name}!', body: 'Great focus session! Give your mind a soft break and come back refreshed.' },
        { title: '🌺 Time bloomed into {name}!', body: '[{rarity}] {name} is now on your shelf—step away from the screen for a bit!' },
      ],
      notifyGoalPrefix: '🎉 Daily {goal}m focus goal reached! ',
      notifyBreakPool: [
        { title: '☕ Break’s over—recharged & ready!', body: 'Take a deep breath and plant your next pixel seed!' },
        { title: '🌤️ Ready for the next bloom?', body: 'Shoulders relaxed? Ease back into flow—another flower is waiting.' },
        { title: '🌱 Your garden is ready for a new seed', body: 'Refreshed and steady—click Plant Seed whenever you’re ready!' },
        { title: '✨ Energy restored!', body: 'Settle in gently and turn the next session into a new bloom.' },
        { title: '🍵 Tea break finished!', body: 'Go at your own pace—let’s grow something lovely next.' },
      ],
      notifyCycleNextPool: [
        { title: '☕ Break complete—next round!', body: 'Getting ready for {r} focus session. Deep breath!' },
        { title: '🌱 Recharged for the next seed!', body: 'Time for {r} focus—let’s keep the gentle rhythm going.' },
        { title: '✨ Ready for the next bloom!', body: '{r} focus is up next—you’ve got this!' },
      ],
      notifyCycleDonePool: [
        { title: '🏆 All {n} rounds in full bloom!', body: 'Amazing work completing all {n} focus cycles—treat yourself to a proper rest!' },
        { title: '🎉 Finished all {n} focus cycles!', body: 'Your garden is thriving! Step away and enjoy a well-earned break.' },
        { title: '🌟 Garden complete—great job!', body: 'You made it through all {n} rounds. Time to unwind completely!' },
      ],
      pillSceneTip: 'Scene: {name} (click to cycle)',
      pillAvatarTip: 'Click to say hi!',
      pillPlayTip: 'Start / Pause',
      pillMiniTip: 'Mini Pot Mode',
      pillExpandTip: 'Full View',
      delPresetTip: 'Delete preset',
      quickToggleTip: 'Click to toggle',
    },
  };

  const EN_NAMES = {
    scenes: {
      greenhouse: 'Sunlit Greenhouse',
      sakura_shrine: 'Sakura Shrine',
      anime_classroom: 'Sunset Classroom',
      city_night: 'Rainy City',
      seaside: 'Seaside Cottage',
      snowy_cabin: 'Snowy Cabin',
      starry_terrace: 'Starry Terrace',
      bamboo_tea: 'Bamboo Tea Room',
      night_train: 'Night Train',
      autumn_ginkgo: 'Autumn Ginkgo',
      deep_sea: 'Deep-Sea Sub',
      sky_castle: 'Sky Airship',
    },
    themes: {
      'mint-breeze': 'Mint Breeze',
      'sky-cloud': 'Sky Cloud',
      'sakura-milk': 'Sakura Milk',
      'lavender-mist': 'Lavender Mist',
      'ivory-paper': 'Ivory Paper',
      'prism-night': 'Prism Night',
      'amber-ember': 'Amber Ember',
      'violet-mist': 'Violet Mist',
      'glacier-slate': 'Glacier Slate',
      forest: 'Forest Moss',
      sakura: 'Sakura Glow',
      latte: 'Caramel Latte',
    },
    pots: {
      auto: 'By Rarity',
      terracotta: 'Terracotta',
      sage: 'Celadon',
      cream: 'Cream',
      indigo: 'Starlight',
      gold: 'Gilded',
      cat: 'Cat Pot',
    },
    companions: {
      orange_cat: {
        name: 'Orange Cat',
        petLines: [
          'Meow~ Let’s have a cozy session!',
          'Purr purr… nuzzling your hand~',
          'So warm on the sill—staying right here!',
        ],
        startLines: ['Meow! Focus mode on—I’ll keep watch!', 'Seed planted! No peeking at distractions~'],
        bloomLines: ['Meow!! It bloomed! You did amazing!', 'What a pretty flower—headpats please~'],
      },
      witch_girl: {
        name: 'Little Witch',
        petLines: [
          'Starlight boost! Focus power UP ✨',
          'Tapping my witch hat brings good luck~',
          'Focus barrier cast—distractions begone!',
        ],
        startLines: ['Chanting begins—Flow Barrier activated ✨', 'Gathering starlight for this little seed!'],
        bloomLines: ['A magical bloom succeeded ✨', 'The stars are applauding your focus!'],
      },
      neko_maid: {
        name: 'Neko Maid',
        petLines: [
          'Great work today~ Have a sip of warm tea ♪',
          'Cheering for you right from the sill!',
          'Ehehe… headpats make me shy nya ♡',
        ],
        startLines: ['Roger! Cheerleader mode activated ♪', 'You’ve got this—I’ll stay right beside you!'],
        bloomLines: ['Yay! Look at this adorable new bloom ♡', '10/10 focus! Sending you a big heart ♪'],
      },
      kitsune: {
        name: 'Fox Spirit',
        petLines: [
          'As guardian of this sill, I bless your day!',
          'May the foxfire keep your mind calm and clear.',
          'Petting my ears? Very well, extra luck for you!',
        ],
        startLines: ['Shrine bell rings—let calm flow begin.', 'My foxfire shall watch over this sprout.'],
        bloomLines: ['The spirit sprout has blossomed—great fortune ⛩️', 'Splendid focus. Today brings good omens!'],
      },
      none: { name: 'Rest', petLines: [], startLines: [], bloomLines: [] },
    },
    sounds: {
      rain: { name: 'Soft Rain', tag: 'Raindrops' },
      fireplace: { name: 'Fireplace', tag: 'Embers' },
      wind: { name: 'Forest Wind', tag: 'Leaves' },
      keyboard: { name: 'Mech Keys', tag: 'Typing' },
      cafe: { name: 'Night Cafe', tag: 'Warm Steam' },
      crickets: { name: 'Night Crickets', tag: 'Fireflies' },
      ocean: { name: 'Ocean Waves', tag: 'Tides' },
      chimes: { name: 'Wind Chimes', tag: 'Chimes' },
      musicbox: { name: 'Music Box', tag: 'Melody' },
    },
    soundPresets: {
      rainy_study: 'Rainy Study',
      cozy_hearth: 'Hearth Read',
      seaside_breeze: 'Ocean Chimes',
      sakura_lofi: 'Sakura Box',
      silent: 'Mute All',
    },
    tags: {
      编程: 'Coding',
      学习: 'Study',
      阅读: 'Reading',
      写作: 'Writing',
      工作: 'Work',
    },
    rarities: {
      common: 'Common',
      rare: 'Rare',
      epic: 'Epic',
      legendary: 'Legendary',
      withered: 'Withered',
      trial: 'Demo',
    },
    growthStages: ['Seeded', 'Sprouting', 'Leafing', 'Budding'],
    levels: {
      1: 'Novice Gardener',
      2: 'Sprout Apprentice',
      3: 'Flora Wanderer',
      4: 'Forest Mage',
      5: 'Shrine Keeper',
      6: 'Astral Archmage',
      7: 'Legendary Sage',
    },
    plantQuotes: {
      sunflower: 'Always facing the light, turning quiet focus into golden energy.',
      tulip: 'Unfurling petal by petal through calm, unhurried minutes.',
      succulent: 'Chubby little paws—resilient, patient, and always by your side.',
      daisy: 'When the breeze drifts by, even busy days feel lighter.',
      strawberry: 'Patiently tended minutes ripen into the sweetest berries.',
      mushroom: 'A cozy forest guest that loves peeking out when rain begins.',
      lavender: 'Gently dries away restless thoughts, leaving quiet calm.',
      cactus_bloom: 'Spiky on the outside, yet hiding a gentle blossom on top.',
      sakura: 'A drifting spring petal celebrating a deep focus milestone.',
      moonflower: 'Blooms only in stillness, glowing softly like moonlight.',
      crystal_lotus: 'A fabled starlight lotus awakened only by tranquil focus.',
      golden_clover: 'One-in-a-million luck gathered in gleaming golden leaves.',
      clover_green: 'Every ordinary minute quietly pieces together tomorrow’s luck.',
      lucky_bamboo: 'Growing steady and tall—wishing you smooth progress ahead.',
      jelly_bloom: 'Swaying lightly like deep-sea starlight through quiet nights.',
      rainbow_bonsai: 'A prismatic marvel born of sunshine, rain, and persistence.',
      dango_plant: 'Pink, white, and green—a soft little trio brightening your desk.',
      mana_herb: 'A mystical dew-kissed herb rumored to restore focus energy.',
      higanbana: 'Crimson filaments blooming vividly for deeply immersive sessions.',
      world_tree: 'A legendary miniature astral tree crowned with wishes and stars.',
      trial_sprout: 'A warm-up demo sprout—focus 10+ minutes to unlock all 20 Almanac species!',
      withered: 'No worries—we’ll help the next little sprout grow strong!',
    },
  };

  function setLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'zh';
  }

  function getLang() {
    return currentLang;
  }

  function t(key, vars = null) {
    const dict = STRINGS[currentLang] || STRINGS.zh;
    let text = dict[key] !== undefined ? dict[key] : STRINGS.zh[key] || key;
    if (vars && typeof text === 'string') {
      Object.keys(vars).forEach((k) => {
        text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
      });
    }
    return text;
  }

  function sceneName(sc) {
    return currentLang === 'en' ? EN_NAMES.scenes[sc.id] || sc.name : sc.name;
  }

  function themeName(th) {
    return currentLang === 'en' ? EN_NAMES.themes[th.id] || th.name : th.name;
  }

  function potName(po) {
    return currentLang === 'en' ? EN_NAMES.pots[po.id] || po.name : po.name;
  }

  function companionName(comp) {
    if (currentLang === 'en' && EN_NAMES.companions[comp.id]) {
      return EN_NAMES.companions[comp.id].name;
    }
    return comp.name;
  }

  function companionLines(comp, eventType) {
    if (currentLang === 'en' && EN_NAMES.companions[comp.id]) {
      const en = EN_NAMES.companions[comp.id];
      return eventType === 'start'
        ? en.startLines
        : eventType === 'bloom'
        ? en.bloomLines
        : en.petLines;
    }
    return eventType === 'start'
      ? comp.startLines
      : eventType === 'bloom'
      ? comp.bloomLines
      : comp.petLines;
  }

  function soundChannelName(ch) {
    return currentLang === 'en' && EN_NAMES.sounds[ch.id] ? EN_NAMES.sounds[ch.id].name : ch.name;
  }

  function soundChannelTag(ch) {
    return currentLang === 'en' && EN_NAMES.sounds[ch.id]
      ? EN_NAMES.sounds[ch.id].tag
      : ch.weatherHint;
  }

  function soundPresetName(p) {
    return currentLang === 'en' && EN_NAMES.soundPresets[p.id]
      ? EN_NAMES.soundPresets[p.id]
      : p.name;
  }

  function tagLabel(tagKey) {
    return currentLang === 'en' ? EN_NAMES.tags[tagKey] || tagKey : tagKey;
  }

  function rarityLabel(rarityId, fallback) {
    return currentLang === 'en' ? EN_NAMES.rarities[rarityId] || fallback : fallback;
  }

  function growthStageName(idx, fallback) {
    return currentLang === 'en' ? EN_NAMES.growthStages[idx] || fallback : fallback;
  }

  function levelTitle(level, fallback) {
    return currentLang === 'en' ? EN_NAMES.levels[level] || fallback : fallback;
  }

  function plantName(plant) {
    return currentLang === 'en' ? plant.en || plant.name : plant.name;
  }

  function plantSubName(plant) {
    return currentLang === 'en' ? plant.name : plant.en;
  }

  const FOCUS_QUOTES = {
    zh: [
      '种一棵树最好的时间是十年前，其次是现在。',
      '流水不争先，争的是滔滔不绝。',
      '把此刻的一小件事做好，就已经赢过昨日的焦虑。',
      '星光不问赶路人，时光不负有心人。',
      '慢慢来，比较快——专注当下这一分钟就好。',
      '真正的自由，来自对自己注意力的掌控。',
      '每一株静待花开的植物，都曾默默向下扎根。',
      '千里之行，始于足下；万丈高楼，起于垒土。',
      '不积跬步，无以至千里；不积小流，无以成江海。',
      '完成比完美更重要，先迈出第一步吧。',
      '与其在犹豫中消耗精力，不如在行动里收获平静。',
      '你的时间花在哪里，你的花园就会开出怎样的花。',
      '静水深流，深耕当下，答案自会浮现。',
      '每天进步百分之一，一年后便是三十七倍的蜕变。',
      '专注是一种温柔的力量，让你把世界调成静音。',
      '道阻且长，行则将至；行而不辍，未来可期。',
      '把复杂的目标拆成一个 25 分钟，一切都会变轻盈。',
      '风物长宜放眼量，当下只管踏实前行。',
      '心无旁骛时，平凡的日子也会泛起微光。',
      '熬过无人问津的发芽期，自有繁花相迎。',
    ],
    en: [
      'The best time to plant a tree was ten years ago. The second best time is now.',
      'Small daily progress quietly grows into remarkable results.',
      'Focus on the next twenty-five minutes—let the rest wait.',
      'Deep work is a quiet superpower in a noisy world.',
      'Done is better than perfect; begin gently and keep moving.',
      'Wherever your attention goes, your garden grows.',
      'Patience and persistence turn ordinary hours into craft.',
      'One focused block at a time builds mountains.',
      'Still waters run deep; calm minds solve hard problems.',
      'Energy flows where intention stays steady.',
      'You do not have to see the whole staircase—just take this step.',
      'Protect your focus like a rare sprout in spring.',
      'Consistency beats intensity when the finish line is far.',
      'Every master was once a beginner who kept showing up.',
      'Turn distractions down; let curiosity take the lead.',
      'Little by little, a little becomes a lot.',
      'Breathe in calm, breathe out clutter, and begin.',
      'Great things are built in quiet, unhurried stretches.',
    ],
  };

  function interpolate(text, vars) {
    let out = text;
    if (vars && typeof out === 'string') {
      Object.keys(vars).forEach((k) => {
        out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
      });
    }
    return out;
  }

  function pickNotify(poolKey, vars = null) {
    const dict = STRINGS[currentLang] || STRINGS.zh;
    const pool = dict[poolKey] || STRINGS.zh[poolKey] || [];
    if (!Array.isArray(pool) || !pool.length) {
      return { title: t('brandName'), body: '' };
    }
    const item = pool[Math.floor(Math.random() * pool.length)];
    return {
      title: interpolate(item.title, vars),
      body: interpolate(item.body, vars),
    };
  }

  function getQuotes() {
    return FOCUS_QUOTES[currentLang] || FOCUS_QUOTES.zh;
  }

  function plantQuote(plant) {
    return currentLang === 'en' ? EN_NAMES.plantQuotes[plant.id] || plant.quote : plant.quote;
  }

  global.I18n = {
    setLang,
    getLang,
    t,
    pickNotify,
    getQuotes,
    sceneName,
    themeName,
    potName,
    companionName,
    companionLines,
    soundChannelName,
    soundChannelTag,
    soundPresetName,
    tagLabel,
    rarityLabel,
    growthStageName,
    levelTitle,
    plantName,
    plantSubName,
    plantQuote,
  };
})(window);
