@echo off
setlocal

setlocal
call SSG.exe
endlocal

set "FROM=C:\Git\kanzakirei\tamisama-development\output"
set "TO=C:\Git\yukiyanagisaku\tamisama"

robocopy "%FROM%" "%TO%" /mir /xd ".git"
if %errorlevel% geq 8 exit /b 1

pushd "%TO%"
git add .
git commit -m "deploy"
git push
popd

endlocal
exit /b 0
