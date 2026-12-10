@echo off
setlocal

setlocal
call SSG.exe
endlocal

xcopy "%~dp0data" "%~dp0output\data" /e /i /y

set FROM="C:\Git\kanzakirei\tamisama-development\output"
set TO="C:\Git\kanzakirei\tamisama"
xcopy %FROM% %TO% /e /y

copy /y "%~dp0wrangler.toml" "%TO%\wrangler.toml" >nul
if errorlevel 1 exit /b 1
copy /y "%~dp0.assetsignore" "%TO%\.assetsignore" >nul
if errorlevel 1 exit /b 1

pushd %TO%
git add .
git commit -m "deploy"
git push
popd
endlocal
exit 0