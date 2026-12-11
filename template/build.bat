rem builds the development version and copies it into the plugin folder of OpenRCT2
call npm run build-develop || exit /b 1
copy /y "build\openrct2-{ID}-develop.js" "{PLUGIN_FOLDER}"
