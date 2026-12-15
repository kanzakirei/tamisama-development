@echo off
setlocal

setlocal
call SSG.exe
endlocal

set "FROM=C:\Git\kanzakirei\tamisama-development\output"
set "TO=C:\Git\kanzakirei\tamisama"

rem .gitフォルダと、別途コピーする設定ファイルを削除対象から除外してミラーリング
robocopy "%FROM%" "%TO%" /mir /xd ".git" /xf "wrangler.toml" ".assetsignore"
if %errorlevel% geq 8 exit /b 1

copy /y "%~dp0wrangler.toml" "%TO%\wrangler.toml" >nul
if errorlevel 1 exit /b 1
copy /y "%~dp0.assetsignore" "%TO%\.assetsignore" >nul
if errorlevel 1 exit /b 1

pushd "%TO%"
git add .
git commit -m "deploy"
git push
popd

endlocal
exit /b 0
