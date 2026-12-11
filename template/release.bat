rem usage: release.bat patch, minor or major (the first release is major, from 0.0.0 to 1.0.0)
rem npm version also checks and updates changelog and readme, builds, commits and tags, see package.json
if "%~1"=="" (
	echo usage: release.bat patch, minor or major
	exit /b 1
)
call npm version %1 || exit /b 1
git push --follow-tags
