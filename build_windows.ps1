$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $ProjectRoot

Push-Location frontend
try {
    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
} finally { Pop-Location }

& .venv\Scripts\python.exe -m PyInstaller --noconfirm --clean --onefile --windowed --name PaperWatch `
    --paths src `
    --add-data 'frontend/index.html:paperwatch/_frontend' `
    --add-data 'frontend/style.css:paperwatch/_frontend' `
    --add-data 'frontend/dist/app.js:paperwatch/_frontend/dist' `
    --add-data 'src/paperwatch/en.json:paperwatch' `
    --copy-metadata langgraph --copy-metadata langgraph-checkpoint `
    --copy-metadata langgraph-prebuilt --copy-metadata langchain-core `
    --collect-submodules langgraph --collect-data webview `
    --hidden-import webview.platforms.winforms --hidden-import webview.platforms.edgechromium `
    --copy-metadata pywebview desktop_launcher.py
if ($LASTEXITCODE -ne 0) { throw 'Executable build failed.' }
Write-Host "Executable: $ProjectRoot\dist\PaperWatch.exe"
