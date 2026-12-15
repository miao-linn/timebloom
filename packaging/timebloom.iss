; Inno Setup 6 Bilingual Installer Script for Timebloom (拾光花开)
; Supports language selection (简体中文 / English), custom install directory,
; first-launch language sync, zero-UAC install, and clean uninstall.

#define MyAppName "Timebloom"
#define MyAppDisplayName "Timebloom · 拾光花开"
#define MyAppVersion "1.4.0"
#define MyAppPublisher "Timebloom Contributors"
#define MyAppExeName "Timebloom.exe"

[Setup]
AppId={{8F6D4E91-5A3B-4C2E-9D71-3F8B2A1C6E04}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName={#MyAppDisplayName} {#MyAppVersion}
AppPublisher={#MyAppPublisher}
DefaultDirName={localappdata}\Programs\{#MyAppName}
DefaultGroupName={#MyAppName}
DisableDirPage=no
DisableProgramGroupPage=yes
ShowLanguageDialog=yes
UsePreviousLanguage=no
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
OutputDir=..\dist
OutputBaseFilename=Timebloom-v{#MyAppVersion}-Setup
SetupIconFile=..\icon.ico
UninstallDisplayName={#MyAppDisplayName}
UninstallDisplayIcon={app}\{#MyAppExeName}
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
AppMutex=Local\Timebloom_SingleInstance_Mutex_v1
CloseApplications=yes
RestartApplications=no
VersionInfoVersion={#MyAppVersion}.0
VersionInfoDescription=Timebloom Setup

[Languages]
Name: "chinesesimplified"; MessagesFile: "ChineseSimplified.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[CustomMessages]
chinesesimplified.DesktopShortcut=创建桌面快捷方式(&D)
english.DesktopShortcut=Create a &desktop shortcut
chinesesimplified.AdditionalGroup=快捷方式：
english.AdditionalGroup=Additional shortcuts:
chinesesimplified.LaunchNow=立即启动 拾光花开 (Timebloom)
english.LaunchNow=Launch Timebloom now
chinesesimplified.UninstallEntry=卸载 Timebloom
english.UninstallEntry=Uninstall Timebloom

[Tasks]
Name: "desktopicon"; Description: "{cm:DesktopShortcut}"; GroupDescription: "{cm:AdditionalGroup}"

[Files]
Source: "..\dist\Timebloom\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; Comment: "{#MyAppDisplayName}"
Name: "{autoprograms}\{cm:UninstallEntry}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; Comment: "{#MyAppDisplayName}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchNow}"; Flags: nowait postinstall skipifsilent

[Code]
procedure CurStepChanged(CurStep: TSetupStep);
var
  DataDir, DataFile, LangCode: String;
begin
  if CurStep = ssPostInstall then
  begin
    DataDir := ExpandConstant('{userappdata}\Timebloom');
    DataFile := DataDir + '\timebloom-data.json';
    // Only seed initial UI language on a brand-new install (never overwrite existing save!)
    if not FileExists(DataFile) then
    begin
      ForceDirectories(DataDir);
      if ActiveLanguage = 'english' then
        LangCode := 'en'
      else
        LangCode := 'zh';
      SaveStringToFile(DataFile, '{"lang": "' + LangCode + '"}', False);
    end;
  end;
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usPostUninstall then
  begin
    RegDeleteValue(HKEY_CURRENT_USER, 'Software\Microsoft\Windows\CurrentVersion\Run', 'Timebloom');
  end;
end;
