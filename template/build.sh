#!/bin/sh
# builds the development version and copies it into the plugin folder of OpenRCT2
set -e
npm run build-develop
cp "build/openrct2-{ID}-develop.js" "{PLUGIN_FOLDER}"
