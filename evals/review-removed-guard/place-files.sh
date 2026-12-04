#!/usr/bin/env bash
set -eu
d="$(dirname "$0")"
cp -R "$d/files/." .
git init -q
git add -A
git -c user.name=eval -c user.email=eval@example.com commit -qm "base"
cp -R "$d/after/." .
