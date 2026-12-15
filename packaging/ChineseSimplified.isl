; *** Inno Setup 6 Simplified Chinese messages (UTF-8 with BOM) ***

[LangOptions]
LanguageName=简体中文
LanguageID=$0804
LanguageCodePage=936
DialogFontName=Microsoft YaHei UI
DialogFontSize=9
WelcomeFontName=Microsoft YaHei UI
WelcomeFontSize=12

[Messages]
SetupAppTitle=安装程序
SetupWindowTitle=安装 - %1
UninstallAppTitle=卸载
UninstallAppFullTitle=卸载 %1

InformationTitle=提示
ConfirmTitle=确认
ErrorTitle=错误

SetupLdrStartupMessage=即将安装 %1，是否继续？
LdrCannotCreateTemp=无法创建临时文件，安装已中止
LdrCannotExecTemp=无法在临时目录中执行文件，安装已中止
HelpTextNote=

LastErrorMessage=%1。%n%n错误 %2：%3
SetupAlreadyRunning=安装程序已在运行中。
SetupAppRunningError=安装程序检测到 %1 正在运行。%n%n请先关闭它，然后点击「确定」继续，或点击「取消」退出。
UninstallAppRunningError=卸载程序检测到 %1 正在运行。%n%n请先关闭它，然后点击「确定」继续，或点击「取消」退出。

PrivilegesRequiredOverrideTitle=选择安装模式
PrivilegesRequiredOverrideInstruction=选择安装范围
PrivilegesRequiredOverrideText1=%1 可为所有用户安装（需要管理员权限），或仅为当前用户安装。
PrivilegesRequiredOverrideText2=%1 可仅为当前用户安装，或为所有用户安装（需要管理员权限）。
PrivilegesRequiredOverrideAllUsers=为所有用户安装(&A)
PrivilegesRequiredOverrideAllUsersRecommended=为所有用户安装(&A)（推荐）
PrivilegesRequiredOverrideCurrentUser=仅为我安装(&M)
PrivilegesRequiredOverrideCurrentUserRecommended=仅为我安装(&M)（推荐）

ErrorCreatingDir=无法创建目录“%1”
ExitSetupTitle=退出安装
ExitSetupMessage=安装尚未完成。如果现在退出，程序将不会被安装。%n%n确定要退出安装吗？
AboutSetupMenuItem=关于安装程序(&A)...
AboutSetupTitle=关于安装程序

ButtonBack=< 上一步(&B)
ButtonNext=下一步(&N) >
ButtonInstall=安装(&I)
ButtonOK=确定
ButtonCancel=取消
ButtonYes=是(&Y)
ButtonYesToAll=全部是(&A)
ButtonNo=否(&N)
ButtonNoToAll=全部否(&O)
ButtonFinish=完成(&F)
ButtonBrowse=浏览(&B)...
ButtonWizardBrowse=浏览(&R)...
ButtonNewFolder=新建文件夹(&M)

SelectLanguageTitle=选择安装语言 / Select Setup Language
SelectLanguageLabel=请选择安装过程中使用的语言：

ClickNext=点击「下一步」继续，或点击「取消」退出安装。
BeveledLabel=
BrowseDialogTitle=选择文件夹
BrowseDialogLabel=请在下方列表中选择一个文件夹，然后点击「确定」。
NewFolderName=新建文件夹

WelcomeLabel1=欢迎使用 [name] 安装向导
WelcomeLabel2=本向导将在你的电脑上安装 [name/ver]。%n%n点击「下一步」即可选择安装目录并开始安装。

WizardSelectDir=选择目标位置
SelectDirDesc=想要将 [name] 安装到哪里？
SelectDirLabel3=安装程序将把 [name] 安装到以下文件夹中。
SelectDirBrowseLabel=点击「下一步」继续；如需更改到 D 盘或其他目录，请点击「浏览」。
DiskSpaceGBLabel=至少需要 [gb] GB 的可用磁盘空间。
DiskSpaceMBLabel=至少需要 [mb] MB 的可用磁盘空间。
InvalidPath=请输入包含盘符的完整路径，例如：%n%nD:\Timebloom
InvalidDrive=所选驱动器不存在或无法访问，请重新选择。
DiskSpaceWarningTitle=磁盘空间不足
DiskSpaceWarning=安装至少需要 %1 KB 可用空间，但当前驱动器仅剩 %2 KB。%n%n仍要继续吗？
DirExistsTitle=文件夹已存在
DirExists=文件夹：%n%n%1%n%n已存在。是否仍要安装到此文件夹？
DirDoesntExistTitle=文件夹不存在
DirDoesntExist=文件夹：%n%n%1%n%n不存在。是否立即创建？

WizardSelectTasks=选择附加任务
SelectTasksDesc=安装过程中需要执行哪些附加操作？
SelectTasksLabel2=请勾选你希望在安装 [name] 时执行的附加任务，然后点击「下一步」。

WizardReady=准备安装
ReadyLabel1=安装程序已准备好在你的电脑上安装 [name]。
ReadyLabel2a=点击「安装」开始安装；如需修改安装路径或选项，请点击「上一步」。
ReadyLabel2b=点击「安装」开始安装。
ReadyMemoDir=目标位置：
ReadyMemoGroup=开始菜单文件夹：
ReadyMemoTasks=附加任务：

WizardPreparing=正在准备安装
PreparingDesc=正在准备在你的电脑上安装 [name]。
ApplicationsFound=以下程序正在占用需要更新的文件，建议允许安装程序自动关闭它们。
CloseApplications=自动关闭这些应用程序(&A)
DontCloseApplications=不关闭应用程序(&D)

WizardInstalling=正在安装
InstallingLabel=正在将 [name] 安装到你的电脑上，请稍候...

FinishedHeadingLabel=[name] 安装完成
FinishedLabelNoIcons=已在你的电脑上成功安装 [name]。
FinishedLabel=已在你的电脑上成功安装 [name]，你可以通过快捷方式随时启动它。
ClickFinish=点击「完成」退出安装向导。

StatusClosingApplications=正在关闭应用程序...
StatusCreateDirs=正在创建目录...
StatusExtractFiles=正在解压文件...
StatusCreateIcons=正在创建快捷方式...
StatusCreateRegistryEntries=正在写入配置项...
StatusSavingUninstall=正在保存卸载信息...
StatusRunProgram=正在完成安装...
StatusRollback=正在回滚更改...

ConfirmUninstall=确定要彻底卸载 %1 及其所有程序文件吗？（本地花圃存档会自动保留）
UninstallStatusLabel=正在从你的电脑中移除 %1，请稍候...
UninstalledAll=已成功从你的电脑中卸载 %1。
UninstalledMost=%1 卸载完成。%n%n部分文件未能自动移除，可手动删除。
WizardUninstalling=卸载进度
StatusUninstalling=正在卸载 %1...

[CustomMessages]
NameAndVersion=%1 %2
AdditionalIcons=快捷方式：
CreateDesktopIcon=创建桌面快捷方式(&D)
UninstallProgram=卸载 %1
LaunchProgram=立即启动 %1
