#!/bin/sh
# usage: ./release.sh patch, minor or major (the first release is major, from 0.0.0 to 1.0.0)
# npm version also checks and updates changelog and readme, builds, commits and tags, see package.json
set -e
if [ -z "$1" ]; then
	echo "usage: ./release.sh patch, minor or major" >&2
	exit 1
fi
npm version "$1"
git push --follow-tags
